import type fr from './fr'

/**
 * Tamil (தமிழ்) locale, typed against `typeof fr`.
 */
const ta: typeof fr = {
  app: {
    name: 'bloub',
    title: 'bloub — அசைவூட்ட SVG அவதாரம்',
    botAria: 'அசைவூட்ட bloub அவதாரம்'
  },

  gallery: {
    back: 'இயக்கிக்குத் திரும்பு'
  },

  rail: {
    nav: 'பிரிவுகள்',
    customize: 'தனிப்பயனாக்கு',
    animations: 'அசைவூட்டங்கள்',
    code: 'கூறு குறியீடு',
    settings: 'அமைப்புகள்'
  },

  panel: {
    animations: 'அசைவூட்டம்',
    shape: 'வடிவம்',
    expression: 'பாவனை',
    color: 'நிறம்',
    eyeColor: 'கண் நிறம்',
    eyeColorAuto: 'இயல்புநிலை (பின்னணி)',
    eyeSize: 'கண் அளவு',
    customColor: 'விருப்ப நிறம்',
    chooseShape: 'வடிவத்தைத் தேர்ந்தெடுக்கவும்',
    chooseShapeDetail: 'இந்த அசைவூட்டம் தேர்ந்தெடுக்கப்பட்ட வடிவத்தைப் பயன்படுத்தும்.',
    importShape: 'வடிவத்தை இறக்குமதி செய்',
    importShapeDetail: 'வெளிப்புற வடிவத்தைப் பெற ஒரு லோகோ அல்லது படத்தை பதிவேற்றவும். பதிவேற்றிய பிறகும் கண் நிலையை மாற்றிக்கொள்ளலாம்.',
    importRuleOne: 'படத்தில் வடிவமாக மாற்ற ஒரே ஒரு பொருள் மட்டுமே இருக்க வேண்டும்.',
    importRuleSize: 'பொருளின் அளவு பெரியதாகவும் தெளிவாகவும் இருக்க வேண்டும்.',
    importRuleConnected: 'பொருளின் அனைத்துப் பகுதிகளும் இணைந்திருக்க வேண்டும் (கால் தனியாக, உடல் தனியாக பிரிந்திருக்கக் கூடாது).',
    importChooseFile: 'படத்தை இங்கே இழுத்து விடவும் அல்லது பதிவேற்ற கிளிக் செய்யவும் (PNG, SVG, JPG)',
    importName: 'வடிவத்தின் பெயர்',
    importEyeX: 'கண் நிலை X',
    importEyeY: 'கண் நிலை Y',
    importResetEyes: 'மீட்டமை',
    importConfirm: 'வடிவம் சேர்',
    importError: 'இந்தப் படத்திலிருந்து வடிவத்தைப் பெற முடியவில்லை.',
    editShape: 'வடிவத்தைத் திருத்து',
    editShapeDetail: 'வடிவத்தின் பெயர் அல்லது கண் நிலையை மாற்றவும்.',
    saveShape: 'சேமி',
    editCustomShape: '{name} திருத்து',
    removeCustomShape: '{name} நீக்கு'
  },

  export: {
    action: 'PNG ஆக ஏற்றுமதி செய்',
    more: 'பிற வடிவங்கள்',
    png: 'PNG பதிவிறக்கு',
    svg: 'SVG பதிவிறக்கு',
    anime: 'அசைவூட்ட SVG பதிவிறக்கு',
    gif: 'அசைவூட்ட GIF பதிவிறக்கு',
    cycleDetail: 'வீடியோ இலகுவானது மற்றும் மென்மையானது; GIF எங்கும் இயங்கும்.',
    cycleFormat: 'வடிவம்',
    cycle_mp4: 'MP4 வீடியோ',
    cycle_mp4_aide: 'இலகுவானது மற்றும் மென்மையானது, பின்னணி தேவை',
    cycle_gif: 'அசைவூட்ட GIF',
    cycle_gif_aide: 'எங்கும் இயங்கும், அளவு பெரியது',
    cycleProgress: 'ஏற்றுமதி ஆகிறது…',
    cycleReessayer: 'மீண்டும் முயற்சி செய்',
    gifTitle: 'அசைவூட்ட GIF பதிவிறக்கு',
    gifDetail:
      'GIF வெளிப்படைத்தன்மை முழுமையானது: பின்னணி இல்லாவிட்டால் விளிம்பு சற்று கடினமாக இருக்கலாம்.',
    gifBackground: 'பின்னணி',
    fond_blanc: 'வெள்ளை பின்னணி',
    fond_blanc_aide: 'மென்மையான விளிம்பு, வெளிர் தளங்களுக்கு',
    fond_transparent: 'வெளிப்படையான பின்னணி',
    fond_transparent_aide: 'எந்தப் பின்னணிக்கும் பொருந்தும், விளிம்பு சற்று கடினம்',
    gifConfirm: 'பதிவிறக்கு',
    copie: 'படத்தை நகலெடு',
    copieSvg: 'SVG நகலெடு',
    done: 'ஏற்றுமதி செய்யப்பட்டது',
    copied: 'நகலெடுக்கப்பட்டது',
    failed: 'ஏற்றுமதி தோல்வியடைந்தது'
  },

  preview: {
    exit: 'முன்னோட்டத்திலிருந்து வெளியேறு',
    key: 'Esc'
  },

  code: {
    title: 'கூறாக ஏற்றுமதி செய்',
    subtitle: 'சுட்டியைப் பின்தொடரும் இந்தக் கூறை உங்கள் செயலியில் நேரடியாகப் பயன்படுத்தவும்.',
    copy: 'குறியீட்டை நகலெடு',
    copied: 'நகலெடுக்கப்பட்டது!',
    download: 'பதிவிறக்கு',
    viewCode: 'குறியீட்டைப் பார்',
    followCursor: 'சுட்டியைப் பின்தொடர்',
    autoBlink: 'தானியங்கி இமைப்பு',
    idleBreath: 'மூச்சு அசைவு'
  },

  timeline: {
    play: 'இயக்கத் தொடங்கு',
    pause: 'இயக்கத்தை நிறுத்து',
    addAnimation: 'அசைவூட்டம் சேர்',
    preview: 'முன்னோட்டம்',
    export: 'தொகுப்பை ஏற்றுமதி செய்',
    zoom: 'காலவரிசை பெரிதாக்கல்',
    blockAria: '{state}, {duration}',
    blockDurationAria: '{state} கால அளவு, {duration}',
    blockRemoveAria: '{state} நீக்கு'
  },

  dialog: {
    cancel: 'ரத்து செய்',
    nameCreateTitle: 'புதிய சுழற்சி',
    nameRenameTitle: 'சுழற்சி பெயர் மாற்று',
    nameField: 'சுழற்சி பெயர்',
    nameCreate: 'உருவாக்கு',
    nameRename: 'பெயர் மாற்று',
    removeTitle: '"{name}" நீக்கவா?',
    removeDetail:
      'இந்தத் தொகுப்பு அதன் அசைவூட்டத்துடன் அழிக்கப்படும். | இந்தத் தொகுப்பு அதன் {n} அசைவூட்டங்களுடன் அழிக்கப்படும்.',
    removeConfirm: 'நீக்கு'
  },

  cycles: {
    defaultName: 'இயல்புநிலை சுழற்சி',
    newName: 'என் சுழற்சி',
    menuNew: 'புதிய சுழற்சி',
    menuRenameAria: '{name} பெயர் மாற்று',
    menuRemoveAria: '{name} நீக்கு'
  },

  units: {
    seconds: '{n} வி',
    secondsShort: '{n}வி'
  },

  settings: {
    title: 'அமைப்புகள்',
    language: 'மொழி',
    about: 'பற்றி',
    credits: '{name} ❤️ உடன் உருவாக்கியது',
    creditsAria: 'புதிய தாவலில் Elavazhagan (elavazhagan.me)',
    github: 'GitHub இல் திட்டத்தைப் பார்',
    githubAria: 'புதிய தாவலில் GitHub இல் திட்டக் களஞ்சியம்'
  },

  states: {
    idle: 'அமைதி',
    thinking: 'சிந்தனை',
    wink: 'கண் சிமிட்டல்',
    wide: 'விரிந்த கண்கள்',
    alert: 'எச்சரிக்கை',
    notify: 'அறிவிப்பு',
    exclaim: 'ஆச்சரியம்',
    sleep: 'தூக்கம்',
    egg: 'முட்டை',
    hexagon: 'அறுகோணம்',
    play: 'இயக்கு',
    orbit: 'சுற்றுப்பாதை',
    burst: 'வெடிப்பு',
    comet: 'வால்நட்சத்திரம்',
    bounce: 'துள்ளல்',
    nod: 'தலையசைப்பு',
    shake: 'தலையாட்டல்',
    pulse: 'துடிப்பு',
    wobble: 'தள்ளாட்டம்',
    float: 'மிதத்தல்',
    spin: 'சுழற்சி',
    peek: 'எட்டிப்பார்',
    dizzy: 'தலைசுற்றல்',
    sparkle: 'மின்னல்',
    hop: 'தாவுதல்',
    stretch: 'நீட்சி',
    wave: 'கைஅசைப்பு',
    blink: 'இமைத்தல்',
    squish: 'நசுக்கம்',
    tilt: 'சாய்வு',
    pop: 'வெளிப்படு',
    sway: 'ஊசலாட்டம்',
    roll: 'உருளல்',
    confetti: 'கொண்டாட்டம்',
    swirl: 'சுழல்'
  },

  shapes: {
    cercle: 'வட்டம்',
    galet: 'கூழாங்கல்',
    squircle: 'வளைவு சதுரம்',
    capsule: 'மாத்திரை',
    triangle: 'முக்கோணம்',
    hexagone: 'அறுகோணம்',
    nuage: 'மேகம்',
    goutte: 'துளி',
    losange: 'வைரம்',
    pentagone: 'ஐங்கோணம்',
    etoile: 'நட்சத்திரம்',
    coeur: 'இதயம்',
    octogone: 'எண்கோணம்',
    oeuf: 'முட்டை',
    fleur: 'மலர்',
    trefle: 'நான்கு இலை',
    badge: 'பதக்கம்',
    bouclier: 'கேடயம்',
    fantome: 'பேய்',
    couronne: 'கிரீடம்',
    ours: 'கரடி',
    chat: 'பூனை'
  },

  colors: {
    encre: 'மை கருப்பு',
    creme: 'கிரீம்',
    brun: 'பழுப்பு',
    rouge: 'சிவப்பு',
    orange: 'ஆரஞ்சு',
    ambre: 'அம்பர்',
    vert: 'பச்சை',
    turquoise: 'நீலப்பச்சை',
    bleu: 'நீலம்',
    violet: 'ஊதா',
    rose: 'இளஞ்சிவப்பு',
    gris: 'சாம்பல்'
  },

  expressions: {
    neutre: 'சாதாரணம்',
    attentif: 'கவனம்',
    surpris: 'வியப்பு',
    excite: 'உற்சாகம்',
    heureux: 'மகிழ்ச்சி',
    hilare: 'சிரிப்பு',
    colere: 'கோபம்',
    triste: 'சோகம்',
    effraye: 'பயம்',
    mefiant: 'சந்தேகம்',
    confus: 'குழப்பம்',
    curieux: 'ஆர்வம்',
    fier: 'பெருமை',
    timide: 'வெட்கம்',
    blase: 'சலிப்பு',
    somnolent: 'தூக்கக்கலக்கம்'
  }
}

export default ta
