"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { fmt, getLesson, type Params, type SceneKey } from "@/lib/content";
import { SCENES } from "@/lib/three/scenes";
import { disposeTree, softShadow } from "@/lib/three/kit";
import Formula from "./Formula";
import { Icon } from "./Icons";

const stepDur = (say: string) => Math.min(9, Math.max(4.2, 2.4 + say.length * 0.075));
const Y_AXIS = new THREE.Vector3(0, 1, 0);

export default function Stage({ slug, variant = "lesson" }: { slug: SceneKey; variant?: "lesson" | "hero" }) {
  const lesson = getLesson(slug)!;
  const hero = variant === "hero";
  const film = lesson.film;
  const first = useMemo<Params>(() => {
    const init = Object.fromEntries(lesson.controls.map((c) => [c.key, c.init]));
    return hero ? { ...init, I: 6, B: 0.7 } : { ...init, ...lesson.film[0].set };
  }, [lesson, hero]);

  const hostRef = useRef<HTMLDivElement>(null);
  const labelsRef = useRef<HTMLDivElement>(null);
  const barsRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef<Params>(first);
  const st = useRef({ mode: "film", playing: false, step: 0, elapsed: 0, voice: false, started: false });

  const [params, setParams] = useState<Params>(first);
  const [mode, setMode] = useState<"film" | "lab">("film");
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [ended, setEnded] = useState(false);
  const [step, setStep] = useState(0);
  const [voice, setVoice] = useState(false);
  const [voiceOk, setVoiceOk] = useState(false);
  const [failed, setFailed] = useState(false);

  const goStep = useCallback(
    (i: number) => {
      const s = film[i];
      if (!s) return;
      st.current.step = i;
      st.current.elapsed = 0;
      const next = { ...targetRef.current, ...s.set };
      targetRef.current = next;
      setParams(next);
      setStep(i);
      setEnded(false);
    },
    [film],
  );

  const finish = useCallback(() => {
    st.current.playing = false;
    st.current.elapsed = 99;
    setPlaying(false);
    setEnded(true);
  }, []);

  const api = useRef({ goStep, finish });
  useEffect(() => {
    api.current = { goStep, finish };
    st.current.mode = mode;
    st.current.playing = playing;
    st.current.voice = voice;
    st.current.started = started;
  });

  /* ───── الصوت (اختياري، لو المتصفح فيه صوت عربي) ───── */
  useEffect(() => {
    if (hero || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    const check = () => setVoiceOk(synth.getVoices().some((v) => v.lang.toLowerCase().startsWith("ar")));
    check();
    synth.addEventListener("voiceschanged", check);
    return () => {
      synth.removeEventListener("voiceschanged", check);
      synth.cancel();
    };
  }, [hero]);

  useEffect(() => {
    if (hero || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    synth.cancel();
    if (!(voice && playing && mode === "film")) return;
    const u = new SpeechSynthesisUtterance(film[step].say);
    const v = synth.getVoices().find((x) => x.lang.toLowerCase().startsWith("ar"));
    if (v) u.voice = v;
    u.lang = v?.lang ?? "ar-SA";
    synth.speak(u);
  }, [voice, playing, mode, step, film, hero]);

  /* ───── three.js ───── */
  useEffect(() => {
    const host = hostRef.current;
    const labelsEl = labelsRef.current;
    if (!host) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      setFailed(true);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 1.0;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.8;
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.5);
    keyLight.position.set(4, 7, 5);
    scene.add(keyLight, new THREE.HemisphereLight(0xffffff, 0xe6dcff, 0.45));

    const meta = SCENES[slug];
    const root = new THREE.Group();
    scene.add(root);
    const inst = meta.build(root);
    scene.add(softShadow(9, meta.shadowY));

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    const tgt = new THREE.Vector3(...meta.target);
    const base = new THREE.Vector3(...meta.cam).sub(tgt);
    const baseLen = base.length();
    base.normalize();

    let controls: OrbitControls | null = null;
    if (!hero) {
      controls = new OrbitControls(camera, renderer.domElement);
      controls.enableZoom = false;
      controls.enablePan = false;
      controls.enableDamping = true;
      controls.minPolarAngle = 0.2;
      controls.maxPolarAngle = Math.PI - 0.2;
      controls.target.copy(tgt);
      renderer.domElement.style.touchAction = "pan-y";
    }

    let W = 1;
    let H = 1;
    let fitK = 1;
    let curOff = -1;
    const fit = () => {
      W = host.clientWidth;
      H = host.clientHeight;
      if (!W || !H) return;
      renderer.setSize(W, H, false);
      camera.aspect = W / H;
      fitK = Math.min(2.2, Math.max(1, 1.45 / camera.aspect)) * (hero ? 1 : 1.14);
      curOff = -1;
      camera.updateProjectionMatrix();
      camera.position.copy(base).multiplyScalar(baseLen * fitK).add(tgt);
      camera.lookAt(tgt);
      controls?.update();
    };

    const tags = inst.labels.map((l) => {
      const el = document.createElement("div");
      el.className = `tag tag-${l.tone}`;
      el.textContent = l.text;
      el.style.opacity = "0";
      labelsEl?.appendChild(el);
      return el;
    });

    const live: Params = { ...targetRef.current };
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const v = new THREE.Vector3();
    let raf = 0;
    let last = performance.now();
    let t = 0;
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0.02 });
    io.observe(host);
    const ro = new ResizeObserver(fit);
    ro.observe(host);
    fit();

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const wall = Math.min(0.5, (now - last) / 1000);
      let dt = Math.min(0.05, wall);
      last = now;
      if (hero && reduce) dt = 0;
      if (!visible || !W || !H) return;
      t += dt;

      const target = targetRef.current;
      const k = 1 - Math.exp(-dt * 3.2);
      for (const key in target) {
        const cur = live[key] ?? target[key];
        const d = target[key] - cur;
        live[key] = Math.abs(d) < 1e-4 ? target[key] : cur + d * k;
      }

      if (hero) {
        live.theta = 45 + 45 * Math.sin(t * 0.7);
        camera.position.copy(base).applyAxisAngle(Y_AXIS, Math.sin(t * 0.22) * 0.5).multiplyScalar(baseLen * fitK).add(tgt);
        camera.lookAt(tgt);
      } else {
        const s = st.current;
        if (s.mode === "film") {
          const dur = stepDur(film[s.step].say);
          if (s.playing) {
            s.elapsed += wall;
            const speaking = s.voice && "speechSynthesis" in window && window.speechSynthesis.speaking;
            if (s.elapsed >= dur && !(speaking && s.elapsed < dur + 7)) {
              if (s.step < film.length - 1) api.current.goStep(s.step + 1);
              else api.current.finish();
            }
          }
          if (controls) {
            controls.autoRotate = s.playing && !reduce;
            controls.autoRotateSpeed = 1.6 * Math.cos(t * 0.4);
          }
          const bars = barsRef.current?.children;
          if (bars)
            for (let i = 0; i < bars.length; i++) {
              const el = bars[i].firstElementChild as HTMLElement | null;
              if (el) el.style.width = `${i < s.step ? 100 : i === s.step ? Math.min(100, (s.elapsed / dur) * 100) : 0}%`;
            }
        } else if (controls) controls.autoRotate = false;
      }

      const wantOff = !hero && st.current.mode === "film" && st.current.started && W >= 560 ? Math.round(H * 0.11) : 0;
      if (wantOff !== curOff) {
        curOff = wantOff;
        if (wantOff) camera.setViewOffset(W, H, 0, wantOff, W, H);
        else camera.clearViewOffset();
      }

      inst.update(live, t, dt);
      controls?.update();
      renderer.render(scene, camera);

      for (let i = 0; i < tags.length; i++) {
        const el = tags[i];
        const show = inst.labels[i].at(v);
        v.project(camera);
        if (!show || v.z > 1) {
          el.style.opacity = "0";
          continue;
        }
        el.style.opacity = "1";
        el.style.transform = `translate3d(${((v.x * 0.5 + 0.5) * W).toFixed(1)}px,${((-v.y * 0.5 + 0.5) * H).toFixed(1)}px,0) translate(-50%,-50%)`;
      }
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      controls?.dispose();
      disposeTree(scene);
      env.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      tags.forEach((el) => el.remove());
    };
  }, [slug, hero, film]);

  if (hero) {
    return (
      <div className="relative h-full w-full" aria-hidden="true">
        <div ref={hostRef} className="absolute inset-0" />
        <div ref={labelsRef} className="stage-labels" />
      </div>
    );
  }

  const readouts = lesson.readouts(params);

  const play = () => {
    setStarted(true);
    if (ended) goStep(0);
    st.current.playing = true;
    setPlaying(true);
  };
  const pause = () => {
    st.current.playing = false;
    setPlaying(false);
  };
  const jump = (i: number) => {
    setStarted(true);
    goStep(Math.max(0, Math.min(film.length - 1, i)));
  };
  const switchMode = (m: "film" | "lab") => {
    if (m === mode) return;
    pause();
    setMode(m);
    if (m === "film") goStep(step);
  };
  const setParam = (key: string, value: number) => {
    const next = { ...targetRef.current, [key]: value };
    targetRef.current = next;
    setParams(next);
  };

  return (
    <section className="glass p-3 sm:p-4" aria-label={`مشهد ثلاثي الأبعاد: ${lesson.title}`}>
      <div className="flex flex-wrap items-center justify-between gap-3 px-1 pb-3">
        <div className="seg" role="group" aria-label="وضع المشهد">
          <button type="button" aria-pressed={mode === "film"} onClick={() => switchMode("film")}>
            الشرح
          </button>
          <button type="button" aria-pressed={mode === "lab"} onClick={() => switchMode("lab")}>
            جرّب بإيدك
          </button>
        </div>
        <ul className="flex items-center gap-3 text-xs font-bold text-ink2">
          <li className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-cur" />التيار</li>
          <li className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-fld" />المجال</li>
          <li className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-frc" />القوة</li>
        </ul>
      </div>

      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-3">
        <div className={`min-w-0 ${mode === "lab" ? "max-lg:sticky max-lg:top-[78px] max-lg:z-20 max-lg:rounded-3xl max-lg:bg-[#f6f1ec]" : ""}`}>
          <div ref={barsRef} className={`story mb-2 px-1 ${mode === "film" ? "" : "hidden"}`}>
            {film.map((_, i) => (
              <span key={i}>
                <i />
              </span>
            ))}
          </div>
          <div className="relative">
            <div className={`stage-view sm:aspect-[16/10] ${mode === "lab" ? "aspect-[5/4]" : "aspect-square"}`}>
              <div ref={hostRef} className="absolute inset-0" />
              <div ref={labelsRef} className="stage-labels" />
              {failed && (
                <div className="absolute inset-0 grid place-items-center p-6 text-center font-bold text-ink2">
                  المتصفح ده مش بيدعم العرض ثلاثي الأبعاد. جرّب متصفح أحدث.
                </div>
              )}
              {mode === "film" && !started && !failed && (
                <div className="poster">
                  <button type="button" className="poster-btn" onClick={play}>
                    <span><Icon name="play" size={24} /></span>
                    شغّل الشرح
                  </button>
                </div>
              )}
              {mode === "lab" && (
                <div className="pointer-events-none absolute start-3 top-3 rounded-full bg-white/70 px-3 py-1.5 text-xs font-bold text-ink2 backdrop-blur">
                  اسحب المشهد للتدوير
                </div>
              )}
              {mode === "lab" && readouts[0] && (
                <div className="pointer-events-none absolute bottom-3 start-3 rounded-2xl bg-white/80 px-3.5 py-2 shadow-lg backdrop-blur-md lg:hidden">
                  <div className="text-[0.68rem] font-bold text-ink2">{readouts[0].label}</div>
                  <div className={`text-lg font-extrabold leading-tight tone-${readouts[0].tone}`}>
                    <span dir="ltr" className="inline-flex items-baseline gap-1.5">
                      <span>{readouts[0].value}</span>
                      {readouts[0].unit && <span className="text-xs font-bold opacity-70">{readouts[0].unit}</span>}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {mode === "film" && started && (
              <div className="caption max-sm:static max-sm:mt-2">
                <p key={ended ? "end" : step} className="caption-text" aria-live="polite">
                  {ended ? "خلص الشرح. دلوقتي جرّب بإيدك." : film[step].say}
                </p>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button type="button" className="icon-btn" onClick={() => jump(step - 1)} disabled={step === 0} aria-label="الخطوة السابقة">
                      <Icon name="prev" size={20} />
                    </button>
                    <button type="button" className="icon-btn" aria-pressed="true" onClick={playing ? pause : play} aria-label={playing ? "إيقاف مؤقت" : "تشغيل"}>
                      <Icon name={playing ? "pause" : ended ? "replay" : "play"} size={20} />
                    </button>
                    <button type="button" className="icon-btn" onClick={() => jump(step + 1)} disabled={step === film.length - 1} aria-label="الخطوة التالية">
                      <Icon name="next" size={20} />
                    </button>
                    {voiceOk && (
                      <button type="button" className="icon-btn" aria-pressed={voice} onClick={() => setVoice((x) => !x)} aria-label={voice ? "اقفل الصوت" : "شغّل الصوت"}>
                        <Icon name={voice ? "sound" : "mute"} size={20} />
                      </button>
                    )}
                  </div>
                  {ended ? (
                    <button type="button" className="btn btn-sm bg-white text-ink" onClick={() => switchMode("lab")}>
                      جرّب بإيدك
                    </button>
                  ) : (
                    <span className="num text-sm font-bold opacity-70">
                      {step + 1} / {film.length}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        <aside className={`mt-3 flex min-w-0 flex-col gap-3 lg:mt-0 ${mode === "lab" ? "max-lg:flex-col-reverse" : ""}`}>
          <div className="grid grid-cols-2 gap-2">
            {readouts.map((r, i) => (
              <div key={r.label} className={`glass-soft px-3.5 py-3 ${i === 0 || readouts.length === 2 ? "col-span-2" : readouts.length === 3 && i === 2 ? "col-span-2 sm:col-span-1 lg:col-span-2" : "col-span-2 sm:col-span-1 lg:col-span-2"}`}>
                <div className="text-xs font-bold text-ink2">{r.label}</div>
                <div className={`mt-1 font-extrabold tone-${r.tone} ${i === 0 ? "text-2xl" : "text-base"}`}>
                  {r.unit ? (
                    <span dir="ltr" className="inline-flex items-baseline gap-1.5">
                      <span>{r.value}</span>
                      <bdi className="text-sm font-bold opacity-70">{r.unit}</bdi>
                    </span>
                  ) : (
                    <bdi>{r.value}</bdi>
                  )}
                </div>
              </div>
            ))}
          </div>

          {mode === "lab" ? (
            <div className="glass-soft flex flex-col gap-3 p-3.5">
              {lesson.controls.map((c) => {
                const val = params[c.key] ?? c.init;
                return (
                  <label key={c.key} className="block">
                    <span className="flex items-baseline justify-between gap-2">
                      <span className="text-sm font-bold">
                        {c.label} <Formula tex={c.sym} className="ms-1 text-ink2" />
                      </span>
                      <span className="num text-sm font-extrabold">
                        {fmt(val)} <span className="text-xs font-bold text-ink3">{c.unit}</span>
                      </span>
                    </span>
                    <input
                      type="range"
                      className="range mt-1"
                      min={c.min}
                      max={c.max}
                      step={c.step}
                      value={val}
                      style={{ ["--p" as string]: `${((val - c.min) / (c.max - c.min)) * 100}%` }}
                      onChange={(e) => setParam(c.key, Number(e.target.value))}
                    />
                  </label>
                );
              })}
            </div>
          ) : (
            <ol className="glass-soft flex flex-col gap-1 p-2">
              {film.map((s, i) => (
                <li key={i}>
                  <button
                    type="button"
                    onClick={() => jump(i)}
                    className={`flex w-full items-start gap-2.5 rounded-2xl px-2.5 py-2 text-start text-[0.82rem] font-semibold leading-relaxed transition-colors ${started && i === step ? "bg-white text-ink shadow-sm" : "text-ink2 hover:bg-white/60"}`}
                  >
                    <span className={`num mt-0.5 grid h-5 w-5 flex-none place-items-center rounded-full text-[0.68rem] font-extrabold ${started && i === step ? "bg-ink text-white" : "bg-ink/10"}`}>{i + 1}</span>
                    {s.say}
                  </button>
                </li>
              ))}
            </ol>
          )}
        </aside>
      </div>
    </section>
  );
}
