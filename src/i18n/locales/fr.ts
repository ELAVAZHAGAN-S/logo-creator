/**
 * Locale de reference. Les deux autres sont typees `typeof fr`, donc c'est ce
 * fichier qui definit le contrat : y ajouter une cle fait echouer `vue-tsc` sur
 * `en.ts` et `zh.ts` jusqu'a ce qu'elles soient traduites.
 *
 * Surtout PAS de `as const` : chaque valeur deviendrait son propre type
 * litteral, et toute traduction serait alors refusee comme n'etant pas la
 * chaine francaise.
 *
 * Les guillemets et les espaces font partie de la traduction, pas du code : le
 * francais veut « ... » avec espaces insecables, l'anglais "...", le chinois
 * n'a pas d'espace avant ses unites. Aucun composant ne doit les ajouter.
 */
export default {
  app: {
    name: 'Pupil',
    title: 'Pupil — avatar SVG animé',
    botAria: 'Avatar Pupil animé'
  },

  gallery: {
    back: 'Retour au lecteur'
  },

  rail: {
    nav: 'Sections',
    customize: 'Personnaliser',
    animations: 'Animations',
    animations3d: 'Animations 3D',
    code: 'Composant',
    settings: 'Réglages'
  },

  panel: {
    /**
     * Au SINGULIER, comme les trois autres : un titre de grille nomme ce qu'un
     * clic pose, pas le nombre de vignettes proposees. Le pluriel reste au rail,
     * qui nomme la vue et non le choix (`rail.animations`).
     */
    animations: 'Animation',
    shape: 'Forme',
    expression: 'Expression',
    color: 'Couleur',
    eyeColor: 'Couleur des yeux',
    eyeColorAuto: 'Par défaut (fond)',
    bgColor: 'Couleur de fond',
    eyeSize: 'Taille des yeux',
    material: 'Matériau',
    depth: 'Profondeur 3D',
    rotation: 'Angle 3D',
    resetRotation: 'Réinitialiser',
    customColor: 'Couleur personnalisée',
    chooseShape: 'Choisir une forme',
    chooseShapeDetail: 'Cette animation utilisera la forme sélectionnée.',
    importShape: 'Importer une forme',
    importShapeDetail: 'Importez un logo ou une image pour en extraire le contour. Vous pourrez ensuite ajuster la position des yeux.',
    importRuleOne: "L'image ne doit contenir qu'un seul objet à transformer en forme.",
    importRuleSize: "La taille de l'objet doit être grande et nette.",
    importRuleConnected: "Toutes les parties doivent être reliées (sans éléments détachés).",
    importChooseFile: 'Glissez une image ici ou cliquez pour importer (PNG, SVG, JPG)',
    importName: 'Nom de la forme',
    importEyeX: 'Position yeux X',
    importEyeY: 'Position yeux Y',
    importResetEyes: 'Réinitialiser',
    importConfirm: 'Ajouter la forme',
    importError: "Impossible d'extraire une silhouette de cette image.",
    editShape: 'Modifier la forme',
    editShapeDetail: 'Ajustez le nom ou la position des yeux.',
    saveShape: 'Enregistrer',
    editCustomShape: 'Modifier {name}',
    removeCustomShape: 'Supprimer {name}'
  },

  /**
   * Barre d'export de la vue Personnaliser. Les libelles du menu sont des
   * ACTIONS et pas des noms de format : « Télécharger le PNG » se comprend sans
   * savoir ce qu'est un PNG, « PNG · 1024 px » demande de trancher une question
   * qui n'est pas celle de l'utilisateur.
   */
  export: {
    action: 'Exporter en PNG',
    more: 'Autres formats',
    png: 'Télécharger le PNG',
    svg: 'Télécharger le SVG',
    anime: "Télécharger l'animation SVG",
    gif: 'Télécharger le GIF animé',
    cycleDetail: 'La vidéo est plus légère et plus fluide ; le GIF passe partout.',
    cycleFormat: 'Format',
    cycle_mp4: 'Vidéo MP4',
    cycle_mp4_aide: 'Léger et fluide, fond obligatoire',
    cycle_gif: 'GIF animé',
    cycle_gif_aide: 'Lu partout, plus lourd',
    cycleProgress: 'Export en cours…',
    cycleReessayer: 'Réessayer',
    gifTitle: 'Télécharger le GIF animé',
    gifDetail:
      "Le GIF ne gère la transparence qu'en tout ou rien : sans fond, le contour de la boule est un peu dur.",
    gifBackground: 'Fond',
    fond_blanc: 'Fond blanc',
    fond_blanc_aide: 'Contour lisse, à poser sur du clair',
    fond_transparent: 'Fond transparent',
    fond_transparent_aide: "S'adapte à tout fond, contour un peu dur",
    gifConfirm: 'Télécharger',
    copie: "Copier l'image",
    copieSvg: 'Copier le SVG',
    done: 'Exporté',
    copied: 'Copié',
    failed: "Échec de l'export"
  },

  exporting: {
    titlePng: 'Export PNG en cours…',
    titleSvg: 'Préparation du SVG…',
    titleAnime: 'Création du SVG animé…',
    titleGif: 'Encodage du GIF animé…',
    titleMp4: 'Rendu vidéo MP4…',
    titleCopy: 'Copie dans le presse-papiers…',
    rendering: 'Rendu',
    success: 'Succès !',
    starting: 'Échauffement des pixels — c’est parti !',
    halfway: 'Superbe ! Déjà plus de la moitié.',
    almostDone: 'Presque prêt — dernières retouches !',
    fact1: 'Le saviez-vous ? Les yeux de Pupil suivent le curseur sur une vraie sphère 3D.',
    fact2: 'Astuce : glissez directement sur un bot 3D, Verre ou Peluche pour le pivoter.',
    fact3: 'Le saviez-vous ? Les rendus Verre et Peluche tournent sur des shaders WebGL2.',
    fact4: 'Astuce : exportez votre bot en composant React, Vue ou HTML prêt à l’emploi.',
    fact5: 'Les grandes marques naissent de micro-interactions mémorables !'
  },

  preview: {
    exit: "Quitter l'aperçu",
    /** Nom de la touche tel qu'il est grave sur le clavier de la langue. */
    key: 'Échap'
  },

  code: {
    title: 'Exporter en composant',
    subtitle: 'Copiez ce composant interactif prêt à l’emploi dans votre application.',
    copy: 'Copier le code',
    copied: 'Copié !',
    download: 'Télécharger',
    viewCode: 'Voir le code',
    followCursor: 'Suivre le curseur',
    autoBlink: 'Clignement auto',
    idleBreath: 'Respiration'
  },

  timeline: {
    play: 'Lancer la lecture',
    pause: 'Arrêter la lecture',
    addAnimation: 'Ajouter une animation',
    preview: 'Aperçu',
    export: 'Exporter le montage',
    zoom: 'Zoom de la piste',
    blockAria: '{state}, {duration}',
    blockDurationAria: 'Durée de {state}, {duration}',
    blockRemoveAria: 'Retirer {state}'
  },

  dialog: {
    cancel: 'Annuler',
    nameCreateTitle: 'Nouveau cycle',
    nameRenameTitle: 'Renommer le cycle',
    nameField: 'Nom du cycle',
    nameCreate: 'Créer',
    nameRename: 'Renommer',
    removeTitle: 'Supprimer « {name} » ?',
    removeDetail:
      'Ce montage sera perdu, avec son animation. | Ce montage sera perdu, avec ses {n} animations.',
    removeConfirm: 'Supprimer'
  },

  cycles: {
    defaultName: 'Cycle par défaut',
    newName: 'Mon cycle',
    menuNew: 'Nouveau cycle',
    menuRenameAria: 'Renommer {name}',
    menuRemoveAria: 'Supprimer {name}'
  },

  units: {
    seconds: '{n} s',
    /** Graduation de la règle : serré, le chiffre est déjà petit. */
    secondsShort: '{n}s'
  },

  settings: {
    title: 'Réglages',
    language: 'Langue',
    about: 'À propos',
    credits: 'Créé avec ❤️ par {name}',
    creditsAria: 'Elavazhagan (elavazhagan.me), dans un nouvel onglet',
    github: 'Voir le projet sur GitHub',
    githubAria: 'Le dépôt du projet sur GitHub, dans un nouvel onglet',
    replayTour: 'Lancer la visite guidée'
  },

  tour: {
    welcomeTitle: 'Bienvenue sur Pupil !',
    welcomeBody:
      'Créez, animez et exportez votre propre mascotte interactive pour vos sites, apps et logos — sans effort.',
    welcomeBullet1: '22+ formes, expressions et import de logo en SVG/PNG',
    welcomeBullet2: '34 animations et éditeur de piste multi-formes (GIF / MP4)',
    welcomeBullet3: 'Export de composant réactif au curseur (HTML, React, Vue)',
    welcomeAsk: 'Voulez-vous suivre une visite interactive rapide ?',
    startTour: 'Démarrer la visite',
    noThanks: 'Plus tard',
    tryIt: 'Essayez ici',
    skip: 'Passer',
    back: 'Précédent',
    next: 'Suivant',
    done: 'Terminer',
    clickToContinue: 'Cliquez sur le bouton en surbrillance',
    stepOf: 'Étape {current} sur {total}',
    step1Title: '22+ formes et import d’image',
    step1Body:
      'Essayez de cliquer sur une forme ci-contre, ou sur + pour importer une image PNG, SVG ou JPG.',
    stepMaterialTitle: 'Matériaux & profondeur 3D',
    stepMaterialBody:
      'Passez entre les rendus Plat, 3D, Verre et Peluche. Glissez directement sur le bot 3D pour le faire pivoter.',
    step2Title: '16 expressions',
    step2Body:
      'Choisissez une humeur pour votre bot — chaque expression anime ses yeux en direct.',
    step3Title: 'Couleur du corps',
    step3Body:
      'Choisissez une couleur prédéfinie ou cliquez sur + pour sélectionner n’importe quelle couleur.',
    step4Title: 'Couleur des yeux',
    step4Body:
      'Gardez le contraste automatique ou choisissez une couleur d’yeux personnalisée via +.',
    stepBgColorTitle: 'Couleur de fond',
    stepBgColorBody:
      'Changez la couleur de fond du site pour tester votre bot sur fond clair ou sombre.',
    step5Title: 'Taille des yeux',
    step5Body:
      'Glissez le curseur pour redimensionner les yeux de 50 % à 180 % et réinitialisez en un clic.',
    step6Title: 'Exporter votre bot',
    step6Body:
      'Plus tard, vous pourrez télécharger votre bot en PNG, SVG, SVG animé ou GIF, ou le copier.',
    step7Title: 'Ouvrir les Animations',
    step7Body:
      'Cliquez sur l’icône Animations en surbrillance pour passer au studio d’animation.',
    step8Title: '34 animations et blocs multi-formes',
    step8Body:
      'Essayez de cliquer sur une animation pour l’ajouter à la piste (certaines permettent de choisir une forme).',
    step9Title: 'Éditeur de piste',
    step9Body:
      'Essayez de lire, parcourir la piste ou redimensionner les blocs en glissant leurs bords.',
    stepAnim3dNavTitle: 'Ouvrir les animations 3D',
    stepAnim3dNavBody:
      'Cliquez sur l’icône Cube 3D en surbrillance pour accéder au studio d’animations 3D.',
    stepAnim3dPanelTitle: 'Studio d’animations 3D',
    stepAnim3dPanelBody:
      'Explorez des scènes 3D interactives (Radar Scan, Écoute, Suivi du curseur, etc.) compatibles avec 3D, Glass et Fluffy, puis exportez-les.',
    step10Title: 'Ouvrir l’Export de Code',
    step10Body:
      'Cliquez sur l’icône Code (</>) en surbrillance pour passer à l’export de composant.',
    step11Title: 'Composant réactif au curseur',
    step11Body:
      'Déplacez votre curseur sur la scène pour tester le suivi des yeux et changez de format (HTML, React, Vue).',
    step12Title: 'Ouvrir les Réglages',
    step12Body:
      'Cliquez sur l’icône Réglages en surbrillance pour accéder aux langues et à cette visite.',
    step13Title: 'Langue et visite guidée',
    step13Body:
      'Essayez de changer de langue à tout moment ou relancez cette visite guidée depuis ici.'
  },

  states: {
    idle: 'Repos',
    thinking: 'Réflexion',
    wink: "Clin d'œil",
    wide: 'Yeux écarquillés',
    alert: 'Alerte',
    notify: 'Notification',
    exclaim: 'Exclamation',
    sleep: 'Veille',
    egg: 'Œuf',
    hexagon: 'Hexagone',
    play: 'Lecture',
    orbit: 'Orbite',
    burst: 'Éclatement',
    comet: 'Comète',
    bounce: 'Rebond',
    nod: 'Oui',
    shake: 'Non',
    pulse: 'Pouls',
    wobble: 'Gelée',
    float: 'Flotter',
    spin: 'Toupie',
    peek: 'Coucou',
    dizzy: 'Étourdi',
    sparkle: 'Étincelle',
    hop: 'Sautillement',
    stretch: 'Étirement',
    wave: 'Salut',
    blink: 'Clignement',
    squish: 'Écrasement',
    tilt: 'Penche',
    pop: 'Pop',
    sway: 'Balancement',
    roll: 'Roulade',
    confetti: 'Confetti',
    swirl: 'Tourbillon'
  },

  shapes: {
    cercle: 'Cercle',
    galet: 'Galet',
    squircle: 'Squircle',
    capsule: 'Capsule',
    triangle: 'Triangle',
    hexagone: 'Hexagone',
    nuage: 'Nuage',
    goutte: 'Goutte',
    losange: 'Losange',
    pentagone: 'Pentagone',
    etoile: 'Étoile',
    coeur: 'Cœur',
    octogone: 'Octogone',
    oeuf: 'Œuf',
    fleur: 'Fleur',
    trefle: 'Trèfle',
    badge: 'Badge',
    bouclier: 'Bouclier',
    fantome: 'Fantôme',
    couronne: 'Couronne',
    ours: 'Ours',
    chat: 'Chat'
  },

  colors: {
    encre: 'Encre',
    creme: 'Crème',
    brun: 'Brun',
    rouge: 'Rouge',
    orange: 'Orange',
    ambre: 'Ambre',
    vert: 'Vert',
    turquoise: 'Turquoise',
    bleu: 'Bleu',
    violet: 'Violet',
    rose: 'Rose',
    gris: 'Gris'
  },

  materials: {
    flat: 'Plat',
    '3d': '3D',
    glass: 'Verre',
    fluffy: 'Peluche'
  },
  anim3d: {
    title: 'Animations 3D',
    playback: 'Lecture',
    play: 'Lire',
    pause: 'Pause',
    followCursor: 'Suivre le curseur',
    copyCode: 'Code',
    categories: {
      showcase: '3D',
      agent: 'Agent',
      reaction: 'UI'
    },
    items: {
      turntable: { name: 'Rotation 360°', desc: 'Rotation fluide en 3D' },
      hover3d: { name: 'Lévitation', desc: 'Flottement doux sans gravité' },
      thinking3d: { name: 'Réflexion', desc: 'Pose pensive pour agent IA' },
      working3d: { name: 'Traitement', desc: 'Rythme actif avec rubans' },
      listening3d: { name: 'Écoute', desc: 'Inclinaison attentive (micro)' },
      scan3d: { name: 'Radar', desc: 'Balayage gauche-droite 3D' },
      celebrate3d: { name: 'Succès 360°', desc: 'Tour festif et saut joyeux' },
      nod3d: { name: 'Oui (Hoche)', desc: 'Double hochement de tête' },
      shake3d: { name: 'Non (Erreur)', desc: 'Secousse horizontale amortie' },
      peek3d: { name: 'Coucou 3D', desc: 'Regard curieux de côté' },
      bounce3d: { name: 'Rebond 3D', desc: 'Saut élastique avec roulis' },
      alert3d: { name: 'Alerte', desc: 'Impulsion bloquée / attention' }
    }
  },
  expressions: {
    neutre: 'Neutre',
    attentif: 'Attentif',
    surpris: 'Surpris',
    excite: 'Excité',
    heureux: 'Heureux',
    hilare: 'Hilare',
    colere: 'En colère',
    triste: 'Triste',
    effraye: 'Effrayé',
    mefiant: 'Méfiant',
    confus: 'Confus',
    curieux: 'Curieux',
    fier: 'Fier',
    timide: 'Timide',
    blase: 'Blasé',
    somnolent: 'Somnolent'
  }
}
