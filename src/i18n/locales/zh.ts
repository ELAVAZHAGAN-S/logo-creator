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
    name: 'Pupil',
    title: 'Pupil — 动画 SVG 头像',
    botAria: 'Pupil 动画头像'
  },

  gallery: {
    back: '返回播放器'
  },

  rail: {
    nav: '版块',
    customize: '个性化',
    animations: '动画',
    animations3d: '3D 动画',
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
    bgColor: '背景颜色',
    eyeSize: '眼睛大小',
    material: '材质',
    depth: '3D 深度',
    rotation: '3D 角度',
    resetRotation: '重置',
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

  exporting: {
    titlePng: '正在导出 PNG…',
    titleSvg: '正在准备 SVG…',
    titleAnime: '正在生成动态 SVG…',
    titleGif: '正在制作动态 GIF…',
    titleMp4: '正在渲染 MP4 视频…',
    titleCopy: '正在复制到剪贴板…',
    rendering: '渲染中',
    success: '成功！',
    starting: '正在预热像素 — 马上就好！',
    halfway: '效果很棒！进度已过半。',
    almostDone: '即将完成 — 正在做最后润色！',
    fact1: '小知识：Pupil 的眼睛是在真实 3D 球面上追踪您的光标的。',
    fact2: '提示：直接在 3D、玻璃或毛绒机器人上拖动即可自由旋转。',
    fact3: '小知识：玻璃和毛绒材质由实时 WebGL2 着色器驱动。',
    fact4: '提示：您还可以直接导出可运行的 React、Vue 或 HTML 组件代码。',
    fact5: '伟大的品牌往往始于令人难忘的微交互！'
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
    githubAria: '项目的 GitHub 仓库，在新标签页中打开',
    replayTour: '开始引导导览'
  },

  tour: {
    welcomeTitle: '欢迎来到 Pupil！',
    welcomeBody:
      '在浏览器中轻松设计、制作动画并导出属于您的交互式吉祥物和品牌机器人，适用于网站、应用与 Logo。',
    welcomeBullet1: '22+ 种形状、表情、自定义配色与图片轮廓导入',
    welcomeBullet2: '34 种动画与多形状时间轴编辑器（支持 PNG、SVG、GIF、MP4）',
    welcomeBullet3: '实时光标交互组件代码导出（HTML、React、Vue + Tailwind）',
    welcomeAsk: '要开启一段简短的交互式导览吗？',
    startTour: '开始导览',
    noThanks: '暂不需要',
    tryIt: '试试看',
    skip: '跳过',
    back: '上一步',
    next: '下一步',
    done: '完成',
    clickToContinue: '请点击高亮的按钮',
    stepOf: '第 {current} / {total} 步',
    step1Title: '22+ 种形状与图片导入',
    step1Body: '点击任意形状试用，或点击末尾的 + 将 PNG、SVG、JPG 图片轮廓转为自定义形状。',
    stepMaterialTitle: '材质与 3D 深度',
    stepMaterialBody: '在扁平、3D、玻璃和毛绒材质之间切换。直接在 3D 机器人上拖动即可旋转角度。',
    step2Title: '16 种表情',
    step2Body: '尝试切换不同表情，画布上的机器人会实时呈现对应神态。',
    step3Title: '身体颜色',
    step3Body: '选择预设颜色，或点击末尾的 + 使用取色器挑选任意颜色。',
    step4Title: '眼睛颜色',
    step4Body: '保持自动对比色，或点击 + 自定义任意眼睛颜色。',
    stepBgColorTitle: '背景颜色',
    stepBgColorBody: '更改整个网站的背景颜色，在浅色或深色主题下预览您的机器人。',
    step5Title: '眼睛大小',
    step5Body: '拖动滑块在 50% 到 180% 之间调整眼睛大小，可随时一键重置。',
    step6Title: '导出图片或动画',
    step6Body: '之后您可以随时将机器人导出为 PNG、SVG、动态 SVG 或 GIF，或复制到剪贴板。',
    step7Title: '打开动画工作室',
    step7Body: '点击导航栏中高亮的动画图标，切换到动画视图。',
    step8Title: '34 种动画与多形状片段',
    step8Body: '点击任意动画添加到时间轴试用；基于形状的动画支持单独选形状。',
    step9Title: '时间轴编辑器',
    step9Body: '尝试播放、拖动进度条，或拖拽片段边缘调整时长。',
    stepAnim3dNavTitle: '打开 3D 动画',
    stepAnim3dNavBody: '点击高亮的 3D 立方体图标，体验实时 3D、玻璃与毛绒动画。',
    stepAnim3dPanelTitle: '3D 动画工作室',
    stepAnim3dPanelBody: '在 3D、玻璃与毛绒材质间切换，试用雷达扫描、聆听等预设，调节速度并导出 GIF/PNG 或代码。',
    step10Title: '打开组件代码导出',
    step10Body: '点击导航栏中高亮的代码 (</>) 图标，切换到组件代码导出视图。',
    step11Title: '光标交互组件代码',
    step11Body: '移动鼠标测试实时眼球追踪，并切换查看 HTML、React JSX/TSX 或 Vue 3 + Tailwind 格式。',
    step12Title: '打开设置',
    step12Body: '点击导航栏中高亮的设置图标，查看语言和导览选项。',
    step13Title: '语言与引导导览',
    step13Body: '您可以随时在英语、法语、中文和泰米尔语间切换，或从这里重新开始导览。'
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

  materials: {
    flat: '扁平',
    '3d': '3D',
    glass: '玻璃',
    fluffy: '毛绒'
  },
  anim3d: {
    title: '3D 动画',
    playback: '播放控制',
    play: '播放',
    pause: '暂停',
    followCursor: '跟随光标',
    copyCode: '获取代码',
    categories: {
      showcase: '3D',
      agent: '智能体',
      reaction: '交互'
    },
    items: {
      turntable: { name: '360° 展示旋转', desc: '平滑的 3D 全景旋转' },
      hover3d: { name: '零重力悬浮', desc: '轻盈漂浮与视角微动' },
      thinking3d: { name: '思考中', desc: 'AI 思考抬头与凝视' },
      working3d: { name: '处理中', desc: '活跃任务节奏与光带' },
      listening3d: { name: '聆听中', desc: '语音输入的专注前倾' },
      scan3d: { name: '雷达扫描', desc: '左右 3D 环视搜索' },
      celebrate3d: { name: '成功翻转', desc: '360° 庆祝旋转跳跃' },
      nod3d: { name: '确认点头', desc: '友好的双次垂直点头' },
      shake3d: { name: '错误摇头', desc: '阻尼水平摇头提示' },
      peek3d: { name: '探头张望', desc: '俏皮的 3D 侧身探视' },
      bounce3d: { name: '弹性跳动', desc: '弹性 3D 跳跃与倾斜' },
      alert3d: { name: '警告 / 阻塞', desc: '阻塞状态提醒脉冲' }
    }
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
