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
    animations3d: '3D Animations',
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
    bgColor: 'Background colour',
    eyeSize: 'Eye size',
    material: 'Material',
    depth: '3D Depth',
    rotation: '3D Angle',
    resetRotation: 'Reset',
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

  exporting: {
    titlePng: 'Exporting PNG…',
    titleSvg: 'Preparing SVG…',
    titleAnime: 'Building Animated SVG…',
    titleGif: 'Baking Animated GIF…',
    titleMp4: 'Rendering MP4 Video…',
    titleCopy: 'Copying to Clipboard…',
    rendering: 'Rendering',
    success: 'Success!',
    starting: 'Warming up the pixels — you’ve got this!',
    halfway: 'Looking sharp! Over halfway there.',
    almostDone: 'Almost ready — adding the final polish!',
    fact1: 'Fun fact: Pupil’s eyes track your cursor on a real 3D sphere.',
    fact2: 'Tip: Drag directly on any 3D, Glass, or Fluffy bot to spin it around.',
    fact3: 'Fun fact: Glass and Fluffy finishes run on live WebGL2 shaders.',
    fact4: 'Tip: You can export your bot as ready-to-use React, Vue, or HTML code.',
    fact5: 'Great brands start with memorable micro-interactions!'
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
    githubAria: 'The project repository on GitHub, in a new tab',
    replayTour: 'Start guided tour'
  },

  tour: {
    welcomeTitle: 'Welcome to Pupil!',
    welcomeBody:
      'Design, animate, and export your own interactive mascot & brand bot for websites, apps, and logos — all in your browser.',
    welcomeBullet1: '22+ shapes, expressions, custom colors & image-to-shape import',
    welcomeBullet2: '34 animations & multi-shape timeline editor (PNG, SVG, GIF, MP4)',
    welcomeBullet3: 'Live cursor-reactive component code (HTML, React, Vue + Tailwind)',
    welcomeAsk: 'Would you like a quick interactive tour?',
    startTour: 'Start tour',
    noThanks: 'Skip for now',
    tryIt: 'Try it',
    skip: 'Skip',
    back: 'Back',
    next: 'Next',
    done: 'Finish',
    clickToContinue: 'Click the highlighted button',
    stepOf: '{current} / {total}',
    step1Title: '22+ Shapes & Image Import',
    step1Body:
      'Try clicking any shape here, or click + at the end to turn a PNG, SVG, or JPG image into a custom shape.',
    stepMaterialTitle: 'Materials & 3D Depth',
    stepMaterialBody:
      'Switch between Flat, 3D, Glass, and Fluffy finishes. Drag directly on the 3D bot to rotate it and adjust depth.',
    step2Title: '16 Expressions',
    step2Body:
      'Try switching expressions — each one updates your bot’s eyes and mood live on the canvas.',
    step3Title: 'Body Color',
    step3Body:
      'Pick any preset palette color or click + at the end to choose any custom color.',
    step4Title: 'Eye Color',
    step4Body:
      'Keep Auto contrast or pick a custom eye color with + to match your brand.',
    stepBgColorTitle: 'Background Color',
    stepBgColorBody:
      'Change the entire site background color to preview your bot on light or dark themes.',
    step5Title: 'Eye Size',
    step5Body:
      'Drag the slider to resize the eyes from 50% to 180%, or click Reset to return to 100%.',
    step6Title: 'Export Image or Animation',
    step6Body:
      'Whenever you are ready, export your bot as PNG, SVG, animated SVG, or GIF, or copy it to your clipboard.',
    step7Title: 'Open Animations',
    step7Body:
      'Click the highlighted Animations icon in the bar to switch to the Animation Studio.',
    step8Title: '34 Animations & Multi-Shape Blocks',
    step8Body:
      'Try clicking any animation to add it to your timeline. Shape-based animations let you pick a shape per block.',
    step9Title: 'Timeline Editor',
    step9Body:
      'Try playing, scrubbing, or dragging block edges to resize durations and manage saved cycles.',
    stepAnim3dNavTitle: 'Open 3D Animations',
    stepAnim3dNavBody:
      'Click the highlighted 3D cube icon to explore live 3D, Glass, and Fluffy animations.',
    stepAnim3dPanelTitle: '3D Animation Studio',
    stepAnim3dPanelBody:
      'Switch between 3D, Glass, and Fluffy, pick dev-ready presets like Radar Scan or Listening, adjust speed, and export GIF/PNG or code.',
    step10Title: 'Open Component Code Export',
    step10Body:
      'Click the highlighted Code (</>) icon in the bar to switch to cursor-reactive component export.',
    step11Title: 'Cursor-Reactive Component Export',
    step11Body:
      'Move your cursor around to test live eye tracking, or switch between HTML, React JSX/TSX, and Vue 3 + Tailwind.',
    step12Title: 'Open Settings',
    step12Body:
      'Click the highlighted Settings icon in the bar to open language options and tour controls.',
    step13Title: 'Language & Tour',
    step13Body:
      'Try switching between English, French, Chinese, and Tamil anytime, or replay this tour from here.'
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

  materials: {
    flat: 'Flat',
    '3d': '3D',
    glass: 'Glass',
    fluffy: 'Fluffy'
  },
  anim3d: {
    title: '3D Animations',
    playback: 'Playback',
    play: 'Play',
    pause: 'Pause',
    followCursor: 'Follow cursor',
    copyCode: 'Get Code',
    categories: {
      showcase: '3D',
      agent: 'Agent',
      reaction: 'UI'
    },
    items: {
      turntable: { name: 'Turntable 360°', desc: 'Smooth full 3D showcase spin' },
      hover3d: { name: 'Zero-G Hover', desc: 'Weightless levitation & drift' },
      thinking3d: { name: 'Thinking', desc: 'LLM pondering tilt & gaze' },
      working3d: { name: 'Processing', desc: 'Active task groove & ribbons' },
      listening3d: { name: 'Listening', desc: 'Attentive voice/mic lean-in' },
      scan3d: { name: 'Radar Scan', desc: 'Left-right 3D search sweep' },
      celebrate3d: { name: 'Success Flip', desc: '360° celebratory spin & hop' },
      nod3d: { name: 'Confirm Nod', desc: 'Friendly vertical double-nod' },
      shake3d: { name: 'Error Shake', desc: 'Damped horizontal rejection' },
      peek3d: { name: 'Peek-a-Boo', desc: 'Playful 3D side-turn peek' },
      bounce3d: { name: 'Spring Pop', desc: 'Elastic 3D hop & tilt' },
      alert3d: { name: 'Alert / Blocked', desc: 'Attention pulse & warning tilt' }
    }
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
