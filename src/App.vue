<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import AppTour from '@/components/AppTour.vue'
import BotTile from '@/components/BotTile.vue'
import Customizer from '@/components/Customizer.vue'
import BloubBot from '@/components/BloubBot.vue'
import ExportBar from '@/components/ExportBar.vue'
import CycleDialog from '@/components/CycleDialog.vue'
import CodeDialog from '@/components/CodeDialog.vue'
import CodeExportBar from '@/components/CodeExportBar.vue'
import ExportMascotDialog from '@/components/ExportMascotDialog.vue'
import GifDialog from '@/components/GifDialog.vue'
import Panel3DAnimations from '@/components/Panel3DAnimations.vue'
import PupilLogo from '@/components/PupilLogo.vue'
import ShapeDialog from '@/components/ShapeDialog.vue'
import ShapeImportDialog from '@/components/ShapeImportDialog.vue'
import Settings from '@/components/Settings.vue'
import SideRail, { type ViewId } from '@/components/SideRail.vue'
import Timeline from '@/components/Timeline.vue'
import { nomDeCycle, t } from '@/i18n'
import {
  copie,
  copieTexte,
  cycleVersGif,
  cycleVersMp4,
  svgAutonome,
  telecharge,
  versGifAnime,
  versPng,
  versSvgAnime
} from '@/ui/capture'
import {
  ACTION_BY_ID,
  ANIM_IMAGES,
  ANIM_PAS,
  CYCLE_TAILLE,
  FOND_GIF_DEFAUT,
  FORMAT_CYCLE_DEFAUT,
  GIF_IMAGES,
  GIF_PAS,
  BLANC,
  Abandon,
  couleurDeFond,
  cycleImages,
  cyclePas,
  nomFichier,
  type ActionId,
  type EtatExport,
  type FondGif,
  type FormatCycle
} from '@/ui/export'
import { HUMEURS } from '@/ui/gaze'
import { INTRO, INTRO_GAZE, POSE_AT, introDue } from '@/ui/intro'
import { generateComponentCode, type CodeFormat } from '@/ui/codeExport'
import { parseCustomShapes, syncCustomShapes } from '@/ui/imageShape'
import { ecris, lis, type NomStocke } from '@/ui/stockage'
import {
  blockAt,
  blocksWith,
  defaultCycle,
  makeBlock,
  parseCycles,
  totalDuration,
  type Cycle
} from '@/bot/cycles'
import { DEFAULT_EXPRESSION, EXPRESSION_BY_ID } from '@/bot/expressions'
import { ANIMATION_3D_BY_ID, DEFAULT_ANIM_3D, type Anim3dId } from '@/bot/animations3d'
import {
  DEFAULT_DEPTH,
  DEFAULT_MATERIAL,
  clampDepth,
  isValidMaterial,
  type MaterialId
} from '@/bot/materials'
import {
  DEFAULT_COLOR,
  DEFAULT_EYE_COLOR,
  DEFAULT_SHAPE,
  isKnownShape,
  isValidColor,
  isValidEyeColor,
  resolveColor,
  type CustomShape
} from '@/bot/skins'
import { POSES, SEQUENCE, STATE_BY_ID, STATES, type StateId } from '@/bot/states'

/**
 * L'URL pilote la vue : `#etat=orbit&stop` ouvre un etat precis sequence a
 * l'arret, `#planche` affiche la planche. On relit a chaque `hashchange` pour
 * que les boutons precedent/suivant du navigateur fonctionnent vraiment.
 */
function readHash() {
  const params = new URLSearchParams(location.hash.slice(1))
  const asked = params.get('etat') as StateId | null
  // on ne fait jamais confiance a l'URL : l'etat doit exister
  const known = STATES.some((s) => s.id === asked)
  return {
    state: known ? asked! : 'idle',
    named: known,
    playing: !params.has('stop'),
    gallery: params.has('planche'),
    // `#arrivee` : rejouer l'arrivee sans avoir a revenir sur le site. Elle ne se
    // joue qu'a la VENUE, donc sans ce lien on ne peut pas la revoir de la seance.
    arrivee: params.has('arrivee')
  }
}

const initial = readHash()
const gallery = ref(initial.gallery)

/* ----------------------------------------------------------------- arrivee */

/**
 * L'arrivee sur le site. Le montage et les quatre raisons de ne pas la jouer sont
 * dans `@/ui/intro` ; ici on ne fait que lire l'etat du navigateur et brancher.
 *
 * « Venir » sur le site, c'est le navigateur qui le sait, pas nous : `navigate`
 * couvre l'URL saisie, le lien suivi et le nouvel onglet, la ou `reload` et
 * `back_forward` sont des retours sur une page qu'on avait deja. Rien ne part
 * donc au stockage — une marque persistante eteindrait l'arrivee pour toujours
 * apres une seule visite, ce qui n'est pas la demande.
 *
 * Le repli sur `navigate` sert aux navigateurs qui ne renseignent pas l'entree :
 * dans le doute on joue, plutot que de ne jamais rien montrer.
 */
/**
 * « Mouvement reduit » demande par le systeme, SUIVI et pas lu une seule fois.
 *
 * Le reglage change en cours de session — c'est meme l'usage : on l'active quand quelque
 * chose gene. Un `matches` lu au `setup` ignorait ce changement jusqu'au rechargement.
 *
 * Ce qu'il coupe est de la DECORATION : les transitions de boites et le tourbillon
 * d'entree des reglages, choisi et non releve sur la video. Ce qu'il ne coupe pas est du
 * CONTENU : la respiration, la derive du regard et les clignements sont ce que le bot EST,
 * les retirer laisserait une image morte plutot qu'un mouvement apaise.
 */
const calmeQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
const calme = ref(calmeQuery.matches)
calmeQuery.addEventListener('change', (e) => (calme.value = e.matches))

// `getEntriesByType` est type sur le `PerformanceEntry` generique, qui n'a pas de
// `type` : c'est l'entree de navigation qui le porte, d'ou l'annotation.
const [nav] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[]
const navigation = nav?.type ?? 'navigate'

const intro = ref(
  // `#arrivee` demande explicitement a la voir : il court-circuite la regle de
  // declenchement, c'est tout son objet — y compris apres rechargement, sinon on
  // ne pourrait la regarder qu'une fois.
  initial.arrivee ||
    introDue({
      named: initial.named,
      gallery: initial.gallery,
      rechargement: navigation !== 'navigate',
      calme: calme.value
    })
)

/* ------------------------------------------------------------------ cycles */

// Charge les formes personnalisees AVANT les cycles pour que `parseCycles` les reconnaisse.
const customShapes = ref<CustomShape[]>(parseCustomShapes(lis('formesPerso')))
watch(
  customShapes,
  (v) => {
    syncCustomShapes(v)
    ecris('formesPerso', JSON.stringify(v))
  },
  { deep: true }
)

/**
 * Le montage releve sur la video n'est qu'une amorce : au premier lancement il
 * remplit la liste, ensuite les montages de l'utilisateur font foi — y compris
 * ses modifications de celui-la.
 */
const restored = parseCycles(lis('cycles'))
const cycles = ref<Cycle[]>(restored.length ? restored : [defaultCycle()])

/**
 * Ou trouver un etat pour les liens `#etat=` : dans le montage courant s'il y
 * est, sinon dans un autre. Aucun montage n'est fige, donc l'etat demande peut
 * tres bien avoir ete retire partout — auquel cas le lien ne s'applique pas.
 */
function locate(id: StateId) {
  const ordre = [cycle.value, ...cycles.value.filter((c) => c.id !== activeId.value)]
  for (const c of ordre) {
    const index = c.blocks.findIndex((b) => b.state === id)
    if (index >= 0) return { id: c.id, index }
  }
  return null
}

/**
 * Forme, couleur, expression et cycle survivent au rechargement : c'est l'avatar
 * de l'utilisateur, pas un reglage de session. On valide au chargement, un id
 * inconnu retombe sur le defaut.
 */
function stored(nom: NomStocke, fallback: string, exists: (v: string) => boolean) {
  const v = lis(nom)
  return v && exists(v) ? v : fallback
}

const activeId = ref(
  stored('cycle', cycles.value[0]!.id, (v) => cycles.value.some((c) => c.id === v))
)
const block = ref(0)
const elapsed = ref(0)

const cycle = computed(() => cycles.value.find((c) => c.id === activeId.value) ?? cycles.value[0]!)

// un lien vers un etat precis ouvre le montage qui le contient
if (initial.named) {
  const found = locate(initial.state)
  if (found) {
    activeId.value = found.id
    block.value = found.index
  }
}

// L'etat est une sortie du lecteur : c'est le bloc courant qui commande. On
// l'initialise sur ce bloc pour ne pas entrer en morphant depuis un etat qui
// n'a jamais ete affiche.
//
// Sauf a l'arrivee, qui part du REPOS quel que soit le montage de l'utilisateur :
// la boule doit PARAITRE deja telle qu'elle restera, sans rien morpher. Prendre
// le premier bloc du montage ferait dependre la premiere image de ce que
// l'utilisateur y a range — un eclatement ou une comete se mettraient a morpher
// vers la boule pendant qu'elle apparait.
const state = ref<StateId>(
  intro.value ? 'idle' : (cycle.value.blocks[block.value]?.state ?? 'idle')
)

/**
 * Ecriture differee : etirer une carte remplace le cycle a chaque mouvement de
 * souris, et `localStorage` est synchrone — l'ecrire soixante fois par seconde
 * pendant un glisser bloquerait le rendu pour rien.
 */
let pending: ReturnType<typeof setTimeout>
function enregistreCycles() {
  clearTimeout(pending)
  ecris('cycles', JSON.stringify(cycles.value))
}
watch(cycles, () => {
  clearTimeout(pending)
  pending = setTimeout(enregistreCycles, 250)
})
watch(activeId, (v) => ecris('cycle', v))

/*
 * Le differe se vide a la fermeture, sinon la derniere modification est perdue quand
 * l'onglet part dans les 250 ms — etirer une carte puis fermer, et le geste n'a pas eu
 * lieu.
 *
 * `pagehide` et pas `beforeunload` : c'est le seul des deux qui se declenche aussi quand
 * la page passe en cache de navigation sur mobile, ou l'onglet n'est jamais « decharge ».
 */
window.addEventListener('pagehide', enregistreCycles)

/* -------------------------------------------------------------------- vues */

// La personnalisation est la vue d'accueil, sauf si l'URL designe un etat
// precis : dans ce cas le lien vise clairement le lecteur.
const view = ref<ViewId>(initial.named ? 'animations' : 'personnaliser')

/**
 * Apercu : la scene seule, sans barre laterale, sans panneau ni montage. On en
 * sort par Echap ou par le bouton, qui reste le seul element affiche.
 */
const preview = ref(false)
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') preview.value = false
})

/**
 * L'apercu commande la lecture DANS LES DEUX SENS : on y entre en lecture, on en
 * sort en pause.
 *
 * A l'aller parce qu'on n'y va que pour regarder et qu'aucune commande n'y est
 * affichee — arriver sur une image fixe n'aurait aucun sens. Au retour parce
 * qu'on revient EDITER : laisser le montage defiler sous le curseur pendant qu'on
 * redimensionne une carte, c'est se battre contre la tete de lecture.
 *
 * Un watcher plutot que deux appels dans les gestionnaires : on quitte l'apercu
 * par le bouton ET par Echap, et l'un des deux finirait par etre oublie.
 */
watch(preview, (on) => {
  playing.value = on
})
// Meme regle qu'au changement de vue : on ne joue pas la sequence en
// personnalisation, sinon la forme est illisible. Le watcher ne se declenchant
// qu'au changement, il faut l'appliquer aussi a l'initialisation.
const playing = ref(intro.value || (initial.playing && view.value === 'animations'))

/**
 * Le dernier fragment que NOUS avons ecrit, en attente de son `hashchange`.
 *
 * Sans lui, le lecteur ne peut pas depasser un etat en DOUBLE dans le montage :
 * `location.replace` declenche un `hashchange` que l'ecouteur traite comme une
 * navigation entrante, et `locate` renvoie la PREMIERE occurrence de l'etat. Sur
 * un montage ou `idle` apparait deux fois, atteindre la seconde ramenait la tete
 * de lecture a la premiere — le montage bouclait sans jamais aboutir. Meme effet
 * a la pause, qui ecrit `&stop`.
 *
 * Consomme a la premiere lecture : une ecriture provoque au plus un evenement,
 * donc on ne doit pas ignorer durablement ce fragment — un retour arriere du
 * navigateur vers ce meme etat est une vraie navigation, et elle doit compter.
 */
let ecritParNous = ''

// L'URL est partageable, donc elle suit l'etat ET la lecture. replace et pas
// push : on ne veut pas un cran d'historique par etat.
watch([state, playing], ([id, on]) => {
  // L'URL decrit le LECTEUR. Hors de lui, l'etat affiche n'est qu'un decor de
  // vue — l'orbite par laquelle s'ouvrent les reglages — et n'a rien a faire
  // dans un lien partageable. L'y ecrire declenchait en plus un `hashchange`
  // qui replacait la tete de lecture sur les index du montage de l'utilisateur,
  // alors que la vue joue le sien : le lecteur restait coince sur l'orbite.
  if (view.value !== 'animations') return
  ecritParNous = `#etat=${id}${on ? '' : '&stop'}`
  location.replace(ecritParNous)
})

window.addEventListener('hashchange', () => {
  // notre propre ecriture n'est pas une navigation : cf. `ecritParNous`
  if (location.hash === ecritParNous) {
    ecritParNous = ''
    return
  }
  const next = readHash()
  /*
   * L'arrivee met en scene l'OUVERTURE de la page : la rejouer a chaud
   * demanderait de remonter tout le decor — panneaux refermes, lecteur rembobine,
   * apparition CSS re-armee. On recharge, ce qui la rejoue exactement comme un
   * visiteur la verrait. Un changement de hash seul ne recharge pas, d'ou ce cas
   * explicite : sans lui, taper `#arrivee` ne faisait rien du tout.
   */
  if (next.arrivee && !initial.arrivee) {
    location.reload()
    return
  }
  gallery.value = next.gallery
  if (next.gallery) return
  // Seul un lien qui NOMME un etat deplace la lecture. Sans ce garde, revenir
  // de la planche (`#planche` puis `#`) ramenerait au debut du montage.
  if (!next.named) return
  const found = locate(next.state)
  if (!found) return
  // un lien qui NOMME un etat vise le lecteur : on y va, meme depuis une autre vue
  view.value = 'animations'
  activeId.value = found.id
  block.value = found.index
})

/**
 * Hors du lecteur on ne regarde pas la sequence : on retombe sur l'etat de repos
 * et on suspend l'enchainement. L'horloge, elle, continue de tourner — le regard
 * derive et les yeux clignent toujours, ce qui garde le bot vivant sans empecher
 * de juger la forme, et c'est aussi ce qui laisse le regard suivre le curseur
 * dans les reglages.
 */
/*
 * Le lecteur s'ouvre A L'ARRET : arriver sur l'onglet, ce n'est pas demander a
 * voir le montage jouer — c'est le bouton de lecture qui le demande. Ensuite
 * `resume` fait son travail, et retrouver l'onglet rend la lecture telle qu'on
 * l'avait laissee.
 *
 * Seule exception, un lien qui NOMME un etat (`#etat=`) : celui-la vise le
 * lecteur et decrit deja sa lecture, `&stop` etant justement la facon de
 * l'ouvrir en pause. D'ou `initial.named` et pas `initial.playing` seul.
 *
 * L'apercu, lui, lance toujours (`enterPreview`) : on n'y va que pour regarder,
 * et il n'y a aucune commande a l'ecran pour lancer quoi que ce soit.
 */
let resume = initial.named && initial.playing
let resumeBlock = block.value

/**
 * Hors du lecteur, le montage joue est un unique bloc au repos : le cycle de
 * l'utilisateur peut tres bien ne contenir aucun etat au repos, et c'est le seul
 * ou la forme choisie se voit (`baseBody`).
 */
const REST = [makeBlock('idle')]

/**
 * Entree dans les reglages : le tourbillon, puis le repos.
 *
 * `swirl` porte le visage de repos, donc le suivi du curseur s'applique des la
 * premiere image et les yeux tournent d'un tour complet pour venir se poser a
 * gauche (voir `src/ui/gaze.ts`). Le bloc de repos qui suit reprend exactement la
 * meme pose : la reprise ne se voit pas.
 */
const ENTREE = [makeBlock('swirl'), makeBlock('idle')]
/**
 * Sous « mouvement reduit », l'entree va droit au repos : le tourbillon est une transition
 * d'interface, choisie et non relevee, donc de la decoration au sens de ce reglage.
 */
const ENTREE_CALME = [makeBlock('idle')]

const played = computed(() => {
  if (intro.value) return INTRO
  if (view.value === 'animations') return cycle.value.blocks
  if (view.value !== 'reglages') return REST
  return calme.value ? ENTREE_CALME : ENTREE
})

watch(view, (now, before) => {
  // Changer de vue interrompt l'arrivee : elle n'a de sens que sur la page
  // d'accueil, ou elle depose la boule a sa place. Seul un lien `#etat=` suivi
  // pendant ces deux secondes peut y arriver, mais alors c'est lui qui commande.
  intro.value = false
  // On ne memorise la position qu'en QUITTANT le lecteur : passer de la
  // personnalisation aux reglages ne doit pas ecraser la position gardee par le
  // zero qu'on vient d'y poser.
  if (before === 'animations') {
    resume = playing.value
    resumeBlock = block.value
  }
  if (now === 'animations') {
    playing.value = resume
    block.value = resumeBlock
    return
  }
  block.value = 0
  // seuls les reglages jouent quelque chose hors du lecteur : leur orbite d'entree
  playing.value = now === 'reglages'
})

/**
 * Une entree ne se joue qu'une fois : des que le lecteur atteint son bloc de
 * repos, on coupe l'enchainement. Sans ca le montage bouclerait et la vue
 * rejouerait son entree indefiniment.
 *
 * Pour l'arrivee sur le site, le dernier bloc rend simplement la main : la mise
 * en place, elle, a eu lieu bien avant (voir `nue` ci-dessous). Le montage joue
 * redevient du meme coup celui de la vue — le lecteur se recale alors sur son
 * unique bloc de repos, ce qui est sans effet visible puisqu'on y est deja et que
 * `setState` ignore un etat inchange : le fondu du clin d'oeil vers le repos,
 * lui, continue.
 */
watch(block, (i) => {
  if (intro.value) {
    if (i >= INTRO.length - 1) {
      intro.value = false
      playing.value = false
    }
    return
  }
  if (view.value === 'reglages' && i > 0) playing.value = false
})

/**
 * La boule est-elle encore seule en scene ?
 *
 * Ce n'est pas un second drapeau a tenir a jour : c'est la POSITION DU LECTEUR
 * qui le dit. Tant qu'il est sur le premier bloc, la boule parait ; des qu'il
 * entre dans le clin d'oeil, l'interface est la. Autrement dit c'est le
 * clignement d'entree de ce bloc qui declenche la mise en place, et il la MASQUE
 * — les yeux sont fermes pendant que la page bouge et que le regard rejoint la
 * pose du clin d'oeil. Deplacer la mise en place a la fin du montage, c'est
 * ramener les trois mouvements en meme temps et a decouvert.
 *
 * Le montage, lui, continue apres ce pivot : `intro` reste vrai jusqu'au dernier
 * bloc, sinon `played` changerait sous le lecteur et couperait le clin d'oeil a
 * l'image ou il commence.
 */
const nue = computed(() => intro.value && block.value < POSE_AT)

const avatarEl = ref<HTMLElement | null>(null)
const introDotEl = ref<HTMLElement | null>(null)
const introStyle = ref<Record<string, string> | undefined>(undefined)

function updateIntroTransform() {
  if (!nue.value || !avatarEl.value || !introDotEl.value) {
    introStyle.value = undefined
    return
  }
  const dot = introDotEl.value.getBoundingClientRect()
  const box = avatarEl.value.getBoundingClientRect()
  if (!box.width || !dot.width) return
  // Measure from the untransformed center (avatarEl may already have a transform)
  const parent = avatarEl.value.parentElement?.getBoundingClientRect()
  const cx = parent ? parent.left + parent.width / 2 : box.left + box.width / 2
  const cy = parent ? parent.top + parent.height / 2 : box.top + box.height / 2
  const baseWidth = avatarEl.value.offsetWidth || box.width
  const dx = dot.left + dot.width / 2 - cx
  const dy = dot.top + dot.height / 2 - cy
  const scale = dot.width / baseWidth
  introStyle.value = {
    transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${scale.toFixed(4)})`
  }
}

watch(nue, (on) => {
  if (!on) {
    introStyle.value = undefined
    return
  }
  nextTick(updateIntroTransform)
})

const tourOpen = ref(false)
const tourWelcome = ref(true)
watch(
  nue,
  (on) => {
    if (!on && !lis('tourVu') && !preview.value) {
      setTimeout(() => {
        if (!nue.value && !lis('tourVu')) {
          tourWelcome.value = true
          tourOpen.value = true
        }
      }, 900)
    }
  },
  { immediate: true }
)

function finishTour() {
  ecris('tourVu', '1')
}

function startTour() {
  tourWelcome.value = false
  tourOpen.value = true
}

onMounted(() => {
  if (nue.value) nextTick(updateIntroTransform)
  window.addEventListener('resize', updateIntroTransform)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', updateIntroTransform)
})

/**
 * Quel panneau est ouvert. Une seule colonne a une largeur a la fois, et tant que
 * la boule est seule aucune des deux : c'est en rendant sa largeur au panneau de
 * droite qu'on la fait glisser a sa place.
 */
const gauche = computed(() => !nue.value && view.value === 'reglages')
const droite = computed(() => !nue.value && view.value !== 'reglages')

/* ------------------------------------------------------------------- skins */

const shape = ref(stored('forme', DEFAULT_SHAPE, isKnownShape))
const color = ref(stored('couleur', DEFAULT_COLOR, isValidColor))
const eyeColor = ref(stored('couleurYeux', DEFAULT_EYE_COLOR, isValidEyeColor))
const storedEyeScale = Number(lis('tailleYeux'))
const eyeScale = ref(
  Number.isFinite(storedEyeScale) && storedEyeScale >= 0.5 && storedEyeScale <= 1.8
    ? storedEyeScale
    : 1
)
const expression = ref(
  stored('expression', DEFAULT_EXPRESSION, (v) => EXPRESSION_BY_ID.has(v))
)
const material = ref<MaterialId>(
  stored('materiau', DEFAULT_MATERIAL, isValidMaterial) as MaterialId
)
const storedDepth = Number(lis('profondeur'))
const depth = ref<number>(
  lis('profondeur') !== null && Number.isFinite(storedDepth)
    ? clampDepth(storedDepth)
    : DEFAULT_DEPTH
)
const yaw = ref(0)
const pitch = ref(0)
const anim3d = ref<Anim3dId>(DEFAULT_ANIM_3D)
const anim3dPlaying = ref(true)
const anim3dSpeed = ref(1)
const anim3dFollow = ref(true)
const material3d = computed<MaterialId>({
  get: () => (material.value === 'flat' ? '3d' : material.value),
  set: (v) => {
    material.value = v
  }
})
const bgColor = ref(stored('fond', '#f9f9f9', (v) => v === '#f9f9f9' || isValidColor(v)))
const resolvedBgColor = computed(() =>
  bgColor.value === '#f9f9f9' ? '#f9f9f9' : resolveColor(bgColor.value)
)

watch(
  resolvedBgColor,
  (hex) => {
    if (typeof document === 'undefined') return
    const root = document.documentElement.style
    root.setProperty('--paper', hex)
    const r = parseInt(hex.slice(1, 3), 16)
    const g = parseInt(hex.slice(3, 5), 16)
    const b = parseInt(hex.slice(5, 7), 16)
    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255
    if (lum < 0.45) {
      root.setProperty('--ink', '#f1f3f9')
      root.setProperty('--muted', '#9ca3b8')
      root.setProperty('--line', '#2d3348')
    } else {
      root.setProperty('--ink', '#17203a')
      root.setProperty('--muted', '#6e7382')
      root.setProperty('--line', '#e3e5ea')
    }
  },
  { immediate: true }
)

watch(shape, (v) => ecris('forme', v))
watch(color, (v) => ecris('couleur', v))
watch(eyeColor, (v) => ecris('couleurYeux', v))
watch(eyeScale, (v) => ecris('tailleYeux', String(v)))
watch(expression, (v) => ecris('expression', v))
watch(material, (v) => ecris('materiau', v))
watch(depth, (v) => ecris('profondeur', String(v)))
watch(bgColor, (v) => ecris('fond', v))

/**
 * Nom du produit, en capitales pour le grand mot du pied de page. PAS traduit —
 * c'est une marque. Les capitales sont un logotype propre a ce pied de page : en
 * prose le nom s'ecrit « bloub », tout en minuscules, et c'est cette forme que
 * portent `app.name` et `app.title` dans les trois locales. La constante est donc
 * ecrite ici plutot que tiree de `t('app.name')`, qui n'a pas la meme casse.
 */
const NOM = 'PUPIL'

/* ----------------------------------------------------------------- humeurs */

/**
 * Dans les reglages, le bot change d'humeur de temps a autre pendant que ses yeux
 * suivent le curseur. C'est un vernis de page, PAS un reglage : l'expression
 * choisie par l'utilisateur n'est ni remplacee ni ecrite dans le stockage, on se
 * contente d'en jouer une autre le temps de la visite.
 *
 * Le choix des humeurs n'est pas affaire de gout : voir `HUMEURS` dans
 * `src/ui/gaze.ts`, qui explique le critere.
 */

/**
 * La boule redevient RONDE le temps d'un tour, quelle que soit la forme choisie —
 * dans les reglages comme a l'arrivee sur le site. Le choix de l'utilisateur
 * n'est pas touche, seulement ce qu'on affiche : il revient intact ensuite, et il
 * MORPHE en revenant, ce qui fait de la reprise de sa forme un temps de la mise
 * en scene plutot qu'un raccord.
 *
 * Deux raisons, et la seconde est mesuree :
 *
 * - une goutte ou un hexagone en sortie de morph ne se lisent pas comme une boule
 *   qui tourne, alors que la video montre une sphere ;
 * - surtout, les yeux sont recolles au contour REEL (`radiusAtAngle`) pour ne pas
 *   deborder de la silhouette. Sur un cercle ce rayon est constant et le tour est
 *   lisse ; sur une goutte, les yeux montent et descendent en suivant le profil —
 *   jusqu'a 25 px d'ecart vertical avec la trajectoire du cercle. Ca se voit
 *   comme un sautillement, et ce n'est pas corrigeable ailleurs : `radiusAtAngle`
 *   fait exactement ce pour quoi il est la.
 */
const forme = computed(() =>
  view.value === 'reglages' || nue.value ? DEFAULT_SHAPE : shape.value
)

/** Duree d'une humeur. Assez longue pour qu'on la remarque sans qu'elle agite. */
const HUMEUR_MS = 4200

const humeur = ref<string | null>(null)
let humeurTimer: ReturnType<typeof setInterval> | undefined

watch(view, (v) => {
  clearInterval(humeurTimer)
  if (v !== 'reglages') {
    // retour a l'expression de l'utilisateur, en morphant comme le reste
    humeur.value = null
    return
  }
  // on part de SON expression et on derive ensuite : le changement se remarque
  let i = 0
  humeurTimer = setInterval(() => {
    humeur.value = HUMEURS[i % HUMEURS.length]!
    i++
  }, HUMEUR_MS)
})

const order = computed(() => SEQUENCE.map((id) => STATES.find((s) => s.id === id)!))

const pendingState = ref<StateId | null>(null)
const shapeDialogOpen = computed({
  get: () => pendingState.value !== null,
  set: (v) => {
    if (!v) pendingState.value = null
  }
})

/**
 * Demande d'ajout d'une animation : si l'animation utilise la forme (`baseBody`),
 * ouvre la modale de choix de forme ; sinon l'ajoute directement.
 */
function requestAddBlock(id: StateId) {
  if (STATE_BY_ID.get(id)?.baseBody) {
    pendingState.value = id
  } else {
    addBlock(id)
  }
}

/** Ajoute une animation a la fin du montage courant. */
function addBlock(id: StateId, chosenShape?: string) {
  cycles.value = cycles.value.map((c) =>
    c.id === cycle.value.id ? { ...c, blocks: blocksWith(c.blocks, id, chosenShape) } : c
  )
}

function confirmBlockShape(chosenShape: string) {
  if (pendingState.value) {
    addBlock(pendingState.value, chosenShape)
    pendingState.value = null
  }
}

const importShapeOpen = ref(false)
const editingShape = ref<CustomShape | null>(null)
const shapeVersion = ref(0)

function openImportShape() {
  editingShape.value = null
  importShapeOpen.value = true
}

function openEditShape(cs: CustomShape) {
  editingShape.value = cs
  importShapeOpen.value = true
}

function saveCustomShape(cs: CustomShape) {
  const exists = customShapes.value.some((s) => s.id === cs.id)
  customShapes.value = exists
    ? customShapes.value.map((s) => (s.id === cs.id ? cs : s))
    : [...customShapes.value, cs]
  syncCustomShapes(customShapes.value)
  shapeVersion.value++
  shape.value = cs.id
}

function removeCustomShape(id: string) {
  customShapes.value = customShapes.value.filter((cs) => cs.id !== id)
  if (shape.value === id) shape.value = DEFAULT_SHAPE
}

/**
 * Deplacement de la tete de lecture depuis la regle. Le lecteur est le seul a
 * pouvoir recaler le moteur (il tient l'horloge), d'ou l'appel direct.
 */
const bot = ref<InstanceType<typeof BloubBot> | null>(null)

function onSeek(t: number) {
  const { index, elapsed: offset } = blockAt(cycle.value.blocks, t)
  bot.value?.seek(index, offset)
}

/* ------------------------------------------------------------------ export */

/**
 * Retard avant que la barre d'export se revele apres l'arrivee sur le site : le
 * temps que l'avatar rejoigne sa place.
 *
 * C'est le SEUL moment ou elle s'anime. Un changement de vue ne la fait pas
 * paraitre : elle est posee sur la fenetre comme la barre de montage (cf.
 * `.barre-export` dans styles.css), donc elle nait deja a sa place — et un
 * element qui ne se deplace pas n'a pas a s'annoncer.
 */
const RETARD_ARRIVEE = 400

/**
 * Barre masquee le temps que la scene se cale. A l'initialisation elle est
 * VISIBLE : au rechargement, ou en arrivant directement ici, rien ne doit bouger
 * — c'est la meme regle que pour les panneaux.
 */
const barreCachee = ref(false)
let minuteurBarre: ReturnType<typeof setTimeout> | undefined

/* Fin de l'arrivee : la boule n'est plus seule en scene. */
watch(nue, (encore, avant) => {
  if (!avant || encore) return
  barreCachee.value = true
  clearTimeout(minuteurBarre)
  minuteurBarre = setTimeout(() => (barreCachee.value = false), RETARD_ARRIVEE)
})

/* --------------------------------------------------- export du montage */

const dialogueCycle = ref(false)
const formatCycle = ref<FormatCycle>(FORMAT_CYCLE_DEFAUT)
const fondCycle = ref<FondGif>(FOND_GIF_DEFAUT)
/** `null` tant qu'on n'encode pas ; sinon la fraction faite, pour la barre. */
const avancementCycle = ref<number | null>(null)
/**
 * Le dernier export de montage a-t-il echoue ?
 *
 * Un etat a lui, et non `etatExport` : celui-la pilote `ExportBar`, qui n'est rendue que
 * dans la vue Personnaliser, alors que cette boite vit dans les Animations. L'echec
 * partait donc dans un composant absent de l'ecran — la barre de progression disparaissait,
 * la boite restait ouverte, et rien ne disait pourquoi.
 */
const erreurCycle = ref(false)
/** De quoi abandonner l'encodage en cours. */
let abandonCycle: AbortController | null = null
const exportUi = ref<{ open: boolean; title: string; progress: number; canCancel: boolean }>({
  open: false,
  title: '',
  progress: 0,
  canCancel: false
})

/**
 * Exporte le MONTAGE, pas l'avatar : c'est le cycle courant qui est rejoue hors
 * ecran, du debut a la fin. Un cycle dure des dizaines de secondes, donc la boite
 * reste ouverte et affiche sa progression au lieu de laisser la page figee.
 */
async function exporteCycle() {
  if (avancementCycle.value !== null) return
  erreurCycle.value = false
  const controle = new AbortController()
  abandonCycle = controle
  const blocs = cycle.value.blocks
  const format = formatCycle.value
  const images = cycleImages(totalDuration(blocs), format)
  const pas = cyclePas(format)
  const taille = CYCLE_TAILLE[format]
  const reglages = {
    shape: shape.value,
    color: color.value,
    eyeColor: eyeColor.value,
    eyeScale: eyeScale.value,
    expression: expression.value,
    material: 'flat' as const
  }
  const suit = (fait: number, total: number) => {
    const p = fait / total
    avancementCycle.value = p
    exportUi.value.progress = p
  }

  avancementCycle.value = 0
  const mp4 = format === 'mp4'
  dialogueCycle.value = false
  exportUi.value = {
    open: true,
    title: mp4 ? t('exporting.titleMp4') : t('exporting.titleGif'),
    progress: 0,
    canCancel: true
  }
  try {
    // La video n'a pas d'alpha : elle impose le blanc. Le GIF, lui, garde le choix.
    const fichier = mp4
      ? await cycleVersMp4(reglages, blocs, taille, images, pas, BLANC, suit, controle.signal)
      : await cycleVersGif(
          reglages,
          blocs,
          taille,
          images,
          pas,
          couleurDeFond(fondCycle.value),
          suit,
          controle.signal
        )
    exportUi.value.progress = 1
    telecharge(fichier, nomFichier(nomDeCycle(cycle.value), '', '', mp4 ? 'mp4' : 'gif'))
  } catch (e) {
    // Un abandon n'est pas un echec : on ne signale pas a quelqu'un qu'il a obtenu ce
    // qu'il demandait.
    if (!(e instanceof Abandon)) {
      erreurCycle.value = true
      dialogueCycle.value = true
    }
  } finally {
    exportUi.value.open = false
    avancementCycle.value = null
    abandonCycle = null
  }
}

/** Abandon demande depuis la boite : Echap, ou son bouton. */
function annuleCycle() {
  abandonCycle?.abort()
}

/*
 * L'echec appartient a la TENTATIVE, pas a la boite : la rouvrir doit la rendre neuve.
 * Sans ce nettoyage, un echec ancien s'affichait encore a l'ouverture suivante et le
 * bouton proposait de « reessayer » quelque chose qu'on n'avait pas encore demande.
 */
watch(dialogueCycle, (ouverte) => {
  if (ouverte) erreurCycle.value = false
})

/** Duree d'affichage de la confirmation d'export. */
const CONFIRMATION_MS = 1800

const etatExport = ref<EtatExport>('pret')
let confirmation: ReturnType<typeof setTimeout> | undefined

/**
 * Fond du GIF, et boite qui le demande. Le GIF est le SEUL format a poser la
 * question : lui seul a une transparence sur un bit, donc un bord dur a arbitrer.
 */
const dialogueCode = ref(false)
const codeFormat = ref<CodeFormat>('tsx')
const codeCopied = ref(false)
let codeCopyTimer: ReturnType<typeof setTimeout> | undefined

async function quickCopyCode() {
  try {
    const snippet = generateComponentCode(codeFormat.value, {
      shape: shape.value,
      color: color.value,
      eyeColor: eyeColor.value,
      eyeScale: eyeScale.value,
      expression: expression.value,
      material: material.value,
      depth: depth.value,
      yaw: yaw.value,
      pitch: pitch.value,
      anim3d: anim3d.value,
      followCursor: true,
      autoBlink: true,
      idleBreath: true
    })
    await navigator.clipboard.writeText(snippet)
    codeCopied.value = true
    clearTimeout(codeCopyTimer)
    codeCopyTimer = setTimeout(() => (codeCopied.value = false), 1600)
  } catch {
    // clipboard refused
  }
}

const fondGif = ref<FondGif>(FOND_GIF_DEFAUT)
const dialogueGif = ref(false)

/**
 * Exporte l'avatar tel qu'il est AFFICHE : `ExportBar` ne fait que demander un
 * format, le SVG a capturer est ici, comme le montage et les skins.
 *
 * Ce que l'utilisateur voit est bien ce qu'il obtient, au cadrage pres — c'est
 * le noeud vivant qui est serialise, pas un second rendu monte a cote.
 */
async function exporte(id: ActionId, confirme = false) {
  // Garde SYNCHRONE, en plus du `disabled` du bouton : celui-ci n'existe qu'apres
  // un rendu, donc deux clics dans la meme image telechargeaient deux fois.
  if (etatExport.value === 'occupe') return

  // Le GIF demande son fond avant de partir, et c'est la boite qui rappelle avec
  // `confirme`. Se fier a l'etat de la boite ne marcherait pas : elle se referme
  // AVANT d'emettre, donc on la verrait fermee et on la rouvrirait sans fin.
  if (!confirme && ACTION_BY_ID.get(id)?.mode === 'gif') {
    dialogueGif.value = true
    return
  }
  const action = ACTION_BY_ID.get(id)
  const svg = bot.value?.getSvg?.() ?? (bot.value?.$el as SVGSVGElement | null | undefined)
  if (!action || !svg) return
  const studioCanvas =
    action.extension === 'png' || action.mode === 'copieImage'
      ? (bot.value?.capturePngCanvas?.(action.taille) ?? bot.value?.getCanvas?.() ?? null)
      : (bot.value?.getCanvas?.() ?? null)

  clearTimeout(confirmation)
  etatExport.value = 'occupe'
  const nom = () =>
    nomFichier(shape.value, expression.value, color.value, action.extension, action.suffixe)
  const titleKey =
    action.mode === 'anime'
      ? 'exporting.titleAnime'
      : action.mode === 'gif'
        ? 'exporting.titleGif'
        : action.mode === 'copieImage' || action.mode === 'copieTexte'
          ? 'exporting.titleCopy'
          : action.extension === 'svg'
            ? 'exporting.titleSvg'
            : 'exporting.titlePng'
  exportUi.value = { open: true, title: t(titleKey), progress: 0.12, canCancel: false }
  const suitExport = (fait: number, total: number) => {
    exportUi.value.progress = fait / total
  }
  const finishBar = async () => {
    exportUi.value.progress = 1
    await new Promise((r) => setTimeout(r, 1100))
  }
  try {
    if (action.mode === 'anime') {
      // L'animation ne part PAS du SVG affiche : elle est rejouee depuis le debut
      // sur une instance hors ecran. Cf. `sequenceDuBot`.
      const reglages = {
        shape: shape.value,
        color: color.value,
        eyeColor: eyeColor.value,
        eyeScale: eyeScale.value,
        expression: expression.value,
        material: material.value,
        depth: depth.value,
        yaw: yaw.value,
        pitch: pitch.value
      }
      telecharge(
        await versSvgAnime(reglages, action.taille, ANIM_IMAGES, ANIM_PAS, suitExport),
        nom()
      )
      await finishBar()
      etatExport.value = 'exporte'
    } else if (action.mode === 'gif') {
      const is3dAnim = view.value === 'animations3d'
      const dur3d = ANIMATION_3D_BY_ID.get(anim3d.value)?.duration ?? 2.4
      const gifPas = is3dAnim ? 0.05 : GIF_PAS
      const gifImages = is3dAnim ? Math.max(12, Math.round(dur3d / gifPas)) : GIF_IMAGES
      const reglages = {
        shape: shape.value,
        color: color.value,
        eyeColor: eyeColor.value,
        eyeScale: eyeScale.value,
        expression: expression.value,
        material: is3dAnim ? material3d.value : material.value,
        depth: depth.value,
        yaw: yaw.value,
        pitch: pitch.value,
        anim3d: is3dAnim ? anim3d.value : null
      }
      const fond = couleurDeFond(fondGif.value)
      telecharge(
        await versGifAnime(reglages, action.taille, gifImages, gifPas, fond, suitExport),
        nom()
      )
      await finishBar()
      etatExport.value = 'exporte'
    } else {
      const markup = svgAutonome(svg, action.taille)
      exportUi.value.progress = 0.5
      if (action.mode === 'copieImage') {
        // Le blob part en PROMESSE et non attendu ici : cf. `copie` dans capture.ts.
        await copie(versPng(markup, action.taille, studioCanvas))
        await finishBar()
        etatExport.value = 'copie'
      } else if (action.mode === 'copieTexte') {
        await copieTexte(markup)
        await finishBar()
        etatExport.value = 'copie'
      } else {
        const fichier =
          action.extension === 'svg'
            ? new Blob([markup], { type: 'image/svg+xml' })
            : await versPng(markup, action.taille, studioCanvas)
        await finishBar()
        telecharge(fichier, nom())
        etatExport.value = 'exporte'
      }
    }
  } catch {
    // Un refus du presse-papiers ou un encodage impossible ne doit pas laisser
    // la barre bloquee sur « occupe ».
    etatExport.value = 'erreur'
  } finally {
    exportUi.value.open = false
  }
  confirmation = setTimeout(() => (etatExport.value = 'pret'), CONFIRMATION_MS)
}

/**
 * Rejoue l'entree a CHAQUE arrivee dans les reglages.
 *
 * Sans ce recalage, le lecteur reprend la date de debut de bloc et le `elapsed`
 * herites de la vue precedente : le bloc du tourbillon nait alors deja expire, et
 * l'entree est consommee en une seule image — on ne voit que la fin du fondu, ce
 * qui se lit comme un raté et non comme une mise en scene. Le cas se produit des
 * que le curseur etait deja sur le bloc 0, ou le simple `block.value = 0` ne
 * change rien et ne declenche donc aucun watcher.
 *
 * `flush: 'post'` : le composant doit avoir recu le nouveau montage avant qu'on
 * lui demande de s'y recaler.
 */
watch(
  view,
  (v) => {
    if (v === 'reglages') bot.value?.seek(0, 0)
  },
  { flush: 'post' }
)

</script>

<template>
  <div v-if="gallery" class="p-5">
    <a class="text-xs text-[var(--muted)] underline underline-offset-2" href="#">
      {{ t('gallery.back') }}
    </a>
    <div class="mt-4 grid grid-cols-[repeat(auto-fill,minmax(210px,1fr))] gap-3">
      <figure v-for="s in order" :key="s.id" class="flex flex-col items-center">
        <BloubBot
          :state="s.id"
          :size="210"
          :shape="shape"
          :color="color"
          :eye-color="eyeColor"
          :eye-scale="eyeScale"
          :expression="expression"
          :frozen-at="POSES[s.id]"
        />
        <figcaption class="text-xs text-[var(--muted)]">{{ t(`states.${s.id}`) }}</figcaption>
      </figure>
    </div>
  </div>

  <template v-else>
    <!-- titre de structure : la page n'affiche volontairement aucun titre, mais
         un document sans h1 n'est pas navigable au lecteur d'ecran -->
    <h1 class="sr-only">{{ t('app.name') }}</h1>
    <button
      v-if="!preview && !nue"
      type="button"
      class="fixed top-4 left-5 z-20 hidden cursor-pointer items-center rounded-xl px-1.5 py-1 transition hover:opacity-80 lg:flex"
      :aria-label="t('app.name')"
      @click="view = 'personnaliser'"
    >
      <PupilLogo :size="26" />
    </button>
    <!-- Pendant l'arrivee la barre reste MONTEE — elle est `fixed`, la demonter
         ne libere aucune place — mais effacee et surtout inerte : sans ca elle
         resterait dans l'ordre de tabulation en etant invisible. `|| undefined`
         parce qu'un `inert="false"` serait vrai pour le navigateur. -->
    <SideRail v-if="!preview" v-model="view" class="rail" :inert="nue || undefined" />

    <!-- Sortie d'apercu : le seul element qui reste a l'ecran avec l'avatar. -->
    <button
      v-else
      type="button"
      class="fixed top-5 right-5 z-30 flex cursor-pointer items-center gap-1.5 rounded-lg bg-white/80 px-2.5 py-1.5 text-xs text-[var(--muted)] shadow-sm backdrop-blur transition hover:text-[var(--ink)]"
      @click="preview = false"
    >
      {{ t('preview.exit') }}
      <kbd class="rounded bg-black/5 px-1 py-0.5 text-[10px]">{{ t('preview.key') }}</kbd>
    </button>

    <div
      class="pointer-events-none fixed inset-0 z-10 flex items-center justify-center transition-opacity duration-500 select-none"
      :class="nue ? 'opacity-100' : 'opacity-0'"
      aria-hidden="true"
    >
      <span
        class="inline-flex items-baseline leading-none tracking-[0.04em] text-[var(--ink)]"
        style="
          font-family: 'DynaPuff', system-ui, sans-serif;
          font-weight: 700;
          font-size: clamp(64px, 18vw, 240px);
        "
      >
        <span>pup</span>
        <span class="relative mx-[0.06em] inline-block">
          <span>ı</span>
          <span
            ref="introDotEl"
            class="pointer-events-none absolute left-[45%] -translate-x-1/2"
            style="bottom: 0.64em; width: 0.36em; height: 0.36em"
          />
        </span>
        <span>l</span>
      </span>
    </div>

    <!-- La place de la barre de montage n'est reservee QUE la ou elle existe.
         Reservee dans toutes les vues, elle amputait le panneau de droite de sa
         hauteur (236 px) au profit d'un vide que rien ne venait remplir : la
         grille du personnalisateur se retrouvait a defiler sous un tiers d'ecran
         blanc. Ce que la reserve tenait par ailleurs — l'avatar et le panneau
         des reglages, qui ne doivent pas se recentrer d'un onglet a l'autre —
         est desormais porte par ces deux colonnes elles-memes, sous la forme de
         la meme hauteur de bande (`100dvh - 3rem - var(--timeline)`). -->
    <!-- `max-lg:px-5` : 2rem de marge laterale sur une fenetre de 375 px, c'est un
         sixieme de la largeur pour rien. Le padding BAS n'est pas touche ici : la
         vue Animations le remplace par la reserve de la barre de montage, et une
         variante `max-lg:pb-*` reprendrait la main dessus. -->
    <div
      class="scene min-h-full items-stretch justify-center p-8 max-lg:flex max-lg:flex-col max-lg:gap-10 max-lg:px-5"
      :class="[
        !preview && view === 'animations' && 'max-lg:pb-[calc(var(--timeline)_+_1rem)]',
        // Sous 64rem le rail passe en bande HAUTE (cf. `SideRail`), et il flotte
        // comme il flottait a gauche : la scene doit lui reserver sa hauteur,
        // sinon le premier element de la pile lui passe dessous. Sauf en apercu,
        // le seul cas ou le rail est DEMONTE — y reserver sa place descendait
        // l'avatar de 80 px pour rien.
        !preview && 'max-lg:pt-20',
        nue || preview ? 'scene--seule' : view === 'reglages' && 'scene--gauche'
      ]"
    >
      <!--
        Panneau des reglages, colonne de GAUCHE : c'est l'ouverture de cette
        colonne qui pousse l'avatar vers la droite. Il reste monte quand la vue
        change, sinon il n'y aurait rien a faire glisser — c'est la largeur de sa
        colonne qui l'escamote, pas un `v-if`.
      -->
      <!-- Centre verticalement, contrairement au panneau de droite : celui-la est
           une longue grille de vignettes qui part du haut, celui-ci tient en
           quelques lignes et se lirait comme oublie en haut d'un grand vide. Puis
           remonte d'un cran : centre au pixel, il tombe plus bas que le regard,
           qui se porte au tiers superieur.

           Il se centre sur la BANDE DE L'AVATAR (la meme hauteur que `main`), et
           non sur la colonne : cette vue n'a pas de barre de montage, donc la
           colonne va jusqu'en bas de la fenetre et un centrage dessus ferait
           descendre le panneau d'une centaine de pixels selon l'onglet. -->
      <!-- `lg:pl-14` : le rail flotte au-dessus de la scene, qui ne lui reserve
           plus de place — sinon il decalerait l'avatar vers la droite. Ce panneau
           est le seul contenu qui arrive assez a gauche pour passer dessous, donc
           c'est LUI qui s'ecarte, et pas la scene entiere. -->
      <aside
        v-if="!preview"
        class="panneau scene__gauche w-full lg:flex lg:h-[calc(100dvh_-_3rem_-_var(--timeline))] lg:w-80 lg:shrink-0 lg:flex-col lg:justify-center lg:self-start lg:-translate-y-12 lg:pl-14"
        :class="gauche ? 'panneau--ouvert max-lg:order-2' : 'max-lg:hidden'"
      >
        <Settings @replay-tour="startTour" />
      </aside>

      <!-- scene. Sa hauteur ne doit pas dependre du panneau de droite : etiree
           (items-stretch), elle suivait le panneau de personnalisation, plus
           haut que la grille d'animations, et l'avatar centre changeait de
           place d'un onglet a l'autre. -->
      <main
        class="scene__avatar relative flex flex-1 items-center justify-center max-lg:order-1 max-lg:flex-col max-lg:gap-4 lg:self-start"
        :class="
          preview
            ? 'lg:min-h-[calc(100dvh_-_4rem)]'
            : 'lg:min-h-[calc(100dvh_-_3rem_-_var(--timeline))]'
        "
      >
        <!-- l'avatar se met a la hauteur disponible : sur une fenetre basse, la
             barre de montage lui prend assez de place pour qu'un carre de 460
             deborde et fasse defiler la page -->
        <div
          ref="avatarEl"
          class="avatar flex aspect-square w-full items-center justify-center"
          :class="[
            preview
              ? 'max-w-[min(560px,calc(100dvh_-_6rem))]'
              : 'max-w-[min(460px,calc(100dvh_-_var(--timeline)_-_7rem))]',
            nue && 'avatar--intro',
            view === 'reglages' && !preview && 'avatar--geant'
          ]"
          :style="nue ? introStyle : undefined"
        >
          <BloubBot
            ref="bot"
            class="h-auto max-w-full"
            v-model:state="state"
            v-model:block="block"
            v-model:elapsed="elapsed"
            v-model:playing="playing"
            v-model:yaw="yaw"
            v-model:pitch="pitch"
            :cycle="played"
            :size="preview ? 560 : 440"
            :shape="forme"
            :shape-version="shapeVersion"
            :color="color"
            :eye-color="eyeColor"
            :eye-scale="eyeScale"
            :expression="humeur ?? expression"
            :material="view === 'animations' ? 'flat' : view === 'animations3d' ? material3d : material"
            :depth="depth"
            :paper="resolvedBgColor"
            :anim3d="view === 'animations3d' ? anim3d : null"
            :anim3d-playing="anim3dPlaying"
            :anim3d-speed="anim3dSpeed"
            :interactive3d="!preview && view !== 'animations'"
            :follow="view === 'reglages' || view === 'code' || (view === 'animations3d' && anim3dFollow)"
            :follow-center="view === 'code'"
            :gaze="intro ? INTRO_GAZE : null"
          />
          <button
            v-if="view !== 'animations' && material !== 'flat' && !preview && (Math.abs(yaw) > 0.01 || Math.abs(pitch) > 0.01)"
            type="button"
            class="mt-2 flex cursor-pointer items-center gap-1 rounded-full border border-[var(--line)] bg-[var(--paper)]/90 px-3 py-1 text-xs text-[var(--muted)] shadow-sm transition hover:border-[var(--ink)] hover:text-[var(--ink)]"
            @click="yaw = 0; pitch = 0"
          >
            {{ t('panel.resetRotation') }}
          </button>
        </div>

        <!--
          La barre d'export ne decale PAS l'avatar : elle est hors du flux, et
          `--timeline` est deja soustrait de la hauteur de cette colonne dans les
          DEUX vues (sinon l'avatar centre changerait de place en passant a la
          personnalisation), donc la bande sous la boule est deja libre ici. Rien
          de neuf a reserver, aucune variable a ajouter.

          En `fixed` comme la barre de montage, mais calee sur la COLONNE de
          l'avatar (`left`/`right`) et non sur la fenetre entiere : son contenu se
          centre sous la boule, pas au milieu de l'ecran.

          Le calage fin est dans `styles.css` (`.barre-export`), qui a besoin du
          `min()` de la boite de l'avatar. En dessous de 64rem la regle ne
          s'applique pas : la scene s'empile, rien n'est reserve, et la barre
          repasse dans le flux — sinon elle recouvrirait le personnalisateur.
        -->
        <!--
          Montee pendant l'arrivee mais MASQUEE (`nue`), et pas retiree : c'est
          l'etat de depart de sa transition, et sans lui a l'ecran il n'y aurait
          rien a interpoler quand elle se revele. Meme montage que `.panneau`.

          `inert` avec le masque : un element a `opacity: 0` reste cliquable et
          atteignable au clavier.
        -->
        <div
          v-if="(view === 'personnaliser' || view === 'animations3d') && !preview"
          class="barre-export"
          :class="(nue || barreCachee) && 'barre-export--cachee'"
          :inert="nue || barreCachee"
        >
          <ExportBar
            data-tour="export-bar"
            :etat="etatExport"
            :raster-only="view === 'animations3d' || material !== 'flat'"
            @exporter="exporte"
          />
        </div>

        <div
          v-if="view === 'code' && !preview"
          class="barre-export"
        >
          <CodeExportBar
            data-tour="code-bar"
            :format="codeFormat"
            :copied="codeCopied"
            @copy="quickCopyCode"
            @pick="(f) => { codeFormat = f; dialogueCode = true }"
            @view="dialogueCode = true"
          />
        </div>

        <!--
          Les deux boites sont HORS de la barre d'export, alors que c'est elle qui
          ouvre la seconde : la barre porte `inert` quand elle est masquee, et
          `inert` s'applique a toute la descendance — y compris a un element passe
          dans la couche superieure, que rien ne doit pouvoir neutraliser.

          Export du MONTAGE, depuis la barre de montage : format et progression.
        -->
        <CycleDialog
          v-if="view === 'animations' && !preview"
          v-model:open="dialogueCycle"
          v-model:format="formatCycle"
          v-model:fond="fondCycle"
          :avancement="avancementCycle"
          :erreur="erreurCycle"
          @confirm="exporteCycle"
          @annuler="annuleCycle"
        />

        <!-- Export de l'AVATAR : le GIF est le seul format a demander son fond,
             voir `exporte`. -->
        <GifDialog
          v-if="(view === 'personnaliser' || view === 'animations3d') && !preview"
          v-model:open="dialogueGif"
          v-model:fond="fondGif"
          @confirm="exporte('gif', true)"
        />

        <CodeDialog
          v-if="(view === 'code' || view === 'animations3d') && !preview"
          v-model:open="dialogueCode"
          v-model:format="codeFormat"
          :shape="shape"
          :color="color"
          :eye-color="eyeColor"
          :eye-scale="eyeScale"
          :expression="expression"
          :material="view === 'animations3d' ? material3d : material"
          :depth="depth"
          :yaw="yaw"
          :pitch="pitch"
          :anim3d="view === 'animations3d' ? anim3d : null"
        />
      </main>

      <!-- largeur fixe, identique dans les deux vues : sinon la scene se decale
           au changement d'onglet. w-80 est la contrainte du personnalisateur
           (grille de 4 vignettes), le panneau d'animations s'y adapte. -->
      <aside
        v-if="!preview"
        class="panneau scene__droite w-full lg:w-80 lg:shrink-0"
        :class="droite ? 'panneau--ouvert max-lg:order-2' : 'max-lg:hidden'"
      >
        <!-- palette : une vignette s'ajoute a la fin du montage -->
        <div v-if="view === 'animations'" data-tour="anim-panel">
          <h2 class="text-sm font-semibold">{{ t('panel.animations') }}</h2>
          <div class="mt-2 grid grid-cols-4 gap-1.5">
            <BotTile
              v-for="s in order"
              :key="s.id"
              :label="t(`states.${s.id}`)"
              :selected="s.id === state"
              :state="s.id"
              :shape="shape"
              :color="color"
              :eye-color="eyeColor"
              :eye-scale="eyeScale"
              :expression="expression"
              :frozen-at="POSES[s.id]"
              @click="requestAddBlock(s.id)"
            />
          </div>
        </div>

        <!-- 3D animations -->
        <Panel3DAnimations
          v-else-if="view === 'animations3d'"
          v-model:anim3d="anim3d"
          v-model:playing="anim3dPlaying"
          v-model:speed="anim3dSpeed"
          v-model:material="material3d"
          v-model:depth="depth"
          v-model:follow-cursor="anim3dFollow"
          @copy-code="dialogueCode = true"
        />

        <!-- personnalisation -->
        <template v-else>
          <Customizer
            v-model:shape="shape"
            v-model:color="color"
            v-model:eye-color="eyeColor"
            v-model:eye-scale="eyeScale"
            v-model:expression="expression"
            v-model:material="material"
            v-model:depth="depth"
            v-model:bg-color="bgColor"
            :custom-shapes="customShapes"
            @import-shape="openImportShape"
            @edit-shape="openEditShape"
            @remove-shape="removeCustomShape"
          />
        </template>
      </aside>
    </div>

    <!--
      Le nom du projet, en grand, fixe en bas de l'ecran et aligne a gauche sur le
      panneau. Au niveau de la PAGE et non dans le panneau : celui-ci porte un
      `transform`, ce qui en ferait le repere d'un enfant `fixed` — le mot ne
      serait plus cale sur la fenetre. `aria-hidden` : purement graphique, le nom
      est deja dans le titre du document et le `h1`.
    -->
    <p v-if="view === 'reglages' && !preview" class="wordmark" aria-hidden="true">
      {{ NOM }}
    </p>

    <Timeline
      v-if="view === 'animations' && !preview"
      v-model:cycles="cycles"
      v-model:active-id="activeId"
      v-model:block="block"
      v-model:playing="playing"
      :elapsed="elapsed"
      :shape="shape"
      :color="color"
      :eye-color="eyeColor"
      :eye-scale="eyeScale"
      :expression="expression"
      @seek="onSeek"
      @preview="preview = true"
      @exporter="dialogueCycle = true"
      @add="requestAddBlock"
    />

    <ShapeDialog
      v-model:open="shapeDialogOpen"
      :state="pendingState ?? 'idle'"
      :shape="shape"
      :custom-shapes="customShapes"
      :color="color"
      :eye-color="eyeColor"
      :eye-scale="eyeScale"
      :expression="expression"
      @pick="confirmBlockShape"
    />

    <ShapeImportDialog
      v-model:open="importShapeOpen"
      :editing="editingShape"
      :color="color"
      :eye-color="eyeColor"
      :eye-scale="eyeScale"
      :expression="expression"
      @add="saveCustomShape"
    />

    <ExportMascotDialog
      :open="exportUi.open"
      :title="exportUi.title"
      :progress="exportUi.progress"
      :can-cancel="exportUi.canCancel"
      :shape="shape"
      :color="color"
      :eye-color="eyeColor"
      :eye-scale="eyeScale"
      :material="view === 'animations' ? 'flat' : view === 'animations3d' ? material3d : material"
      :depth="depth"
      @cancel="annuleCycle"
    />

    <AppTour
      v-model:open="tourOpen"
      v-model:view="view"
      :show-welcome="tourWelcome"
      @finish="finishTour"
    />
  </template>
</template>
