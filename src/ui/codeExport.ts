import { BotEngine } from '@/bot/engine'
import { EXPRESSION_BY_ID } from '@/bot/expressions'
import { DEFAULT_EYE_COLOR, getShapeRadii, resolveColor } from '@/bot/skins'
import { DEMI_VIEWBOX, RAYON } from '@/bot/repere'

export type CodeFormat = 'html' | 'jsx' | 'tsx' | 'vue'

export interface CodeExportOptions {
  shape: string
  color: string
  eyeColor: string
  eyeScale: number
  expression: string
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

export function generateComponentCode(format: CodeFormat, opts: CodeExportOptions): string {
  const geo = sampleGeometry(opts)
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
