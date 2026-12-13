import { MORE_LABS } from './labs-more.js'
import { LABS_PHYSICS } from './labs-physics.js'
import { LABS_CHEMISTRY } from './labs-chemistry.js'
import { LABS_BIOLOGY } from './labs-biology.js'
import { LABS_OPTICS } from './labs-optics.js'
import { LABS_MATH } from './labs-math.js'
import { LABS_PHYSICS_2 } from './labs-physics-2.js'
import { LABS_PHYSICS_3 } from './labs-physics-3.js'
import { LABS_CHEMISTRY_2 } from './labs-chemistry-2.js'
import { LABS_CHEMISTRY_3 } from './labs-chemistry-3.js'
import { LABS_BIOLOGY_2 } from './labs-biology-2.js'
import { LABS_BIOLOGY_3 } from './labs-biology-3.js'
import { LABS_OPTICS_2 } from './labs-optics-2.js'
import { LABS_OPTICS_3 } from './labs-optics-3.js'
import { LABS_MATH_2 } from './labs-math-2.js'
import { LABS_MATH_3 } from './labs-math-3.js'

export const EXTRA_DEMOS = {
  freefall: {
    id: 'freefall',
    subjectId: 'physics',
    title: '自由落体',
    tagline: '同样高度，为什么羽毛和铁球落地时间不同？',
    knowledge: [
      { term: '自由落体', text: '只受重力、初速度为零的运动。忽略空气阻力时，所有物体下落快慢相同。' },
      { term: '运动规律', text: '下落高度 h = ½gt²，落地速度 v = gt，与物体质量无关。' },
      { term: '重力加速度', text: '地球表面 g ≈ 9.8 m/s²，月球约 1.6 m/s²，不同天体的 g 不同。' },
    ],
    tips: ['改变下落高度，观察时间与速度怎样变化', '把 g 调到月球值，比较落地时间', '用 h = ½gt² 验算读数'],
  },
  spring: {
    id: 'spring',
    subjectId: 'physics',
    title: '弹簧振子',
    tagline: '质量、劲度系数和振幅，谁决定振动快慢？',
    knowledge: [
      { term: '简谐运动', text: '回复力与位移成正比、方向相反：F = −kx，物体做简谐运动。' },
      { term: '周期', text: 'T = 2π√(m/k)，只由质量和劲度系数决定，与振幅无关。' },
      { term: '能量', text: '弹簧振子的总机械能 E = ½kA²，在动能和弹性势能之间转化。' },
    ],
    tips: ['改变质量，观察周期变长还是变短', '改变劲度系数，比较弹簧的“软硬”', '把振幅调大，看看周期是否改变'],
  },
  collision: {
    id: 'collision',
    subjectId: 'physics',
    title: '动量碰撞',
    tagline: '两辆小车撞在一起，速度会怎样分配？',
    knowledge: [
      { term: '动量守恒', text: '碰撞前后系统总动量不变：m₁v₁ + m₂v₂ = m₁v₁′ + m₂v₂′。' },
      { term: '弹性碰撞', text: '动量守恒且动能守恒，两车会“交换”一部分速度。' },
      { term: '完全非弹性碰撞', text: '碰后两车粘在一起，动能损失最大，但动量仍然守恒。' },
    ],
    tips: ['让两车质量相等，观察弹性碰撞后的速度', '切换完全非弹性碰撞，比较动能损失', '改变初始速度，验证总动量不变'],
  },
  buoyancy: {
    id: 'buoyancy',
    subjectId: 'physics',
    title: '浮力与密度',
    tagline: '同一块物体，放进不同液体里会浮还是会沉？',
    knowledge: [
      { term: '阿基米德原理', text: '浸在液体中的物体受到向上的浮力 F浮 = ρ液gV排。' },
      { term: '浮沉条件', text: 'ρ物 < ρ液 上浮；ρ物 = ρ液 悬浮；ρ物 > ρ液 下沉。' },
      { term: '漂浮', text: '漂浮时 F浮 = G，物体排开液体的体积由密度比决定。' },
    ],
    tips: ['切换液体密度，观察物体浮沉变化', '改变物体密度，找到恰好悬浮的点', '比较重力与浮力的大小'],
  },
  lever: {
    id: 'lever',
    subjectId: 'physics',
    title: '杠杆平衡',
    tagline: '小力真的能撬动大物体吗？',
    knowledge: [
      { term: '杠杆平衡', text: '动力 × 动力臂 = 阻力 × 阻力臂，即 F₁L₁ = F₂L₂。' },
      { term: '省力杠杆', text: '动力臂大于阻力臂时省力，但要多移动距离。' },
      { term: '等臂杠杆', text: '动力臂等于阻力臂时不省力也不费力，天平就是等臂杠杆。' },
    ],
    tips: ['改变左右挂点到支点的距离', '调整右侧重物，让杠杆重新水平', '计算两边力矩，验证平衡条件'],
  },
  pulley: {
    id: 'pulley',
    subjectId: 'physics',
    title: '滑轮组',
    tagline: '多绕一股绳，真的能少用一半力吗？',
    knowledge: [
      { term: '定滑轮', text: '不省力，但能改变力的方向。' },
      { term: '动滑轮', text: '理想情况下省一半力，但绳端要多拉一倍距离。' },
      { term: '滑轮组', text: '有 n 段绳子承担重物时，拉力 F = G/n，机械 advantage 为 n。' },
    ],
    tips: ['改变承担重物的绳子段数', '比较拉力与物重的关系', '观察省力与多拉距离的 trade-off'],
  },
  wave: {
    id: 'wave',
    subjectId: 'physics',
    title: '声波',
    tagline: '频率越高，声音越尖；那波长呢？',
    knowledge: [
      { term: '波速', text: '波速由介质决定：空气中约 340 m/s，水中约 1500 m/s，钢中约 5000 m/s。' },
      { term: '波长', text: 'λ = v/f，频率越高，波长越短。' },
      { term: '频率与音调', text: '频率决定音调，振幅决定响度，波形决定音色。' },
    ],
    tips: ['调高频率，观察波长变短', '切换介质，比较波速与波长', '把振幅调小，观察响度变化'],
  },
  electrolysis: {
    id: 'electrolysis',
    subjectId: 'chemistry',
    title: '电解水',
    tagline: '通上电，水会分解成什么？',
    knowledge: [
      { term: '电解', text: '通电使电解质发生氧化还原反应，电能转化为化学能。' },
      { term: '水的电解', text: '2H₂O →(通电) 2H₂↑ + O₂↑，氢气与氧气的体积比约为 2:1。' },
      { term: '电极', text: '与电源负极相连的阴极产生氢气，与正极相连的阳极产生氧气。' },
    ],
    tips: ['提高电压，观察气体产生速度', '比较两支玻璃管中气体的体积', '检验气体：氢气可燃，氧气助燃'],
  },
  combustion: {
    id: 'combustion',
    subjectId: 'chemistry',
    title: '燃烧条件',
    tagline: '有可燃物就一定能烧起来吗？',
    knowledge: [
      { term: '燃烧三要素', text: '可燃物、氧气（或空气）、达到着火点，三者缺一不可。' },
      { term: '着火点', text: '不同物质的着火点不同，白磷很低，铁丝较高。' },
      { term: '灭火', text: '清除可燃物、隔绝氧气、降温到着火点以下，任选其一即可灭火。' },
    ],
    tips: ['降低氧气浓度，观察火焰熄灭', '把温度调到着火点以下', '切换燃料，比较不同着火点'],
  },
  precipitate: {
    id: 'precipitate',
    subjectId: 'chemistry',
    title: '沉淀反应',
    tagline: '两种澄清溶液混合，为什么会变浑浊？',
    knowledge: [
      { term: '复分解反应', text: '两种化合物交换成分，生成沉淀、气体或水时反应才能发生。' },
      { term: '溶解度', text: '难溶物在溶液中浓度很低，超过溶解度就会以沉淀形式析出。' },
      { term: '常见沉淀', text: 'AgCl 白色、BaSO₄ 白色、Cu(OH)₂ 蓝色、Fe(OH)₃ 红褐色。' },
    ],
    tips: ['切换不同的反应物组合', '比较不同沉淀的颜色', '增加滴加体积，观察沉淀量变化'],
  },
  metal: {
    id: 'metal',
    subjectId: 'chemistry',
    title: '金属与酸',
    tagline: '为什么铜放进稀盐酸里毫无反应？',
    knowledge: [
      { term: '金属活动性顺序', text: 'K Ca Na Mg Al Zn Fe Sn Pb (H) Cu Hg Ag Pt Au，排在氢前的金属才能置换出酸中的氢。' },
      { term: '置换反应', text: 'Zn + 2HCl → ZnCl₂ + H₂↑，一种单质置换出另一种单质。' },
      { term: '反应速率', text: '金属越活泼、酸浓度越大、温度越高，气泡产生越快。' },
    ],
    tips: ['依次切换镁、锌、铁、铜', '比较不同金属的气泡速度', '把铜放入酸中，观察是否反应'],
  },
  diffusion: {
    id: 'diffusion',
    subjectId: 'chemistry',
    title: '气体扩散',
    tagline: '没有风吹，香味为什么也能飘满房间？',
    knowledge: [
      { term: '分子运动', text: '分子在永不停息地做无规则运动，温度越高运动越剧烈。' },
      { term: '扩散', text: '不同物质相互接触时，分子彼此进入对方的现象叫扩散。' },
      { term: '温度影响', text: '温度升高，分子平均动能增大，扩散加快。' },
    ],
    tips: ['升高温度，观察粒子运动加快', '比较左右两侧粒子的混合速度', '思考：扩散与对流有什么区别？'],
  },
  solubility: {
    id: 'solubility',
    subjectId: 'chemistry',
    title: '溶解度',
    tagline: '同样一杯水，为什么糖能溶很多，石灰却很少？',
    knowledge: [
      { term: '溶解度', text: '一定温度下，100 g 溶剂中最多能溶解的溶质质量。' },
      { term: '饱和溶液', text: '不能再继续溶解某溶质的溶液，升高温度可能重新变成不饱和。' },
      { term: '溶解度曲线', text: '大多数固体溶解度随温度升高而增大，Ca(OH)₂ 反而减小。' },
    ],
    tips: ['切换不同溶质，比较溶解度曲线', '升高温度，观察剩余固体是否继续溶解', '把加入量调到超过溶解度，看看沉淀'],
  },
  battery: {
    id: 'battery',
    subjectId: 'chemistry',
    title: '原电池',
    tagline: '把化学能变成电能，电子往哪边走？',
    knowledge: [
      { term: '原电池', text: '把氧化还原反应中的化学能直接转化为电能的装置。' },
      { term: '负极与正极', text: '较活泼的金属作负极，失去电子发生氧化反应；正极得到电子。' },
      { term: '电子流向', text: '电子从负极经外电路流向正极，电流方向与电子流向相反。' },
    ],
    tips: ['切换电极组合，比较电压', '观察电子在外电路中的流向', '判断谁是负极、谁是正极'],
  },
  enzyme: {
    id: 'enzyme',
    subjectId: 'biology',
    title: '酶活性',
    tagline: '温度太高，为什么酶反而“罢工”了？',
    knowledge: [
      { term: '酶的作用', text: '酶是活细胞产生的生物催化剂，能降低反应活化能，具有高效性和专一性。' },
      { term: '最适温度', text: '人体酶的最适温度约 37 ℃，过高会使酶变性失活，且不可逆。' },
      { term: '最适 pH', text: '不同酶的最适 pH 不同，胃蛋白酶约 1.5，唾液淀粉酶约 6.8。' },
    ],
    tips: ['把温度调到 37 ℃ 附近，观察速率峰值', '把温度升到 70 ℃ 以上，看酶是否失活', '改变 pH，找到最适值'],
  },
  osmosis: {
    id: 'osmosis',
    subjectId: 'biology',
    title: '渗透作用',
    tagline: '把细胞放进浓盐水，它为什么会皱缩？',
    knowledge: [
      { term: '渗透作用', text: '水分子通过半透膜，从低浓度溶液向高浓度溶液扩散。' },
      { term: '植物细胞', text: '外界溶液浓度过高时，细胞失水发生质壁分离；浓度低时吸水膨胀。' },
      { term: '动物细胞', text: '动物细胞没有细胞壁，吸水过多会破裂，失水则皱缩。' },
    ],
    tips: ['调高外界溶液浓度，观察细胞失水', '切换植物细胞和动物细胞', '找到使细胞形态基本不变的外界浓度'],
  },
  respiration: {
    id: 'respiration',
    subjectId: 'biology',
    title: '呼吸作用',
    tagline: '种子不晒太阳，为什么也在“呼吸”？',
    knowledge: [
      { term: '细胞呼吸', text: '有机物在细胞内氧化分解，释放能量，生成 CO₂ 和 H₂O。' },
      { term: '有氧呼吸', text: '需要氧气，彻底氧化分解有机物，释放大量能量。' },
      { term: '影响因素', text: '温度、氧气浓度和含水量都会影响呼吸速率，过高温度会使酶失活。' },
    ],
    tips: ['提高氧气浓度，观察 CO₂ 产生加快', '把温度调到 40 ℃ 以上，看速率变化', '比较萌发种子与休眠种子的呼吸速率'],
  },
  bloodtype: {
    id: 'bloodtype',
    subjectId: 'biology',
    title: '血型遗传',
    tagline: '父母都是 A 型，孩子可能是 O 型吗？',
    knowledge: [
      { term: 'ABO 血型', text: '由 IA、IB、i 三个等位基因决定，IA 和 IB 对 i 显性。' },
      { term: '基因型', text: 'A 型为 IAIA 或 IAi，B 型为 IBIB 或 IBi，AB 型为 IAIB，O 型为 ii。' },
      { term: '遗传规律', text: '父母各提供一个等位基因，子代血型由两个等位基因组合决定。' },
    ],
    tips: ['选择父母的血型，查看子代概率', '试试 A 型 × B 型，看看能否出现 O 型', '比较不同组合的子代血型分布'],
  },
  foodchain: {
    id: 'foodchain',
    subjectId: 'biology',
    title: '食物链能量',
    tagline: '为什么食物链一般不超过五个营养级？',
    knowledge: [
      { term: '能量流动', text: '能量沿食物链单向流动、逐级递减，传递效率通常只有 10%–20%。' },
      { term: '营养级', text: '生产者是第一营养级，初级消费者是第二营养级，依此类推。' },
      { term: '能量金字塔', text: '每个营养级获得的能量越来越少，形成金字塔形。' },
    ],
    tips: ['增加营养级，观察顶层能量还剩多少', '改变能量传递效率', '思考：为什么顶级捕食者数量很少？'],
  },
  population: {
    id: 'population',
    subjectId: 'biology',
    title: '种群增长',
    tagline: '资源有限时，种群会一直指数增长吗？',
    knowledge: [
      { term: '指数增长', text: '资源无限时，种群按 N = N₀e^(rt) 增长，呈 J 形曲线。' },
      { term: '逻辑斯谛增长', text: '资源有限时，增长先快后慢，最终稳定在环境容纳量 K，呈 S 形曲线。' },
      { term: '增长率', text: '种群数量接近 K 时，出生率与死亡率趋于相等，增长率为零。' },
    ],
    tips: ['调大增长率 r，观察曲线变陡', '改变环境容纳量 K', '找到种群增长最快的数量点'],
  },
  mitosis: {
    id: 'mitosis',
    subjectId: 'biology',
    title: '有丝分裂',
    tagline: '一个细胞，怎样变成两个一模一样的细胞？',
    knowledge: [
      { term: '间期', text: '完成 DNA 复制和有关蛋白质合成，细胞适度生长。' },
      { term: '分裂期', text: '前期、中期、后期、末期依次进行，染色体被平均分配到两个子细胞。' },
      { term: '遗传稳定', text: '有丝分裂使子细胞与原细胞染色体数目相同，保证了遗传信息的稳定传递。' },
    ],
    tips: ['拖动阶段滑块，观察染色体变化', '比较间期、中期和后期', '数一数每个阶段的染色体和 DNA 数目'],
  },
  reflection: {
    id: 'reflection',
    subjectId: 'optics',
    title: '光的反射',
    tagline: '为什么镜子里的你，左右好像反了？',
    knowledge: [
      { term: '反射定律', text: '反射光线、入射光线和法线在同一平面内，反射角等于入射角。' },
      { term: '镜面反射', text: '平行光射到光滑表面后仍然平行，能形成清晰的像。' },
      { term: '漫反射', text: '平行光射到粗糙表面后向各个方向反射，我们才能从不同角度看到物体。' },
    ],
    tips: ['改变入射角，观察反射角', '比较入射光线与反射光线关于法线的关系', '把镜面换成粗糙表面，观察漫反射'],
  },
  refraction: {
    id: 'refraction',
    subjectId: 'optics',
    title: '光的折射',
    tagline: '筷子插进水里，为什么看起来折断了？',
    knowledge: [
      { term: '折射定律', text: 'n₁sinθ₁ = n₂sinθ₂，光从光疏介质进入光密介质时向法线偏折。' },
      { term: '折射率', text: '折射率越大，光在介质中偏折越明显，传播速度越慢。' },
      { term: '全反射', text: '光从光密介质射向光疏介质，入射角大于临界角时会发生全反射。' },
    ],
    tips: ['改变入射角，观察折射角', '切换介质，比较偏折程度', '从水射向空气，找到全反射的临界角'],
  },
  planemirror: {
    id: 'planemirror',
    subjectId: 'optics',
    title: '平面镜成像',
    tagline: '镜子里的像，真的在镜子后面吗？',
    knowledge: [
      { term: '虚像', text: '平面镜成的是正立、等大的虚像，不能用光屏承接。' },
      { term: '像距', text: '像到镜面的距离等于物到镜面的距离。' },
      { term: '左右关系', text: '平面镜成像关于镜面对称，像与物左右相反。' },
    ],
    tips: ['拖动物体，观察像的位置', '比较物距与像距', '改变物体高度，看看像的大小'],
  },
  pinhole: {
    id: 'pinhole',
    subjectId: 'optics',
    title: '小孔成像',
    tagline: '没有镜头，为什么小孔也能成像？',
    knowledge: [
      { term: '光的直线传播', text: '光在同种均匀介质中沿直线传播，是小孔成像的根本原因。' },
      { term: '倒立的像', text: '物体上方的光通过小孔射到下方，所以像是倒立的。' },
      { term: '像的大小', text: '像高与物高之比等于像距与物距之比，与小孔大小无关。' },
    ],
    tips: ['改变光屏距离，观察像的大小', '改变小孔大小，比较像的清晰度', '验证像高与距离的比例关系'],
  },
  concavelens: {
    id: 'concavelens',
    subjectId: 'optics',
    title: '凹透镜成像',
    tagline: '近视眼镜为什么能让远处的东西变清楚？',
    knowledge: [
      { term: '凹透镜', text: '中间薄、边缘厚，对光有发散作用，又叫发散透镜。' },
      { term: '成像特点', text: '凹透镜总是成正立、缩小的虚像，像与物在透镜同侧。' },
      { term: '近视矫正', text: '近视眼像成在视网膜前，用凹透镜发散光线，使像后移到视网膜上。' },
    ],
    tips: ['改变物距，观察像的位置', '改变焦距，比较缩小程度', '思考：为什么凹透镜不能成实像？'],
  },
  fiber: {
    id: 'fiber',
    subjectId: 'optics',
    title: '光纤全反射',
    tagline: '光为什么能沿着弯曲的玻璃丝跑很远？',
    knowledge: [
      { term: '全反射', text: '光从光密介质射向光疏介质，入射角大于临界角时全部反射回原介质。' },
      { term: '临界角', text: 'sinC = n₂/n₁，纤芯折射率比包层大，光才能在界面处不断全反射。' },
      { term: '光纤通信', text: '光在纤芯中反复全反射向前传播，损耗小、容量大。' },
    ],
    tips: ['调大入射角，观察是否发生全反射', '改变纤芯与包层的折射率差', '比较全反射与折射时光的传播路径'],
  },
  colormix: {
    id: 'colormix',
    subjectId: 'optics',
    title: '色光混合',
    tagline: '红、绿、蓝三种光，能混合出多少种颜色？',
    knowledge: [
      { term: '光的三原色', text: '红、绿、蓝是光的三原色，按不同比例混合可以得到各种色光。' },
      { term: '加色混合', text: '红 + 绿 = 黄，红 + 蓝 = 品红，绿 + 蓝 = 青，三色全亮为白光。' },
      { term: '与颜料混合的区别', text: '色光混合是加色法，颜料混合是减色法，三原色也不同。' },
    ],
    tips: ['拖动红、绿、蓝三个滑块', '让三种光都达到最大，观察混合结果', '只保留两种光，看看得到什么颜色'],
  },
}

Object.assign(
  EXTRA_DEMOS,
  MORE_LABS,
  LABS_PHYSICS,
  LABS_CHEMISTRY,
  LABS_BIOLOGY,
  LABS_OPTICS,
  LABS_MATH,
  LABS_PHYSICS_2,
  LABS_PHYSICS_3,
  LABS_CHEMISTRY_2,
  LABS_CHEMISTRY_3,
  LABS_BIOLOGY_2,
  LABS_BIOLOGY_3,
  LABS_OPTICS_2,
  LABS_OPTICS_3,
  LABS_MATH_2,
  LABS_MATH_3,
)
