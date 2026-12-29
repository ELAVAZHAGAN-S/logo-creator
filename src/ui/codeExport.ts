import { BotEngine } from '@/bot/engine'
import type { Anim3dId } from '@/bot/animations3d'
import { EXPRESSION_BY_ID } from '@/bot/expressions'
import { DEFAULT_DEPTH, type MaterialId } from '@/bot/materials'
import { DEFAULT_EYE_COLOR, getShapeRadii, mixHex, resolveColor } from '@/bot/skins'
import { DEMI_VIEWBOX, RAYON } from '@/bot/repere'

export type CodeFormat = 'html' | 'jsx' | 'tsx' | 'vue'

export interface CodeExportOptions {
  shape: string
  color: string
  eyeColor: string
  eyeScale: number
  expression: string
  material?: MaterialId
  depth?: number
  yaw?: number
  pitch?: number
  anim3d?: Anim3dId | null
  followCursor: boolean
  autoBlink: boolean
  idleBreath: boolean
}

export const CODE_FORMATS: Array<{
  id: CodeFormat
  label: string
  filename: string
}> = [
  { id: 'html', label: 'HTML + Tailwind', filename: 'bloub-bot.html' },
  { id: 'jsx', label: 'React JSX + Tailwind', filename: 'BloubBot.jsx' },
  { id: 'tsx', label: 'React TSX + Tailwind', filename: 'BloubBot.tsx' },
  { id: 'vue', label: 'Vue 3 + Tailwind', filename: 'BloubBot.vue' }
]

/**
 * Echantillonne la geometrie exacte (corps + yeux) pour generer un composant
 * autonome, sans dependance externe, qui reagit au curseur.
 */
function sampleGeometry(opts: CodeExportOptions) {
  const radii = getShapeRadii(opts.shape)
  const expr = EXPRESSION_BY_ID.get(opts.expression) ?? null
  const engine = new BotEngine(RAYON, 'idle', radii, expr, opts.eyeScale)
  const frame = engine.sample(1)
  const bodyFill = resolveColor(opts.color)
  const eyeFill =
    opts.eyeColor && opts.eyeColor !== DEFAULT_EYE_COLOR ? resolveColor(opts.eyeColor) : null
  const vb = DEMI_VIEWBOX
  return { frame, bodyFill, eyeFill, vb }
}

function splitEyeMatrix(matrix: string): { rotMatrix: string; ex: string; ey: string } {
  const m = matrix.match(/^matrix\(([^,]+),([^,]+),([^,]+),([^,]+),([^,]+),([^)]+)\)$/)
  if (!m) return { rotMatrix: matrix, ex: '0', ey: '0' }
  return {
    rotMatrix: `matrix(${m[1]},${m[2]},${m[3]},${m[4]},0,0)`,
    ex: m[5]!,
    ey: m[6]!
  }
}

function svgMarkup(
  { frame, bodyFill, eyeFill, vb }: ReturnType<typeof sampleGeometry>,
  syntax: 'html' | 'react' | 'vue'
): string {
  const maskAttr =
    syntax === 'react'
      ? 'id={maskId}'
      : syntax === 'vue'
        ? ':id="maskId"'
        : 'id="bloub-mask"'
  const maskUrl =
    syntax === 'react'
      ? 'mask={`url(#${maskId})`}'
      : syntax === 'vue'
        ? ':mask="`url(#${maskId})`"'
        : 'mask="url(#bloub-mask)"'

  const eyesPaths = frame.eyes
    .map((e) => {
      const { rotMatrix, ex, ey } = splitEyeMatrix(e.matrix)
      const blinkAttr =
        syntax === 'html'
          ? 'data-bloub-blink'
          : syntax === 'vue'
            ? 'ref="blinkRefs"'
            : 'ref={(el) => { if (el) blinkRefs.current[' + frame.eyes.indexOf(e) + '] = el; }}'
      return `            <g transform="translate(${ex} ${ey})">
              <g ${blinkAttr}>
                <path d="${e.d}" transform="${rotMatrix}" opacity="${e.alpha}" fill="${eyeFill ?? '#000'}" />
              </g>
            </g>`
    })
    .join('\n')

  const svgRef = syntax === 'html' ? 'data-bloub-bot' : syntax === 'vue' ? 'ref="svgRef"' : 'ref={svgRef}'
  const eyesRef = syntax === 'html' ? 'data-bloub-eyes' : syntax === 'vue' ? 'ref="eyesRef"' : 'ref={eyesRef}'
  const bodyRef = syntax === 'html' ? 'data-bloub-body' : syntax === 'vue' ? 'ref="bodyRef"' : 'ref={bodyRef}'
  const classAttr =
    syntax === 'react'
      ? 'className={`inline-block select-none ${className}`}'
      : 'class="inline-block select-none"'
  const viewBoxAttr = `viewBox="${-vb} ${-vb} ${vb * 2} ${vb * 2}"`
  const sizeAttrs =
    syntax === 'react'
      ? 'width={size}\n        height={size}'
      : syntax === 'vue'
        ? ':width="size"\n        :height="size"'
        : 'width="240"\n        height="240"'

  if (eyeFill) {
    return `<svg
        ${svgRef}
        ${sizeAttrs}
        ${viewBoxAttr}
        ${classAttr}
        role="img"
        aria-label="Animated bot avatar"
      >
        <g ${bodyRef}>
          <path d="${frame.bodyPath}" fill="${bodyFill}" />
          <g ${eyesRef}>
${eyesPaths}
          </g>
        </g>
      </svg>`
  }

  return `<svg
        ${svgRef}
        ${sizeAttrs}
        ${viewBoxAttr}
        ${classAttr}
        role="img"
        aria-label="Animated bot avatar"
      >
        <defs>
          <mask ${maskAttr} maskUnits="userSpaceOnUse" x="${-vb}" y="${-vb}" width="${vb * 2}" height="${vb * 2}">
            <path d="${frame.bodyPath}" fill="#fff" />
            <g ${eyesRef}>
${eyesPaths}
            </g>
          </mask>
        </defs>
        <g ${bodyRef} ${maskUrl}>
          <rect x="${-vb}" y="${-vb}" width="${vb * 2}" height="${vb * 2}" fill="${bodyFill}" />
        </g>
      </svg>`
}

function anim3dSampleBody(id: Anim3dId, yaw: number, pitch: number): string {
  switch (id) {
    case 'turntable':
      return `const p = (t % 3.6) / 3.6;\n  const a = p * Math.PI * 2;\n  return { yaw: ${yaw} + a, pitch: ${pitch} + Math.sin(a) * 0.14, scale: 1, y: 0, roll: 0, state: 'idle', mood: 'neutral' };`
    case 'hover3d':
      return `const p = ((t % 3.2) / 3.2) * Math.PI * 2;\n  return { yaw: ${yaw} + Math.sin(p) * 0.32, pitch: ${pitch} + Math.sin(p * 2) * 0.12, scale: 1 + Math.sin(p) * 0.025, y: Math.sin(p) * -10, roll: Math.cos(p) * 2.5, state: 'idle', mood: 'neutral', gaze: { x: Math.sin(p) * 0.35, y: Math.cos(p) * 0.2, weight: 0.7 } };`
    case 'thinking3d':
      return `const p = ((t % 2.8) / 2.8) * Math.PI * 2;\n  return { yaw: ${yaw} + 0.26 + Math.sin(p) * 0.16, pitch: ${pitch} + 0.2 + Math.cos(p) * 0.08, scale: 1, y: Math.sin(p) * -4, roll: 4 + Math.sin(p) * 2, state: 'thinking', mood: 'neutral', gaze: { x: 0.45, y: -0.45, weight: 0.9 } };`
    case 'working3d':
      return `const p = ((t % 2.4) / 2.4) * Math.PI * 2;\n  return { yaw: ${yaw} + Math.sin(p) * 0.42, pitch: ${pitch} + Math.cos(p * 2) * 0.14, scale: 1 + Math.sin(p * 2) * 0.03, y: Math.abs(Math.sin(p)) * -6, roll: Math.sin(p) * 3, state: 'working', mood: 'neutral', gaze: { x: Math.sin(p) * 0.6, y: 0.1, weight: 0.8 } };`
    case 'listening3d':
      return `const p = ((t % 2.2) / 2.2) * Math.PI * 2;\n  const nod = Math.sin(p * 2) * 0.08 + Math.sin(p * 4) * 0.03;\n  return { yaw: ${yaw} - 0.24 + Math.sin(p) * 0.06, pitch: ${pitch} - 0.06 + nod, scale: 1.03 + Math.sin(p * 2) * 0.025, y: Math.sin(p * 2) * -3, roll: -7 + Math.sin(p) * 2.5, state: 'idle', mood: 'happy', gaze: { x: 0.28, y: -0.05, weight: 0.9 } };`
    case 'scan3d':
      return `const p = (t % 3.0) / 3.0;\n  const TAU = Math.PI * 2;\n  const sweep = Math.sin(p * TAU) * 0.85 + Math.sin(p * TAU * 3) * 0.15;\n  return { yaw: ${yaw} + sweep * 0.58, pitch: ${pitch} - 0.34 + Math.cos(p * TAU * 2) * 0.04, scale: 1, y: -6, roll: sweep * -3.5, state: 'idle', mood: 'neutral', gaze: { x: sweep * 0.9, y: 0.85, weight: 1 } };`
    case 'celebrate3d':
      return `const p = (t % 2.6) / 2.6;\n  const u = Math.min(1, p * 1.4);\n  const ease = u < 0.5 ? 2 * u * u : 1 - ((-2 * u + 2) ** 2) / 2;\n  const TAU = Math.PI * 2;\n  return { yaw: ${yaw} + ease * TAU, pitch: ${pitch} + Math.sin(p * TAU * 2) * 0.16, scale: 1 + Math.sin(p * TAU * 2) * 0.05, y: Math.abs(Math.sin(p * TAU * 2)) * -14, roll: Math.sin(p * TAU * 2) * 5, state: 'done', mood: 'happy' };`
    case 'nod3d':
      return `const p = ((t % 1.4) / 1.4) * Math.PI * 2;\n  const nod = Math.sin(p * 2) * (p < Math.PI * 1.6 ? 1 : 0.35);\n  return { yaw: ${yaw}, pitch: ${pitch} - 0.26 * nod, scale: 1, y: Math.max(0, nod) * 4, roll: 0, state: 'idle', mood: 'happy' };`
    case 'shake3d':
      return `const p = (t % 1.2) / 1.2;\n  const osc = Math.sin(p * Math.PI * 6) * Math.max(0, 1 - p * 0.65);\n  return { yaw: ${yaw} + osc * 0.48, pitch: ${pitch} + 0.05, scale: 1, y: 0, roll: osc * -4, state: 'idle', mood: 'neutral', gaze: { x: -osc * 0.5, y: 0, weight: 0.8 } };`
    case 'peek3d':
      return `const p = (t % 2.4) / 2.4;\n  const side = Math.sin(p * Math.PI * 2);\n  return { yaw: ${yaw} + side * 0.78, pitch: ${pitch} - 0.14 * Math.abs(side), scale: 1 - Math.abs(side) * 0.04, y: 0, roll: side * 7, state: 'idle', mood: 'happy', gaze: { x: -side * 0.8, y: 0.05, weight: 1 } };`
    case 'bounce3d':
      return `const p = (t % 1.6) / 1.6;\n  const s = Math.sin(p * Math.PI * 2);\n  return { yaw: ${yaw} + s * 0.24, pitch: ${pitch} + Math.cos(p * Math.PI * 2) * 0.16, scale: 1 + Math.sin(p * Math.PI * 4) * 0.08, y: -Math.abs(s) * 16, roll: s * 6, state: 'idle', mood: 'happy' };`
    case 'alert3d':
      return `const p = ((t % 1.8) / 1.8) * Math.PI * 2;\n  return { yaw: ${yaw} + Math.sin(p * 2) * 0.22, pitch: ${pitch} + 0.14 + Math.cos(p * 2) * 0.1, scale: 1 + Math.sin(p * 4) * 0.03, y: 0, roll: Math.sin(p * 2) * -4, state: 'blocked', mood: 'neutral' };`
  }
}

function generateStudio3dCode(
  format: CodeFormat,
  opts: CodeExportOptions,
  geo: ReturnType<typeof sampleGeometry>
): string {
  const depth = opts.depth ?? DEFAULT_DEPTH
  const yaw = +(opts.yaw ?? 0).toFixed(3)
  const pitch = +(opts.pitch ?? 0).toFixed(3)
  const eyeColor = geo.eyeFill ?? '#151515'
  const edgeColor = mixHex(geo.bodyFill, '#000000', 0.36)
  const highlightColor = mixHex(geo.bodyFill, '#ffffff', 0.45)
  const mat = opts.material === 'glass' ? 'glass' : opts.material === 'fluffy' ? 'fluffy' : '3d'
  const eyeSpecs = geo.frame.eyes.map((e) => {
    const { rotMatrix, ex, ey } = splitEyeMatrix(e.matrix)
    const m = rotMatrix.match(/^matrix\(([^,]+),([^,]+),([^,]+),([^,]+),0,0\)$/)
    return {
      d: e.d,
      ex: Number(ex),
      ey: Number(ey),
      a: m ? Number(m[1]) : 1,
      b: m ? Number(m[2]) : 0,
      c: m ? Number(m[3]) : 0,
      dMat: m ? Number(m[4]) : 1,
      alpha: +e.alpha.toFixed(3)
    }
  })

  const animBlock = opts.anim3d
    ? `const samplePose = (t) => {\n  ${anim3dSampleBody(opts.anim3d, yaw, pitch).split('\n').join('\n  ')}\n};`
    : ''

  const sharedEngine = `const BODY_PATH = ${JSON.stringify(geo.frame.bodyPath)};
const EYES = ${JSON.stringify(eyeSpecs)};
const BODY_COLOR = '${geo.bodyFill}';
const EDGE_COLOR = '${edgeColor}';
const HIGHLIGHT_COLOR = '${highlightColor}';
const EYE_COLOR = '${eyeColor}';
const MATERIAL = '${mat}';
const DEPTH = ${depth};
const BASE_YAW = ${yaw};
const BASE_PITCH = ${pitch};
const FOLLOW_CURSOR = ${opts.followCursor};
const AUTO_BLINK = ${opts.autoBlink};
const IDLE_BREATH = ${opts.idleBreath};
${animBlock ? `\n${animBlock}\n` : ''}
function mountBot3D(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  const body = new Path2D(BODY_PATH);
  const eyePaths = EYES.map((e) => ({ ...e, path: new Path2D(e.d) }));
  let gx = 0, gy = 0, tgx = 0, tgy = 0;
  let raf = 0;
  const start = performance.now();
  let lastBlink = start;

  const onMove = (e) => {
    if (!FOLLOW_CURSOR) return;
    const r = canvas.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) / Math.max(r.width, 220);
    const dy = (e.clientY - (r.top + r.height / 2)) / Math.max(r.height, 220);
    tgx = Math.max(-1, Math.min(1, dx));
    tgy = Math.max(-1, Math.min(1, dy));
  };
  const onLeave = () => { tgx = 0; tgy = 0; };
  if (FOLLOW_CURSOR) {
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
  }

  const draw = (now) => {
    const t = (now - start) / 1000;
    gx += (tgx - gx) * 0.12;
    gy += (tgy - gy) * 0.12;
    if (AUTO_BLINK && now - lastBlink > 3400) lastBlink = now;
    const bt = now - lastBlink;
    const blink = AUTO_BLINK && bt < 160 ? Math.max(0.08, Math.abs(bt / 80 - 1)) : 1;
    const breath = IDLE_BREATH ? 1 + Math.sin(t * 2.2) * 0.014 : 1;

    ${opts.anim3d ? 'const pose = samplePose(t);' : 'const pose = { yaw: BASE_YAW, pitch: BASE_PITCH, scale: 1, y: 0, roll: 0, gaze: null };'}
    const yaw = pose.yaw + (FOLLOW_CURSOR ? gx * 0.28 : 0);
    const pitch = Math.max(-0.9, Math.min(0.9, pose.pitch + (FOLLOW_CURSOR ? gy * 0.2 : 0)));
    const gazeX = (pose.gaze ? pose.gaze.x : gx) * 14;
    const gazeY = (pose.gaze ? pose.gaze.y : gy) * 11;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const css = canvas.clientWidth || 240;
    const px = Math.round(css * dpr);
    if (canvas.width !== px || canvas.height !== px) { canvas.width = px; canvas.height = px; }

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, px, px);
    const s = (px / 320) * pose.scale;
    ctx.translate(px / 2, px / 2 + (pose.y / 240) * px);
    ctx.rotate((pose.roll * Math.PI) / 180);
    ctx.scale(s * Math.max(0.35, Math.cos(yaw)), s * Math.max(0.35, Math.cos(pitch)) * breath);

    const extX = -Math.sin(yaw) * Math.cos(pitch) * DEPTH * 1.5;
    const extY = -Math.sin(pitch) * DEPTH * 1.5;
    const slices = Math.max(2, Math.round(DEPTH * 2) + 2);

    if (MATERIAL === 'fluffy') {
      ctx.save();
      ctx.shadowColor = BODY_COLOR;
      ctx.shadowBlur = 14;
      for (let i = slices; i >= 1; i--) {
        const k = i / slices;
        ctx.save();
        ctx.translate(extX * k, extY * k);
        ctx.fillStyle = i === slices ? EDGE_COLOR : BODY_COLOR;
        ctx.fill(body);
        ctx.restore();
      }
      ctx.lineWidth = 6;
      ctx.strokeStyle = HIGHLIGHT_COLOR;
      ctx.globalAlpha = 0.28;
      ctx.stroke(body);
      ctx.restore();
    } else if (MATERIAL === 'glass') {
      for (let i = slices; i >= 1; i--) {
        const k = i / slices;
        ctx.save();
        ctx.translate(extX * k, extY * k);
        ctx.globalAlpha = 0.08 + (1 - k) * 0.06;
        ctx.fillStyle = BODY_COLOR;
        ctx.fill(body);
        ctx.restore();
      }
      ctx.save();
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = BODY_COLOR;
      ctx.fill(body);
      ctx.lineWidth = 3;
      ctx.strokeStyle = HIGHLIGHT_COLOR;
      ctx.globalAlpha = 0.8;
      ctx.stroke(body);
      ctx.restore();
    } else {
      for (let i = slices; i >= 1; i--) {
        const k = i / slices;
        ctx.save();
        ctx.translate(extX * k, extY * k);
        ctx.fillStyle = EDGE_COLOR;
        ctx.fill(body);
        ctx.restore();
      }
      ctx.fillStyle = BODY_COLOR;
      ctx.fill(body);
    }

    ctx.save();
    ctx.translate(extX * (MATERIAL === 'glass' ? 0.35 : 0) + gazeX, extY * (MATERIAL === 'glass' ? 0.35 : 0) + gazeY);
    ctx.fillStyle = EYE_COLOR;
    for (const eye of eyePaths) {
      if (eye.alpha <= 0.01) continue;
      ctx.save();
      ctx.globalAlpha = eye.alpha;
      ctx.translate(eye.ex, eye.ey);
      ctx.transform(eye.a, eye.b, eye.c, eye.dMat, 0, 0);
      ctx.scale(1, blink);
      ctx.fill(eye.path);
      ctx.restore();
    }
    ctx.restore();

    if (MATERIAL === 'glass') {
      ctx.save();
      ctx.clip(body);
      const grad = ctx.createLinearGradient(-110, -130, 60, 40);
      grad.addColorStop(0, 'rgba(255,255,255,0.52)');
      grad.addColorStop(0.45, 'rgba(255,255,255,0.08)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = grad;
      ctx.fill(body);
      ctx.restore();
    }

    raf = requestAnimationFrame(draw);
  };

  raf = requestAnimationFrame(draw);
  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener('pointermove', onMove);
    document.removeEventListener('pointerleave', onLeave);
  };
}`

  if (format === 'html') {
    return `<!-- Self-contained ${mat.toUpperCase()} Canvas Bot (no external dependencies) -->
<canvas id="bot-avatar" class="inline-block size-60 select-none"></canvas>

<script>
${sharedEngine}

mountBot3D(document.querySelector('#bot-avatar'));
</script>`
  }

  if (format === 'jsx' || format === 'tsx') {
    const isTs = format === 'tsx'
    const propsType = isTs ? ': { size?: number; className?: string }' : ''
    const refType = isTs ? '<HTMLCanvasElement | null>(null)' : '(null)'
    const tsEngine = isTs
      ? sharedEngine
          .replace('(t) =>', '(t: number) =>')
          .replace('function mountBot3D(canvas)', 'function mountBot3D(canvas: HTMLCanvasElement)')
          .replace('const onMove = (e)', 'const onMove = (e: PointerEvent)')
          .replace('const draw = (now)', 'const draw = (now: number)')
      : sharedEngine
    return `// Self-contained ${mat.toUpperCase()} Canvas Bot (no external dependencies)${opts.anim3d ? ` — preset: ${opts.anim3d}` : ''}
import { useEffect, useRef } from 'react';

${tsEngine}

export function BloubBot({ size = 240, className = '' }${propsType}) {
  const canvasRef = useRef${refType};

  useEffect(() => {
    if (!canvasRef.current) return;
    return mountBot3D(canvasRef.current);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={\`inline-block select-none \${className}\`}
      style={{ width: size, height: size }}
    />
  );
}`
  }

  const tsEngine = sharedEngine
    .replace('(t) =>', '(t: number) =>')
    .replace('function mountBot3D(canvas)', 'function mountBot3D(canvas: HTMLCanvasElement)')
    .replace('const onMove = (e)', 'const onMove = (e: PointerEvent)')
    .replace('const draw = (now)', 'const draw = (now: number)')

  return `<!-- Self-contained ${mat.toUpperCase()} Canvas Bot (no external dependencies)${opts.anim3d ? ` — preset: ${opts.anim3d}` : ''} -->
<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';

const props = withDefaults(defineProps<{ size?: number }>(), { size: 240 });
const canvasRef = ref<HTMLCanvasElement | null>(null);
let destroy = () => {};

${tsEngine}

onMounted(() => {
  if (canvasRef.current) destroy = mountBot3D(canvasRef.current);
});

onBeforeUnmount(() => destroy());
</script>

<template>
  <canvas
    ref="canvasRef"
    class="inline-block select-none"
    :style="{ width: \`\${props.size}px\`, height: \`\${props.size}px\` }"
  />
</template>`
}

export function generateComponentCode(format: CodeFormat, opts: CodeExportOptions): string {
  const geo = sampleGeometry(opts)
  if (opts.material && opts.material !== 'flat') {
    return generateStudio3dCode(format, opts, geo)
  }
  const follow = opts.followCursor
  const blink = opts.autoBlink
  const breath = opts.idleBreath

  if (format === 'html') {
    const svg = svgMarkup(geo, 'html')
    return `<!-- Drop into any HTML page with Tailwind CSS -->
<div class="inline-flex items-center justify-center p-4" data-bloub-root>
  ${svg}
</div>

<script>
(() => {
  const roots = document.querySelectorAll('[data-bloub-root]');
  roots.forEach((root) => {
    const svg = root.querySelector('[data-bloub-bot]');
    const eyes = root.querySelector('[data-bloub-eyes]');
    const body = root.querySelector('[data-bloub-body]');
    const blinks = root.querySelectorAll('[data-bloub-blink]');
    if (!svg || !eyes || !body) return;

    let tx = 0, ty = 0, cx = 0, cy = 0, lastBlink = performance.now();
    const follow = ${follow};
    const autoBlink = ${blink};
    const idleBreath = ${breath};

    if (follow) {
      window.addEventListener('pointermove', (e) => {
        const r = svg.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) / Math.max(r.width, 220);
        const dy = (e.clientY - (r.top + r.height / 2)) / Math.max(r.height, 220);
        tx = Math.max(-1, Math.min(1, dx)) * 14;
        ty = Math.max(-1, Math.min(1, dy)) * 11;
      }, { passive: true });
    }

    function tick(now) {
      cx += (tx - cx) * 0.14;
      cy += (ty - cy) * 0.14;
      if (autoBlink && now - lastBlink > 3400) lastBlink = now;
      const bt = now - lastBlink;
      const blinkScale = autoBlink && bt < 160 ? Math.max(0.08, Math.abs(bt / 80 - 1)) : 1;
      const breathScale = idleBreath ? 1 + Math.sin(now * 0.0022) * 0.014 : 1;
      body.setAttribute('transform', \`scale(1 \${breathScale.toFixed(4)})\`);
      eyes.setAttribute('transform', \`translate(\${cx.toFixed(2)} \${cy.toFixed(2)})\`);
      blinks.forEach((b) => b.setAttribute('transform', \`scale(1 \${blinkScale.toFixed(3)})\`));
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
})();
</script>`
  }

  if (format === 'jsx' || format === 'tsx') {
    const isTs = format === 'tsx'
    const svg = svgMarkup(geo, 'react')
    const typeDecl = isTs
      ? `\ninterface BloubBotProps {\n  size?: number;\n  follow?: boolean;\n  autoBlink?: boolean;\n  idleBreath?: boolean;\n  className?: string;\n}\n`
      : ''
    const propsSig = isTs
      ? `{\n  size = 240,\n  follow = ${follow},\n  autoBlink = ${blink},\n  idleBreath = ${breath},\n  className = '',\n}: BloubBotProps`
      : `{\n  size = 240,\n  follow = ${follow},\n  autoBlink = ${blink},\n  idleBreath = ${breath},\n  className = '',\n}`
    const refGenericSvg = isTs ? '<SVGSVGElement | null>' : ''
    const refGenericG = isTs ? '<SVGGElement | null>' : ''
    const refGenericBlink = isTs ? '<SVGGElement[]>' : ''
    const evType = isTs ? ': PointerEvent' : ''

    return `import { useEffect, useId, useRef } from 'react';
${typeDecl}
export function BloubBot(${propsSig}) {
  const maskId = useId();
  const svgRef = useRef${refGenericSvg}(null);
  const eyesRef = useRef${refGenericG}(null);
  const bodyRef = useRef${refGenericG}(null);
  const blinkRefs = useRef${refGenericBlink}([]);

  useEffect(() => {
    let raf = 0;
    let tx = 0, ty = 0, cx = 0, cy = 0, lastBlink = performance.now();

    const onMove = (e${evType}) => {
      if (!follow || !svgRef.current) return;
      const r = svgRef.current.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / Math.max(r.width, 220);
      const dy = (e.clientY - (r.top + r.height / 2)) / Math.max(r.height, 220);
      tx = Math.max(-1, Math.min(1, dx)) * 14;
      ty = Math.max(-1, Math.min(1, dy)) * 11;
    };

    if (follow) window.addEventListener('pointermove', onMove, { passive: true });

    const tick = (now${isTs ? ': number' : ''}) => {
      cx += (tx - cx) * 0.14;
      cy += (ty - cy) * 0.14;
      if (autoBlink && now - lastBlink > 3400) lastBlink = now;
      const bt = now - lastBlink;
      const blinkScale = autoBlink && bt < 160 ? Math.max(0.08, Math.abs(bt / 80 - 1)) : 1;
      const breathScale = idleBreath ? 1 + Math.sin(now * 0.0022) * 0.014 : 1;
      bodyRef.current?.setAttribute('transform', \`scale(1 \${breathScale.toFixed(4)})\`);
      eyesRef.current?.setAttribute('transform', \`translate(\${cx.toFixed(2)} \${cy.toFixed(2)})\`);
      blinkRefs.current.forEach((b) =>
        b?.setAttribute('transform', \`scale(1 \${blinkScale.toFixed(3)})\`)
      );
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
    };
  }, [follow, autoBlink, idleBreath]);

  return (
    <div className="inline-flex items-center justify-center">
      ${svg}
    </div>
  );
}`
  }

  // vue
  const svg = svgMarkup(geo, 'vue')
  return `<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';

const props = withDefaults(
  defineProps<{
    size?: number;
    follow?: boolean;
    autoBlink?: boolean;
    idleBreath?: boolean;
  }>(),
  {
    size: 240,
    follow: ${follow},
    autoBlink: ${blink},
    idleBreath: ${breath},
  }
);

const maskId = \`bloub-\${Math.random().toString(36).slice(2, 8)}\`;
const svgRef = ref<SVGSVGElement | null>(null);
const eyesRef = ref<SVGGElement | null>(null);
const bodyRef = ref<SVGGElement | null>(null);
const blinkRefs = ref<SVGGElement[]>([]);
let raf = 0;

onMounted(() => {
  let tx = 0, ty = 0, cx = 0, cy = 0, lastBlink = performance.now();

  const onMove = (e: PointerEvent) => {
    if (!props.follow || !svgRef.current) return;
    const r = svgRef.current.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) / Math.max(r.width, 220);
    const dy = (e.clientY - (r.top + r.height / 2)) / Math.max(r.height, 220);
    tx = Math.max(-1, Math.min(1, dx)) * 14;
    ty = Math.max(-1, Math.min(1, dy)) * 11;
  };

  if (props.follow) window.addEventListener('pointermove', onMove, { passive: true });

  const tick = (now: number) => {
    cx += (tx - cx) * 0.14;
    cy += (ty - cy) * 0.14;
    if (props.autoBlink && now - lastBlink > 3400) lastBlink = now;
    const bt = now - lastBlink;
    const blinkScale = props.autoBlink && bt < 160 ? Math.max(0.08, Math.abs(bt / 80 - 1)) : 1;
    const breathScale = props.idleBreath ? 1 + Math.sin(now * 0.0022) * 0.014 : 1;
    bodyRef.value?.setAttribute('transform', \`scale(1 \${breathScale.toFixed(4)})\`);
    eyesRef.value?.setAttribute('transform', \`translate(\${cx.toFixed(2)} \${cy.toFixed(2)})\`);
    for (const b of blinkRefs.value) {
      b.setAttribute('transform', \`scale(1 \${blinkScale.toFixed(3)})\`);
    }
    raf = requestAnimationFrame(tick);
  };

  raf = requestAnimationFrame(tick);
  onBeforeUnmount(() => {
    cancelAnimationFrame(raf);
    window.removeEventListener('pointermove', onMove);
  });
});
</script>

<template>
  <div class="inline-flex items-center justify-center">
    ${svg}
  </div>
</template>`
}
