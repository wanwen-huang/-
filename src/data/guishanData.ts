import type {
  AnimalId,
  AnimalProfile,
  AvatarAccessoryId,
  AvatarConfig,
  AvatarHatId,
  AvatarOutfitId,
  GovernanceVerdict,
  GroupId,
  GroupState,
  LandmarkId,
  LandmarkInfo,
  QuizQuestion,
  SixDimensionsConfig,
} from '../types/project';

export const DEFAULT_AVATAR: AvatarConfig = {
  outfit: 'marine_sailor',
  hat: 'straw_hat',
  accessory: 'backpack',
};

export const AVATAR_OUTFITS: {
  id: AvatarOutfitId;
  label: string;
  torsoHex: number;
  pantsHex: number;
  accentHex: number;
  swatch: string;
}[] = [
  {
    id: 'marine_sailor',
    label: '海洋水手服',
    torsoHex: 0x0f2942,
    pantsHex: 0x3b82f6,
    accentHex: 0xffffff,
    swatch: '#0F2942',
  },
  {
    id: 'eco_ranger',
    label: '生態護衛裝',
    torsoHex: 0x2a9d8f,
    pantsHex: 0x92785a,
    accentHex: 0xf4a261,
    swatch: '#2A9D8F',
  },
  {
    id: 'sunrise_hoodie',
    label: '朝日暖橘裝',
    torsoHex: 0xf4a261,
    pantsHex: 0x1e3a5f,
    accentHex: 0xfff7ed,
    swatch: '#F4A261',
  },
  {
    id: 'architect_coat',
    label: '建築師白袍',
    torsoHex: 0xf8fafc,
    pantsHex: 0x4a5568,
    accentHex: 0x2a9d8f,
    swatch: '#4A5568',
  },
];

export const AVATAR_HATS: { id: AvatarHatId; label: string }[] = [
  { id: 'straw_hat', label: '海風草帽' },
  { id: 'sailor_cap', label: '水手小帽' },
  { id: 'hard_hat', label: '建築工地帽' },
  { id: 'bunny_ears', label: '可愛兔耳' },
  { id: 'none', label: '無頭飾' },
];

export const AVATAR_ACCESSORIES: { id: AvatarAccessoryId; label: string }[] = [
  { id: 'backpack', label: '探險小背包' },
  { id: 'camera', label: '復古相機' },
  { id: 'telescope', label: '單筒望遠鏡' },
  { id: 'blueprint', label: '建築藍圖捲' },
  { id: 'none', label: '無配件' },
];

export const AERIAL_2026_IMAGE =
  '/src/assets/images/guishan_aerial_2026_1796756309836.jpg';
export const TEMPLE_1965_IMAGE =
  '/src/assets/images/guishan_temple_1965_1796756309677.jpg';
export const SCHOOL_1970_IMAGE =
  '/src/assets/images/guishan_school_1970_1796756308758.jpg';
export const STONEHOUSE_1968_IMAGE =
  '/src/assets/images/guishan_stonehouse_1968_1796756310337.jpg';

export function createLighthouseVintageDataUrl(): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#c9c2b2"/>
        <stop offset="100%" stop-color="#e7e0d0"/>
      </linearGradient>
    </defs>
    <rect width="960" height="540" fill="url(#sky)"/>
    <path d="M0 320 Q200 295 430 320 T960 315 L960 540 L0 540 Z" fill="#8b877c"/>
    <path d="M0 370 Q280 350 610 382 T960 368 L960 540 L0 540 Z" fill="#5e5a51"/>
    <path d="M120 420 Q420 390 780 430 L850 470 L180 470 Z" fill="#6f6a5e"/>
    <g transform="translate(540,165)">
      <polygon points="-24,230 24,230 16,40 -16,40" fill="#ece6da" stroke="#3b3730" stroke-width="3"/>
      <rect x="-20" y="130" width="40" height="28" fill="#46423a"/>
      <rect x="-18" y="65" width="36" height="22" fill="#46423a"/>
      <rect x="-22" y="25" width="44" height="18" fill="#2e2b26"/>
      <polygon points="-14,25 14,25 0,0" fill="#2e2b26"/>
      <circle cx="0" cy="18" r="7" fill="#f2d685"/>
    </g>
    <g stroke="#3f3b34" stroke-width="2" fill="none" opacity="0.55">
      <path d="M180 345 Q210 335 240 345"/>
      <path d="M290 358 Q330 347 370 358"/>
      <path d="M700 340 Q740 330 780 340"/>
    </g>
    <text x="36" y="48" font-family="serif" font-size="22" fill="#3b3730" opacity="0.75">龜尾礫石沙洲與舊導航燈塔・歷史影像復刻（約 1972 年）</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const LANDMARKS: Record<LandmarkId, LandmarkInfo> = {
  school: {
    id: 'school',
    code: '01',
    name: '龜山學校（原龜山國小）',
    subName: '海洋生態與數位教育基地',
    islandSubLabel: '北側校園嶼',
    envTraits: '位於龜尾潭畔較平坦的腹地，視野開闊，但大跨距空間易受東北季風與強勁海風正面吹襲。',
    culturalContext: '島上唯一的知識殿堂與孩童記憶中心，也是昔日聚落的精神象徵之一，1977 年隨遷村停校。',
    futureTask: '打造「海洋生態與數位教育基地」：需考量大跨距空間的防風結構，並保留操場與海景的開放視線。',
    designKeywords: ['抗風大跨距結構', '保留操場與海景開放視線', '龜尾潭生態教室'],
    windRiskLevel: 'high',
    floodRiskLevel: 'medium',
    defaultOldPhoto: SCHOOL_1970_IMAGE,
    defaultOldPhotoLabel: '1970 年代龜山國小校園與操場記憶影像',
    default2026Photo: AERIAL_2026_IMAGE,
    coords: { x: 35, y: 38 },
  },
  temple: {
    id: 'temple',
    code: '02',
    name: '拱蘭宮（普陀巖前身）',
    subName: 'AR 虛實共生記憶聖殿',
    islandSubLabel: '西側信仰嶼',
    envTraits: '緊鄰聚落核心與海岸線，地勢低窪，受暴潮淹水、海浪飛沫與高鹽害侵蝕影響最大。',
    culturalContext: '島民的信仰中心（原供奉媽祖，1977 年遷村時神尊隨居民移至頭城大溪仁澤新村）。',
    futureTask: '設計「AR 虛實共生記憶聖殿」：如何在不破壞原有廟埕地基的前提下，導入耐鹽害材質與高腳／漂浮防洪設計。',
    designKeywords: ['不破壞原有廟埕地基', '高腳架空／漂浮防洪', '耐鹽害材質'],
    windRiskLevel: 'medium',
    floodRiskLevel: 'high',
    defaultOldPhoto: TEMPLE_1965_IMAGE,
    defaultOldPhotoLabel: '1965 年代拱蘭宮廟埕漁村生活記憶影像',
    default2026Photo: AERIAL_2026_IMAGE,
    coords: { x: 28, y: 66 },
  },
  stonehouse: {
    id: 'stonehouse',
    code: '03',
    name: '石頭屋聚落（傳統漁村建築群）',
    subName: '低碳微氣候共生聚落',
    islandSubLabel: '南側聚落嶼',
    envTraits: '建築密集、巷弄狹窄，就地取材以火山安山岩與咕咾石砌成，具備極佳防風性，但採光與通風嚴重不足。',
    culturalContext: '展現先民順應海島強風的傳統營建智慧，屋頂以石塊壓頂防止瓦片被颱風掀飛。',
    futureTask: '規劃「低碳微氣候共生聚落」：保留傳統石牆作為防風屏障，在屋頂與巷弄植入現代採光天井與微型風力發電。',
    designKeywords: ['保留老石牆作為防風屏障', '植入採光天井與通風廊道', '微型風力發電'],
    windRiskLevel: 'medium',
    floodRiskLevel: 'low',
    defaultOldPhoto: STONEHOUSE_1968_IMAGE,
    defaultOldPhotoLabel: '1968 年代龜山島安山岩與咕咾石漁村巷弄影像',
    default2026Photo: AERIAL_2026_IMAGE,
    coords: { x: 65, y: 68 },
  },
  lighthouse: {
    id: 'lighthouse',
    code: '04',
    name: '沙洲燈塔（龜尾礫石沙洲末端）',
    subName: '動態適應漂浮燈塔與海流測站',
    islandSubLabel: '東側沙洲嶼',
    envTraits: '位於隨冬夏季風與海流南北擺動的卵石沙洲上（神龜擺尾），無固定岩盤、地基動態位移，直面強浪與季風。',
    culturalContext: '昔日漁民出海捕魚與返航時辨識「龜尾」方向與海流變化的重要自然航海地標。',
    futureTask: '建構「動態適應漂浮燈塔與海流測站」：克服沙洲隨季節位移的限制，設計可自適應調整的漂浮基座，結合波浪發電與護鳥生態光譜。',
    designKeywords: ['隨沙洲與潮汐調整的自適應漂浮基座', '波浪能發電', '護鳥低干擾光譜'],
    windRiskLevel: 'high',
    floodRiskLevel: 'high',
    defaultOldPhoto: createLighthouseVintageDataUrl(),
    defaultOldPhotoLabel: '1972 年龜尾礫石沙洲航標復刻影像',
    default2026Photo: AERIAL_2026_IMAGE,
    coords: { x: 76, y: 36 },
  },
};

export const LANDMARK_LIST: LandmarkInfo[] = [
  LANDMARKS.school,
  LANDMARKS.temple,
  LANDMARKS.stonehouse,
  LANDMARKS.lighthouse,
];

export const ANIMALS: Record<AnimalId, AnimalProfile> = {
  green_turtle: {
    id: 'green_turtle',
    emoji: '🐢',
    name: '綠蠵龜',
    title: '生態永續官',
    roleDesc: '把關建築海岸退縮距離、夜間光害防護與生態永續指數。',
    hintBubble: '記得提醒組員檢查：夜間燈光會不會干擾海龜與候鳥？建築是否離海岸過近？',
    color: '#2E7D6B',
    habitat: '龜山島周邊珊瑚礁與沙洲近岸海域',
  },
  spinner_dolphin: {
    id: 'spinner_dolphin',
    emoji: '🐬',
    name: '飛旋海豚',
    title: '美學創意家',
    roleDesc: '負責新舊美學比對、流線造型靈感與 AI 概念圖視覺發想。',
    hintBubble: '試著對比 1960 年代老照片與現況，討論新建築的屋頂曲線如何呼應海浪！',
    color: '#4F779B',
    habitat: '龜山島黑潮交會湧升流海域',
  },
  black_kite: {
    id: 'black_kite',
    emoji: '🦅',
    name: '黑鳶',
    title: '戰略決策長',
    roleDesc: '負責高空視角評估基地選址風險與建築量體比例決策。',
    hintBubble: '從鳥瞰圖觀察東北季風風向，協助小組決定這棟建築應該貼地還是架高？',
    color: '#6B5B7B',
    habitat: '龜山島崖壁與龜首盤旋氣流帶',
  },
  xenograpsus_crab: {
    id: 'xenograpsus_crab',
    emoji: '🦀',
    name: '烏龜怪方蟹',
    title: '文化記憶師',
    roleDesc: '負責聚落歷史考據、老照片地景對位與人文建築理念撰寫。',
    hintBubble: '別忘了守住石頭牆與拱蘭宮廟埕的故事！把先民抗風智慧寫進規劃筆記。',
    color: '#A15C4D',
    habitat: '龜山島海底熱泉硫磺噴口礁岩區（世界特有生態）',
  },
  kishinouye_skink: {
    id: 'kishinouye_skink',
    emoji: '🦎',
    name: '龜山島麗紋石龍子',
    title: '構造解析師',
    roleDesc: '負責結構抗風抗鹽指標、耐候建材組合與防洪技術判讀。',
    hintBubble: '海島鹽分與 14 級強風很驚人！檢核建材中有沒有耐鹽鋁合金或安山岩。',
    color: '#5C7C5E',
    habitat: '龜山島沿海石礫縫隙與低矮灌叢',
  },
  purple_crow: {
    id: 'purple_crow',
    emoji: '🦋',
    name: '紫斑蝶',
    title: '微氣候觀察員',
    roleDesc: '負責檢視季風通風廊道、採光天井與建築不超樹冠線限高。',
    hintBubble: '看看建築高度會不會擋住氣流？導入採光天井或格柵讓海風柔和穿過聚落！',
    color: '#6C5A96',
    habitat: '龜山島季風林緣與避風山谷',
  },
  reef_octopus: {
    id: 'reef_octopus',
    emoji: '🐙',
    name: '礁岩章魚',
    title: '資源調度手',
    roleDesc: '負責統整全組意見、控管 2D 轉 3D 進度與實景 AR 檢核確認。',
    hintBubble: '確認步驟 1～4 都已完成！協助代表檢查 AI 三方治理是否都達到 80 分綠燈。',
    color: '#8C6279',
    habitat: '龜山島潮間帶多孔火山岩礁縫',
  },
  explorer: {
    id: 'explorer',
    emoji: '🧭',
    name: '登島探索員',
    title: '跨域協力夥伴',
    roleDesc: '自由支援基地調查、紀錄影像對位並參與實景 AR 建築測試。',
    hintBubble: '點擊地圖可放大檢視各個遺址，也可以隨時開啟「全螢幕基地實景底圖」輔助 AR 拍攝！',
    color: '#0F2942',
    habitat: '龜山島龜尾聚落全域',
  },
};

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    scenario: '搭船登上龜山島龜尾碼頭時，海風正從東北方猛烈吹來，你第一個被吸引的細節是？',
    options: [
      { label: '岸邊卵石灘上是否有海龜或候鳥棲息的痕跡', weights: { green_turtle: 3, purple_crow: 1 } },
      { label: '海面浪花與遠處龜首山稜線交織出的曲線美感', weights: { spinner_dolphin: 3, black_kite: 1 } },
      { label: '廢棄石頭屋牆面上安山岩與咕咾石的疊砌紋理', weights: { xenograpsus_crab: 3, kishinouye_skink: 1 } },
      { label: '從高處俯瞰整座沙洲地形與水流擺動的整體格局', weights: { black_kite: 3, reef_octopus: 1 } },
    ],
  },
  {
    id: 'q2',
    scenario: '老師拿出 1960 年代的龜山村老照片，大家要將它疊合在 2026 年的島嶼現況上，你會主動負責？',
    options: [
      { label: '研究以前漁村廟埕與巷弄的生活故事並寫下筆記', weights: { xenograpsus_crab: 3, spinner_dolphin: 1 } },
      { label: '觀察半世紀以來海岸線退縮與植被覆蓋的變化', weights: { green_turtle: 2, purple_crow: 2 } },
      { label: '比對老建築的抗風屋瓦與現代耐鹽材料的差異', weights: { kishinouye_skink: 3, black_kite: 1 } },
      { label: '確認大家對位進度，提醒下一階段該準備什麼圖資', weights: { reef_octopus: 3, black_kite: 1 } },
    ],
  },
  {
    id: 'q3',
    scenario: '設計「未來永續建築」遇到暴潮淹水與 14 級強風挑戰，你最支持的解方是？',
    options: [
      { label: '設計高腳架空或半潛式漂浮基座，順應潮汐與沙洲移動', weights: { kishinouye_skink: 3, green_turtle: 1 } },
      { label: '導入穿透格柵與採光天井，把強風導引成舒適自然通風', weights: { purple_crow: 3, spinner_dolphin: 1 } },
      { label: '採用低反射防鳥撞玻璃與護鳥夜間光譜，絕不打擾生態', weights: { green_turtle: 3, purple_crow: 1 } },
      { label: '保留原有老石牆當防風屏障，讓新量體與歷史遺址並置對話', weights: { xenograpsus_crab: 2, spinner_dolphin: 2 } },
    ],
  },
  {
    id: 'q4',
    scenario: '當組內對「建築量體應該高聳地標化，還是低矮融入地景」意見分歧時，你通常會？',
    options: [
      { label: '統整各方論點，列出風險與優勢表幫助大家快速達成共識', weights: { reef_octopus: 3, black_kite: 2 } },
      { label: '用草圖或視覺比對方式，讓大家看見兩種造型在島上的畫面', weights: { spinner_dolphin: 3, purple_crow: 1 } },
      { label: '堅持「不能高過周邊樹冠線與海岸生態敏感帶」的底線', weights: { purple_crow: 2, green_turtle: 2 } },
      { label: '從結構受風面積與抗震安全係數計算最穩固的比例', weights: { kishinouye_skink: 3, black_kite: 1 } },
    ],
  },
  {
    id: 'q5',
    scenario: '最後要將小組設計輸出為 3D 模型並進行實景 AR 提案，你最期待完成哪個環節？',
    options: [
      { label: '把 3D 模型疊在實景畫面上，調整出最震撼的空間攝影視角', weights: { spinner_dolphin: 2, black_kite: 2 } },
      { label: '檢查 AI 三方治理儀表板是否都取得綠燈，確保永續與安全', weights: { green_turtle: 2, reef_octopus: 2 } },
      { label: '在最終白皮書裡寫出最有溫度的「重返龜山島」文化宣言', weights: { xenograpsus_crab: 3, purple_crow: 1 } },
      { label: '逐項完成去背、Tripo 建模與 GLB 匯入檢核清單，零失誤上台', weights: { reef_octopus: 3, kishinouye_skink: 1 } },
    ],
  },
];

export const DIM2_SPATIAL_OPTIONS = [
  '低矮匍匐貼地',
  '高腳架空防洪',
  '半潛式漂浮基座',
  '垂直燈塔地標',
];

export const DIM3_FORM_OPTIONS = [
  '流線型抗風曲面屋頂',
  '模組化穿透格柵',
  '折板幾何採光天井',
  '傳統斜屋頂現代轉譯',
];

export const DIM4_OLDNEW_OPTIONS = [
  '架空跨越保留遺址',
  '老石牆作為防風屏障',
  '新舊量體並置對話',
];

export const DIM5_MATERIAL_OPTIONS = [
  '在地安山岩與咕咾石',
  '耐鹽害再生鋁合金',
  'CLT 結構集成材',
  '碳纖維輕量化薄膜',
  '低反射防鳥撞玻璃',
  '透水生態混凝土',
];

export const DIM6_IMAGERY_OPTIONS = [
  '日間生態共生模式',
  '夜航低干擾守護模式',
];

export const GROUP_META: { id: GroupId; name: string; defaultPasscode: string }[] = [
  { id: 'group1', name: '第一組', defaultPasscode: '1111' },
  { id: 'group2', name: '第二組', defaultPasscode: '2222' },
  { id: 'group3', name: '第三組', defaultPasscode: '3333' },
  { id: 'group4', name: '第四組', defaultPasscode: '4444' },
];

export const VOICE_INTRO_TEXT =
  '曾經，龜山島上有炊煙、有漁網、有海浪拍打石頭屋的節奏，也有孩子在龜尾潭畔奔跑的笑聲。一九七七年遷村之後，聚落逐漸被海風與草木溫柔掩蓋，只留下拱蘭宮的基座、斑駁的石牆，與隨季風擺動的龜尾沙洲。今天，我們不只是重返一座島嶼，而是帶著建築的想像與生態的敬意再次登岸。請從記憶出發，傾聽東北季風與潮汐的語言，為未來的龜山島設計一座與海洋共生的永續建築。';

export function buildChineseAiPrompt(
  dimensions: SixDimensionsConfig,
  tripoMode: boolean
): string {
  const lm = LANDMARKS[dimensions.dim1Env];
  const materials =
    dimensions.dim5Materials.length > 0
      ? dimensions.dim5Materials.join('、')
      : '在地安山岩與咕咾石、耐鹽害再生鋁合金';

  const basePrompt = `請生成一張位於台灣宜蘭龜山島的未來永續建築概念圖，基地位於【${lm.name}（${lm.envTraits}）】。建築採用【${dimensions.dim2Spatial}】配置與【${dimensions.dim3Form}】，在歷史紋理上採取【${dimensions.dim4OldNew}】。主要建材選用【${materials}】。整體氛圍與光影呈現【${dimensions.dim6Imagery}】。寫實建築攝影風格，具備高度細節與環境融合感，8K高畫質。`;

  if (!tripoMode) {
    return basePrompt;
  }

  return `【Tripo 3D 建模專用模式】獨立建築實體模型、45度等角俯視、完整底部基座、純白無雜質背景、邊緣銳利、無海浪與複雜山景干擾。主體設計：基地對應台灣宜蘭龜山島「${lm.name}」，採用${dimensions.dim2Spatial}配置與${dimensions.dim3Form}，歷史紋理採取${dimensions.dim4OldNew}，主要建材為${materials}，光影均勻呈現建築量體細節，適合去背與 3D 建模轉換。`;
}

export function evaluateTriPartyGovernance(state: GroupState): GovernanceVerdict {
  const { dimensions, futureLab } = state;
  const site = dimensions.dim1Env;
  const mats = dimensions.dim5Materials;

  // 1. Cultural Guardian (文化記憶守護者)
  let culturalScore = 62;
  const culturalWarnings: string[] = [];

  if (mats.includes('在地安山岩與咕咾石')) culturalScore += 16;
  if (dimensions.dim4OldNew === '架空跨越保留遺址') culturalScore += 18;
  if (dimensions.dim4OldNew === '老石牆作為防風屏障') culturalScore += 18;
  if (dimensions.dim4OldNew === '新舊量體並置對話') culturalScore += 10;
  if (dimensions.dim3Form === '傳統斜屋頂現代轉譯') culturalScore += 8;

  if (
    (site === 'temple' || site === 'stonehouse') &&
    dimensions.dim2Spatial === '低矮匍匐貼地' &&
    dimensions.dim4OldNew === '新舊量體並置對話' &&
    !mats.includes('在地安山岩與咕咾石')
  ) {
    culturalScore -= 18;
    culturalWarnings.push(
      '直接覆蓋或深挖會抹除百年聚落紋理，建議改用架空跨越或保留老石牆。'
    );
  } else if (
    (site === 'temple' || site === 'stonehouse') &&
    !mats.includes('在地安山岩與咕咾石') &&
    dimensions.dim4OldNew !== '架空跨越保留遺址' &&
    dimensions.dim4OldNew !== '老石牆作為防風屏障'
  ) {
    culturalScore -= 12;
    culturalWarnings.push(
      '在拱蘭宮或石頭屋聚落建議保留原有地基或老牆，避免切斷百年聚落脈絡。'
    );
  }

  // 2. Marine Ecologist (海洋生態保育員)
  let ecologicalScore = 60;
  const ecologicalWarnings: string[] = [];

  if (mats.includes('低反射防鳥撞玻璃')) ecologicalScore += 15;
  if (mats.includes('CLT 結構集成材')) ecologicalScore += 12;
  if (mats.includes('透水生態混凝土')) ecologicalScore += 8;
  if (dimensions.dim2Spatial === '半潛式漂浮基座') ecologicalScore += 14;
  if (dimensions.dim6Imagery === '夜航低干擾守護模式') ecologicalScore += 14;
  if (futureLab.rainwaterDesalination) ecologicalScore += 6;
  if (futureLab.waveWindMicrogrid) ecologicalScore += 6;

  if (
    site === 'lighthouse' &&
    dimensions.dim2Spatial !== '半潛式漂浮基座' &&
    futureLab.structureType !== 'modular_floating'
  ) {
    ecologicalScore -= 18;
    ecologicalWarnings.push(
      '沙洲燈塔若使用固定深樁將阻礙神龜擺尾海流與沙洲自然演替，建議改採半潛式漂浮基座！'
    );
  }

  if (
    dimensions.dim6Imagery === '夜航低干擾守護模式' &&
    !mats.includes('低反射防鳥撞玻璃')
  ) {
    ecologicalScore -= 14;
    ecologicalWarnings.push(
      '夜航模式未選用「低反射防鳥撞玻璃」，強光與反光將干擾候鳥遷徙與海龜孵化路徑！'
    );
  }

  if (futureLab.populationCapacity > 380) {
    ecologicalScore -= 8;
    ecologicalWarnings.push(
      '聚落承載人數偏高（>380 人），建議縮減量體或強化水資源循環以維持生態承載力。'
    );
  }

  // 3. Structural Engineer (結構防災工程師)
  let structuralScore = 60;
  const structuralWarnings: string[] = [];

  if (dimensions.dim3Form === '流線型抗風曲面屋頂') structuralScore += 16;
  if (dimensions.dim3Form === '模組化穿透格柵') structuralScore += 10;
  if (mats.includes('耐鹽害再生鋁合金')) structuralScore += 14;
  if (mats.includes('碳纖維輕量化薄膜')) structuralScore += 8;
  if (dimensions.dim2Spatial === '高腳架空防洪') structuralScore += 14;
  if (dimensions.dim2Spatial === '半潛式漂浮基座') structuralScore += 12;
  if (futureLab.antiSaltLouvers) structuralScore += 8;

  // Wind speed stress penalty
  const highWindSite = site === 'school' || site === 'lighthouse';
  if (
    highWindSite &&
    dimensions.dim3Form !== '流線型抗風曲面屋頂' &&
    dimensions.dim3Form !== '模組化穿透格柵'
  ) {
    structuralScore -= 18;
    structuralWarnings.push(
      '面對 14 級東北季風，龜山學校與沙洲燈塔需搭配流線型抗風曲面或穿透格柵，否則有屋頂掀翻風險！'
    );
  }

  if (
    (site === 'temple' || site === 'lighthouse') &&
    dimensions.dim2Spatial === '低矮匍匐貼地' &&
    futureLab.structureType === 'traditional_stone'
  ) {
    structuralScore -= 20;
    structuralWarnings.push(
      '低窪濱海區採貼地配置面對暴潮與高浪時有嚴重淹水風險，建議改採高腳架空或漂浮防洪！'
    );
  }

  if (futureLab.windSpeedLevel >= 12 && !futureLab.antiSaltLouvers) {
    structuralScore -= 8;
    structuralWarnings.push(
      '目前模擬風速達 12 級以上強風，建議開啟「抗鹽害防風百葉」保護開口部。'
    );
  }

  // Energy Self-Sufficiency (%)
  let energy = 42;
  if (futureLab.waveWindMicrogrid) energy += 34;
  if (futureLab.rainwaterDesalination) energy += 12;
  if (dimensions.dim3Form === '折板幾何採光天井') energy += 10;
  if (dimensions.dim3Form === '模組化穿透格柵') energy += 6;
  energy += Math.min(10, Math.round(futureLab.windSpeedLevel * 0.7));
  energy -= Math.round((futureLab.populationCapacity - 50) / 30);

  const clamp = (v: number) => Math.max(15, Math.min(100, Math.round(v)));

  const cultural = clamp(culturalScore);
  const ecological = clamp(ecologicalScore);
  const structural = clamp(structuralScore);
  const energySelfSufficiency = clamp(energy);

  return {
    culturalScore: cultural,
    culturalWarnings,
    ecologicalScore: ecological,
    ecologicalWarnings,
    structuralScore: structural,
    structuralWarnings,
    energySelfSufficiency,
    overallPass: cultural >= 80 && ecological >= 80 && structural >= 80,
  };
}

export function createDefaultGroupState(groupId: GroupId): GroupState {
  const defaultLandmarks: Record<GroupId, LandmarkId> = {
    group1: 'school',
    group2: 'temple',
    group3: 'stonehouse',
    group4: 'lighthouse',
  };
  const groupNames: Record<GroupId, string> = {
    group1: '第一組',
    group2: '第二組',
    group3: '第三組',
    group4: '第四組',
  };

  const landmark = defaultLandmarks[groupId];

  return {
    groupId,
    groupName: groupNames[groupId],
    selectedLandmark: landmark,
    siteSelectionNote: '',
    aestheticNote: '',
    activeStep: 1,
    uploadedOldPhotoUrl: null,
    uploadedOldPhotoName: null,
    uploadedModernPhotoUrl: null,
    uploadedModernPhotoName: null,
    timeSliderPos: 50,
    oldPhotoOpacity: 85,
    landscapeNote: '',
    dimensions: {
      dim1Env: landmark,
      dim2Spatial: landmark === 'temple' ? '高腳架空防洪' : landmark === 'lighthouse' ? '半潛式漂浮基座' : '高腳架空防洪',
      dim3Form: '流線型抗風曲面屋頂',
      dim4OldNew: landmark === 'stonehouse' ? '老石牆作為防風屏障' : '架空跨越保留遺址',
      dim5Materials: ['在地安山岩與咕咾石', '耐鹽害再生鋁合金', '低反射防鳥撞玻璃'],
      dim6Imagery: '日間生態共生模式',
    },
    futureLab: {
      structureType: landmark === 'lighthouse' ? 'modular_floating' : landmark === 'stonehouse' ? 'traditional_stone' : 'elevated_wave',
      antiSaltLouvers: true,
      rainwaterDesalination: true,
      waveWindMicrogrid: true,
      populationCapacity: 150,
      windSpeedLevel: 10,
      tideHeightMeters: 2.2,
    },
    tripoPromptMode: false,
    uploadedAiImageUrl: null,
    uploadedAiImageName: null,
    arChecklist: {
      downloadedWhiteBg: false,
      removedBgPng: false,
      importedTripo3D: false,
      exportedGlbToAr: false,
    },
    uploadedGlbName: null,
    uploadedCutout2dUrl: null,
    uploadedCutout2dName: null,
    uploadedStructure3dUrl: null,
    uploadedStructure3dName: null,
    arProposalSummary: '',
    activeLocks: {},
    updatedAt: Date.now(),
  };
}

export function generateA4ReportHtml(groups: GroupState[]): string {
  const sections = groups
    .map((g) => {
      const lm = LANDMARKS[g.selectedLandmark];
      const verdict = evaluateTriPartyGovernance(g);
      const prompt = buildChineseAiPrompt(g.dimensions, g.tripoPromptMode);
      const tripoPrompt = buildChineseAiPrompt(g.dimensions, true);
      const checkedCount = Object.values(g.arChecklist).filter(Boolean).length;

      return `
      <section class="page">
        <header class="doc-header">
          <div class="kicker">龜山島跨時空未來建築 PBL 白皮書</div>
          <h1>${g.groupName}｜${lm.name}</h1>
          <p class="subtitle">改造主題：${lm.subName} ・ 更新時間：${new Date(g.updatedAt).toLocaleString('zh-TW')}</p>
        </header>

        <div class="grid-two">
          <div class="box">
            <h2>一、基地選址與地景記憶解析</h2>
            <p><strong>基地環境特性：</strong>${lm.envTraits}</p>
            <p><strong>文化歷史脈絡：</strong>${lm.culturalContext}</p>
            <p><strong>選址論述筆記：</strong>${g.siteSelectionNote || '（尚未填寫）'}</p>
            <p><strong>新舊美學觀察：</strong>${g.aestheticNote || '（尚未填寫）'}</p>
            <p><strong>今昔對比筆記：</strong>${g.landscapeNote || '（尚未填寫）'}（對比軸位置：${g.timeSliderPos}%，疊合透明度：${g.oldPhotoOpacity}%）</p>
          </div>
          <div class="box">
            <h2>二、六大建築維度與永續參數</h2>
            <ul>
              <li><strong>維度 1｜自然環境：</strong>${LANDMARKS[g.dimensions.dim1Env].name}</li>
              <li><strong>維度 2｜空間探索：</strong>${g.dimensions.dim2Spatial}</li>
              <li><strong>維度 3｜建築形式：</strong>${g.dimensions.dim3Form}</li>
              <li><strong>維度 4｜新舊關係：</strong>${g.dimensions.dim4OldNew}</li>
              <li><strong>維度 5｜主要建材：</strong>${g.dimensions.dim5Materials.join('、')}</li>
              <li><strong>維度 6｜建築意象：</strong>${g.dimensions.dim6Imagery}</li>
              <li><strong>承載規模與模擬環境：</strong>${g.futureLab.populationCapacity} 人 ・ 風速 ${g.futureLab.windSpeedLevel} 級 ・ 潮位 ${g.futureLab.tideHeightMeters}m</li>
            </ul>
          </div>
        </div>

        <div class="box">
          <h2>三、AI 三方治理評核與能源表現</h2>
          <div class="metrics">
            <div class="metric"><span>文化記憶守護度</span><strong>${verdict.culturalScore} / 100</strong></div>
            <div class="metric"><span>海洋生態友善度</span><strong>${verdict.ecologicalScore} / 100</strong></div>
            <div class="metric"><span>結構防災安全指數</span><strong>${verdict.structuralScore} / 100</strong></div>
            <div class="metric"><span>能源自給率</span><strong>${verdict.energySelfSufficiency}%</strong></div>
          </div>
          ${
            [...verdict.culturalWarnings, ...verdict.ecologicalWarnings, ...verdict.structuralWarnings]
              .length > 0
              ? `<p class="warn"><strong>治理建議：</strong>${[
                  ...verdict.culturalWarnings,
                  ...verdict.ecologicalWarnings,
                  ...verdict.structuralWarnings,
                ].join(' ')}</p>`
              : '<p class="pass">三方 AI 治理全面達標綠燈（80 分以上），兼具文化保存、生態友善與結構韌性。</p>'
          }
        </div>

        <div class="box">
          <h2>四、AI 視覺提示詞與實景 AR 提案總結</h2>
          <p><strong>概念生圖指令：</strong>${prompt}</p>
          <p><strong>Tripo 3D 建模專用指令：</strong>${tripoPrompt}</p>
          <p><strong>圖資上傳檢核：</strong>老照片（${g.uploadedOldPhotoName || '內建歷史圖資'}） · 現今空拍（${g.uploadedModernPhotoName || '內建 2026 空拍'}） · AI 生圖（${g.uploadedAiImageName || '未上傳'}） · 2D 去背圖（${g.uploadedCutout2dName || '未上傳'}） · 3D 架構圖（${g.uploadedStructure3dName || '未上傳'}）</p>
          <p><strong>2D 轉 3D 檢核進度：</strong>${checkedCount} / 4 項完成 ・ 已上傳模型：${g.uploadedGlbName || '使用參數化建築模型'}</p>
          <p><strong>AR 提案結論：</strong>${g.arProposalSummary || '（尚未填寫）'}</p>
        </div>
      </section>`;
    })
    .join('\n');

  return `<!doctype html>
<html lang="zh-Hant">
<head>
  <meta charset="UTF-8" />
  <title>重返龜山島：AR 未來建築白皮書（A4 學習歷程報告）</title>
  <style>
    @page { size: A4; margin: 14mm; }
    body { font-family: "Noto Sans TC", "PingFang TC", sans-serif; color: #0F2942; background: #EEF4F8; margin: 0; padding: 24px; line-height: 1.6; }
    .page { background: #ffffff; max-width: 210mm; margin: 0 auto 24px auto; padding: 28px 32px; border: 1px solid #cbd5e1; page-break-after: always; }
    .page:last-child { page-break-after: auto; }
    .doc-header { border-bottom: 2px solid #0F2942; padding-bottom: 12px; margin-bottom: 18px; }
    .kicker { font-size: 12px; color: #2A9D8F; font-weight: 700; letter-spacing: 0.08em; }
    h1 { margin: 4px 0; font-size: 22px; color: #0F2942; }
    .subtitle { margin: 0; font-size: 13px; color: #4A5568; }
    .grid-two { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .box { background: #F5F9FC; border: 1px solid #C5DCE4; border-radius: 8px; padding: 14px 16px; margin-bottom: 14px; }
    h2 { font-size: 15px; color: #0F2942; margin: 0 0 8px 0; }
    p, li { font-size: 13px; margin: 4px 0; }
    ul { padding-left: 18px; margin: 0; }
    .metrics { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 10px; }
    .metric { background: #ffffff; border: 1px solid #2A9D8F; border-radius: 6px; padding: 8px 10px; text-align: center; }
    .metric span { display: block; font-size: 11px; color: #4A5568; }
    .metric strong { font-size: 16px; color: #0F2942; }
    .warn { color: #9A4A12; background: #FFF3E6; padding: 8px 10px; border-radius: 6px; border: 1px solid #F4A261; }
    .pass { color: #0F5C52; background: #E3F6F3; padding: 8px 10px; border-radius: 6px; border: 1px solid #2A9D8F; }
    @media print { body { background: #fff; padding: 0; } .page { border: none; margin: 0; padding: 0; } }
  </style>
</head>
<body>
${sections}
</body>
</html>`;
}
