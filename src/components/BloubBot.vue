<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, triggerRef, watch } from 'vue'
import { NOTIF_BLUE } from '@/bot/decor'
import { sampleAnim3d, type Anim3dId } from '@/bot/animations3d'
import { BotEngine, type BotFrame } from '@/bot/engine'
import { DEFAULT_DEPTH, DEFAULT_MATERIAL, type MaterialId } from '@/bot/materials'
import {
  buildStudio3dDefinition,
  mountCanvas,
  releaseCanvas,
  renderStudio3dToSurface,
  type CanvasSurface
} from '@/bot/studio3dAdapter'
import { clamp, easings } from '@/bot/math'
import { t } from '@/i18n'
import { lookTarget, TURN_TIME, type GazeScript } from '@/ui/gaze'
import {
  DEFAULT_EXPRESSION,
  EXPRESSION_BY_ID
} from '@/bot/expressions'
import {
  DEFAULT_COLOR,
  DEFAULT_EYE_COLOR,
  DEFAULT_SHAPE,
  getShapeRadii,
  mixHex,
  resolveColor
} from '@/bot/skins'
import { blockAt, defaultCycle, offsetOf, type Block } from '@/bot/cycles'
import { DEMI_VIEWBOX, RAYON } from '@/bot/repere'
import { STATE_BY_ID, type StateId } from '@/bot/states'

const props = withDefaults(
  defineProps<{
    size?: number
    /** identifiant de forme du personnalisateur */
    shape?: string
    /** incremente pour rafraichir une forme personnalisee modifiee */
    shapeVersion?: number
    /** identifiant de couleur du personnalisateur */
    color?: string
    /** identifiant ou hex de couleur des yeux */
    eyeColor?: string
    /** facteur de taille des yeux (1 = defaut) */
    eyeScale?: number
    /** identifiant d'expression de repos du personnalisateur */
    expression?: string
    /** finition de surface (flat, 3d, glass, fluffy) */
    material?: MaterialId
    /** profondeur 3D (0 a 14) pour les materiaux 3d, glass et fluffy */
    depth?: number
    /** rotation 3D horizontale (radians) */
    yaw?: number
    /** rotation 3D verticale (radians) */
    pitch?: number
    /** autoriser la rotation 3D par glisser sur le bot */
    interactive3d?: boolean
    /** preset d'animation 3D actif (turntable, thinking3d, etc.) */
    anim3d?: Anim3dId | null
    /** lecture de l'animation 3D */
    anim3dPlaying?: boolean
    /** vitesse de lecture 3D (1 = normal) */
    anim3dSpeed?: number
    /** couleur du fond, utilisee pour la brume de profondeur des particules */
    paper?: string
    /**
     * Fige le rendu a cette date (en secondes depuis le debut de l'etat).
     * Le moteur etant une fonction pure du temps, on obtient une image
     * reproductible au pixel pres, sans boucle d'animation : utile pour une
     * planche d'etats, une vignette de personnalisateur ou un test.
     */
    frozenAt?: number
    /**
     * Montage joue par le lecteur : une suite d'etats, chacun tenu la duree de
     * son bloc. Par defaut, le cycle releve sur la video.
     */
    cycle?: Block[]
    /**
     * Le regard suit le pointeur. Hors de portee des vignettes figees, qui n'ont
     * pas de boucle d'animation : les brancher reveillerait autant de boucles
     * qu'il y a de cases.
     */
    follow?: boolean
    /** true = suivi centre dans toutes les directions (sans biais vers la gauche) */
    followCenter?: boolean
    /**
     * Regard scripte de l'arrivee : evalue a chaque image avec le temps ecoule
     * depuis qu'il a ete pose. Independant de `follow`, qui vise le pointeur —
     * ici c'est le script qui decide de tout, y compris de sa duree.
     */
    gaze?: GazeScript | null
  }>(),
  {
    size: 320,
    shape: DEFAULT_SHAPE,
    shapeVersion: 0,
    color: DEFAULT_COLOR,
    eyeColor: DEFAULT_EYE_COLOR,
    eyeScale: 1,
    expression: DEFAULT_EXPRESSION,
    material: DEFAULT_MATERIAL,
    depth: DEFAULT_DEPTH,
    yaw: 0,
    pitch: 0,
    interactive3d: false,
    anim3d: null,
    anim3dPlaying: true,
    anim3dSpeed: 1,
    paper: '#f9f9f9',
    frozenAt: undefined,
    cycle: () => defaultCycle().blocks,
    follow: false,
    followCenter: false,
    gaze: null
  }
)

/**
 * Le curseur de lecture est un **index de bloc**, pas un etat : un montage peut
 * jouer deux fois le meme etat, et il faut alors savoir dans lequel des deux on
 * se trouve. `state` suit le bloc courant — c'est une sortie, l'exterieur pilote
 * la lecture par `block`.
 */
const block = defineModel<number>('block', { default: 0 })
const state = defineModel<StateId>('state', { default: 'idle' })
const playing = defineModel<boolean>('playing', { default: false })
/** Temps ecoule dans le bloc courant, pour la tete de lecture de la timeline. */
const elapsed = defineModel<number>('elapsed', { default: 0 })

const emit = defineEmits<{
  'update:yaw': [value: number]
  'update:pitch': [value: number]
}>()

// Le repere vient de `src/bot/` : c'est lui qui definit ce que le moteur rend, le
// composant n'en est qu'un client. Les noms courts restent, ils sont partout dans le
// gabarit.
const R = RAYON
const VB = DEMI_VIEWBOX

const shapeRadii = computed(() => {
  void props.shapeVersion
  return getShapeRadii(props.shape)
})
const ink = computed(() => resolveColor(props.color))
const eyeFill = computed(() =>
  props.eyeColor && props.eyeColor !== DEFAULT_EYE_COLOR
    ? resolveColor(props.eyeColor, props.paper)
    : props.paper
)
const expression = computed(() => EXPRESSION_BY_ID.get(props.expression) ?? null)

const engine = new BotEngine(
  R,
  state.value,
  shapeRadii.value,
  expression.value,
  props.eyeScale
)
const frame = shallowRef<BotFrame>(engine.sample(props.frozenAt ?? 0))
const uid = Math.random().toString(36).slice(2, 8)
const maskId = `bot-mask-${uid}`

let raf = 0
let nextAt = Infinity
let last = 0
let clock = 0
/** Date d'horloge a laquelle le bloc courant a commence. */
let blockStart = 0

/**
 * Pose le bloc `i` : etat, moteur, et date de fin. Appele aussi bien par la
 * boucle que par le watcher, d'ou l'absence d'effet de bord sur `block` — c'est
 * l'appelant qui decide s'il deplace le curseur.
 */
function shapeForBlock(b: Block) {
  return (b.shape ? getShapeRadii(b.shape) : null) ?? shapeRadii.value
}

function apply(i: number, from = 0) {
  const b = props.cycle[i]
  if (!b) {
    nextAt = Infinity
    return
  }
  blockStart = clock - from
  elapsed.value = from
  state.value = b.state
  engine.setShape(shapeForBlock(b), clock)
  engine.setState(b.state, clock)
  nextAt = playing.value ? blockStart + b.duration : Infinity
}

/** Deplace le curseur et recale le moteur dans la foulee, sans passer par le watcher. */
function goToBlock(i: number) {
  block.value = i
  apply(i)
}

/**
 * Deplacement de la tete de lecture depuis la timeline : on tombe au milieu d'un
 * bloc, pas a son debut. L'offset transite par une variable plutot que par un
 * appel direct a `apply` : changer `block` declenchera le watcher, qui doit
 * poser la meme date que nous — sinon il remettrait le bloc a zero juste apres.
 */
let pendingOffset = 0

function seek(index: number, offset = 0) {
  if (block.value === index) {
    apply(index, offset)
    return
  }
  pendingOffset = offset
  block.value = index
}

/**
 * Rend le MONTAGE a la date absolue `t`, sans horloge. C'est ce qui permet de
 * capturer un cycle entier hors ecran, image par image et plus vite que le temps
 * reel.
 *
 * Pourquoi une methode a part, et pas `frozenAt` : `frozenAt` fige le temps DANS
 * l'etat courant, il ne parcourt pas les blocs. Et passer par `seek` ne suffirait
 * pas — `apply` cale le moteur sur `clock`, qui n'avance que dans la boucle et
 * reste donc a zero en mode fige. Tous les changements d'etat s'enregistreraient
 * a l'instant 0, et les fondus aux jointures de blocs seraient faux.
 *
 * D'ou le `setState` a l'offset ABSOLU du bloc : le moteur date ainsi la
 * transition la ou elle a vraiment lieu dans le cycle, et `sample(t)` retombe sur
 * la meme image que la lecture temps reel aurait produite.
 */
let dernierBloc = -1

function rendAt(t: number) {
  const blocs = props.cycle
  if (!blocs.length) return
  const { index } = blockAt(blocs, t)
  if (index !== dernierBloc) {
    const b = blocs[index]!
    state.value = b.state
    /*
     * Un RETOUR EN ARRIERE repart sans historique, la ou une avancee normale garde l'etat
     * quitte pour le fondre. Sans cette distinction, rejouer l'image 0 apres une passe
     * complete datait le premier etat a l'instant 0 avec le DERNIER en etat precedent, et
     * rendait donc la pose de celui-la : l'export GIF, qui fait deux passes, s'ouvrait sur
     * une boule sans yeux. Le lecteur est ainsi idempotent, et une passe peut etre rejouee
     * autant de fois qu'on veut.
     */
    if (index < dernierBloc) engine.reset(b.state, offsetOf(blocs, index))
    else engine.setState(b.state, offsetOf(blocs, index))
    engine.setShape(shapeForBlock(b), offsetOf(blocs, index))
    dernierBloc = index
  }
  frame.value = engine.sample(t)
  triggerRef(frame)
  syncStudio3d(t)
}

defineExpose({
  seek,
  rendAt,
  getSvg: () => svg.value,
  getCanvas: () => surface?.canvas ?? null,
  capturePngCanvas
})

/* ------------------------------------------------------- regard qui suit */

const svg = ref<SVGSVGElement | null>(null)
const studioHost = ref<HTMLDivElement | null>(null)
const useStudio3d = computed(() => props.material !== 'flat')
let surface: CanvasSurface | null = null
let mountedSurfaceKey = ''
let lastGaze: { x: number; y: number; weight: number } | undefined
let anim3dClock = 0
let lastStudioPaintMs = 0
const anim3dTime = ref(0)
const anim3dYaw = ref(0)

const scanScreens = computed(() => {
  const t = anim3dTime.value
  const yaw = anim3dYaw.value
  const activeIdx = yaw < -0.22 ? 0 : yaw > 0.22 ? 2 : 1
  return [
    { x: -136, y: 48, tilt: -6, active: activeIdx === 0 },
    { x: -36, y: 62, tilt: 0, active: activeIdx === 1 },
    { x: 64, y: 48, tilt: 6, active: activeIdx === 2 }
  ].map((s, idx) => ({
    ...s,
    w1: 24 + Math.round((Math.sin(t * 3.1 + idx * 1.7) * 0.5 + 0.5) * 28),
    w2: 20 + Math.round((Math.sin(t * 4.3 + idx * 2.4 + 1) * 0.5 + 0.5) * 32),
    w3: 16 + Math.round((Math.sin(t * 2.7 + idx * 3.1 + 2) * 0.5 + 0.5) * 36)
  }))
})

const listenBars = computed(() => {
  const t = anim3dTime.value
  return [0, 1, 2, 3, 4].map((i) => {
    const h = 10 + Math.round((Math.sin(t * 7.5 + i * 1.15) * 0.5 + 0.5) * 24)
    return { x: 86 + i * 10, y: -h / 2, h }
  })
})

function teardownStudio3d() {
  if (surface) {
    releaseCanvas(surface)
    surface = null
  }
  mountedSurfaceKey = ''
  if (studioHost.value) {
    studioHost.value.style.transform = ''
    studioHost.value.replaceChildren()
  }
}

function syncStudio3d(timeOverride?: number) {
  if (!useStudio3d.value || !studioHost.value) {
    teardownStudio3d()
    return
  }
  const f = frame.value
  if (!f.bodyPath || f.bodyAlpha <= 0.001) {
    if (surface) surface.canvas.style.opacity = '0'
    return
  }

  const def = buildStudio3dDefinition({
    id: props.shape,
    name: props.shape,
    bodyPath: f.bodyPath,
    eyeScale: props.eyeScale
  })
  const surfaceKey = `${def.id}|${def.body.path}|${def.eyes.scale}|${props.depth}`
  if (!surface || mountedSurfaceKey !== surfaceKey) {
    if (surface) releaseCanvas(surface)
    surface = mountCanvas(studioHost.value, surfaceKey, def, props.depth)
    mountedSurfaceKey = surfaceKey
  }

  surface.canvas.style.opacity = String(f.bodyAlpha)
  const sampleTime = timeOverride ?? (props.frozenAt !== undefined ? props.frozenAt : clock)
  if (props.frozenAt !== undefined && props.anim3d) {
    anim3dClock = props.frozenAt * props.anim3dSpeed
  }
  const pose3d = props.anim3d ? sampleAnim3d(props.anim3d, anim3dClock) : null
  if (pose3d && (props.anim3d === 'scan3d' || props.anim3d === 'listening3d')) {
    anim3dTime.value = anim3dClock
    anim3dYaw.value = pose3d.yaw
  }
  if (pose3d) {
    studioHost.value.style.transform = `translateY(${pose3d.offsetY.toFixed(1)}px) scale(${pose3d.scale.toFixed(4)}) rotate(${pose3d.rollDeg.toFixed(2)}deg)`
  } else {
    studioHost.value.style.transform = ''
  }

  renderStudio3dToSurface(surface, {
    definition: def,
    size: props.size,
    color: ink.value,
    eyeColor: eyeFill.value,
    material: props.material,
    depth: props.depth,
    yaw: pose3d ? props.yaw + pose3d.yaw : props.yaw,
    pitch: pose3d ? clamp(props.pitch + pose3d.pitch, -0.9, 0.9) : props.pitch,
    time: sampleTime,
    expression: props.expression,
    pupilEyes: f.eyes,
    studioState: pose3d?.studioState,
    studioMood: pose3d?.mood,
    stateAge: pose3d ? anim3dClock : undefined,
    gaze: lastGaze ?? pose3d?.gaze
  })
}

/**
 * Renders the current 3D/glass/fluffy avatar into a dedicated `taille × taille`
 * canvas for crisp, properly aligned PNG exports regardless of live DOM state.
 */
function capturePngCanvas(taille: number): HTMLCanvasElement | null {
  if (!useStudio3d.value) return null
  const f = frame.value
  if (!f.bodyPath || f.bodyAlpha <= 0.001) return null

  const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1
  const renderSize = taille / dpr
  const def = buildStudio3dDefinition({
    id: props.shape,
    name: props.shape,
    bodyPath: f.bodyPath,
    eyeScale: props.eyeScale
  })
  const tempHost = document.createElement('div')
  const exportSurface = mountCanvas(tempHost, `png-export|${def.id}|${props.depth}`, def, props.depth)

  try {
    const sampleTime = props.frozenAt !== undefined ? props.frozenAt : clock
    const pose3d = props.anim3d ? sampleAnim3d(props.anim3d, anim3dClock) : null

    renderStudio3dToSurface(exportSurface, {
      definition: def,
      size: renderSize,
      color: ink.value,
      eyeColor: eyeFill.value,
      material: props.material,
      depth: props.depth,
      yaw: pose3d ? props.yaw + pose3d.yaw : props.yaw,
      pitch: pose3d ? clamp(props.pitch + pose3d.pitch, -0.9, 0.9) : props.pitch,
      time: sampleTime,
      expression: props.expression,
      pupilEyes: f.eyes,
      studioState: pose3d?.studioState,
      studioMood: pose3d?.mood,
      stateAge: pose3d ? anim3dClock : undefined,
      gaze: lastGaze ?? pose3d?.gaze
    })

    if (exportSurface.canvas.width <= 0 || exportSurface.canvas.height <= 0) return null

    const out = document.createElement('canvas')
    out.width = taille
    out.height = taille
    const outCtx = out.getContext('2d')
    if (!outCtx) return null

    outCtx.save()
    outCtx.globalAlpha = f.bodyAlpha
    if (pose3d) {
      const offsetPx = (pose3d.offsetY / Math.max(1, props.size)) * taille
      outCtx.translate(taille / 2, taille / 2 + offsetPx)
      outCtx.rotate((pose3d.rollDeg * Math.PI) / 180)
      outCtx.scale(pose3d.scale, pose3d.scale)
      outCtx.translate(-taille / 2, -taille / 2)
    }
    outCtx.drawImage(
      exportSurface.canvas,
      exportSurface.left,
      exportSurface.top,
      exportSurface.canvas.width,
      exportSurface.canvas.height
    )
    outCtx.restore()
    return out
  } finally {
    releaseCanvas(exportSurface)
  }
}

let dragState: { id: number; x: number; y: number; yaw: number; pitch: number } | null = null

function onDragStart(e: PointerEvent) {
  if (!props.interactive3d || !useStudio3d.value) return
  if (e.button !== 0) return
  dragState = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw: props.yaw, pitch: props.pitch }
  ;(e.currentTarget as HTMLElement | null)?.setPointerCapture?.(e.pointerId)
}

function onDragMove(e: PointerEvent) {
  if (!dragState || dragState.id !== e.pointerId) return
  const dyaw = (e.clientX - dragState.x) * 0.011
  const dpitch = (e.clientY - dragState.y) * 0.009
  emit('update:yaw', dragState.yaw + dyaw)
  emit('update:pitch', clamp(dragState.pitch - dpitch, -0.9, 0.9))
}

function onDragEnd(e: PointerEvent) {
  if (!dragState || dragState.id !== e.pointerId) return
  ;(e.currentTarget as HTMLElement | null)?.releasePointerCapture?.(e.pointerId)
  dragState = null
  emit('update:yaw', Math.atan2(Math.sin(props.yaw), Math.cos(props.yaw)))
}

function onDragReset() {
  if (!props.interactive3d || !useStudio3d.value) return
  emit('update:yaw', 0)
  emit('update:pitch', 0)
}

/** Derniere position connue du pointeur, en coordonnees client. */
let pointer: { x: number; y: number } | null = null
/** true = une cible est posee sur le moteur, donc il y a de quoi relacher. */
let aiming = false
/** Date d'horloge a laquelle le demi-tour a commence. */
let turnSince = 0

function onPointerMove(event: PointerEvent) {
  // Le tactile n'a pas de curseur qui traine : un doigt leve laisserait le
  // regard fige sur le dernier point touche, ce qui se lit comme un bug.
  if (event.pointerType === 'touch') return
  pointer = { x: event.clientX, y: event.clientY }
}

function onPointerLeave() {
  pointer = null
}

function release() {
  if (!aiming) return
  // meme duree qu'a l'aller : la tete revient pendant que la boule redescend
  engine.setLook(null, clock, TURN_TIME)
  lastGaze = undefined
  aiming = false
}

/**
 * Vise le pointeur. Ne fait que la part DOM du travail — mesurer ou est la boule
 * et ou est le curseur — la regle de regard elle-meme etant dans `@/ui/gaze`.
 *
 * Le rectangle est relu a chaque image plutot que memorise : l'avatar glisse et
 * grandit pendant la transition de vue, un centre garde en cache ferait viser a
 * cote pendant tout le mouvement. La normalisation se fait sur la demi-fenetre et
 * non sur la taille de l'avatar : le regard doit saturer quand le curseur atteint
 * le bord de l'ecran, quelle que soit la place que la boule occupe.
 */
function aim() {
  // Le regard ne se pilote que sur les etats a VISAGE DE REPOS. Ailleurs la pose
  // du regard EST l'animation relevee — l'orbite, par laquelle s'ouvre la vue,
  // fait deja filer les yeux autour de la sphere — et s'y superposer la
  // brouillerait.
  if (!STATE_BY_ID.get(state.value)?.baseFace) {
    release()
    return
  }
  const box = svg.value?.getBoundingClientRect()
  /*
   * Une boite sans surface : il n'y a rien a viser, et surtout la normalisation
   * ci-dessous deviendrait `0 / 0`, donc `NaN`. Or le moteur GARDE la derniere
   * cible : un seul NaN pose une fois y reste pour toujours, et le bot ne se
   * repose plus jamais. Ca arrive pour de vrai quand le volet du navigateur est
   * masque — `getBoundingClientRect` rend alors des zeros.
   */
  if (!box || box.width === 0 || box.height === 0) return
  // le tour part a l'entree dans la vue, en meme temps que les anneaux
  if (!aiming) turnSince = clock
  const demiLargeur = Math.max(1, window.innerWidth / 2)
  const demiHauteur = Math.max(1, window.innerHeight / 2)
  const nx = pointer ? clamp((pointer.x - (box.left + box.width / 2)) / demiLargeur, -1, 1) : 0
  const ny = pointer ? clamp((pointer.y - (box.top + box.height / 2)) / demiHauteur, -1, 1) : 0
  lastGaze = pointer ? { x: nx, y: ny, weight: 1 } : undefined
  engine.setLook(
    lookTarget({
      nx,
      ny,
      tour: easings.easeOutQuint(clamp((clock - turnSince) / TURN_TIME)),
      pointer: pointer !== null,
      centered: props.followCenter
    }),
    clock
  )
  aiming = true
}

/* ------------------------------------------------- regard d'arrivee */

/** Date d'horloge a laquelle le script de regard a ete pose. */
let gazeSince = 0
/** true = un script tourne, donc il y a de quoi relacher. */
let scripted = false

/**
 * Rattrapage court, la ou le suivi du pointeur prend celui du moteur : le script
 * EST l'animation, et laisser le moteur en lisser une seconde par-dessus
 * retarderait son depart d'un quart de seconde — un script qui commence par
 * regarder au loin verrait ses yeux partir de la pose, y revenir, puis repartir.
 *
 * Non nul quand meme : a zero, `lookAtTime` divise zero par zero a l'image ou la
 * cible est posee, et un `NaN` s'installe dans le moteur pour de bon.
 */
const SCRIPT_MORPH = 1 / 60

/**
 * Le script decide de tout, y compris de sa duree : on ne fait que lui donner le
 * temps ecoule. La regle elle-meme est dans `@/ui/gaze`, comme celle du suivi.
 */
function scriptedGaze(run: GazeScript) {
  engine.setLook(run(clock - gazeSince), clock, SCRIPT_MORPH)
}

/**
 * Depart et relachement du script. `immediate` parce que la page s'ouvre DEJA en
 * arrivee — c'est meme son seul usage — et le relachement parce qu'un script
 * coupe avant sa fin (bloc raccourci, changement de vue) laisserait sinon les
 * yeux figes la ou il s'est arrete : le moteur GARDE la derniere cible.
 */
watch(
  () => props.gaze,
  (run) => {
    if (run) {
      gazeSince = clock
      scripted = true
      /*
       * Valeur de depart posee DATEE D'UN RATTRAPAGE PLUS TOT, pour qu'elle soit
       * deja pleinement appliquee a la premiere image.
       *
       * Sans ca, le moteur rend la premiere image avec le regard neutre et la
       * seconde avec celui du script : les yeux sautent d'un coup entre les deux.
       * Discret pour un script qui commence au repos, spectaculaire pour un qui
       * commence en regardant au loin — 127 px d'un coup sur une boule de 100 de
       * rayon, ce qui est exactement le defaut que ces scripts corrigent.
       */
      engine.setLook(run(0), clock - SCRIPT_MORPH, SCRIPT_MORPH)
      return
    }
    if (!scripted) return
    engine.setLook(null, clock)
    scripted = false
  },
  { immediate: true }
)

function tick(ms: number) {
  raf = requestAnimationFrame(tick)
  // Horloge de scene a delta borne : un onglet masque puis reaffiche reprend
  // sans sauter en avant (rAF est suspendu pendant ce temps-la).
  const dt = last ? Math.min((ms - last) / 1000, 0.064) : 0
  last = ms
  clock += dt
  if (props.anim3d && props.anim3dPlaying) {
    anim3dClock += dt * props.anim3dSpeed
  }

  // Le stop ne gele pas l'horloge : arrete, le bot continue de respirer et de
  // cligner. Seuls l'enchainement du montage et la tete de lecture sont
  // suspendus.
  if (playing.value) {
    if (clock >= nextAt && props.cycle.length) {
      goToBlock((block.value + 1) % props.cycle.length)
    } else {
      elapsed.value = clock - blockStart
    }
  }

  // Le suivi prime : les deux ecrivent la meme cible, et l'arrivee est terminee
  // bien avant qu'une vue a suivi ne s'ouvre.
  if (props.follow && !dragState) aim()
  else if (props.gaze && !dragState) scriptedGaze(props.gaze)

  frame.value = engine.sample(clock)
  if (!useStudio3d.value || props.material === '3d' || props.anim3d === 'scan3d' || props.anim3d === 'listening3d') {
    triggerRef(frame)
  }
  if (!useStudio3d.value) return
  // Throttle heavy WebGL2 shaders (glass / fluffy): ~30fps when animating/gazing, ~12fps when idle at rest
  const isHeavyShader = props.material === 'glass' || props.material === 'fluffy'
  const minInterval = !isHeavyShader
    ? 0
    : dragState !== null
      ? 0
      : props.anim3d || lastGaze
        ? 34
        : 85
  if (ms - lastStudioPaintMs >= minInterval) {
    lastStudioPaintMs = ms
    syncStudio3d(clock)
  }
}

/** Redessine sans la boucle : sert aux vignettes figees quand la forme change. */
function redrawFrozen() {
  if (props.frozenAt === undefined) return
  frame.value = engine.sample(props.frozenAt)
  triggerRef(frame)
  syncStudio3d(props.frozenAt)
}

// Curseur deplace de l'exterieur : clic sur un bloc de la timeline. Quand c'est
// `goToBlock` qui l'a bouge, `apply` est deja passe et repasse ici sans effet
// (setState sort si l'etat n'a pas change, la date de fin est la meme).
watch(block, (i) => {
  apply(i, pendingOffset)
  pendingOffset = 0
})

// Changement d'etat venu d'une prop : c'est le cas des vignettes figees, qui
// n'ont pas de curseur. En lecture, `apply` a deja fait le travail.
//
// Le garde n'est pas une optimisation, il corrompait une image a CHAQUE jointure
// de bloc a l'export : `rendAt` pose l'etat sur le moteur a son offset ABSOLU
// puis echantillonne a la bonne date, mais le watcher — dont la file est videe
// par le `nextTick` de l'export — repassait ensuite un `redrawFrozen()` non
// inerte (le lecteur hors ecran est monte avec `frozenAt: 0`). Or `sample(0)`
// juste apres un changement date a l'offset donne un ratio de melange nul, donc
// la pose de l'etat PRECEDENT : le point d'exclamation revenait au depart de sa
// course pendant une image, treize fois dans le montage par defaut.
watch(state, (id) => {
  // `rendAt` ou `apply` l'a deja applique, et a la bonne date
  if (engine.state === id) return
  engine.setState(id, clock)
  redrawFrozen()
})

// Reprise la ou la tete de lecture s'est arretee, pas au debut du bloc.
watch(playing, (on) => {
  if (on) apply(block.value, elapsed.value)
  else nextAt = Infinity
})

// Le montage a change sous nos pieds : bloc supprime, duree tiree, autre cycle
// choisi. On garde le curseur dans les bornes et on recale la date de fin sur
// la nouvelle duree — si le bloc a ete raccourci sous la position courante, la
// boucle passe au suivant des la frame suivante, ce qui est le comportement
// voulu.
watch(
  () => props.cycle,
  (blocks) => {
    if (!blocks.length) {
      nextAt = Infinity
      return
    }
    const i = Math.min(block.value, blocks.length - 1)
    if (i !== block.value) {
      goToBlock(i)
      return
    }
    nextAt = playing.value ? blockStart + blocks[i]!.duration : Infinity
  }
)

watch(shapeRadii, (radii) => {
  // on passe l'horloge : le moteur morphe vers la nouvelle forme au lieu de
  // l'appliquer d'un coup
  engine.setShape(radii, clock)
  redrawFrozen()
})

watch(expression, (expr) => {
  engine.setExpression(expr, clock)
  redrawFrozen()
})

watch(
  () => props.eyeScale,
  (scale) => {
    engine.setEyeScale(scale)
    redrawFrozen()
  }
)

/**
 * Deplacer `frozenAt` redessine. La prop ne servait qu'a poser une vignette une
 * fois pour toutes, donc personne ne la bougeait ; l'export anime, lui, avance
 * image par image sur une instance hors ecran. Sans ce watcher elle reste sur sa
 * premiere image et l'animation exportee ne bouge pas.
 */
watch(() => props.frozenAt, redrawFrozen)

watch(
  () => [props.material, props.depth, props.yaw, props.pitch, props.size, ink.value, eyeFill.value],
  () => {
    syncStudio3d()
  }
)

watch(
  () => props.anim3d,
  () => {
    anim3dClock = 0
    syncStudio3d()
  }
)

/**
 * L'ecoute du pointeur ne vit que le temps du suivi. `immediate` parce que la
 * vue peut s'ouvrir deja en mode suivi ; le garde sur `frozenAt` parce qu'une
 * vignette figee n'a pas de boucle pour consommer la cible, donc rien a ecouter.
 */
watch(
  () => props.follow && props.frozenAt === undefined,
  (on) => {
    if (on) {
      window.addEventListener('pointermove', onPointerMove)
      document.addEventListener('pointerleave', onPointerLeave)
      return
    }
    detach()
    release()
  },
  { immediate: true }
)

function detach() {
  window.removeEventListener('pointermove', onPointerMove)
  document.removeEventListener('pointerleave', onPointerLeave)
}

onMounted(() => {
  if (props.frozenAt !== undefined) {
    syncStudio3d(props.frozenAt)
    return
  }
  // le curseur peut arriver deja pose (URL, cycle relu du stockage)
  apply(block.value, elapsed.value)
  syncStudio3d(0)
  raf = requestAnimationFrame(tick)
})
onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  detach()
  teardownStudio3d()
})

/**
 * Un point est un simple disque, sauf quand l'etat fournit une forme (la
 * goutte du "!" penche) : le path est alors en unites de rayon de boule et
 * centre sur l'origine, donc on le pose avec translate/rotate/scale.
 *
 * La couleur suit celle du corps par defaut ; `depth` sert aux particules, qui
 * se fondent dans le fond a mesure qu'elles s'eloignent.
 */
function dotAttrs(dot: BotFrame['dots'][number]) {
  const fill =
    dot.color ?? (dot.depth === undefined ? ink.value : mixHex(props.paper, ink.value, dot.depth))
  const common = { fill, opacity: dot.opacity }
  return dot.d
    ? {
        ...common,
        d: dot.d,
        transform: `translate(${dot.x} ${dot.y}) rotate(${dot.rot ?? 0}) scale(${R})`
      }
    : { ...common, cx: dot.x, cy: dot.y, r: dot.r }
}
</script>

<template>
  <div
    class="relative inline-block select-none"
    :class="props.interactive3d && useStudio3d ? 'touch-none cursor-grab active:cursor-grabbing' : ''"
    :style="{ width: `${props.size}px`, height: `${props.size}px` }"
    @pointerdown="onDragStart"
    @pointermove="onDragMove"
    @pointerup="onDragEnd"
    @pointercancel="onDragEnd"
    @dblclick="onDragReset"
  >
    <div v-show="useStudio3d" ref="studioHost" class="pointer-events-none absolute inset-0" />
    <svg
      ref="svg"
      class="relative block"
      :class="useStudio3d ? 'pointer-events-none' : ''"
      :width="props.size"
      :height="props.size"
      :viewBox="`${-VB} ${-VB} ${VB * 2} ${VB * 2}`"
      role="img"
      :aria-label="t('app.botAria')"
    >
    <defs>
      <!--
        Les yeux sont de vrais trous perces dans le corps (comme sur x.ai), pas
        des formes blanches posees dessus : ils restent donc automatiquement
        rognes par la silhouette quand ils glissent vers le bord.
      -->
      <mask
        :id="maskId"
        maskUnits="userSpaceOnUse"
        :x="-VB"
        :y="-VB"
        :width="VB * 2"
        :height="VB * 2"
      >
        <path :d="frame.bodyPath" fill="#fff" />
        <path
          v-for="(eye, i) in frame.eyes"
          :key="i"
          :d="eye.d"
          :transform="eye.matrix"
          :opacity="eye.alpha"
          fill="#000"
        />
        <circle
          v-if="frame.notch"
          :cx="frame.notch.x"
          :cy="frame.notch.y"
          :r="frame.notch.r"
          fill="#000"
        />
      </mask>

      <linearGradient
        v-for="arc in frame.arcs"
        :id="`${uid}-${arc.id}`"
        :key="arc.id"
        gradientUnits="userSpaceOnUse"
        :x1="arc.grad.x1"
        :y1="arc.grad.y1"
        :x2="arc.grad.x2"
        :y2="arc.grad.y2"
      >
        <stop
          v-for="(c, i) in arc.grad.stops"
          :key="i"
          :offset="i / (arc.grad.stops.length - 1)"
          :stop-color="c"
        />
      </linearGradient>
    </defs>

    <!-- moitie arriere des orbites : dessinee avant le corps, donc occultee -->
    <g fill="none" stroke-linecap="round">
      <path
        v-for="arc in frame.arcs"
        :key="`b${arc.id}`"
        :d="arc.back"
        :stroke="`url(#${uid}-${arc.id})`"
        :stroke-width="arc.width"
        :opacity="arc.opacity"
      />
    </g>

    <!-- particules de l'eclatement : elles passent derriere le noyau -->
    <g v-if="frame.dotsBehind">
      <component
        :is="dot.d ? 'path' : 'circle'"
        v-for="(dot, i) in frame.dots"
        :key="`pb${i}`"
        v-bind="dotAttrs(dot)"
      />
    </g>

    <g v-if="!useStudio3d" :opacity="frame.bodyAlpha">
      <!--
        Fond opaque a la forme exacte du corps, sous le corps lui-meme.

        Les yeux sont des TROUS perces dans le corps, pas des formes blanches
        posees dessus : c'est ce qui les fait rogner tout seuls au bord de la
        silhouette, et ca ne change pas. Mais un trou laisse voir ce qui est
        dessine derriere — or la moitie arriere des anneaux et les particules de
        l'eclatement le sont justement, pour etre occultees par le corps. Sans ce
        fond, un anneau qui passe derriere la boule reapparait DANS les yeux.

        Rempli avec `paper` et non en blanc pur : c'est exactement ce que les yeux
        laissaient voir jusqu'ici, le fond de la page. Les mettre en blanc les
        rendrait plus clairs que le fond, ce qui se verrait sur une grande boule.
      -->
      <path :d="frame.bodyPath" :fill="eyeFill" />
      <g :mask="`url(#${maskId})`">
        <rect :x="-VB" :y="-VB" :width="VB * 2" :height="VB * 2" :fill="ink" />
      </g>
    </g>

    <g v-if="!frame.dotsBehind">
      <component
        :is="dot.d ? 'path' : 'circle'"
        v-for="(dot, i) in frame.dots"
        :key="`pf${i}`"
        v-bind="dotAttrs(dot)"
      />
    </g>

    <circle
      v-if="frame.notif"
      :cx="frame.notif.x"
      :cy="frame.notif.y"
      :r="frame.notif.r"
      :fill="NOTIF_BLUE"
    />

    <!-- moitie avant des orbites -->
    <g fill="none" stroke-linecap="round">
      <path
        v-for="arc in frame.arcs"
        :key="`f${arc.id}`"
        :d="arc.front"
        :stroke="`url(#${uid}-${arc.id})`"
        :stroke-width="arc.width"
        :opacity="arc.opacity"
      />
    </g>

    <!-- Radar Scan: 3 lightweight floating stat-data screens in front of the bot -->
    <g v-if="props.anim3d === 'scan3d'">
      <g
        v-for="(scr, idx) in scanScreens"
        :key="idx"
        :transform="`translate(${scr.x + 36} ${scr.y + 24}) rotate(${scr.tilt}) translate(-36 -24)`"
        :opacity="scr.active ? 1 : 0.6"
      >
        <rect
          width="72"
          height="48"
          rx="8"
          :fill="props.paper"
          fill-opacity="0.92"
          :stroke="scr.active ? NOTIF_BLUE : ink"
          :stroke-width="scr.active ? 2.4 : 1.2"
          :stroke-opacity="scr.active ? 0.95 : 0.25"
        />
        <circle cx="10" cy="10" r="2.4" :fill="scr.active ? NOTIF_BLUE : ink" opacity="0.85" />
        <rect x="17" y="8.5" width="26" height="3" rx="1.5" :fill="ink" opacity="0.28" />
        <rect x="8" y="18" :width="scr.w1" height="5" rx="2.5" :fill="NOTIF_BLUE" opacity="0.88" />
        <rect x="8" y="27" :width="scr.w2" height="5" rx="2.5" :fill="ink" opacity="0.5" />
        <rect x="8" y="36" :width="scr.w3" height="5" rx="2.5" :fill="NOTIF_BLUE" opacity="0.58" />
      </g>
    </g>

    <!-- Listening: pulsing audio equalizer bars beside the bot -->
    <g v-if="props.anim3d === 'listening3d'">
      <rect
        v-for="(bar, idx) in listenBars"
        :key="idx"
        :x="bar.x"
        :y="bar.y"
        width="5"
        :height="bar.h"
        rx="2.5"
        :fill="NOTIF_BLUE"
        :opacity="0.6 + (idx % 2) * 0.25"
      />
    </g>
  </svg>
  </div>
</template>
