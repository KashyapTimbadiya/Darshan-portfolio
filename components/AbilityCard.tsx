"use client";

import { useEffect, useRef, useState } from "react";
import { ABILITIES, SITE } from "@/lib/data";

function drawFace(w: number, h: number, dark: boolean) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d")!;
  const grd = g.createLinearGradient(0, 0, w, h);
  grd.addColorStop(0, dark ? "#2b2540" : "#f6efe0"); grd.addColorStop(1, dark ? "#14121c" : "#d9c9a8");
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
  g.strokeStyle = "#b8963e"; g.lineWidth = 8; g.strokeRect(24, 24, w - 48, h - 48);
  g.fillStyle = dark ? "#f3e7c3" : "#2a2216";
  g.font = "700 64px sans-serif"; g.fillText(SITE.name, 70, 130);
  g.font = "italic 30px Garamond, serif"; g.fillText("Ability card", 70, 180);
  ABILITIES.forEach((a, i) => {
    const y = 300 + i * 120;
    g.font = "500 34px sans-serif"; g.fillText(a.label, 70, y);
    g.fillText(String(a.value), w - 140, y);
    g.fillStyle = "rgba(128,100,40,.25)"; g.fillRect(70, y + 20, w - 210, 14);
    g.fillStyle = "#b8963e"; g.fillRect(70, y + 20, ((w - 210) * a.value) / 100, 14);
    g.fillStyle = dark ? "#f3e7c3" : "#2a2216";
  });
  return c;
}

/** Interactive holo card rendered with three.js — tilts toward the pointer. */
export function AbilityCard() {
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let disposed = false;
    let cleanup = () => {};

    (async () => {
      try {
        const THREE = await import("three");
        if (disposed) return;
        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
        el.appendChild(renderer.domElement);
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
        camera.position.z = 6;

        const dark = document.documentElement.dataset.theme === "dark";
        const tex = new THREE.CanvasTexture(drawFace(640, 880, dark));
        tex.colorSpace = THREE.SRGBColorSpace;
        const mat = new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.35, metalness: 0.2, iridescence: 1, iridescenceIOR: 1.6, clearcoat: 1 });
        const card = new THREE.Mesh(new THREE.BoxGeometry(2.4, 3.3, 0.06), mat);
        scene.add(card);
        scene.add(new THREE.AmbientLight(0xffffff, 1.2));
        const light = new THREE.PointLight(0xffffff, 60, 20);
        light.position.set(2, 2, 5);
        scene.add(light);

        const size = () => {
          const w = el.clientWidth, h = el.clientHeight;
          renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix();
        };
        size();
        const ro = new ResizeObserver(size); ro.observe(el);

        const target = { x: 0, y: 0 };
        const move = (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          target.y = ((e.clientX - r.left) / r.width - 0.5) * 1.1;
          target.x = ((e.clientY - r.top) / r.height - 0.5) * 0.8;
          light.position.set((e.clientX - r.left) / 60 - 3, -(e.clientY - r.top) / 60 + 3, 5);
        };
        const leave = () => { target.x = 0; target.y = 0; };
        el.addEventListener("pointermove", move); el.addEventListener("pointerleave", leave);

        const themeObs = new MutationObserver(() => {
          const isDark = document.documentElement.dataset.theme === "dark";
          tex.image = drawFace(640, 880, isDark);
          tex.needsUpdate = true;
        });
        themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

        let raf = 0;
        const t0 = performance.now();
        const loop = () => {
          const t = (performance.now() - t0) / 1000;
          card.rotation.y += (target.y + Math.sin(t) * 0.12 - card.rotation.y) * 0.08;
          card.rotation.x += (target.x + Math.cos(t * 0.8) * 0.06 - card.rotation.x) * 0.08;
          card.position.y = Math.sin(t * 1.2) * 0.08;
          renderer.render(scene, camera);
          raf = requestAnimationFrame(loop);
        };
        loop();

        cleanup = () => {
          cancelAnimationFrame(raf); ro.disconnect();
          el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave);
          themeObs.disconnect(); card.geometry.dispose(); mat.dispose(); tex.dispose(); renderer.forceContextLoss(); renderer.dispose();
          renderer.domElement.remove();
        };
      } catch {
        setFailed(true);
      }
    })();

    return () => { disposed = true; cleanup(); };
  }, []);

  return (
    <section id="ability" className="mx-auto grid max-w-[1226px] items-center gap-10 px-5 py-28 md:grid-cols-2">
      <div>
        <span className="eyebrow">Ability card</span>
        <h2 className="mt-3 text-[clamp(2rem,4vw,3.2rem)] font-bold leading-tight tracking-tight">Collect the card. <span className="text-[var(--muted)]">Move your mouse over it.</span></h2>
        <p className="mt-4 max-w-md text-[var(--muted)]">A quick snapshot of where my skills sit across web, graphic design and video editing.</p>
      </div>
      <div ref={host} className="h-[520px] w-full touch-pan-y" role="img" aria-label="Interactive 3D card showing skill levels: web development 90, graphic design 85, video editing 85">
        {failed && <p className="grid h-full place-items-center text-sm text-[var(--muted)]">3D card unavailable in this browser.</p>}
      </div>
    </section>
  );
}
