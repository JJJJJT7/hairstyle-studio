// Expanded curated face shape encyclopedia, 12 hair colors, 32 salon hairstyles (16 female + 16 male), and Mix & Match options

export const FACE_SHAPES = {
  oval: {
    id: 'oval',
    name: '鹅蛋脸',
    en: 'Oval Face',
    badge: '百搭黄金比例',
    summary: '额头与下颌线条柔和流畅，颧骨略宽于额头和下巴，脸长约为脸宽的 1.35–1.5 倍，是公认最不挑发型的标准脸型。',
    strategy: '顺应自然轮廓，避免过于厚重闷盖的齐刘海把完美的五官比例挡住；重点通过发顶蓬松度与层次感放大个人气质。',
    doList: [
      '各种长度都能驾驭，重点按「发质与日常风格」选择',
      '适当露出一部分额头或做轻盈八字/逗号刘海，更显精致立体',
      '利用中下段层次感增强空气轻盈度，避免沉闷'
    ],
    avoidList: [
      { name: '厚重贴头皮黑长直', reason: '容易拉长中庭、显得呆板无生气，埋没鹅蛋脸的灵动优势。' },
      { name: '过于厚密的齐眉锅盖头', reason: '挡住额头和眉眼比例，会让脸型反而显得局促圆钝。' },
      { name: '两侧完全死板对称的贴脸厚发', reason: '缺乏呼吸感，建议保留一点自然偏分或微卷线条。' }
    ]
  },
  round: {
    id: 'round',
    name: '圆脸',
    en: 'Round Face',
    badge: '减龄亲和轮廓',
    summary: '脸长与脸宽较为接近，颧骨和双颊饱满圆润，下巴线条柔和，自带年轻感与亲和力。',
    strategy: '核心是「拉高颅顶 + 纵向延伸 + 利落线条」：垫高头顶蓬松度，用侧分斜线、八字碎发或竖向层次收窄两颊视觉宽度。',
    doList: [
      '头顶一定要有蓬松高度（摩根烫、前刺、气垫烫），立刻拉长脸型比例',
      '选择三七偏分、八字刘海或碎长刘海，用纵向线条修饰肉肉的脸颊',
      '女生锁骨发/高层次长发、男生前刺/三七分/渐变短发都极其显瘦'
    ],
    avoidList: [
      { name: '齐耳内扣厚波波头', reason: '发尾刚好包在下巴两侧，会把圆脸横向撑得更宽更圆。' },
      { name: '厚重齐刘海（厚锅盖/齐眉厚帘）', reason: '横向截断额头，让原本偏短的脸型看起来更短圆。' },
      { name: '贴头皮无高度的中分直发', reason: '头顶扁塌会放大面中宽度，缺少纵向拉长感。' }
    ]
  },
  square: {
    id: 'square',
    name: '方脸 / 国字脸',
    en: 'Square Face',
    badge: '高级立体骨相',
    summary: '额头、颧骨与下颌角宽度相近，下颌骨转折清晰有力，极具辨识度、高级感和硬朗气场。',
    strategy: '核心是「柔和下颌折角 + 提升视觉重心」：女生用大弧度曲线与过下颌的层次碎发弱化方感；男生可强化干练轮廓或用纹理柔化边角。',
    doList: [
      '发尾避开“刚好齐下颌角”的尴尬长度，要么短于耳下、要么长过锁骨',
      '通过微卷波浪、羽毛层次或斜分刘海打破横平竖直的几何线条',
      '男生留清爽渐变侧边 + 顶部纹理感，能把方脸优势变成高级硬汉/精英感'
    ],
    avoidList: [
      { name: '刚好齐下巴的一刀切厚短发', reason: '水平发尾直接把目光锁定在最宽的下颌角，瞬间显脸方。' },
      { name: '过于整齐死板的厚齐刘海', reason: '上下两条水平线叠加，强化方正感。' },
      { name: '两侧蓬松炸开的短卷发', reason: '横向增加下颌视觉重量，容易显得头大脸宽。' }
    ]
  },
  oblong: {
    id: 'oblong',
    name: '长脸',
    en: 'Oblong / Long Face',
    badge: '清冷修长气质',
    summary: '脸部纵向长度明显大于宽度（长宽比偏高），额头或中下庭线条修长，自带成熟清冷与文艺氛围。',
    strategy: '核心是「适度遮额缩短脸长 + 增加两侧横向蓬松度」：利用空气感刘海/微分碎盖缩短纵向视觉，同时在耳侧增加空气弧度。',
    doList: [
      '首选有轻盈刘海的款式（微分碎盖、空气刘海、法式八字刘海），视觉缩减额头长度',
      '在耳朵到颧骨两侧制造自然微卷或蓬松度，平衡纵横比例',
      '长度控制在锁骨到胸上或耳下波波，避免过长垂坠感进一步拉长脸型'
    ],
    avoidList: [
      { name: '头顶过高的大背头/高耸飞机头', reason: '顶部增高 + 露出全额，会让脸型显得过长。' },
      { name: '超长贴脸黑长直中分', reason: '两道笔直竖线把视觉不断往下拽，显脸更长。' },
      { name: '两侧剃得过光且顶部留太长', reason: '缺少横向平衡，容易放大细长感。' }
    ]
  },
  heart: {
    id: 'heart',
    name: '心形脸 / 瓜子脸',
    en: 'Heart Face',
    badge: '精致上镜小脸',
    summary: '额头与太阳穴相对宽润饱满，颧骨立体，向下自然收窄为小巧尖细的下巴，非常上镜显精致。',
    strategy: '核心是「轻柔收窄额宽 + 丰盈下颌与发尾」：用轻薄斜刘海或八字刘海修饰额角，发尾可带自然外翻或微卷来平衡纤细下巴。',
    doList: [
      '锁骨发、层次卷发或微外翻波波头，能优雅填补下颌两侧留白',
      '轻薄碎刘海或偏分逗号刘海可柔和宽额头，突出眉眼精致度',
      '男生微碎盖、日系纹理、慵懒中分都能衬托干净少年感'
    ],
    avoidList: [
      { name: '头顶两侧过度蓬松、发尾削得太薄', reason: '容易形成“上宽下尖”的倒三角失衡感。' },
      { name: '完全把额角两侧扯紧的后梳贴头发', reason: '容易暴露较宽的额头和太阳穴转折。' },
      { name: '发尾尖削无分量的贴脸直发', reason: '会让原本精致的下巴显得过于尖瘦单薄。' }
    ]
  },
  diamond: {
    id: 'diamond',
    name: '菱形脸 / 钻石脸',
    en: 'Diamond Face',
    badge: '摩登超模骨感',
    summary: '颧骨为全脸最宽处，额头与下巴相对收窄，线条极具立体感与时尚高级度。',
    strategy: '核心是「修饰太阳穴凹陷 + 柔化颧骨外扩」：利用八字刘海/龙须碎发/中分微卷自然覆盖颧骨外缘，同时增加太阳穴与耳下蓬松度。',
    doList: [
      '颧骨处一定要有自然垂落的八字刘海、S 型鬓角碎发或微卷弧度',
      '增加额角与下颌两侧的蓬松度，让整体轮廓趋近柔和鹅蛋线条',
      '男生中分气垫烫、韩系逗号、柔纹理碎盖能极好弱化太阳穴窄与颧骨突出'
    ],
    avoidList: [
      { name: '把全部头发梳光露出太阳穴与颧骨的紧贴发型', reason: '会直接放大颧骨宽度和太阳穴凹陷感。' },
      { name: '短于颧骨的极短齐刘海', reason: '卡在太阳穴上方，反而衬得下方颧骨更突出。' },
      { name: '两鬓剃得极高且不留过渡的锅盖', reason: '头顶与颧骨形成断层，骨感显得突兀。' }
    ]
  }
};

export const HAIR_COLORS = [
  { id: 'natural-black', name: '自然黑', en: 'natural glossy jet black', hex: '#1d1b1b', highlight: '#4b4646', note: '原生高级，百搭不挑肤色' },
  { id: 'dark-tea', name: '黑茶色', en: 'soft dark tea espresso brown', hex: '#2c221d', highlight: '#5e4a3e', note: '室内近黑、阳光泛茶光，最显白稳妥' },
  { id: 'cold-brown', name: '冷茶棕', en: 'cool ash tea brown', hex: '#46382f', highlight: '#7d6759', note: '去黄提亮，高级清冷感' },
  { id: 'hazel-ash', name: '榛果灰棕', en: 'smoky hazelnut ash brown', hex: '#5c4b3f', highlight: '#98816f', note: '韩系温柔氛围，凸显层次纹理' },
  { id: 'honey-brown', name: '暖蜜糖棕', en: 'warm honey chestnut brown', hex: '#6e492e', highlight: '#b07e54', note: '元气柔和，适合暖皮与微卷造型' },
  { id: 'caramel-orange', name: '焦糖脏橘', en: 'warm burnt caramel auburn copper', hex: '#8b4524', highlight: '#cc7a4c', note: '阳光显白，春夏氛围拉满' },
  { id: 'burgundy', name: '勃艮第红棕', en: 'subtle burgundy wine brown', hex: '#4c2229', highlight: '#8a424d', note: '白皮惊艳，复古显气色' },
  { id: 'blue-black', name: '雾霾蓝黑', en: 'misty midnight blue-black', hex: '#1b2433', highlight: '#425673', note: '低调冷酷，阳光下泛冷蓝光泽' },
  { id: 'ash-blonde', name: '亚麻奶茶金', en: 'soft creamy ash milk-tea blonde', hex: '#8f7b62', highlight: '#cab79c', note: '混血时髦感，显轻盈不沉闷' },
  { id: 'sakura-pink', name: '雾感樱花粉棕', en: 'muted dusty rose sakura pink-brown', hex: '#7c4c57', highlight: '#ba838f', note: '甜酷出片，减龄有辨识度' },
  { id: 'violet-ash', name: '冷雾莓果紫', en: 'smoky muted plum violet ash', hex: '#3d2a42', highlight: '#74567d', note: '去黄显白，低调暗夜高级感' },
  { id: 'silver-ash', name: '冷雾银灰', en: 'cool metallic silver ash gray', hex: '#666b73', highlight: '#a9b0ba', note: '赛博潮感，个性十足' }
];

export const GALLERY_CATEGORIES = [
  { id: 'all', label: '全部发型' },
  { id: 'short', label: '清爽短发' },
  { id: 'medium', label: '中长修饰' },
  { id: 'long', label: '长发/狼尾' },
  { id: 'curly', label: '卷发纹理' },
  { id: 'updo', label: '扎发/个性' }
];

export const MIX_BANGS_OPTIONS = [
  { id: 'none', label: '无刘海露额' },
  { id: 'curtain', label: '法式八字' },
  { id: 'air', label: '空气刘海' },
  { id: 'blunt', label: '漫画齐刘海' },
  { id: 'side-sweep', label: '气质大偏分' },
  { id: 'm-split', label: '微分碎盖' },
  { id: 'm-comma', label: '三七逗号' },
  { id: 'm-spiky', label: '清爽前刺' },
  { id: 'm-slick', label: '复古背头' },
  { id: 'm-curly', label: '泰迪微卷帘' }
];

export const MIX_SILHOUETTE_OPTIONS = [
  { id: 'buzz', label: '渐变寸头', crown: 0.08, sideWidth: 0.03, lengthFactor: -0.06 },
  { id: 'short-m', label: '清爽男短', crown: 0.22, sideWidth: 0.11, lengthFactor: 0.04 },
  { id: 'short-f', label: '挂耳/精灵短发', crown: 0.23, sideWidth: 0.16, lengthFactor: 0.18 },
  { id: 'bob', label: '齐下巴波波', crown: 0.21, sideWidth: 0.22, lengthFactor: 0.34 },
  { id: 'medium', label: '锁骨中长发', crown: 0.24, sideWidth: 0.24, lengthFactor: 0.58 },
  { id: 'long', label: '披肩大长发', crown: 0.24, sideWidth: 0.27, lengthFactor: 0.92 },
  { id: 'updo', label: '高马尾/丸子扎发', crown: 0.26, sideWidth: 0.12, lengthFactor: 0.22 }
];

export const HAIRSTYLES = [
  // ===================== FEMALE HAIRSTYLES (16) =====================
  {
    id: 'f-clavicle',
    gender: 'female',
    galleryCat: 'medium',
    name: '法式八字刘海锁骨发',
    subtitle: '气质显瘦天花板 · 通勤日常通杀',
    tags: ['修饰颧骨下颌', '显脸小', '好打理'],
    bestShapes: ['round', 'square', 'diamond', 'oval', 'heart'],
    goodShapes: ['oblong'],
    avoidShapes: [],
    hairTypes: ['fine', 'normal', 'thick', 'wavy'],
    volumeSuit: ['low', 'medium', 'high'],
    maintenance: ['easy', 'moderate'],
    foreheadSuit: ['high', 'normal', 'low'],
    whyItWorks: '八字刘海呈温柔 S 型自然遮挡太阳穴和颧骨外缘，发尾落在锁骨处微微内扣或外翘，刚好避开下颌最宽处，对圆脸、方脸和菱形脸都有极强的柔化显瘦效果。',
    salonScript: '「长度剪到锁骨下方 1-2 厘米，整体打中低层次不要太碎，发尾保留一点厚重感。刘海做自然法式八字刘海，两侧鬓角长度刚好盖过颧骨连接到下巴，平时吹干发尾自然微翘就行。」',
    dailyCare: '洗完倒吹发根增高颅顶，八字刘海用发卷卷 3 分钟定型即可。',
    aiPrompt: 'chic French clavicle-length layered haircut with airy curtain bangs framing the cheekbones and soft effortless movement at the collarbone',
    render: { category: 'medium', crown: 0.24, sideWidth: 0.22, lengthFactor: 0.56, bangs: 'curtain', wave: 0.25, volume: 0.72 }
  },
  {
    id: 'f-feather',
    gender: 'female',
    galleryCat: 'long',
    name: '轻盈羽毛高层次中长发',
    subtitle: '自带氛围感 · 发量多/方圆脸救星',
    tags: ['轻盈不压个', '修饰下颌线', '韩系高级'],
    bestShapes: ['square', 'round', 'diamond', 'oval'],
    goodShapes: ['heart', 'oblong'],
    avoidShapes: [],
    hairTypes: ['normal', 'thick', 'wavy'],
    volumeSuit: ['medium', 'high'],
    maintenance: ['easy', 'moderate'],
    foreheadSuit: ['high', 'normal'],
    whyItWorks: '错落的脸周羽毛层次像天然修容一样贴合脸颊与下颌转折，大幅减轻厚重头发的闷重感，把视觉焦点拉回眉眼，走路自带飘逸灵动感。',
    salonScript: '「保留中长发到胸上位置，从颧骨下方开始做柔和的脸周高层次衔接，发尾不要剪齐，修出轻盈羽毛感，发根注意保留蓬松度，不要打太薄导致炸毛。」',
    dailyCare: '吹干后顺手抹两滴护发精油，脸周碎发用直板夹微带一点内弯即出大片感。',
    aiPrompt: 'Korean soft feathered high-layered medium-long hair with delicate face-framing wispy layers around cheekbones and jawline, airy volume',
    render: { category: 'long', crown: 0.22, sideWidth: 0.24, lengthFactor: 0.85, bangs: 'wispy-side', wave: 0.35, volume: 0.78 }
  },
  {
    id: 'f-waves',
    gender: 'female',
    galleryCat: 'curly',
    name: '慵懒木马大波浪长发',
    subtitle: '温柔氛围拉满 · 骨相柔化利器',
    tags: ['强柔化方脸', '增发量', '显贵气'],
    bestShapes: ['square', 'diamond', 'oval', 'heart'],
    goodShapes: ['oblong', 'round'],
    avoidShapes: [],
    hairTypes: ['fine', 'normal', 'wavy'],
    volumeSuit: ['low', 'medium'],
    maintenance: ['moderate', 'styled'],
    foreheadSuit: ['high', 'normal'],
    whyItWorks: '大弧度 S 型波浪能把生硬的颧骨和方下颌彻底柔化，同时视觉上让发量翻倍；对心形脸还能丰盈下颌留白，整体气质优雅高级。',
    salonScript: '「长度留到胸部中下，打柔和中层次方便出卷。用 32-38mm 大卷做木马卷/法式慵懒波浪，卷度从颧骨下方开始，不要从头顶烫太密以免显老，搭配大侧分或八字刘海。」',
    dailyCare: '洗后八分干向后绕吹，配合弹力素或轻感发油抓松即可。',
    aiPrompt: 'luxurious effortless large S-wave long hair starting below cheekbones, soft romantic volume, glossy natural texture with side-swept curtain framing',
    render: { category: 'long', crown: 0.25, sideWidth: 0.30, lengthFactor: 0.95, bangs: 'side-sweep', wave: 0.85, volume: 0.9 }
  },
  {
    id: 'f-airbob',
    gender: 'female',
    galleryCat: 'short',
    name: '减龄空气刘海软内扣波波',
    subtitle: '清甜少女感 · 长脸与高额头首选',
    tags: ['缩短脸长', '遮高额头', '减龄显嫩'],
    bestShapes: ['oblong', 'heart', 'oval'],
    goodShapes: ['diamond'],
    avoidShapes: ['round', 'square'],
    hairTypes: ['fine', 'normal'],
    volumeSuit: ['low', 'medium'],
    maintenance: ['easy', 'moderate'],
    foreheadSuit: ['high', 'normal'],
    whyItWorks: '轻透的空气刘海直接缩短过长额头和脸长，两侧轻盈微内扣增加耳侧横向丰盈度，让长脸与心形脸瞬间显得柔和元气。',
    salonScript: '「剪到下巴下方 2 厘米左右，发尾做轻微层次内包，不要厚重齐坨。搭配轻薄透额头的空气刘海，长度在眉毛下方、眼睛上方，两侧留一点漫画鬓角衔接。」',
    dailyCare: '早上用大号梳子顺着吹干自然成 C 弯，空气刘海一喷干发喷雾立刻蓬松。',
    aiPrompt: 'youthful Korean soft C-curl bob just below chin with wispy see-through air bangs and delicate side wisps, light airy bounce',
    render: { category: 'bob', crown: 0.21, sideWidth: 0.23, lengthFactor: 0.32, bangs: 'air', wave: 0.2, volume: 0.7 }
  },
  {
    id: 'f-ear-short',
    gender: 'female',
    galleryCat: 'short',
    name: '高层次挂耳初恋短发',
    subtitle: '清爽利落显脖长 · 精致御姐/少年感',
    tags: ['高颅顶', '极易打理', '显颈部线条'],
    bestShapes: ['oval', 'heart', 'round', 'diamond'],
    goodShapes: ['oblong'],
    avoidShapes: ['square'],
    hairTypes: ['fine', 'normal', 'thick'],
    volumeSuit: ['low', 'medium', 'high'],
    maintenance: ['easy'],
    foreheadSuit: ['high', 'normal', 'low'],
    whyItWorks: '后脑勺饱满的层次弧度拉高头型比例，耳前留一缕轻盈修饰碎发，单侧撩到耳后露出精致耳饰和天鹅颈，清爽又高级。',
    salonScript: '「做日系挂耳短发，后脑勺保留饱满圆润弧度、颈部收薄贴服，耳前长度刚好可以挂在耳后，同时留几缕修饰太阳穴和颧骨的碎刘海，整体要轻盈不要厚重。」',
    dailyCare: '洗完随便吹干就自带蓬松廓形，5 分钟出门的懒人挚爱。',
    aiPrompt: 'refined Japanese ear-tuck layered short pixie-bob haircut with voluminous crown, tapered nape, and soft wispy temple framing strands',
    render: { category: 'short-f', crown: 0.23, sideWidth: 0.16, lengthFactor: 0.18, bangs: 'wispy-side', wave: 0.15, volume: 0.65 }
  },
  {
    id: 'f-bob-cut',
    gender: 'female',
    galleryCat: 'short',
    name: '高级感微层次一刀切',
    subtitle: '飒爽摩登 · 鹅蛋脸/小长脸气质王',
    tags: ['高级冷感', '极简时尚', '细软发友好'],
    bestShapes: ['oval', 'oblong', 'heart'],
    goodShapes: ['diamond'],
    avoidShapes: ['square', 'round'],
    hairTypes: ['fine', 'normal'],
    volumeSuit: ['low', 'medium'],
    maintenance: ['easy', 'moderate'],
    foreheadSuit: ['normal', 'low'],
    whyItWorks: '利落的发尾切线突出清晰五官与冷感时髦气场，适合脸型线条流畅、下颌不宽的女生，搭配冷茶色或黑茶色极具韩剧女主既视感。',
    salonScript: '「长度剪到下巴下方 3-4 厘米（切忌齐下颌骨），发尾剪齐整但内部偷偷去一点量防炸毛，头顶做自然蓬松分缝，前面可以留一点轻法式碎刘海或偏分修饰发际线。」',
    dailyCare: '直板夹顺滑夹直发尾，保持发丝光泽度就非常出彩。',
    aiPrompt: 'sleek modern blunt bob cut below the chin with subtle internal texture, glossy straight finish, effortless chic Parisian-Seoul aesthetic',
    render: { category: 'bob', crown: 0.18, sideWidth: 0.19, lengthFactor: 0.36, bangs: 'side-sweep', wave: 0.05, volume: 0.58 }
  },
  {
    id: 'f-french-bob',
    gender: 'female',
    galleryCat: 'short',
    name: '复古法式微卷短发',
    subtitle: '慵懒巴黎电影感 · 显发量又灵动',
    tags: ['法式慵懒', '显发量', '不挑穿搭'],
    bestShapes: ['oval', 'oblong', 'heart', 'diamond'],
    goodShapes: ['square'],
    avoidShapes: ['round'],
    hairTypes: ['fine', 'normal', 'wavy'],
    volumeSuit: ['low', 'medium'],
    maintenance: ['moderate'],
    foreheadSuit: ['high', 'normal'],
    whyItWorks: '微凌乱的法式碎卷与眉上或轻法式刘海形成灵动空气感，既能缩短长脸比例，又能让细软少发显得蓬松复古。',
    salonScript: '「剪到下巴齐平微长一点的法式短发，内部保留轻盈纹理并烫出大弧度慵懒微卷，搭配轻碎法式刘海，整体追求睡不醒的自然蓬松感。」',
    dailyCare: '湿发抓一点泡沫摩丝自然风干，越随意越有法国电影氛围。',
    aiPrompt: 'effortless Parisian wavy French bob grazing the jawline with tousled natural waves and wispy soft French fringe',
    render: { category: 'bob', crown: 0.25, sideWidth: 0.27, lengthFactor: 0.30, bangs: 'curtain', wave: 0.65, volume: 0.82 }
  },
  {
    id: 'f-pixie',
    gender: 'female',
    galleryCat: 'short',
    name: '精灵碎感超短发',
    subtitle: '精致立体小脸 · 极简干练个性款',
    tags: ['极致清爽', '放大眉眼', '高级中性风'],
    bestShapes: ['oval', 'heart', 'diamond'],
    goodShapes: ['round'],
    avoidShapes: ['square', 'oblong'],
    hairTypes: ['fine', 'normal', 'thick'],
    volumeSuit: ['low', 'medium', 'high'],
    maintenance: ['easy'],
    foreheadSuit: ['high', 'normal', 'low'],
    whyItWorks: '极轻盈的碎层次贴合头骨，把全部视线聚焦在灵动的眉眼和清晰鼻梁上，小脸女生剪完高级感和辨识度直接拉满。',
    salonScript: '「做带空气碎感的精灵短发，顶部留出蓬松微弧度不要贴头皮，耳周修清爽露出耳廓，前额留一点轻碎斜刘海修饰额角。」',
    dailyCare: '吹干抓一点点轻盈发泥，2 分钟出门。',
    aiPrompt: 'chic textured modern pixie cut with airy feathered crown volume, delicate wispy side-swept fringe, and sleek tapered nape',
    render: { category: 'short-m', crown: 0.22, sideWidth: 0.10, lengthFactor: 0.04, bangs: 'wispy-side', wave: 0.15, volume: 0.65 }
  },
  {
    id: 'f-retro-curl',
    gender: 'female',
    galleryCat: 'curly',
    name: '港风复古法式蛋卷头',
    subtitle: '蓬松显发量 · 长脸与细软塌神器',
    tags: ['横向丰盈', '细软塌救星', '复古氛围'],
    bestShapes: ['oblong', 'oval', 'heart', 'diamond'],
    goodShapes: ['square'],
    avoidShapes: ['round'],
    hairTypes: ['fine', 'normal', 'wavy'],
    volumeSuit: ['low', 'medium'],
    maintenance: ['moderate', 'styled'],
    foreheadSuit: ['high', 'normal'],
    whyItWorks: '从耳上开始的自然波纹大幅增加面部两侧横向体积，能瞬间平衡长脸的细长感，也让细软少发人群轻松拥有茂密高颅顶。',
    salonScript: '「中长发保留一定底线厚度，做 28-32mm 法式水波纹/蛋卷烫，卷度要柔和有空气感，千万不要小卷爆炸头。前面配微卷胎毛刘海或法式碎帘。」',
    dailyCare: '烘罩吹干或自然风干，涂抹泡沫摩丝防毛躁，越凌乱越有法式味道。',
    aiPrompt: 'romantic French ripple waves medium-long haircut with soft bouncy S-curls from temple level down, lush volume and wispy forehead curls',
    render: { category: 'long', crown: 0.27, sideWidth: 0.34, lengthFactor: 0.78, bangs: 'curtain', wave: 0.95, volume: 0.95 }
  },
  {
    id: 'f-wool-curls',
    gender: 'female',
    galleryCat: 'curly',
    name: '元气减龄泰迪羊毛卷',
    subtitle: '发量翻倍神器 · 文艺甜酷氛围感',
    tags: ['发量王者', '复古俏皮', '超级上镜'],
    bestShapes: ['oblong', 'oval', 'diamond', 'heart'],
    goodShapes: ['square'],
    avoidShapes: ['round'],
    hairTypes: ['fine', 'normal', 'wavy'],
    volumeSuit: ['low', 'medium'],
    maintenance: ['moderate', 'styled'],
    foreheadSuit: ['high', 'normal'],
    whyItWorks: '蓬松绵密的小中卷从发根开始立体包裹头型，瞬间实现“头包脸”视觉显小，极适合发量偏少或长脸女生。',
    salonScript: '「用中号杠具做柔和羊毛卷，发根烫蓬但不炸，搭配同款微卷胎毛碎刘海，整体保留中长发层次避免变成三角形。」',
    dailyCare: '洗后趁湿抓弹力素，用风罩烘至八成干，蓬松又软萌。',
    aiPrompt: 'playful Korean soft wool curls (fluffy bouncy spiral curls) medium-long hair with curly wispy bangs and voluminous head-framing silhouette',
    render: { category: 'long', crown: 0.30, sideWidth: 0.38, lengthFactor: 0.80, bangs: 'm-curly', wave: 1.0, volume: 1.0 }
  },
  {
    id: 'f-wolf',
    gender: 'female',
    galleryCat: 'long',
    name: '甜酷高层次柔狼尾',
    subtitle: '修饰力极强 · 显头小脸小',
    tags: ['强修饰方圆脸', '头包脸', '个性化'],
    bestShapes: ['round', 'square', 'diamond', 'oval'],
    goodShapes: ['heart', 'oblong'],
    avoidShapes: [],
    hairTypes: ['normal', 'thick', 'wavy'],
    volumeSuit: ['medium', 'high'],
    maintenance: ['moderate'],
    foreheadSuit: ['high', 'normal', 'low'],
    whyItWorks: '上层蓬松打造“头包脸”效果，下层收窄贴颈形成绝佳反差显瘦，同时脸周的阶梯碎发完美遮盖高颧骨与宽下颌。',
    salonScript: '「做日常改良版柔和狼尾，头顶层次要饱满不要打过头，脸颊和下颌两侧留阶梯修饰碎发，发尾到锁骨下方轻薄收尾，整体保留温柔弧度不要太凌厉。」',
    dailyCare: '吹发时手指把发尾微微向外抓翘，涂少量轻质发蜡更有纹理感。',
    aiPrompt: 'stylish soft modern female wolf cut shag with voluminous crown, face-framing tapered layers over cheekbones and jaw, airy collarbone-length wispy ends',
    render: { category: 'medium', crown: 0.28, sideWidth: 0.26, lengthFactor: 0.62, bangs: 'air', wave: 0.45, volume: 0.85 }
  },
  {
    id: 'f-hime',
    gender: 'female',
    galleryCat: 'long',
    name: '柔和改良公主切',
    subtitle: '精准修容下颌 · 动漫感与高级感并存',
    tags: ['精准遮颧骨/下颌', '辨识度高', '显瘦明显'],
    bestShapes: ['round', 'square', 'diamond', 'oval'],
    goodShapes: ['oblong'],
    avoidShapes: ['heart'],
    hairTypes: ['normal', 'thick'],
    volumeSuit: ['medium', 'high'],
    maintenance: ['moderate'],
    foreheadSuit: ['high', 'normal'],
    whyItWorks: '改良版的轻薄切面像两片天然阴影，精准卡在颧骨下或下颌角下方，把宽脸/圆脸视觉瞬间缩窄一圈，且比传统厚切面更日常柔和。',
    salonScript: '「不要切太厚太死板！取耳前薄薄一缕做渐进式改良公主切，切口落点定在嘴角到下颌下方 1 厘米（避开最宽的下颌角），发尾稍微剪柔过渡到后面长发。」',
    dailyCare: '直板夹带一下切面让它自然微内扣贴合脸颊即可。',
    aiPrompt: 'modern soft layered hime cut with delicate tapered cheek-to-jaw framing locks blending gracefully into sleek long hair, glossy finish',
    render: { category: 'long', crown: 0.20, sideWidth: 0.22, lengthFactor: 0.88, bangs: 'air', wave: 0.12, volume: 0.72 }
  },
  {
    id: 'f-blunt-bangs',
    gender: 'female',
    galleryCat: 'long',
    name: '漫画齐刘海黑长直',
    subtitle: '暗黑甜酷二次元 · 长脸/高额头惊艳款',
    tags: ['强遮高额头', '清冷漫画感', '辨识度极高'],
    bestShapes: ['oblong', 'oval', 'heart'],
    goodShapes: ['diamond'],
    avoidShapes: ['round', 'square'],
    hairTypes: ['normal', 'thick'],
    volumeSuit: ['medium', 'high'],
    maintenance: ['easy'],
    foreheadSuit: ['high', 'normal'],
    whyItWorks: '齐眉但带微呼吸感的漫画刘海直接遮盖宽大额头，凸显明亮眼神，搭配柔顺光泽长直发，清冷神秘感拉满。',
    salonScript: '「保留长直发，前面修出齐眉漫画刘海（中间略薄、两侧留鬓角弧度自然连接脸颊），整体做柔顺蛋白护理增加垂坠光泽感。」',
    dailyCare: '重点保持顺滑不毛躁，直板夹轻带刘海微内弯。',
    aiPrompt: 'sleek glossy straight long hair with crisp eyebrow-grazing manga full bangs and soft cheek-framing side locks, high-fashion editorial look',
    render: { category: 'long', crown: 0.19, sideWidth: 0.21, lengthFactor: 0.96, bangs: 'blunt', wave: 0.04, volume: 0.7 }
  },
  {
    id: 'f-sleek-long',
    gender: 'female',
    galleryCat: 'long',
    name: '大偏分柔顺弧度长发',
    subtitle: '大女主松弛感 · 鹅蛋/圆脸显气质',
    tags: ['极简大女主', '拉高颅顶', '百搭耐看'],
    bestShapes: ['oval', 'round', 'square'],
    goodShapes: ['heart', 'diamond'],
    avoidShapes: ['oblong'],
    hairTypes: ['normal', 'thick'],
    volumeSuit: ['medium', 'high'],
    maintenance: ['easy'],
    foreheadSuit: ['normal', 'low'],
    whyItWorks: '三七大偏分一侧自然拱起高颅顶弧度，垂坠的柔顺长发自带拉长纵向线条的效果，既能显圆脸瘦，又能把大方脸衬出高级清冷美。',
    salonScript: '「保留长发，做 3:7 偏分，发根吹出自然高弧度。脸周修一点极长的斜分过渡层次，发尾微圆弧修齐，整体追求柔顺有光泽的松弛质感。」',
    dailyCare: '重点做好顺滑护发，吹发时反方向把分缝一侧吹高即可保持高颅顶。',
    aiPrompt: 'elegant deep side-parted sleek glossy long hair with lifted root volume and gentle natural S-curve framing the face, sophisticated effortless look',
    render: { category: 'long', crown: 0.24, sideWidth: 0.22, lengthFactor: 0.96, bangs: 'side-sweep', wave: 0.18, volume: 0.74 }
  },
  {
    id: 'f-high-ponytail',
    gender: 'female',
    galleryCat: 'updo',
    name: '高颅顶蓬松高马尾 / 丸子扎发',
    subtitle: '活力显高显瘦 · 圆脸/鹅蛋脸拉长比例',
    tags: ['瞬间拉高颅顶', '提拉下颌线', '元气青春'],
    bestShapes: ['round', 'oval', 'heart', 'square'],
    goodShapes: ['diamond'],
    avoidShapes: ['oblong'],
    hairTypes: ['fine', 'normal', 'thick', 'wavy'],
    volumeSuit: ['low', 'medium', 'high'],
    maintenance: ['easy'],
    foreheadSuit: ['normal', 'low'],
    whyItWorks: '高耸在头顶后上方的马尾或蓬松丸子自带强力增高颅顶效果，搭配耳侧两缕龙须碎发柔化发际线与颧骨，元气显嫩又精神。',
    salonScript: '「平时喜欢扎高马尾/丸子头，请帮我重点修出额角胎毛碎发和两侧过颧骨的龙须刘海，这样扎起来后脑勺饱满且完全不显脸大。」',
    dailyCare: '扎完把头顶发丝轻轻扯松 1 厘米，用卷发棒给龙须碎发带一点外翻微卷。',
    aiPrompt: 'youthful voluminous high ponytail updo with lifted loose crown texture and delicate wavy face-framing tendrils around temples and cheeks',
    render: { category: 'updo', crown: 0.27, sideWidth: 0.12, lengthFactor: 0.22, bangs: 'curtain', wave: 0.3, volume: 0.76 }
  },
  {
    id: 'f-half-up',
    gender: 'female',
    galleryCat: 'updo',
    name: '温柔高颅顶半扎公主头',
    subtitle: '千金氛围感 · 兼顾高颅顶与遮下颌',
    tags: ['千金温柔感', '遮宽下颌', '约会拍照神款'],
    bestShapes: ['round', 'square', 'oval', 'heart', 'diamond'],
    goodShapes: ['oblong'],
    avoidShapes: [],
    hairTypes: ['fine', 'normal', 'thick', 'wavy'],
    volumeSuit: ['low', 'medium', 'high'],
    maintenance: ['easy'],
    foreheadSuit: ['high', 'normal', 'low'],
    whyItWorks: '上半部分半扎垫高颅顶、显精致利落，下半部分自然垂落微卷挡住方下颌或宽肩颈，兼具盘发的优雅与长发的修饰力。',
    salonScript: '「留中长层次微卷发，请重点把头顶和脸周碎发修柔和，方便我平时做半扎发或鲨鱼夹高颅顶造型。」',
    dailyCare: '取耳上三分之一头发半扎并拉松发顶，用大肠发圈或蝴蝶结抓夹固定即可。',
    aiPrompt: 'romantic voluminous half-up half-down long wavy hair with lifted crown, soft curtain bangs, and cascading glossy waves framing the shoulders',
    render: { category: 'medium', crown: 0.29, sideWidth: 0.24, lengthFactor: 0.78, bangs: 'curtain', wave: 0.55, volume: 0.84, updoTop: true }
  },

  // ===================== MALE HAIRSTYLES (16) =====================
  {
    id: 'm-suigai',
    gender: 'male',
    galleryCat: 'short',
    name: '微分碎盖',
    subtitle: '男生万金油首选 · 少年感与质感兼备',
    tags: ['遮发际线', '极好打理', '百搭不踩雷'],
    bestShapes: ['oblong', 'heart', 'diamond', 'oval'],
    goodShapes: ['square', 'round'],
    avoidShapes: [],
    hairTypes: ['fine', 'normal', 'thick'],
    volumeSuit: ['low', 'medium', 'high'],
    maintenance: ['easy'],
    foreheadSuit: ['high', 'normal'],
    whyItWorks: '告别沉闷锅盖头，通过眉间自然微露一点三角缝隙的碎刘海，既能遮高额头/宽额角，又保留呼吸感和清爽层次，几乎适配所有亚洲男生脸型。',
    salonScript: '「两侧自然渐层推短不要剃太高留青皮，后脑勺保留饱满度。顶部修出明显蓬松纹理层次，刘海长度在眉毛位置剪碎，中间留一点自然微微分开的呼吸感，千万不要剪成齐平锅盖！」',
    dailyCare: '洗完向前吹干抓松即可出门；想要更精致可用少量哑光发泥搓出束感。',
    aiPrompt: 'stylish modern Asian men textured soft fringe crop (weifen suigai) with airy wispy split bangs grazing eyebrows, clean tapered sides, natural crown volume',
    render: { category: 'short-m', crown: 0.22, sideWidth: 0.12, lengthFactor: 0.04, bangs: 'm-split', wave: 0.2, volume: 0.68 }
  },
  {
    id: 'm-qianci',
    gender: 'male',
    galleryCat: 'short',
    name: '清爽美式前刺',
    subtitle: '硬朗显脸瘦 · 圆脸/方脸男神款',
    tags: ['拉高颅顶', '清爽干练', '圆脸显瘦'],
    bestShapes: ['round', 'square', 'oval'],
    goodShapes: ['heart', 'diamond'],
    avoidShapes: ['oblong'],
    hairTypes: ['normal', 'thick'],
    volumeSuit: ['medium', 'high'],
    maintenance: ['easy', 'moderate'],
    foreheadSuit: ['normal', 'low'],
    whyItWorks: '两侧利落渐层收紧，顶部向前上方立起明显层次纹理，能显著拉长圆脸纵向比例，让方脸显得阳光挺拔、精气神十足。',
    salonScript: '「两侧做自然渐变铲青，顶部留 4-6 厘米打薄出清晰锯齿碎层次，前额发梢略微向上翘起，不要把发际线推得太生硬，整体要精神干练。」',
    dailyCare: '吹干后用一点发蜡或哑光发泥，从后向前抓出微微上翘的刺感纹理，30 秒搞定。',
    aiPrompt: 'sharp modern men textured forward spiky crop (American qianci) with clean mid-fade sides and lifted textured front spikes, energetic handsome look',
    render: { category: 'short-m', crown: 0.28, sideWidth: 0.06, lengthFactor: -0.02, bangs: 'm-spiky', wave: 0.15, volume: 0.72 }
  },
  {
    id: 'm-comma',
    gender: 'male',
    galleryCat: 'medium',
    name: '三七分韩系逗号刘海',
    subtitle: '温柔精致男主感 · 菱形/圆脸利器',
    tags: ['柔化棱角', '修饰太阳穴', '氛围感强'],
    bestShapes: ['round', 'diamond', 'oval', 'heart'],
    goodShapes: ['square', 'oblong'],
    avoidShapes: [],
    hairTypes: ['fine', 'normal', 'wavy'],
    volumeSuit: ['low', 'medium'],
    maintenance: ['moderate'],
    foreheadSuit: ['high', 'normal'],
    whyItWorks: '三七斜分打破圆脸或方脸的横平感，一侧自然内扣的 C 型逗号刘海既露出一半眉眼显得利落，又恰到好处遮住额角与太阳穴凹陷。',
    salonScript: '「两侧压贴服或保留一点自然长度不剃光，顶部留 8-10 厘米方便做三七偏分，刘海长度到眼皮附近修柔层次，发根可以做轻摩根烫让分缝自然蓬起。」',
    dailyCare: '按三七分缝吹出弧度，刘海向内带弯，喷少量定型喷雾维持一整天。',
    aiPrompt: 'handsome Korean men 3:7 side-parted comma bangs hairstyle with soft curved forehead strand, airy root lift and clean softly tapered sides',
    render: { category: 'short-m', crown: 0.24, sideWidth: 0.14, lengthFactor: 0.06, bangs: 'm-comma', wave: 0.3, volume: 0.74 }
  },
  {
    id: 'm-middle',
    gender: 'male',
    galleryCat: 'medium',
    name: '慵懒中分气垫烫',
    subtitle: '儒雅文艺 · 菱形脸/高颧骨天花板',
    tags: ['修饰宽颧骨', '细软塌救星', '日韩氛围'],
    bestShapes: ['diamond', 'oval', 'heart', 'square'],
    goodShapes: ['oblong', 'round'],
    avoidShapes: [],
    hairTypes: ['fine', 'normal', 'wavy'],
    volumeSuit: ['low', 'medium'],
    maintenance: ['moderate', 'styled'],
    foreheadSuit: ['high', 'normal'],
    whyItWorks: '自然微卷的中分弧度垂落在太阳穴和颧骨边缘，完美修饰菱形脸颧骨突出与方脸棱角，气垫微烫同时解决细软发扁塌贴头皮的问题。',
    salonScript: '「整体留中短发，前面刘海长度到鼻梁附近，两侧保留自然厚度不推光、修齐耳缘。做轻纹理气垫烫，要求自然向后微弯的 S 弧度，千万不要烫成小卷爆炸头。」',
    dailyCare: '洗完按中分向后绕吹出蓬松弧度，极简又有松弛帅气感。',
    aiPrompt: 'effortless Korean-Japanese men relaxed center-parted curtain hair with soft airy perm waves framing the temples, natural volume and movement',
    render: { category: 'medium-m', crown: 0.24, sideWidth: 0.18, lengthFactor: 0.14, bangs: 'curtain', wave: 0.45, volume: 0.78 }
  },
  {
    id: 'm-slick',
    gender: 'male',
    galleryCat: 'short',
    name: '复古绅士侧背油头',
    subtitle: '商务精英气场 · 成熟稳重首选',
    tags: ['职场商务', '提升气场', '显立体五官'],
    bestShapes: ['oval', 'square', 'round'],
    goodShapes: ['heart'],
    avoidShapes: ['oblong', 'diamond'],
    hairTypes: ['normal', 'thick'],
    volumeSuit: ['medium', 'high'],
    maintenance: ['moderate', 'styled'],
    foreheadSuit: ['normal', 'low'],
    whyItWorks: '露出饱满额头与立体眉眼，利落的侧分向后弧度拉高头部视觉重心，让方脸充满高级精英气场，也能帮圆脸建立干练轮廓。',
    salonScript: '「做自然渐变复古侧背，两侧中低渐层过渡自然，保留顶部 8-10 厘米向侧后方梳拢，分缝处不要刻意剃硬白线，保持自然绅士线条。」',
    dailyCare: '湿发向侧后方吹出蓬松底弧，抹少量水基哑光发油梳理定型。',
    aiPrompt: 'refined classic side-parted slick-back pompadour men hairstyle with clean tapered fade sides, natural lifted matte-satin flow back, executive gentleman aesthetic',
    render: { category: 'short-m', crown: 0.27, sideWidth: 0.06, lengthFactor: -0.02, bangs: 'm-slick', wave: 0.18, volume: 0.76 }
  },
  {
    id: 'm-undercut',
    gender: 'male',
    galleryCat: 'short',
    name: '欧美立体渐变 Undercut',
    subtitle: '线条利落高级 · 硬朗精英潮男风',
    tags: ['两鬓极致利落', '拉高头型', '立体轮廓'],
    bestShapes: ['oval', 'square', 'round'],
    goodShapes: ['heart'],
    avoidShapes: ['oblong', 'diamond'],
    hairTypes: ['normal', 'thick'],
    volumeSuit: ['medium', 'high'],
    maintenance: ['moderate'],
    foreheadSuit: ['normal', 'low'],
    whyItWorks: '两侧干净高渐层收紧太阳穴宽度，顶部留长并向后斜上方吹出饱满蓬松廓形，显著增强立体度与阳刚气场。',
    salonScript: '「两侧做高渐层 Undercut 推干净，顶部留 7-9 厘米打轻层次，整体向斜后方蓬松定型，保留发束纹理不要抹得太油亮。」',
    dailyCare: '吹风机配合排骨梳往后上方吹高，涂哑光发泥抓出线条。',
    aiPrompt: 'sharp modern Western men disconnected undercut with crisp high skin-fade sides and voluminous textured swept-back top',
    render: { category: 'short-m', crown: 0.30, sideWidth: 0.04, lengthFactor: -0.04, bangs: 'm-slick', wave: 0.12, volume: 0.78 }
  },
  {
    id: 'm-ivy',
    gender: 'male',
    galleryCat: 'short',
    name: '常春藤精英短发',
    subtitle: '极简干净耐看 · 全年龄段通杀',
    tags: ['极简免打理', '职场/学生皆宜', '显五官深邃'],
    bestShapes: ['oval', 'square', 'round', 'heart'],
    goodShapes: ['diamond'],
    avoidShapes: ['oblong'],
    hairTypes: ['fine', 'normal', 'thick'],
    volumeSuit: ['low', 'medium', 'high'],
    maintenance: ['easy'],
    foreheadSuit: ['normal', 'low'],
    whyItWorks: '比寸头柔和有质感，比长发更利落好打理。前额短短一截微微侧掀，显清爽、显年轻、不挑场合，任何穿搭都能稳稳撑住。',
    salonScript: '「两侧推短做自然渐变，顶部保留 2.5-3.5 厘米，前额比头顶稍微留长 1 厘米，剪出自然纹理，平时可以微微侧掀露一点额头。」',
    dailyCare: '几乎零打理，洗完擦干就成型，重要场合涂一点点发泥即可。',
    aiPrompt: 'clean sophisticated men Ivy League crew cut with neat tapered sides and slightly longer textured front hair softly brushed aside, timeless sharp look',
    render: { category: 'short-m', crown: 0.17, sideWidth: 0.06, lengthFactor: -0.04, bangs: 'm-ivy', wave: 0.08, volume: 0.56 }
  },
  {
    id: 'm-french-crop',
    gender: 'male',
    galleryCat: 'short',
    name: '欧式极简短碎盖 French Crop',
    subtitle: '利落遮发际线 · 运动型男超好打理',
    tags: ['极简潮酷', '遮额角', '零打理'],
    bestShapes: ['oblong', 'oval', 'square', 'heart'],
    goodShapes: ['round', 'diamond'],
    avoidShapes: [],
    hairTypes: ['fine', 'normal', 'thick'],
    volumeSuit: ['low', 'medium', 'high'],
    maintenance: ['easy'],
    foreheadSuit: ['high', 'normal'],
    whyItWorks: '两侧干净渐变配合极短齐碎前帘，比传统碎盖更利落阳刚，能自然遮盖 M 型发际线又完全不闷热。',
    salonScript: '「做短版 French Crop，两侧中渐层推清爽，顶部留 3-4 厘米打碎出粗纹理，前额短齐碎刘海落在额头中上部，干练不厚重。」',
    dailyCare: '洗完往前吹干，涂一点哑光发泥抓出颗粒感。',
    aiPrompt: 'modern sharp men short French crop with clean mid-fade sides, textured matte crown, and crisp short choppy blunt fringe on forehead',
    render: { category: 'short-m', crown: 0.16, sideWidth: 0.05, lengthFactor: -0.03, bangs: 'blunt', wave: 0.1, volume: 0.58 }
  },
  {
    id: 'm-korean-two-block',
    gender: 'male',
    galleryCat: 'medium',
    name: '韩系清爽 Two-Block 柔顺短发',
    subtitle: '干净校草暖男感 · 粗硬炸毛救星',
    tags: ['压服两侧炸毛', '干净减龄', '暖男气质'],
    bestShapes: ['oblong', 'heart', 'oval', 'diamond'],
    goodShapes: ['square', 'round'],
    avoidShapes: [],
    hairTypes: ['normal', 'thick'],
    volumeSuit: ['medium', 'high'],
    maintenance: ['easy'],
    foreheadSuit: ['high', 'normal'],
    whyItWorks: '内侧修短收服炸毛两鬓，外层柔和自然盖下形成干净流畅的头型轮廓，极显年轻与温柔亲和力。',
    salonScript: '「做韩系 Two-Block，耳周内层推薄压服但不要露青皮，外层头发自然垂落衔接，前面剪柔顺轻碎齐眉刘海，头顶保留弧度。」',
    dailyCare: '顺着往下吹干即可，两侧容易炸的男生可以加个服帖烫。',
    aiPrompt: 'clean youthful Korean men Two-Block haircut with neatly tapered hidden under-sides and soft airy layered top with light brow-skimming fringe',
    render: { category: 'short-m', crown: 0.21, sideWidth: 0.15, lengthFactor: 0.06, bangs: 'air', wave: 0.12, volume: 0.7 }
  },
  {
    id: 'm-textured',
    gender: 'male',
    galleryCat: 'short',
    name: '日系自然纹理短发',
    subtitle: '清爽松弛少年感 · 细软/粗硬都合适',
    tags: ['自然松弛', '遮宽额头', '百搭日常'],
    bestShapes: ['oblong', 'heart', 'oval', 'diamond'],
    goodShapes: ['round', 'square'],
    avoidShapes: [],
    hairTypes: ['fine', 'normal', 'thick', 'wavy'],
    volumeSuit: ['low', 'medium', 'high'],
    maintenance: ['easy'],
    foreheadSuit: ['high', 'normal', 'low'],
    whyItWorks: '没有生硬的剃青分界线，用细碎轻盈的发束感贴合头型，能柔和过长脸型、修饰额角，自带干净温柔的日剧男主氛围。',
    salonScript: '「两侧修短剪薄但不要剃光露头皮，保留柔和鬓角，顶部和前额剪出轻盈碎层次纹理，刘海盖到眉毛上方半厘米，自然随意即可。」',
    dailyCare: '吹干后手指插进发根抓蓬，不需要发胶也很自然。',
    aiPrompt: 'clean Japanese natural textured short men haircut with soft feathered fringe above eyebrows, gentle tapered sideburns, airy lightweight strands',
    render: { category: 'short-m', crown: 0.21, sideWidth: 0.12, lengthFactor: 0.02, bangs: 'm-split', wave: 0.22, volume: 0.66 }
  },
  {
    id: 'm-wolf',
    gender: 'male',
    galleryCat: 'long',
    name: '日系轻狼尾层次发',
    subtitle: '潮感艺术氛围 · 长脸与高颧骨绝配',
    tags: ['修饰头型', '显发量', '时尚辨识度'],
    bestShapes: ['oblong', 'diamond', 'heart', 'oval'],
    goodShapes: ['square'],
    avoidShapes: ['round'],
    hairTypes: ['normal', 'thick', 'wavy'],
    volumeSuit: ['medium', 'high'],
    maintenance: ['moderate'],
    foreheadSuit: ['high', 'normal'],
    whyItWorks: '两侧柔和蓬松与后颈微长收尾形成立体层次，对长脸和菱形脸有极好的横向平衡作用，显头小且时尚度拉满。',
    salonScript: '「做日常轻狼尾，前面配微分碎刘海或八字刘海，两侧留过耳半截贴合脸颊，后颈发尾留长一点打薄出羽毛感，不要太夸张。」',
    dailyCare: '吹干后用轻质发泥抓出两侧及后尾的空气线条感。',
    aiPrompt: 'stylish modern Japanese soft men wolf cut with airy split bangs, face-framing temple layers, and subtly tapered feathered nape hair',
    render: { category: 'medium-m', crown: 0.25, sideWidth: 0.20, lengthFactor: 0.24, bangs: 'm-split', wave: 0.38, volume: 0.8 }
  },
  {
    id: 'm-mullet',
    gender: 'male',
    galleryCat: 'updo',
    name: '摩登美式鲻鱼头 Mullet',
    subtitle: '街头先锋潮感 · 立体骨相出片款',
    tags: ['高辨识度', '潮流个性', '拉长颈线'],
    bestShapes: ['oval', 'square', 'diamond', 'heart'],
    goodShapes: ['round'],
    avoidShapes: ['oblong'],
    hairTypes: ['normal', 'thick', 'wavy'],
    volumeSuit: ['medium', 'high'],
    maintenance: ['moderate', 'styled'],
    foreheadSuit: ['high', 'normal', 'low'],
    whyItWorks: '耳上俐落渐层收窄太阳穴，搭配顶部蓬松碎卷与后颈留长羽毛尾，极具时尚张力与欧美/韩潮舞台感。',
    salonScript: '「耳周做干净渐层收短，保留顶部蓬松纹理和前额碎刘海，后颈留长 6-8 厘米打薄出流动感，整体不要太厚重。」',
    dailyCare: '吹出顶部蓬松度，后尾抹少许发蜡抓出层次线条。',
    aiPrompt: 'trendy modern burst-fade men mullet with textured messy crown, choppy fringe, clean tapered temples, and feathered flowing nape',
    render: { category: 'medium-m', crown: 0.26, sideWidth: 0.14, lengthFactor: 0.32, bangs: 'm-split', wave: 0.48, volume: 0.8 }
  },
  {
    id: 'm-curls',
    gender: 'male',
    galleryCat: 'curly',
    name: '复古摩根微卷纹理烫',
    subtitle: '发量倍增 · 细软塌与长脸神器',
    tags: ['显发量翻倍', '柔和轮廓', '高级慵懒'],
    bestShapes: ['oblong', 'diamond', 'heart', 'oval'],
    goodShapes: ['square'],
    avoidShapes: ['round'],
    hairTypes: ['fine', 'normal', 'wavy'],
    volumeSuit: ['low', 'medium'],
    maintenance: ['moderate', 'styled'],
    foreheadSuit: ['high', 'normal'],
    whyItWorks: '松软微卷的纹理不仅彻底拯救贴头皮和发量显少，还能在额头与两侧形成蓬松缓冲，让长脸与菱形脸立刻显得饱满有少年感。',
    salonScript: '「顶部留 7-9 厘米做大卷自然纹理烫（不要小卷钢丝球），两侧自然修薄服帖，前额刘海带一点微卷碎感，整体追求松软随意。」',
    dailyCare: '毛巾压干后抹少许卷发弹力素自然干或吹半干，省心不炸毛。',
    aiPrompt: 'modern men soft loose curly textured perm with airy tousled curls across crown and forehead, clean neat tapered sides, youthful editorial look',
    render: { category: 'short-m', crown: 0.29, sideWidth: 0.16, lengthFactor: 0.08, bangs: 'm-curly', wave: 0.85, volume: 0.88 }
  },
  {
    id: 'm-long-wavy',
    gender: 'male',
    galleryCat: 'long',
    name: '日系艺术家齐肩微卷长发',
    subtitle: '痞帅慵懒氛围 · 宽颧骨与方脸柔化款',
    tags: ['艺术感拉满', '修饰棱角', '独特魅力'],
    bestShapes: ['oval', 'square', 'diamond', 'heart'],
    goodShapes: ['oblong'],
    avoidShapes: ['round'],
    hairTypes: ['normal', 'thick', 'wavy'],
    volumeSuit: ['medium', 'high'],
    maintenance: ['moderate', 'styled'],
    foreheadSuit: ['high', 'normal'],
    whyItWorks: '自然中分或四六分的齐下巴到齐肩微卷长发，自带复古电影男主氛围，既能柔和方下颌与高颧骨，又能随时扎成半扎发。',
    salonScript: '「留长到下颌下方到颈部，打柔和中层次避免闷重，做极松弛的法式微卷或自然纹理，前面做中分/四六分微露额头。」',
    dailyCare: '用半干抓一点轻油或海盐喷雾，保持慵懒湿发感极出片。',
    aiPrompt: 'artistic Japanese-French men chin-to-shoulder length loose wavy hair with relaxed center-side parting and effortless tousled movement',
    render: { category: 'medium', crown: 0.22, sideWidth: 0.24, lengthFactor: 0.44, bangs: 'curtain', wave: 0.62, volume: 0.82 }
  },
  {
    id: 'm-manbun',
    gender: 'male',
    galleryCat: 'updo',
    name: '艺术感武士半扎丸子头',
    subtitle: '雅痞高辨识度 · 立体五官吸睛款',
    tags: ['拉高颅顶', '成熟雅痞', '清爽不遮眼'],
    bestShapes: ['oval', 'square', 'round', 'heart'],
    goodShapes: ['diamond'],
    avoidShapes: ['oblong'],
    hairTypes: ['normal', 'thick', 'wavy'],
    volumeSuit: ['medium', 'high'],
    maintenance: ['easy', 'moderate'],
    foreheadSuit: ['normal', 'low'],
    whyItWorks: '顶部留长在后上方利落扎起小丸子，两侧可选清爽渐变或自然碎发，瞬间拉高头型比例，硬朗又有艺术气息。',
    salonScript: '「保留顶部 15 厘米以上长度方便往后扎小丸子，两侧可做干净渐层 Undercut 或保留自然长度做半扎，额角留一点自然碎发更柔和。」',
    dailyCare: '手指直接向后抓拢扎起即可，随性又利落。',
    aiPrompt: 'stylish masculine men samurai top-knot / half-up man bun with neat tapered sides and relaxed natural texture pulled back neatly',
    render: { category: 'updo', crown: 0.24, sideWidth: 0.08, lengthFactor: 0.04, bangs: 'm-slick', wave: 0.15, volume: 0.68 }
  },
  {
    id: 'm-buzz',
    gender: 'male',
    galleryCat: 'short',
    name: '高质感渐变美式寸头',
    subtitle: '硬核利落 · 立体五官与方/鹅蛋脸专属',
    tags: ['零打理', '硬朗阳刚', '清爽极致'],
    bestShapes: ['oval', 'square'],
    goodShapes: ['round'],
    avoidShapes: ['oblong', 'diamond', 'heart'],
    hairTypes: ['normal', 'thick'],
    volumeSuit: ['medium', 'high'],
    maintenance: ['easy'],
    foreheadSuit: ['normal', 'low'],
    whyItWorks: '极简利落的渐变圆寸把全部注意力集中到眉眼和清晰下颌线上，适合发际线规整、头型圆润的男生，尽显荷尔蒙与硬汉干净气场。',
    salonScript: '「顶部留 9-12 毫米（3-4 号卡尺）保留一定黑度不要推太光，两侧做干净的中高渐变 Fade，发际线微修整齐但保留自然感。」',
    dailyCare: '完全免打理，洗脸顺便洗头，每 3-4 周修一次渐变即可保持最佳状态。',
    aiPrompt: 'sharp clean men high-fade buzz cut with neat 10mm velvet-short top and smooth skin-tapered fade on the sides, masculine crisp grooming',
    render: { category: 'buzz', crown: 0.08, sideWidth: 0.03, lengthFactor: -0.06, bangs: 'none', wave: 0, volume: 0.35 }
  }
];

/**
 * Dynamically scores and ranks hairstyles for the given face shape + personal profile.
 */
export function recommendHairstyles({ gender, faceShape, hairType, volume, maintenance, forehead }) {
  const pool = HAIRSTYLES.filter((h) => h.gender === gender);

  const scored = pool.map((item) => {
    let score = 68;
    const reasons = [];

    if (item.bestShapes.includes(faceShape)) {
      score += 20;
      reasons.push(`非常契合${FACE_SHAPES[faceShape]?.name || '你的脸型'}`);
    } else if (item.goodShapes.includes(faceShape)) {
      score += 10;
      reasons.push(`可较好修饰${FACE_SHAPES[faceShape]?.name || '你的脸型'}`);
    } else if (item.avoidShapes.includes(faceShape)) {
      score -= 18;
    }

    if (hairType && item.hairTypes.includes(hairType)) {
      score += 5;
      const htLabel = { fine: '细软发质', normal: '中性发质', thick: '粗硬发质', wavy: '自然卷' }[hairType];
      if (htLabel) reasons.push(`适合${htLabel}`);
    } else if (hairType) {
      score -= 4;
    }

    if (volume && item.volumeSuit.includes(volume)) {
      score += 3;
    } else if (volume) {
      score -= 3;
    }

    if (maintenance && item.maintenance.includes(maintenance)) {
      score += 3;
      if (maintenance === 'easy') reasons.push('日常懒人好打理');
    } else if (maintenance === 'easy' && !item.maintenance.includes('easy')) {
      score -= 5;
    }

    if (forehead && item.foreheadSuit.includes(forehead)) {
      score += 2;
    } else if (forehead === 'high' && !item.foreheadSuit.includes('high')) {
      score -= 6;
    }

    const clamped = Math.max(58, Math.min(99, Math.round(score)));
    return {
      ...item,
      matchScore: clamped,
      matchReasons: reasons
    };
  });

  scored.sort((a, b) => b.matchScore - a.matchScore);
  return scored;
}
