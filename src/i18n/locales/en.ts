import type fr from './fr'

/**
 * Le type `typeof fr` est le verrou : une cle oubliee ou mal orthographiee est
 * une erreur de compilation nommee, pas une chaine manquante decouverte a
 * l'ecran.
 */
const en: typeof fr = {
  app: {
    name: 'Pupil',
    title: 'Pupil — animated SVG avatar',
    botAria: 'Animated Pupil avatar'
  },

  gallery: {
    back: 'Back to the player'
  },

  rail: {
    nav: 'Sections',
    customize: 'Customise',
    animations: 'Animations',
    code: 'Component',
    settings: 'Settings'
  },

  panel: {
    animations: 'Animation',
    shape: 'Shape',
    expression: 'Expression',
    color: 'Colour',
    eyeColor: 'Eye colour',
    eyeColorAuto: 'Default (background)',
    eyeSize: 'Eye size',
    customColor: 'Custom colour',
    chooseShape: 'Choose a shape',
    chooseShapeDetail: 'This animation will use the selected shape.',
    importShape: 'Import shape',
    importShapeDetail: 'Upload a logo or image to extract its outline as a bot shape. You can also adjust the eye position afterwards.',
    importRuleOne: 'The image should have only one object to shape.',
    importRuleSize: 'The object size should be large and clear.',
    importRuleConnected: 'All parts should be connected (no detached parts like separate legs).',
    importChooseFile: 'Drag & drop an image here, or click to upload (PNG, SVG, JPG)',
    importName: 'Shape name',
    importEyeX: 'Eye position X',
    importEyeY: 'Eye position Y',
    importResetEyes: 'Reset',
    importConfirm: 'Add shape',
    importError: 'Could not extract an outline from this image.',
    editShape: 'Edit shape',
    editShapeDetail: 'Adjust the shape name or eye position.',
    saveShape: 'Save',
    editCustomShape: 'Edit {name}',
    removeCustomShape: 'Remove {name}'
  },

  export: {
    action: 'Export as PNG',
    more: 'Other formats',
    png: 'Download PNG',
    svg: 'Download SVG',
    anime: 'Download animated SVG',
    gif: 'Download animated GIF',
    cycleDetail: 'The video is lighter and smoother; the GIF plays anywhere.',
    cycleFormat: 'Format',
    cycle_mp4: 'MP4 video',
    cycle_mp4_aide: 'Light and smooth, needs a background',
    cycle_gif: 'Animated GIF',
    cycle_gif_aide: 'Plays anywhere, heavier',
    cycleProgress: 'Exporting…',
    cycleReessayer: 'Try again',
    gifTitle: 'Download animated GIF',
    gifDetail:
      'GIF transparency is all-or-nothing: with no background, the ball\u2019s edge comes out a little hard.',
    gifBackground: 'Background',
    fond_blanc: 'White background',
    fond_blanc_aide: 'Smooth edge, for light surfaces',
    fond_transparent: 'Transparent background',
    fond_transparent_aide: 'Fits any background, edge a little hard',
    gifConfirm: 'Download',
    copie: 'Copy image',
    copieSvg: 'Copy SVG',
    done: 'Exported',
    copied: 'Copied',
    failed: 'Export failed'
  },

  preview: {
    exit: 'Exit preview',
    key: 'Esc'
  },

  code: {
    title: 'Export as Component',
    subtitle: 'Copy this cursor-reactive component directly into your app.',
    copy: 'Copy code',
    copied: 'Copied!',
    download: 'Download',
    viewCode: 'View code',
    followCursor: 'Follow cursor',
    autoBlink: 'Auto blink',
    idleBreath: 'Breathing'
  },

  timeline: {
    play: 'Start playback',
    pause: 'Stop playback',
    addAnimation: 'Add an animation',
    preview: 'Preview',
    export: 'Export the montage',
    zoom: 'Track zoom',
    blockAria: '{state}, {duration}',
    blockDurationAria: 'Duration of {state}, {duration}',
    blockRemoveAria: 'Remove {state}'
  },

  dialog: {
    cancel: 'Cancel',
    nameCreateTitle: 'New cycle',
    nameRenameTitle: 'Rename cycle',
    nameField: 'Cycle name',
    nameCreate: 'Create',
    nameRename: 'Rename',
    removeTitle: 'Delete "{name}"?',
    removeDetail:
      'This sequence will be lost, along with its animation. | This sequence will be lost, along with its {n} animations.',
    removeConfirm: 'Delete'
  },

  cycles: {
    defaultName: 'Default cycle',
    newName: 'My cycle',
    menuNew: 'New cycle',
    menuRenameAria: 'Rename {name}',
    menuRemoveAria: 'Delete {name}'
  },

  units: {
    seconds: '{n} s',
    secondsShort: '{n}s'
  },

  settings: {
    title: 'Settings',
    language: 'Language',
    about: 'About',
    credits: 'Made with ❤️ by {name}',
    creditsAria: 'Elavazhagan (elavazhagan.me), in a new tab',
    github: 'View the project on GitHub',
    githubAria: 'The project repository on GitHub, in a new tab'
  },

  states: {
    idle: 'Idle',
    thinking: 'Thinking',
    wink: 'Wink',
    wide: 'Wide eyes',
    alert: 'Alert',
    notify: 'Notification',
    exclaim: 'Exclamation',
    sleep: 'Sleep',
    egg: 'Egg',
    hexagon: 'Hexagon',
    play: 'Play',
    orbit: 'Orbit',
    burst: 'Burst',
    comet: 'Comet',
    bounce: 'Bounce',
    nod: 'Nod',
    shake: 'Shake',
    pulse: 'Pulse',
    wobble: 'Wobble',
    float: 'Float',
    spin: 'Spin',
    peek: 'Peek',
    dizzy: 'Dizzy',
    sparkle: 'Sparkle',
    hop: 'Hop',
    stretch: 'Stretch',
    wave: 'Wave',
    blink: 'Blink',
    squish: 'Squish',
    tilt: 'Tilt',
    pop: 'Pop',
    sway: 'Sway',
    roll: 'Roll',
    confetti: 'Confetti',
    swirl: 'Swirl'
  },

  shapes: {
    cercle: 'Circle',
    galet: 'Pebble',
    squircle: 'Squircle',
    capsule: 'Capsule',
    triangle: 'Triangle',
    hexagone: 'Hexagon',
    nuage: 'Cloud',
    goutte: 'Droplet',
    losange: 'Diamond',
    pentagone: 'Pentagon',
    etoile: 'Star',
    coeur: 'Heart',
    octogone: 'Octagon',
    oeuf: 'Egg',
    fleur: 'Flower',
    trefle: 'Clover',
    badge: 'Badge',
    bouclier: 'Shield',
    fantome: 'Ghost',
    couronne: 'Crown',
    ours: 'Bear',
    chat: 'Cat'
  },

  colors: {
    encre: 'Ink',
    creme: 'Cream',
    brun: 'Brown',
    rouge: 'Red',
    orange: 'Orange',
    ambre: 'Amber',
    vert: 'Green',
    turquoise: 'Turquoise',
    bleu: 'Blue',
    violet: 'Purple',
    rose: 'Pink',
    gris: 'Grey'
  },

  expressions: {
    neutre: 'Neutral',
    attentif: 'Attentive',
    surpris: 'Surprised',
    excite: 'Excited',
    heureux: 'Happy',
    hilare: 'Laughing',
    colere: 'Angry',
    triste: 'Sad',
    effraye: 'Scared',
    mefiant: 'Suspicious',
    confus: 'Confused',
    curieux: 'Curious',
    fier: 'Proud',
    timide: 'Shy',
    blase: 'Unimpressed',
    somnolent: 'Sleepy'
  }
}

export default en
