import { BotEngine } from '@/bot/engine'
import type { Anim3dId } from '@/bot/animations3d'
import { EXPRESSION_BY_ID } from '@/bot/expressions'
import { DEFAULT_DEPTH, type MaterialId } from '@/bot/materials'
import { DEFAULT_EYE_COLOR, getShapeRadii, resolveColor } from '@/bot/skins'
import { buildStudio3dDefinition, moodForExpression } from '@/bot/studio3dAdapter'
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
  const def = buildStudio3dDefinition({
    id: opts.shape,
    name: opts.shape,
    bodyPath: geo.frame.bodyPath,
    eyeScale: opts.eyeScale
  })
  const defJson = JSON.stringify(def, null, 2)
  const depth = opts.depth ?? DEFAULT_DEPTH
  const yaw = +(opts.yaw ?? 0).toFixed(3)
  const pitch = +(opts.pitch ?? 0).toFixed(3)
  const mood = moodForExpression(opts.expression)
  const eyeColor = geo.eyeFill ?? '#151515'
  const isGlass = opts.material === 'glass'
  const isFluffy = opts.material === 'fluffy'
  const matImport = isGlass
    ? `import { glass } from 'open-bot-avatar/materials/glass'`
    : isFluffy
      ? `import { fluffy } from 'open-bot-avatar/materials/fluffy'`
      : ''
  const matValue = isGlass ? 'glass' : isFluffy ? 'fluffy' : "'flat'"
  const viewLine = yaw !== 0 || pitch !== 0 ? `\n      view: { yaw: ${yaw}, pitch: ${pitch} },` : ''
  const animComment = opts.anim3d ? `\n// 3D Animation preset: ${opts.anim3d}` : ''
  const animLoop = (indent: string, hostExpr: string, cleanup = false) => {
    if (!opts.anim3d) return ''
    const body = anim3dSampleBody(opts.anim3d, yaw, pitch)
      .split('\n')
      .map((line) => `${indent}  ${line}`)
      .join('\n')
    return `\n${indent}const samplePose = (t) => {\n${body}\n${indent}};\n${indent}let raf = 0;\n${indent}const start = performance.now();\n${indent}const tick = (now) => {\n${indent}  const pose = samplePose((now - start) / 1000);\n${indent}  avatar.update({\n${indent}    view: { yaw: pose.yaw, pitch: pose.pitch },\n${indent}    state: pose.state,\n${indent}    mood: pose.mood,${opts.followCursor ? '' : '\n' + indent + '    ...(pose.gaze ? { gaze: pose.gaze } : {}),'} \n${indent}  });\n${indent}  if (${hostExpr}) ${hostExpr}.style.transform = \`translateY(\${pose.y.toFixed(1)}px) scale(\${pose.scale.toFixed(4)}) rotate(\${pose.roll.toFixed(2)}deg)\`;\n${indent}  raf = requestAnimationFrame(tick);\n${indent}};\n${indent}raf = requestAnimationFrame(tick);${cleanup ? `\n${indent}return () => { cancelAnimationFrame(raf); avatar.destroy(); };` : ''}`
  }

  if (format === 'html') {
    const cdnMat = isGlass ? '/materials/glass' : isFluffy ? '/materials/fluffy' : ''
    const matExpr = isGlass ? 'glass' : isFluffy ? 'fluffy' : "'flat'"
    return `<!-- Install: npm install open-bot-avatar (or use an import map / bundler) -->
<div id="bot-avatar" class="inline-block size-60"></div>

<script type="module">
  import { mountAvatar } from 'https://esm.sh/open-bot-avatar/dom';${cdnMat ? `\n  import { ${matExpr} } from 'https://esm.sh/open-bot-avatar${cdnMat}';` : ''}

  const definition = ${defJson};
  const host = document.querySelector('#bot-avatar');

  const avatar = mountAvatar(host, {
    definition,
    color: '${geo.bodyFill}',
    eyeColor: '${eyeColor}',
    depth: ${depth},${viewLine ? `\n    view: { yaw: ${yaw}, pitch: ${pitch} },` : ''}
    material: ${matExpr},
    mood: '${mood}',
    followPointer: ${opts.followCursor},
    reducedMotion: ${!opts.idleBreath && !opts.autoBlink},
  });${animLoop('  ', 'host')}
</script>`
  }

  if (format === 'jsx' || format === 'tsx') {
    const isTs = format === 'tsx'
    const propsType = isTs
      ? `: { size?: number; className?: string }`
      : ''
    const refType = isTs ? `<HTMLDivElement>(null)` : `(null)`
    return `// Install: pnpm add open-bot-avatar${animComment}
import { useEffect, useRef } from 'react';
import { mountAvatar } from 'open-bot-avatar/dom';${matImport ? `\n${matImport};` : ''}

const DEFINITION = ${defJson};

export function BloubBot({ size = 240, className = '' }${propsType}) {
  const hostRef = useRef${refType};

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const avatar = mountAvatar(el, {
      definition: DEFINITION,
      color: '${geo.bodyFill}',
      eyeColor: '${eyeColor}',
      depth: ${depth},${viewLine}
      material: ${matValue},
      mood: '${mood}',
      followPointer: ${opts.followCursor},
      reducedMotion: ${!opts.idleBreath && !opts.autoBlink},
    });${opts.anim3d ? animLoop('    ', 'el', true).replace('(t) =>', isTs ? '(t: number) =>' : '(t) =>').replace('(now) =>', isTs ? '(now: number) =>' : '(now) =>') : '\n    return () => avatar.destroy();'}
  }, []);

  return (
    <div
      ref={hostRef}
      className={\`inline-block select-none \${className}\`}
      style={{ width: size, height: size }}
    />
  );
}`
  }

  return `<!-- Install: pnpm add open-bot-avatar -->
<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { mountAvatar, type MountedAvatar } from 'open-bot-avatar/dom';${matImport ? `\n${matImport};` : ''}

const props = withDefaults(defineProps<{ size?: number }>(), { size: 240 });
const hostRef = ref<HTMLDivElement | null>(null);
let avatar: MountedAvatar | null = null;
let raf = 0;

const DEFINITION = ${defJson};

onMounted(() => {
  if (!hostRef.value) return;
  avatar = mountAvatar(hostRef.value, {
    definition: DEFINITION,
    color: '${geo.bodyFill}',
    eyeColor: '${eyeColor}',
    depth: ${depth},${viewLine ? `\n    view: { yaw: ${yaw}, pitch: ${pitch} },` : ''}
    material: ${matValue},
    mood: '${mood}',
    followPointer: ${opts.followCursor},
    reducedMotion: ${!opts.idleBreath && !opts.autoBlink},
  });${opts.anim3d ? animLoop('  ', 'hostRef.value').replace('let raf = 0;\n  ', '').replace('(t) =>', '(t: number) =>').replace('(now) =>', '(now: number) =>').replace(/avatar\./g, 'avatar?.') : ''}
});

onBeforeUnmount(() => {
  cancelAnimationFrame(raf);
  avatar?.destroy();
});
</script>

<template>
  <div
    ref="hostRef"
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
