import type fr from './fr'

/**
 * Chinois simplifie. Trois differences typographiques portees par la traduction
 * et pas par le code :
 *
 * - ponctuation pleine largeur (， 。 ？ “ ”), y compris dans les gabarits ;
 * - pas de pluriel : `removeDetail` n'a qu'une forme, et le classificateur `个`
 *   est obligatoire devant le nom compte ;
 * - une espace fine separe les chiffres latins des caracteres chinois, sauf
 *   dans la graduation de la regle ou la place manque.
 */
const zh: typeof fr = {
  app: {
    name: 'bloub',
    title: 'bloub — 动画 SVG 头像',
    botAria: 'bloub 动画头像'
  },

  gallery: {
    back: '返回播放器'
  },

  rail: {
    nav: '版块',
    customize: '个性化',
    animations: '动画',
    code: '组件代码',
    settings: '设置'
  },

  panel: {
    animations: '动画',
    shape: '形状',
    expression: '表情',
    color: '颜色',
    eyeColor: '眼睛颜色',
    eyeColorAuto: '默认（背景）',
    eyeSize: '眼睛大小',
    customColor: '自定义颜色',
    chooseShape: '选择形状',
    chooseShapeDetail: '此动画将使用所选形状。',
    importShape: '导入形状',
    importShapeDetail: '上传徽标或图片以提取轮廓作为机器人形状。上传后还可以随时调整眼睛位置。',
    importRuleOne: '图片中应只包含一个用于生成形状的主体。',
    importRuleSize: '主体尺寸应尽量大且清晰。',
    importRuleConnected: '主体的各个部分应保持连接（不要有分离的脚部等断开部分）。',
    importChooseFile: '将图片拖放到此处，或点击上传（PNG、SVG、JPG）',
    importName: '形状名称',
    importEyeX: '眼睛水平位置',
    importEyeY: '眼睛垂直位置',
    importResetEyes: '重置',
    importConfirm: '添加形状',
    importError: '无法从此图片提取轮廓。',
    editShape: '编辑形状',
    editShapeDetail: '调整形状名称或眼睛位置。',
    saveShape: '保存',
    editCustomShape: '编辑 {name}',
    removeCustomShape: '删除 {name}'
  },

  export: {
    action: '导出 PNG',
    more: '其他格式',
    png: '下载 PNG',
    svg: '下载 SVG',
    anime: '下载 SVG 动图',
    gif: '下载 GIF 动图',
    cycleDetail: '视频更轻更流畅；GIF 到处都能播放。',
    cycleFormat: '格式',
    cycle_mp4: 'MP4 视频',
    cycle_mp4_aide: '轻巧流畅，必须有背景',
    cycle_gif: 'GIF 动图',
    cycle_gif_aide: '到处可播，体积更大',
    cycleProgress: '正在导出…',
    cycleReessayer: '重试',
    gifTitle: '下载 GIF 动图',
    gifDetail: 'GIF 的透明只有全有或全无：不加背景时，球体边缘会略显生硬。',
    gifBackground: '背景',
    fond_blanc: '白色背景',
    fond_blanc_aide: '边缘平滑，适合浅色底',
    fond_transparent: '透明背景',
    fond_transparent_aide: '适配任何背景，边缘略硬',
    gifConfirm: '下载',
    copie: '复制图片',
    copieSvg: '复制 SVG',
    done: '已导出',
    copied: '已复制',
    failed: '导出失败'
  },

  preview: {
    exit: '退出预览',
    key: 'Esc'
  },

  code: {
    title: '导出为组件',
    subtitle: '将此响应光标的交互组件直接复制到您的应用中。',
    copy: '复制代码',
    copied: '已复制！',
    download: '下载文件',
    viewCode: '查看代码',
    followCursor: '跟随光标',
    autoBlink: '自动眨眼',
    idleBreath: '呼吸动画'
  },

  timeline: {
    play: '开始播放',
    pause: '停止播放',
    addAnimation: '添加动画',
    preview: '预览',
    export: '导出动画序列',
    zoom: '轨道缩放',
    blockAria: '{state}，{duration}',
    blockDurationAria: '{state} 的时长，{duration}',
    blockRemoveAria: '移除 {state}'
  },

  dialog: {
    cancel: '取消',
    nameCreateTitle: '新建序列',
    nameRenameTitle: '重命名序列',
    nameField: '序列名称',
    nameCreate: '创建',
    nameRename: '重命名',
    removeTitle: '删除“{name}”？',
    removeDetail: '该序列将被删除，其中包含的 {n} 个动画也将一并丢失。',
    removeConfirm: '删除'
  },

  cycles: {
    defaultName: '默认序列',
    newName: '我的序列',
    menuNew: '新建序列',
    menuRenameAria: '重命名 {name}',
    menuRemoveAria: '删除 {name}'
  },

  units: {
    seconds: '{n} 秒',
    secondsShort: '{n}秒'
  },

  settings: {
    title: '设置',
    language: '语言',
    about: '关于',
    credits: '由 {name} 用 ❤️ 打造',
    creditsAria: 'Elavazhagan（elavazhagan.me），在新标签页中打开',
    github: '在 GitHub 上查看项目',
    githubAria: '项目的 GitHub 仓库，在新标签页中打开'
  },

  states: {
    idle: '静止',
    thinking: '思考',
    wink: '眨眼',
    wide: '睁大眼睛',
    alert: '警示',
    notify: '通知',
    exclaim: '感叹号',
    sleep: '休眠',
    egg: '蛋形',
    hexagon: '六边形',
    play: '播放',
    orbit: '轨道',
    burst: '爆散',
    comet: '彗星',
    bounce: '弹跳',
    nod: '点头',
    shake: '摇头',
    pulse: '心跳',
    wobble: '摇晃',
    float: '漂浮',
    spin: '旋转',
    peek: '探头',
    dizzy: '眩晕',
    sparkle: '闪烁',
    hop: '小跳',
    stretch: '拉伸',
    wave: '挥手',
    blink: '眨眨眼',
    squish: '压扁',
    tilt: '歪头',
    pop: '弹出',
    sway: '摇摆',
    roll: '翻滚',
    confetti: '彩带',
    swirl: '漩涡'
  },

  shapes: {
    cercle: '圆形',
    galet: '卵石',
    squircle: '圆角方形',
    capsule: '胶囊',
    triangle: '三角形',
    hexagone: '六边形',
    nuage: '云朵',
    goutte: '水滴',
    losange: '菱形',
    pentagone: '五边形',
    etoile: '星形',
    coeur: '心形',
    octogone: '八边形',
    oeuf: '蛋形',
    fleur: '花朵',
    trefle: '四叶草',
    badge: '徽章',
    bouclier: '盾牌',
    fantome: '幽灵',
    couronne: '皇冠',
    ours: '小熊',
    chat: '猫咪'
  },

  colors: {
    encre: '墨黑',
    creme: '奶油白',
    brun: '棕色',
    rouge: '红色',
    orange: '橙色',
    ambre: '琥珀色',
    vert: '绿色',
    turquoise: '青绿色',
    bleu: '蓝色',
    violet: '紫色',
    rose: '粉色',
    gris: '灰色'
  },

  expressions: {
    neutre: '平静',
    attentif: '专注',
    surpris: '惊讶',
    excite: '兴奋',
    heureux: '开心',
    hilare: '大笑',
    colere: '生气',
    triste: '难过',
    effraye: '害怕',
    mefiant: '怀疑',
    confus: '困惑',
    curieux: '好奇',
    fier: '得意',
    timide: '羞怯',
    blase: '无趣',
    somnolent: '困倦'
  }
}

export default zh
