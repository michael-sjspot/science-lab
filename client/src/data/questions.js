// 随堂练习题库：每个演示配 1 道题，每个学科再补 5 道综合题。
// 题目只在前端使用，答完后把成绩（不含答案）提交到服务端保存。
// 每节课程自带一道 quiz，会在文件末尾自动转换成课程练习题。

import { PHYSICS_LESSONS } from './lessons-physics.js'
import { PHYSICS_LESSONS_2 } from './lessons-physics-2.js'
import { CHEMISTRY_LESSONS } from './lessons-chemistry.js'
import { CHEMISTRY_LESSONS_2 } from './lessons-chemistry-2.js'
import { BIOLOGY_LESSONS } from './lessons-biology.js'
import { BIOLOGY_LESSONS_2 } from './lessons-biology-2.js'
import { OPTICS_LESSONS } from './lessons-optics.js'
import { OPTICS_LESSONS_2 } from './lessons-optics-2.js'
import { MATH_LESSONS } from './lessons-math.js'
import { MATH_LESSONS_2 } from './lessons-math-2.js'
import { MATH_LESSONS_3 } from './lessons-math-3.js'
import { MATH_LESSONS_4 } from './lessons-math-4.js'
import { MATH_PRIMARY_G1 } from './lessons-math-g1.js'
import { MATH_PRIMARY_G2 } from './lessons-math-g2.js'
import { MATH_PRIMARY_G3 } from './lessons-math-g3.js'
import { MATH_PRIMARY_G4 } from './lessons-math-g4.js'
import { MATH_PRIMARY_G5 } from './lessons-math-g5.js'
import { MATH_PRIMARY_G6 } from './lessons-math-g6.js'
import { CHINESE_PRIMARY_G6 } from './lessons-chinese-g6.js'
import { ENGLISH_PRIMARY_G6 } from './lessons-english-g6.js'
import { SCIENCE_PRIMARY_G6 } from './lessons-science-g6.js'
import { MORALITY_PRIMARY_G6 } from './lessons-morality-g6.js'
import { CHINESE_PRIMARY_G6_2 } from './lessons-chinese-g6-2.js'
import { CHINESE_JUNIOR_G7 } from './lessons-chinese-g7.js'
import { ENGLISH_PRIMARY_G6_2 } from './lessons-english-g6-2.js'
import { ENGLISH_JUNIOR_G7 } from './lessons-english-g7.js'
import { MORALITY_PRIMARY_G6_2 } from './lessons-morality-g6-2.js'
import { MORALITY_JUNIOR_G7 } from './lessons-morality-g7.js'
import { SCIENCE_PRIMARY_G6_2 } from './lessons-science-g6-2.js'
import { MATH_JUNIOR_G7 } from './lessons-math-g7.js'
import { GEOGRAPHY_PRIMARY_G6 } from './lessons-geography-g6.js'
import { GEOGRAPHY_JUNIOR_G7 } from './lessons-geography-g7.js'
import { HISTORY_PRIMARY_G6 } from './lessons-history-g6.js'
import { HISTORY_JUNIOR_G7 } from './lessons-history-g7.js'
import { CHINESE_PRIMARY_G1 } from './lessons-chinese-g1.js'
import { CHINESE_PRIMARY_G2 } from './lessons-chinese-g2.js'
import { CHINESE_PRIMARY_G3 } from './lessons-chinese-g3.js'
import { CHINESE_PRIMARY_G4 } from './lessons-chinese-g4.js'
import { CHINESE_PRIMARY_G5 } from './lessons-chinese-g5.js'
import { CHINESE_JUNIOR_G8 } from './lessons-chinese-g8.js'
import { CHINESE_JUNIOR_G9 } from './lessons-chinese-g9.js'
import { ENGLISH_PRIMARY_G1 } from './lessons-english-g1.js'
import { ENGLISH_PRIMARY_G2 } from './lessons-english-g2.js'
import { ENGLISH_PRIMARY_G3 } from './lessons-english-g3.js'
import { ENGLISH_PRIMARY_G4 } from './lessons-english-g4.js'
import { ENGLISH_PRIMARY_G5 } from './lessons-english-g5.js'
import { ENGLISH_JUNIOR_G8 } from './lessons-english-g8.js'
import { ENGLISH_JUNIOR_G9 } from './lessons-english-g9.js'
import { SCIENCE_PRIMARY_G1 } from './lessons-science-g1.js'
import { SCIENCE_PRIMARY_G2 } from './lessons-science-g2.js'
import { SCIENCE_PRIMARY_G3 } from './lessons-science-g3.js'
import { SCIENCE_PRIMARY_G4 } from './lessons-science-g4.js'
import { SCIENCE_PRIMARY_G5 } from './lessons-science-g5.js'
import { MORALITY_PRIMARY_G1 } from './lessons-morality-g1.js'
import { MORALITY_PRIMARY_G2 } from './lessons-morality-g2.js'
import { MORALITY_PRIMARY_G3 } from './lessons-morality-g3.js'
import { MORALITY_PRIMARY_G4 } from './lessons-morality-g4.js'
import { MORALITY_PRIMARY_G5 } from './lessons-morality-g5.js'
import { MORALITY_JUNIOR_G8 } from './lessons-morality-g8.js'
import { MORALITY_JUNIOR_G9 } from './lessons-morality-g9.js'
import { GEOGRAPHY_PRIMARY_G1 } from './lessons-geography-g1.js'
import { GEOGRAPHY_PRIMARY_G2 } from './lessons-geography-g2.js'
import { GEOGRAPHY_PRIMARY_G3 } from './lessons-geography-g3.js'
import { GEOGRAPHY_PRIMARY_G4 } from './lessons-geography-g4.js'
import { GEOGRAPHY_PRIMARY_G5 } from './lessons-geography-g5.js'
import { GEOGRAPHY_JUNIOR_G8 } from './lessons-geography-g8.js'
import { GEOGRAPHY_JUNIOR_G9 } from './lessons-geography-g9.js'
import { HISTORY_PRIMARY_G1 } from './lessons-history-g1.js'
import { HISTORY_PRIMARY_G2 } from './lessons-history-g2.js'
import { HISTORY_PRIMARY_G3 } from './lessons-history-g3.js'
import { HISTORY_PRIMARY_G4 } from './lessons-history-g4.js'
import { HISTORY_PRIMARY_G5 } from './lessons-history-g5.js'
import { HISTORY_JUNIOR_G8 } from './lessons-history-g8.js'
import { HISTORY_JUNIOR_G9 } from './lessons-history-g9.js'
import { PHYSICS_JUNIOR_G7 } from './lessons-physics-g7.js'
import { CHEMISTRY_JUNIOR_G7 } from './lessons-chemistry-g7.js'
import { CHEMISTRY_JUNIOR_G8 } from './lessons-chemistry-g8.js'
import { BIOLOGY_JUNIOR_G9 } from './lessons-biology-g9.js'
import { EXTRA_QUESTIONS_PHYSICS_1 } from './extraQuestions-physics-1.js'
import { EXTRA_QUESTIONS_PHYSICS_2 } from './extraQuestions-physics-2.js'
import { EXTRA_QUESTIONS_CHEMISTRY_1 } from './extraQuestions-chemistry-1.js'
import { EXTRA_QUESTIONS_CHEMISTRY_2 } from './extraQuestions-chemistry-2.js'
import { EXTRA_QUESTIONS_BIOLOGY_1 } from './extraQuestions-biology-1.js'
import { EXTRA_QUESTIONS_BIOLOGY_2 } from './extraQuestions-biology-2.js'
import { EXTRA_QUESTIONS_MATH_1 } from './extraQuestions-math-1.js'
import { EXTRA_QUESTIONS_MATH_2 } from './extraQuestions-math-2.js'
import { EXTRA_QUESTIONS_MATH_3 } from './extraQuestions-math-3.js'
import { EXTRA_QUESTIONS_MATH_4 } from './extraQuestions-math-4.js'
import { EXTRA_QUESTIONS_MATH_5 } from './extraQuestions-math-5.js'
import { EXTRA_QUESTIONS_CHINESE_1 } from './extraQuestions-chinese-1.js'
import { EXTRA_QUESTIONS_CHINESE_2 } from './extraQuestions-chinese-2.js'
import { EXTRA_QUESTIONS_CHINESE_3 } from './extraQuestions-chinese-3.js'
import { EXTRA_QUESTIONS_ENGLISH_1 } from './extraQuestions-english-1.js'
import { EXTRA_QUESTIONS_ENGLISH_2 } from './extraQuestions-english-2.js'
import { EXTRA_QUESTIONS_SCIENCE_1 } from './extraQuestions-science-1.js'
import { EXTRA_QUESTIONS_SCIENCE_2 } from './extraQuestions-science-2.js'
import { EXTRA_QUESTIONS_MORALITY_1 } from './extraQuestions-morality-1.js'
import { EXTRA_QUESTIONS_MORALITY_2 } from './extraQuestions-morality-2.js'
import { EXTRA_QUESTIONS_GEOGRAPHY_1 } from './extraQuestions-geography-1.js'
import { EXTRA_QUESTIONS_GEOGRAPHY_2 } from './extraQuestions-geography-2.js'
import { EXTRA_QUESTIONS_HISTORY_1 } from './extraQuestions-history-1.js'
import { EXTRA_QUESTIONS_HISTORY_2 } from './extraQuestions-history-2.js'
import { G12_BIOLOGY_EXTRA } from './g12BiologyExtra.js'
import { MORE_QUESTIONS_BIOLOGY_01 } from './moreQuestions-biology-01.js'
import { MORE_QUESTIONS_BIOLOGY_02 } from './moreQuestions-biology-02.js'
import { MORE_QUESTIONS_BIOLOGY_03 } from './moreQuestions-biology-03.js'
import { MORE_QUESTIONS_BIOLOGY_04 } from './moreQuestions-biology-04.js'
import { MORE_QUESTIONS_BIOLOGY_05 } from './moreQuestions-biology-05.js'
import { MORE_QUESTIONS_BIOLOGY_06 } from './moreQuestions-biology-06.js'
import { MORE_QUESTIONS_BIOLOGY_07 } from './moreQuestions-biology-07.js'
import { MORE_QUESTIONS_BIOLOGY_08 } from './moreQuestions-biology-08.js'
import { MORE_QUESTIONS_CHEMISTRY_01 } from './moreQuestions-chemistry-01.js'
import { MORE_QUESTIONS_CHEMISTRY_02 } from './moreQuestions-chemistry-02.js'
import { MORE_QUESTIONS_CHEMISTRY_03 } from './moreQuestions-chemistry-03.js'
import { MORE_QUESTIONS_CHEMISTRY_04 } from './moreQuestions-chemistry-04.js'
import { MORE_QUESTIONS_CHEMISTRY_05 } from './moreQuestions-chemistry-05.js'
import { MORE_QUESTIONS_CHEMISTRY_06 } from './moreQuestions-chemistry-06.js'
import { MORE_QUESTIONS_CHEMISTRY_07 } from './moreQuestions-chemistry-07.js'
import { MORE_QUESTIONS_CHEMISTRY_08 } from './moreQuestions-chemistry-08.js'
import { MORE_QUESTIONS_CHEMISTRY_09 } from './moreQuestions-chemistry-09.js'
import { MORE_QUESTIONS_PHYSICS_01 } from './moreQuestions-physics-01.js'
import { MORE_QUESTIONS_PHYSICS_02 } from './moreQuestions-physics-02.js'
import { MORE_QUESTIONS_PHYSICS_03 } from './moreQuestions-physics-03.js'
import { MORE_QUESTIONS_PHYSICS_04 } from './moreQuestions-physics-04.js'
import { MORE_QUESTIONS_PHYSICS_05 } from './moreQuestions-physics-05.js'
import { MORE_QUESTIONS_PHYSICS_06 } from './moreQuestions-physics-06.js'
import { MORE_QUESTIONS_PHYSICS_07 } from './moreQuestions-physics-07.js'
import { MORE_QUESTIONS_PHYSICS_08 } from './moreQuestions-physics-08.js'
import { MORE_QUESTIONS_PHYSICS_09 } from './moreQuestions-physics-09.js'
import { MORE_QUESTIONS_PHYSICS_10 } from './moreQuestions-physics-10.js'
import { MORE_QUESTIONS_PHYSICS_11 } from './moreQuestions-physics-11.js'
import { MORE_QUESTIONS_PHYSICS_12 } from './moreQuestions-physics-12.js'
import { MORE_QUESTIONS_PHYSICS_13 } from './moreQuestions-physics-13.js'
import { MORE_QUESTIONS_PHYSICS_14 } from './moreQuestions-physics-14.js'
import { MORE_QUESTIONS_PHYSICS_15 } from './moreQuestions-physics-15.js'
import { MORE_QUESTIONS_HISTORY_01 } from './moreQuestions-history-01.js'
import { MORE_QUESTIONS_HISTORY_02 } from './moreQuestions-history-02.js'
import { MORE_QUESTIONS_HISTORY_03 } from './moreQuestions-history-03.js'
import { MORE_QUESTIONS_HISTORY_04 } from './moreQuestions-history-04.js'
import { MORE_QUESTIONS_HISTORY_05 } from './moreQuestions-history-05.js'
import { MORE_QUESTIONS_HISTORY_06 } from './moreQuestions-history-06.js'
import { MORE_QUESTIONS_HISTORY_07 } from './moreQuestions-history-07.js'
import { MORE_QUESTIONS_HISTORY_08 } from './moreQuestions-history-08.js'
import { MORE_QUESTIONS_HISTORY_09 } from './moreQuestions-history-09.js'
import { MORE_QUESTIONS_HISTORY_10 } from './moreQuestions-history-10.js'
import { MORE_QUESTIONS_GEOGRAPHY_01 } from './moreQuestions-geography-01.js'
import { MORE_QUESTIONS_GEOGRAPHY_02 } from './moreQuestions-geography-02.js'
import { MORE_QUESTIONS_GEOGRAPHY_03 } from './moreQuestions-geography-03.js'
import { MORE_QUESTIONS_GEOGRAPHY_04 } from './moreQuestions-geography-04.js'
import { MORE_QUESTIONS_GEOGRAPHY_05 } from './moreQuestions-geography-05.js'
import { MORE_QUESTIONS_GEOGRAPHY_06 } from './moreQuestions-geography-06.js'
import { MORE_QUESTIONS_GEOGRAPHY_07 } from './moreQuestions-geography-07.js'
import { MORE_QUESTIONS_GEOGRAPHY_08 } from './moreQuestions-geography-08.js'
import { MORE_QUESTIONS_GEOGRAPHY_09 } from './moreQuestions-geography-09.js'
import { MORE_QUESTIONS_GEOGRAPHY_10 } from './moreQuestions-geography-10.js'
import { MORE_QUESTIONS_MORALITY_01 } from './moreQuestions-morality-01.js'
import { MORE_QUESTIONS_MORALITY_02 } from './moreQuestions-morality-02.js'
import { MORE_QUESTIONS_MORALITY_03 } from './moreQuestions-morality-03.js'
import { MORE_QUESTIONS_MORALITY_04 } from './moreQuestions-morality-04.js'
import { MORE_QUESTIONS_MORALITY_05 } from './moreQuestions-morality-05.js'
import { MORE_QUESTIONS_MORALITY_06 } from './moreQuestions-morality-06.js'
import { MORE_QUESTIONS_MORALITY_07 } from './moreQuestions-morality-07.js'
import { MORE_QUESTIONS_MORALITY_08 } from './moreQuestions-morality-08.js'
import { MORE_QUESTIONS_MORALITY_09 } from './moreQuestions-morality-09.js'
import { MORE_QUESTIONS_MORALITY_10 } from './moreQuestions-morality-10.js'
import { MORE_QUESTIONS_MORALITY_11 } from './moreQuestions-morality-11.js'
import { MORE_QUESTIONS_SCIENCE_01 } from './moreQuestions-science-01.js'
import { MORE_QUESTIONS_SCIENCE_02 } from './moreQuestions-science-02.js'
import { MORE_QUESTIONS_SCIENCE_03 } from './moreQuestions-science-03.js'
import { MORE_QUESTIONS_SCIENCE_04 } from './moreQuestions-science-04.js'
import { MORE_QUESTIONS_SCIENCE_05 } from './moreQuestions-science-05.js'
import { MORE_QUESTIONS_SCIENCE_06 } from './moreQuestions-science-06.js'
import { MORE_QUESTIONS_SCIENCE_07 } from './moreQuestions-science-07.js'
import { MORE_QUESTIONS_SCIENCE_08 } from './moreQuestions-science-08.js'
import { MORE_QUESTIONS_ENGLISH_01 } from './moreQuestions-english-01.js'
import { MORE_QUESTIONS_ENGLISH_02 } from './moreQuestions-english-02.js'
import { MORE_QUESTIONS_ENGLISH_03 } from './moreQuestions-english-03.js'
import { MORE_QUESTIONS_ENGLISH_04 } from './moreQuestions-english-04.js'
import { MORE_QUESTIONS_ENGLISH_05 } from './moreQuestions-english-05.js'
import { MORE_QUESTIONS_ENGLISH_06 } from './moreQuestions-english-06.js'
import { MORE_QUESTIONS_ENGLISH_07 } from './moreQuestions-english-07.js'
import { MORE_QUESTIONS_ENGLISH_08 } from './moreQuestions-english-08.js'
import { MORE_QUESTIONS_ENGLISH_09 } from './moreQuestions-english-09.js'
import { MORE_QUESTIONS_ENGLISH_10 } from './moreQuestions-english-10.js'
import { MORE_QUESTIONS_ENGLISH_11 } from './moreQuestions-english-11.js'
import { MORE_QUESTIONS_ENGLISH_12 } from './moreQuestions-english-12.js'
import { MORE_QUESTIONS_CHINESE_01 } from './moreQuestions-chinese-01.js'
import { MORE_QUESTIONS_CHINESE_02 } from './moreQuestions-chinese-02.js'
import { MORE_QUESTIONS_CHINESE_03 } from './moreQuestions-chinese-03.js'
import { MORE_QUESTIONS_CHINESE_04 } from './moreQuestions-chinese-04.js'
import { MORE_QUESTIONS_CHINESE_05 } from './moreQuestions-chinese-05.js'
import { MORE_QUESTIONS_CHINESE_06 } from './moreQuestions-chinese-06.js'
import { MORE_QUESTIONS_CHINESE_07 } from './moreQuestions-chinese-07.js'
import { MORE_QUESTIONS_CHINESE_08 } from './moreQuestions-chinese-08.js'
import { MORE_QUESTIONS_CHINESE_09 } from './moreQuestions-chinese-09.js'
import { MORE_QUESTIONS_CHINESE_10 } from './moreQuestions-chinese-10.js'
import { MORE_QUESTIONS_CHINESE_11 } from './moreQuestions-chinese-11.js'
import { MORE_QUESTIONS_CHINESE_12 } from './moreQuestions-chinese-12.js'
import { MORE_QUESTIONS_CHINESE_13 } from './moreQuestions-chinese-13.js'
import { MORE_QUESTIONS_MATH_01 } from './moreQuestions-math-01.js'
import { MORE_QUESTIONS_MATH_02 } from './moreQuestions-math-02.js'
import { MORE_QUESTIONS_MATH_03 } from './moreQuestions-math-03.js'
import { MORE_QUESTIONS_MATH_04 } from './moreQuestions-math-04.js'
import { MORE_QUESTIONS_MATH_05 } from './moreQuestions-math-05.js'
import { MORE_QUESTIONS_MATH_06 } from './moreQuestions-math-06.js'
import { MORE_QUESTIONS_MATH_07 } from './moreQuestions-math-07.js'
import { MORE_QUESTIONS_MATH_08 } from './moreQuestions-math-08.js'
import { MORE_QUESTIONS_MATH_09 } from './moreQuestions-math-09.js'
import { MORE_QUESTIONS_MATH_10 } from './moreQuestions-math-10.js'
import { MORE_QUESTIONS_MATH_11 } from './moreQuestions-math-11.js'
import { MORE_QUESTIONS_MATH_12 } from './moreQuestions-math-12.js'
import { MORE_QUESTIONS_MATH_13 } from './moreQuestions-math-13.js'
import { MORE_QUESTIONS_MATH_14 } from './moreQuestions-math-14.js'
import { MORE_QUESTIONS_MATH_15 } from './moreQuestions-math-15.js'
import { MORE_QUESTIONS_MATH_16 } from './moreQuestions-math-16.js'
import { MORE_QUESTIONS_MATH_17 } from './moreQuestions-math-17.js'
import { MORE_QUESTIONS_MATH_18 } from './moreQuestions-math-18.js'
import { MORE_QUESTIONS_MATH_19 } from './moreQuestions-math-19.js'
import { MORE_QUESTIONS_MATH_20 } from './moreQuestions-math-20.js'
import { MORE_QUESTIONS_MATH_21 } from './moreQuestions-math-21.js'
import { MORE_QUESTIONS_MATH_22 } from './moreQuestions-math-22.js'
import { MORE_QUESTIONS_MATH_23 } from './moreQuestions-math-23.js'
import { MORE_QUESTIONS_MATH_24 } from './moreQuestions-math-24.js'
import { MORE_QUESTIONS_MATH_25 } from './moreQuestions-math-25.js'
import { MORE_QUESTIONS_MATH_26 } from './moreQuestions-math-26.js'
import { MORE_QUESTIONS_MATH_27 } from './moreQuestions-math-27.js'
import { MORE_QUESTIONS_MATH_28 } from './moreQuestions-math-28.js'
import { LESSON_GRADES, DEMO_GRADES } from './grades.js'
import { MORE_LAB_QUESTIONS } from './labs-more.js'
import { LAB_QUESTIONS_PHYSICS } from './labs-physics.js'
import { LAB_QUESTIONS_CHEMISTRY } from './labs-chemistry.js'
import { LAB_QUESTIONS_BIOLOGY } from './labs-biology.js'
import { LAB_QUESTIONS_OPTICS } from './labs-optics.js'
import { LAB_QUESTIONS_MATH } from './labs-math.js'
import { LAB_QUESTIONS_PHYSICS_2 } from './labs-physics-2.js'
import { LAB_QUESTIONS_PHYSICS_3 } from './labs-physics-3.js'
import { LAB_QUESTIONS_CHEMISTRY_2 } from './labs-chemistry-2.js'
import { LAB_QUESTIONS_CHEMISTRY_3 } from './labs-chemistry-3.js'
import { LAB_QUESTIONS_BIOLOGY_2 } from './labs-biology-2.js'
import { LAB_QUESTIONS_BIOLOGY_3 } from './labs-biology-3.js'
import { LAB_QUESTIONS_OPTICS_2 } from './labs-optics-2.js'
import { LAB_QUESTIONS_OPTICS_3 } from './labs-optics-3.js'
import { LAB_QUESTIONS_MATH_2 } from './labs-math-2.js'
import { LAB_QUESTIONS_MATH_3 } from './labs-math-3.js'

export const QUESTION_BANK = [
  /* ---------- 物理 ---------- */
  {
    id: 'physics-pendulum-1',
    subjectId: 'physics',
    demoId: 'pendulum',
    stem: '小角度摆动时，单摆的周期由什么决定？',
    options: ['摆球的质量', '摆长和重力加速度', '初始振幅', '摆球的大小'],
    answer: 1,
    explanation: 'T = 2π√(L/g)。小角度下周期只与摆长和重力加速度有关，与摆球质量、振幅无关。',
  },
  {
    id: 'physics-pendulum-2',
    subjectId: 'physics',
    demoId: 'pendulum',
    stem: '保持重力加速度不变，把摆长变为原来的 4 倍，周期会变为原来的多少？',
    options: ['2 倍', '4 倍', '1/2', '不变'],
    answer: 0,
    explanation: '周期与摆长的平方根成正比，√4 = 2，所以周期变为原来的 2 倍。',
  },
  {
    id: 'physics-projectile-1',
    subjectId: 'physics',
    demoId: 'projectile',
    stem: '忽略空气阻力，同一初速度下，抛射角为多少时射程最大？',
    options: ['30°', '45°', '60°', '90°'],
    answer: 1,
    explanation: '射程 R = v₀²sin2θ / g，当 2θ = 90°，即 θ = 45° 时 sin2θ 最大，射程最远。',
  },
  {
    id: 'physics-circuit-1',
    subjectId: 'physics',
    demoId: 'circuit',
    stem: '保持电压不变，把电路中的电阻增大，电流会怎样变化？',
    options: ['增大', '减小', '不变', '先增大后减小'],
    answer: 1,
    explanation: '根据欧姆定律 I = U/R，电压不变时电流与电阻成反比，电阻越大电流越小。',
  },
  {
    id: 'physics-freefall-1',
    subjectId: 'physics',
    demoId: 'freefall',
    stem: '在真空中同时由静止释放一片羽毛和一个铁球，谁会先落地？',
    options: ['铁球先落地', '羽毛先落地', '同时落地', '无法判断'],
    answer: 2,
    explanation: '真空中没有空气阻力，所有物体都以相同的重力加速度下落，因此同时落地。',
  },
  {
    id: 'physics-spring-1',
    subjectId: 'physics',
    demoId: 'spring',
    stem: '弹簧振子的振子质量增大，振动周期会怎样变化？',
    options: ['变大', '变小', '不变', '先变小后变大'],
    answer: 0,
    explanation: '弹簧振子周期 T = 2π√(m/k)，质量 m 越大，周期越大。',
  },
  {
    id: 'physics-collision-1',
    subjectId: 'physics',
    demoId: 'collision',
    stem: '在弹性碰撞中，下列哪些量是守恒的？',
    options: ['只有动量', '只有动能', '动量和动能都守恒', '都不守恒'],
    answer: 2,
    explanation: '弹性碰撞没有机械能损失，动量守恒，动能也守恒；非弹性碰撞则只有动量守恒。',
  },
  {
    id: 'physics-buoyancy-1',
    subjectId: 'physics',
    demoId: 'buoyancy',
    stem: '物体漂浮在水面上保持静止时，浮力与重力的大小关系是？',
    options: ['浮力大于重力', '浮力等于重力', '浮力小于重力', '两者没有关系'],
    answer: 1,
    explanation: '漂浮时物体受力平衡，竖直方向只有浮力和重力，所以浮力等于重力。',
  },
  {
    id: 'physics-lever-1',
    subjectId: 'physics',
    demoId: 'lever',
    stem: '省力杠杆的特点是？',
    options: ['省力但费距离', '省力又省距离', '费力但省距离', '既不省力也不费距离'],
    answer: 0,
    explanation: '根据杠杆平衡条件，动力臂大于阻力臂时可以省力，但动力作用点移动的距离会变大。',
  },
  {
    id: 'physics-pulley-1',
    subjectId: 'physics',
    demoId: 'pulley',
    stem: '定滑轮的主要作用是？',
    options: ['省一半的力', '改变力的方向', '省距离', '省功'],
    answer: 1,
    explanation: '定滑轮实质是等臂杠杆，不省力也不省距离，但可以改变用力方向。',
  },
  {
    id: 'physics-wave-1',
    subjectId: 'physics',
    demoId: 'wave',
    stem: '机械波的频率由什么决定？',
    options: ['传播介质', '波源', '波长', '振幅'],
    answer: 1,
    explanation: '频率由波源决定；波进入不同介质时频率不变，波速和波长会改变。',
  },
  {
    id: 'physics-general-1',
    subjectId: 'physics',
    demoId: null,
    stem: '根据牛顿第一定律，物体不受外力作用时将保持什么状态？',
    options: ['逐渐停下来', '静止或匀速直线运动', '不断加速', '做圆周运动'],
    answer: 1,
    explanation: '牛顿第一定律又称惯性定律：不受外力时，物体保持静止或匀速直线运动状态。',
  },
  {
    id: 'physics-general-2',
    subjectId: 'physics',
    demoId: null,
    stem: '某物体质量为 200 g、体积为 100 cm³，它的密度是多少？',
    options: ['0.5 g/cm³', '2 g/cm³', '20 g/cm³', '200 g/cm³'],
    answer: 1,
    explanation: 'ρ = m/V = 200 g ÷ 100 cm³ = 2 g/cm³。',
  },
  {
    id: 'physics-general-3',
    subjectId: 'physics',
    demoId: null,
    stem: '两个电阻 R₁ = 2 Ω、R₂ = 3 Ω 串联，总电阻是多少？',
    options: ['1.2 Ω', '2.5 Ω', '5 Ω', '6 Ω'],
    answer: 2,
    explanation: '串联电路总电阻等于各电阻之和：R = R₁ + R₂ = 2 + 3 = 5 Ω。',
  },
  {
    id: 'physics-general-4',
    subjectId: 'physics',
    demoId: null,
    stem: '用 10 N 的力沿力的方向推动物体移动 2 m，这个力做的功是多少？',
    options: ['5 J', '10 J', '20 J', '12 J'],
    answer: 2,
    explanation: 'W = Fs = 10 N × 2 m = 20 J。',
  },

  /* ---------- 化学 ---------- */
  {
    id: 'chemistry-atom-1',
    subjectId: 'chemistry',
    demoId: 'atom',
    stem: '原子核由哪些粒子组成？',
    options: ['质子和电子', '质子和中子', '中子和电子', '只有质子'],
    answer: 1,
    explanation: '原子核由带正电的质子和不带电的中子组成，电子在核外运动。',
  },
  {
    id: 'chemistry-atom-2',
    subjectId: 'chemistry',
    demoId: 'atom',
    stem: '决定元素化学性质的主要是？',
    options: ['质子数', '中子数', '最外层电子数', '电子层数'],
    answer: 2,
    explanation: '最外层电子（价电子）决定元素如何得失电子、形成化学键，因此决定化学性质。',
  },
  {
    id: 'chemistry-titration-1',
    subjectId: 'chemistry',
    demoId: 'titration',
    stem: '强酸滴定强碱，恰好完全中和时溶液的 pH 约为？',
    options: ['1', '7', '10', '14'],
    answer: 1,
    explanation: '强酸与强碱恰好完全反应生成强酸强碱盐和水，溶液呈中性，pH ≈ 7。',
  },
  {
    id: 'chemistry-ph-1',
    subjectId: 'chemistry',
    demoId: 'ph',
    stem: 'pH = 3 的溶液显什么性？',
    options: ['酸性', '中性', '碱性', '无法判断'],
    answer: 0,
    explanation: 'pH < 7 显酸性，pH = 7 显中性，pH > 7 显碱性。',
  },
  {
    id: 'chemistry-electrolysis-1',
    subjectId: 'chemistry',
    demoId: 'electrolysis',
    stem: '电解水时，正极与负极产生气体的体积比（氧气 : 氢气）约为？',
    options: ['1 : 2', '2 : 1', '1 : 1', '1 : 3'],
    answer: 0,
    explanation: '水电解生成氧气和氢气，体积比约为 1 : 2，正极产生氧气、负极产生氢气。',
  },
  {
    id: 'chemistry-combustion-1',
    subjectId: 'chemistry',
    demoId: 'combustion',
    stem: '燃烧需要同时满足的条件中，不包括下列哪一项？',
    options: ['有可燃物', '有氧气（或空气）', '温度达到着火点', '压强必须大于 2 个大气压'],
    answer: 3,
    explanation: '燃烧的三个条件是可燃物、助燃物和达到着火点，与压强是否大于 2 个大气压无关。',
  },
  {
    id: 'chemistry-precipitate-1',
    subjectId: 'chemistry',
    demoId: 'precipitate',
    stem: '硝酸银溶液与氯化钠溶液混合，会观察到什么现象？',
    options: ['生成白色沉淀', '产生大量气泡', '生成蓝色沉淀', '没有明显现象'],
    answer: 0,
    explanation: 'AgNO₃ + NaCl → AgCl↓ + NaNO₃，氯化银是不溶于稀硝酸的白色沉淀。',
  },
  {
    id: 'chemistry-metal-1',
    subjectId: 'chemistry',
    demoId: 'metal',
    stem: '把锌片放入硫酸铜溶液中，会看到什么现象？',
    options: ['锌片表面析出红色铜，蓝色溶液变浅', '产生大量气泡', '没有变化', '溶液变成红色'],
    answer: 0,
    explanation: '锌比铜活泼，发生置换反应 Zn + CuSO₄ → ZnSO₄ + Cu，铜析出，蓝色逐渐变浅。',
  },
  {
    id: 'chemistry-diffusion-1',
    subjectId: 'chemistry',
    demoId: 'diffusion',
    stem: '温度升高时，分子扩散的速度会怎样变化？',
    options: ['变快', '变慢', '不变', '先变快后变慢'],
    answer: 0,
    explanation: '温度越高，分子热运动越剧烈，扩散越快。',
  },
  {
    id: 'chemistry-solubility-1',
    subjectId: 'chemistry',
    demoId: 'solubility',
    stem: '大多数固体物质的溶解度随温度升高会怎样变化？',
    options: ['增大', '减小', '不变', '先减小后增大'],
    answer: 0,
    explanation: '大多数固体溶解度随温度升高而增大，如硝酸钾；氢氧化钙等少数物质例外。',
  },
  {
    id: 'chemistry-battery-1',
    subjectId: 'chemistry',
    demoId: 'battery',
    stem: '原电池工作时，主要的能量转化是？',
    options: ['电能转化为化学能', '化学能转化为电能', '光能转化为电能', '热能转化为机械能'],
    answer: 1,
    explanation: '原电池把氧化还原反应释放的化学能转化为电能；电解池则相反。',
  },
  {
    id: 'chemistry-general-1',
    subjectId: 'chemistry',
    demoId: null,
    stem: '从微观角度看，质量守恒定律成立的原因是化学反应前后？',
    options: ['分子种类不变', '原子的种类和数目不变', '分子数目不变', '物质状态不变'],
    answer: 1,
    explanation: '化学反应只是原子重新组合，原子的种类、数目和质量都不变，所以总质量守恒。',
  },
  {
    id: 'chemistry-general-2',
    subjectId: 'chemistry',
    demoId: null,
    stem: '下列物质中属于化合物的是？',
    options: ['空气', '海水', '蒸馏水', '氧气'],
    answer: 2,
    explanation: '蒸馏水只由水一种物质组成，且由氢、氧两种元素组成，属于化合物；空气和海水是混合物，氧气是单质。',
  },
  {
    id: 'chemistry-general-3',
    subjectId: 'chemistry',
    demoId: null,
    stem: '酸与碱发生中和反应，通常生成什么？',
    options: ['盐和水', '金属和氧气', '酸和盐', '碱和盐'],
    answer: 0,
    explanation: '中和反应的通式是酸 + 碱 → 盐 + 水，本质是 H⁺ + OH⁻ → H₂O。',
  },
  {
    id: 'chemistry-general-4',
    subjectId: 'chemistry',
    demoId: null,
    stem: '关于催化剂，下列说法正确的是？',
    options: ['改变反应速率，本身质量和化学性质不变', '一定增加生成物的质量', '一定能加快反应速率', '会改变反应的生成物'],
    answer: 0,
    explanation: '催化剂改变反应速率（可加快也可减慢），反应前后自身质量和化学性质不变。',
  },

  /* ---------- 生物 ---------- */
  {
    id: 'biology-cell-1',
    subjectId: 'biology',
    demoId: 'cell',
    stem: '下列结构中，植物细胞有而动物细胞通常没有的是？',
    options: ['细胞膜', '细胞核', '细胞壁', '线粒体'],
    answer: 2,
    explanation: '植物细胞特有细胞壁、叶绿体和液泡（成熟细胞），动物细胞没有细胞壁。',
  },
  {
    id: 'biology-cell-2',
    subjectId: 'biology',
    demoId: 'cell',
    stem: '有氧呼吸的主要场所是？',
    options: ['细胞核', '线粒体', '叶绿体', '液泡'],
    answer: 1,
    explanation: '线粒体是有氧呼吸的主要场所，被称为细胞的“动力车间”。',
  },
  {
    id: 'biology-genetics-1',
    subjectId: 'biology',
    demoId: 'genetics',
    stem: 'Yy × Yy 杂交，子代显性性状与隐性性状的比例约为？',
    options: ['3 : 1', '1 : 1', '1 : 2', '9 : 1'],
    answer: 0,
    explanation: '子代基因型为 1 YY : 2 Yy : 1 yy，前三种表现显性，最后一种表现隐性，比例为 3 : 1。',
  },
  {
    id: 'biology-photosynthesis-1',
    subjectId: 'biology',
    demoId: 'photosynthesis',
    stem: '光合作用的原料是？',
    options: ['二氧化碳和水', '氧气和水', '有机物和氧气', '无机盐和水'],
    answer: 0,
    explanation: '光合作用利用光能，把二氧化碳和水转化成有机物并释放氧气。',
  },
  {
    id: 'biology-enzyme-1',
    subjectId: 'biology',
    demoId: 'enzyme',
    stem: '温度过高时，酶的活性会怎样变化？',
    options: ['显著增强', '永久失活', '保持不变', '变成无机物'],
    answer: 1,
    explanation: '酶是蛋白质，高温会破坏其空间结构，导致酶永久失活，降温也无法恢复。',
  },
  {
    id: 'biology-osmosis-1',
    subjectId: 'biology',
    demoId: 'osmosis',
    stem: '把植物细胞放入高浓度蔗糖溶液中，细胞会？',
    options: ['吸水膨胀', '失水皱缩', '保持不变', '立即分裂'],
    answer: 1,
    explanation: '外界溶液浓度高于细胞液浓度，细胞通过渗透作用失水，发生质壁分离。',
  },
  {
    id: 'biology-respiration-1',
    subjectId: 'biology',
    demoId: 'respiration',
    stem: '有氧呼吸的最终产物是？',
    options: ['二氧化碳和水', '酒精和二氧化碳', '乳酸', '氧气和水'],
    answer: 0,
    explanation: '有氧呼吸把有机物彻底氧化分解，生成二氧化碳和水，同时释放大量能量。',
  },
  {
    id: 'biology-bloodtype-1',
    subjectId: 'biology',
    demoId: 'bloodtype',
    stem: '在 ABO 血型系统中，输注红细胞时被称为“万能受血者”的是？',
    options: ['A 型', 'B 型', 'AB 型', 'O 型'],
    answer: 2,
    explanation: 'AB 型血的人红细胞膜上没有抗 A、抗 B 抗原对应的抗体，可接受其他血型的红细胞（仍需交叉配血）。',
  },
  {
    id: 'biology-foodchain-1',
    subjectId: 'biology',
    demoId: 'foodchain',
    stem: '食物链中能量流动的特点是？',
    options: ['逐级递增', '逐级递减', '保持不变', '循环流动且不损耗'],
    answer: 1,
    explanation: '能量沿食物链单向流动、逐级递减，每一营养级大约只有 10%–20% 的能量传递给下一级。',
  },
  {
    id: 'biology-population-1',
    subjectId: 'biology',
    demoId: 'population',
    stem: '环境容纳量（一定环境所能维持的种群最大数量）常用哪个字母表示？',
    options: ['N', 'K', 'r', 'M'],
    answer: 1,
    explanation: '环境容纳量用 K 表示，种群数量在 K 值附近波动，呈 S 型增长。',
  },
  {
    id: 'biology-mitosis-1',
    subjectId: 'biology',
    demoId: 'mitosis',
    stem: '有丝分裂形成的子细胞与母细胞相比，染色体数目？',
    options: ['加倍', '减半', '相同', '随机变化'],
    answer: 2,
    explanation: '有丝分裂过程中染色体复制一次、平均分配一次，子细胞染色体数目与母细胞相同。',
  },
  {
    id: 'biology-general-1',
    subjectId: 'biology',
    demoId: null,
    stem: '细胞膜在功能上的特点是？',
    options: ['全透性', '选择透过性', '完全不透', '只允许水通过'],
    answer: 1,
    explanation: '细胞膜能让部分物质通过、阻挡其他物质，具有选择透过性。',
  },
  {
    id: 'biology-general-2',
    subjectId: 'biology',
    demoId: null,
    stem: '基因是有遗传效应的哪一类物质的片段？',
    options: ['DNA', '蛋白质', 'RNA', '糖类'],
    answer: 0,
    explanation: '基因是有遗传效应的 DNA 片段，通过控制蛋白质的合成控制生物性状。',
  },
  {
    id: 'biology-general-3',
    subjectId: 'biology',
    demoId: null,
    stem: '生态系统中的分解者主要是？',
    options: ['绿色植物', '大型动物', '细菌和真菌', '阳光和空气'],
    answer: 2,
    explanation: '细菌和真菌等营腐生生活的微生物把动植物遗体分解成无机物，属于分解者。',
  },
  {
    id: 'biology-general-4',
    subjectId: 'biology',
    demoId: null,
    stem: '显微镜的放大倍数等于？',
    options: ['目镜倍数 + 物镜倍数', '目镜倍数 × 物镜倍数', '物镜倍数 − 目镜倍数', '目镜倍数 ÷ 物镜倍数'],
    answer: 1,
    explanation: '显微镜放大倍数 = 目镜放大倍数 × 物镜放大倍数，例如 10× 目镜和 40× 物镜为 400×。',
  },

  /* ---------- 光学 ---------- */
  {
    id: 'optics-lens-1',
    subjectId: 'optics',
    demoId: 'lens',
    stem: '物体位于凸透镜 2 倍焦距以外时，所成的像是？',
    options: ['倒立缩小的实像', '倒立放大的实像', '正立放大的虚像', '正立缩小的实像'],
    answer: 0,
    explanation: 'u > 2f 时成倒立、缩小的实像，照相机就是利用这一规律。',
  },
  {
    id: 'optics-lens-2',
    subjectId: 'optics',
    demoId: 'lens',
    stem: '凸透镜成像公式是？',
    options: ['1/f = 1/u + 1/v', 'f = u + v', 'u = fv', '1/f = u + v'],
    answer: 0,
    explanation: '凸透镜成像满足 1/f = 1/u + 1/v，其中 f 为焦距、u 为物距、v 为像距。',
  },
  {
    id: 'optics-bench-1',
    subjectId: 'optics',
    demoId: 'bench',
    stem: '在光具座上寻找清晰的像时，正确的做法是？',
    options: ['固定光屏，移动蜡烛', '左右移动光屏，直到像最清晰', '只调节透镜的高度', '把蜡烛放到焦点以内'],
    answer: 1,
    explanation: '固定蜡烛和透镜后，左右移动光屏，直到屏上出现最清晰的像，此时屏到透镜的距离就是像距。',
  },
  {
    id: 'optics-prism-1',
    subjectId: 'optics',
    demoId: 'prism',
    stem: '白光通过三棱镜发生色散，偏折程度最大的是？',
    options: ['红光', '绿光', '紫光', '黄光'],
    answer: 2,
    explanation: '玻璃对紫光的折射率最大，紫光偏折最明显；红光折射率最小，偏折最小。',
  },
  {
    id: 'optics-reflection-1',
    subjectId: 'optics',
    demoId: 'reflection',
    stem: '光发生反射时，反射角与入射角的关系是？',
    options: ['相等', '互补', '没有关系', '反射角总是更小'],
    answer: 0,
    explanation: '光的反射定律：反射光线、入射光线和法线在同一平面内，反射角等于入射角。',
  },
  {
    id: 'optics-refraction-1',
    subjectId: 'optics',
    demoId: 'refraction',
    stem: '光从空气斜射入水中时，折射角与入射角相比？',
    options: ['大于入射角', '小于入射角', '等于入射角', '等于 0'],
    answer: 1,
    explanation: '光从光疏介质进入光密介质时向法线偏折，折射角小于入射角。',
  },
  {
    id: 'optics-planemirror-1',
    subjectId: 'optics',
    demoId: 'planemirror',
    stem: '平面镜所成的像是？',
    options: ['正立等大的虚像', '倒立等大的实像', '正立放大的虚像', '倒立缩小的实像'],
    answer: 0,
    explanation: '平面镜成像的特点是正立、等大、虚像，像与物到镜面的距离相等。',
  },
  {
    id: 'optics-pinhole-1',
    subjectId: 'optics',
    demoId: 'pinhole',
    stem: '小孔成像所成的像是？',
    options: ['倒立的实像', '正立的虚像', '正立的实像', '倒立的虚像'],
    answer: 0,
    explanation: '光沿直线传播，通过小孔后上下左右颠倒，在屏上形成倒立的实像。',
  },
  {
    id: 'optics-concavelens-1',
    subjectId: 'optics',
    demoId: 'concavelens',
    stem: '凹透镜对光线的作用是？',
    options: ['会聚', '发散', '不改变方向', '发生全反射'],
    answer: 1,
    explanation: '凹透镜中间薄、边缘厚，对光线有发散作用，常用于矫正近视眼。',
  },
  {
    id: 'optics-fiber-1',
    subjectId: 'optics',
    demoId: 'fiber',
    stem: '光在光纤中远距离传播，主要依靠什么现象？',
    options: ['折射', '全反射', '衍射', '色散'],
    answer: 1,
    explanation: '光从光密介质射向光疏介质、入射角大于临界角时发生全反射，光纤借此把光“锁”在纤芯中传播。',
  },
  {
    id: 'optics-colormix-1',
    subjectId: 'optics',
    demoId: 'colormix',
    stem: '在加色法中，红光与绿光混合得到什么颜色？',
    options: ['黄色', '青色', '品红', '白色'],
    answer: 0,
    explanation: '加色法三原色是红、绿、蓝：红 + 绿 = 黄，红 + 蓝 = 品红，绿 + 蓝 = 青，三者相加为白。',
  },
  {
    id: 'optics-general-1',
    subjectId: 'optics',
    demoId: null,
    stem: '光在真空中的传播速度约为？',
    options: ['3 × 10⁵ m/s', '3 × 10⁸ m/s', '340 m/s', '1.5 × 10⁸ m/s'],
    answer: 1,
    explanation: '光在真空中的速度约为 3 × 10⁸ m/s，是宇宙中速度的上限。',
  },
  {
    id: 'optics-general-2',
    subjectId: 'optics',
    demoId: null,
    stem: '近视眼应该佩戴哪种透镜来矫正？',
    options: ['凸透镜', '凹透镜', '平面镜', '三棱镜'],
    answer: 1,
    explanation: '近视眼像成在视网膜前，需要凹透镜先让光线发散，使像后移到视网膜上。',
  },
  {
    id: 'optics-general-3',
    subjectId: 'optics',
    demoId: null,
    stem: '影子的形成说明了光的什么性质？',
    options: ['光沿直线传播', '光会反射', '光会折射', '光会色散'],
    answer: 0,
    explanation: '光沿直线传播，遇到不透明物体被挡住，在物体后方形成影子。',
  },
  {
    id: 'optics-general-4',
    subjectId: 'optics',
    demoId: null,
    stem: '凸透镜的焦距越小，它对光线的会聚能力？',
    options: ['越强', '越弱', '不变', '先强后弱'],
    answer: 0,
    explanation: '焦距越小，光线偏折得越厉害，会聚能力越强，透镜的焦度（屈光度）越大。',
  },
  ...MORE_LAB_QUESTIONS,
  ...LAB_QUESTIONS_PHYSICS,
  ...LAB_QUESTIONS_CHEMISTRY,
  ...LAB_QUESTIONS_BIOLOGY,
  ...LAB_QUESTIONS_OPTICS,
  ...LAB_QUESTIONS_MATH,
  ...LAB_QUESTIONS_PHYSICS_2,
  ...LAB_QUESTIONS_PHYSICS_3,
  ...LAB_QUESTIONS_CHEMISTRY_2,
  ...LAB_QUESTIONS_CHEMISTRY_3,
  ...LAB_QUESTIONS_BIOLOGY_2,
  ...LAB_QUESTIONS_BIOLOGY_3,
  ...LAB_QUESTIONS_OPTICS_2,
  ...LAB_QUESTIONS_OPTICS_3,
  ...LAB_QUESTIONS_MATH_2,
  ...LAB_QUESTIONS_MATH_3,
]

export const PRACTICE_SUBJECTS = [
  'physics',
  'chemistry',
  'biology',
  'math',
  'chinese',
  'english',
  'science',
  'morality',
  'geography',
  'history',
]

const asPhysics = (lessons) => lessons.map((lesson) => ({ ...lesson, subjectId: 'physics' }))

const ALL_LESSONS = [
  ...BIOLOGY_JUNIOR_G9,
  ...CHEMISTRY_JUNIOR_G8,
  ...CHEMISTRY_JUNIOR_G7,
  ...PHYSICS_JUNIOR_G7,
  ...HISTORY_JUNIOR_G9,
  ...HISTORY_JUNIOR_G8,
  ...HISTORY_PRIMARY_G5,
  ...HISTORY_PRIMARY_G4,
  ...HISTORY_PRIMARY_G3,
  ...HISTORY_PRIMARY_G2,
  ...HISTORY_PRIMARY_G1,
  ...GEOGRAPHY_JUNIOR_G9,
  ...GEOGRAPHY_JUNIOR_G8,
  ...GEOGRAPHY_PRIMARY_G5,
  ...GEOGRAPHY_PRIMARY_G4,
  ...GEOGRAPHY_PRIMARY_G3,
  ...GEOGRAPHY_PRIMARY_G2,
  ...GEOGRAPHY_PRIMARY_G1,
  ...MORALITY_JUNIOR_G9,
  ...MORALITY_JUNIOR_G8,
  ...MORALITY_PRIMARY_G5,
  ...MORALITY_PRIMARY_G4,
  ...MORALITY_PRIMARY_G3,
  ...MORALITY_PRIMARY_G2,
  ...MORALITY_PRIMARY_G1,
  ...SCIENCE_PRIMARY_G5,
  ...SCIENCE_PRIMARY_G4,
  ...SCIENCE_PRIMARY_G3,
  ...SCIENCE_PRIMARY_G2,
  ...SCIENCE_PRIMARY_G1,
  ...ENGLISH_JUNIOR_G9,
  ...ENGLISH_JUNIOR_G8,
  ...ENGLISH_PRIMARY_G5,
  ...ENGLISH_PRIMARY_G4,
  ...ENGLISH_PRIMARY_G3,
  ...ENGLISH_PRIMARY_G2,
  ...ENGLISH_PRIMARY_G1,
  ...CHINESE_JUNIOR_G9,
  ...CHINESE_JUNIOR_G8,
  ...CHINESE_PRIMARY_G5,
  ...CHINESE_PRIMARY_G4,
  ...CHINESE_PRIMARY_G3,
  ...CHINESE_PRIMARY_G2,
  ...CHINESE_PRIMARY_G1,
  ...PHYSICS_LESSONS,
  ...PHYSICS_LESSONS_2,
  ...CHEMISTRY_LESSONS,
  ...CHEMISTRY_LESSONS_2,
  ...BIOLOGY_LESSONS,
  ...BIOLOGY_LESSONS_2,
  ...asPhysics(OPTICS_LESSONS),
  ...asPhysics(OPTICS_LESSONS_2),
  ...MATH_PRIMARY_G1,
  ...MATH_PRIMARY_G2,
  ...MATH_PRIMARY_G3,
  ...MATH_PRIMARY_G4,
  ...MATH_PRIMARY_G5,
  ...MATH_PRIMARY_G6,
  ...CHINESE_PRIMARY_G6,
  ...CHINESE_PRIMARY_G6_2,
  ...CHINESE_JUNIOR_G7,
  ...ENGLISH_PRIMARY_G6,
  ...ENGLISH_PRIMARY_G6_2,
  ...ENGLISH_JUNIOR_G7,
  ...SCIENCE_PRIMARY_G6,
  ...SCIENCE_PRIMARY_G6_2,
  ...MORALITY_PRIMARY_G6,
  ...MORALITY_PRIMARY_G6_2,
  ...MORALITY_JUNIOR_G7,
  ...GEOGRAPHY_PRIMARY_G6,
  ...GEOGRAPHY_JUNIOR_G7,
  ...HISTORY_PRIMARY_G6,
  ...HISTORY_JUNIOR_G7,
  ...MATH_JUNIOR_G7,
  ...MATH_LESSONS,
  ...MATH_LESSONS_2,
  ...MATH_LESSONS_3,
  ...MATH_LESSONS_4,
]

const lessonGradeMap = new Map(
  ALL_LESSONS.map((lesson) => [lesson.id, lesson.grade || LESSON_GRADES[lesson.id] || '高一']),
)

const LESSON_QUESTIONS = ALL_LESSONS.flatMap((lesson) => {
  const grade = lessonGradeMap.get(lesson.id)
  const quizzes = Array.isArray(lesson.quizzes) && lesson.quizzes.length ? lesson.quizzes : [lesson.quiz]
  return quizzes.filter(Boolean).map((quiz, index) => ({
    id: `${lesson.id}-q${index + 1}`,
    subjectId: lesson.subjectId,
    demoId: lesson.id,
    courseId: lesson.id,
    grade,
    stem: quiz.stem,
    options: quiz.options,
    answer: quiz.answer,
    explanation: quiz.explanation,
  }))
})

// 追加题库：按课程 id 挂载额外选择题，与课程自带题目一起进入练习与组卷。
const EXTRA_QUESTIONS = {
  ...EXTRA_QUESTIONS_PHYSICS_1,
  ...EXTRA_QUESTIONS_PHYSICS_2,
  ...EXTRA_QUESTIONS_CHEMISTRY_1,
  ...EXTRA_QUESTIONS_CHEMISTRY_2,
  ...EXTRA_QUESTIONS_BIOLOGY_1,
  ...EXTRA_QUESTIONS_BIOLOGY_2,
  ...EXTRA_QUESTIONS_MATH_1,
  ...EXTRA_QUESTIONS_MATH_2,
  ...EXTRA_QUESTIONS_MATH_3,
  ...EXTRA_QUESTIONS_MATH_4,
  ...EXTRA_QUESTIONS_MATH_5,
  ...EXTRA_QUESTIONS_CHINESE_1,
  ...EXTRA_QUESTIONS_CHINESE_2,
  ...EXTRA_QUESTIONS_CHINESE_3,
  ...EXTRA_QUESTIONS_ENGLISH_1,
  ...EXTRA_QUESTIONS_ENGLISH_2,
  ...EXTRA_QUESTIONS_SCIENCE_1,
  ...EXTRA_QUESTIONS_SCIENCE_2,
  ...EXTRA_QUESTIONS_MORALITY_1,
  ...EXTRA_QUESTIONS_MORALITY_2,
  ...EXTRA_QUESTIONS_GEOGRAPHY_1,
  ...EXTRA_QUESTIONS_GEOGRAPHY_2,
  ...EXTRA_QUESTIONS_HISTORY_1,
  ...EXTRA_QUESTIONS_HISTORY_2,
}

const lessonById = new Map(ALL_LESSONS.map((lesson) => [lesson.id, lesson]))

const EXTRA_LESSON_QUESTIONS = Object.entries(EXTRA_QUESTIONS).flatMap(([lessonId, list]) => {
  const lesson = lessonById.get(lessonId)
  if (!lesson || !Array.isArray(list)) return []
  const grade = lessonGradeMap.get(lessonId)
  return list.map((quiz, index) => ({
    id: `${lessonId}-x${index + 1}`,
    subjectId: lesson.subjectId,
    demoId: lessonId,
    courseId: lessonId,
    grade,
    stem: quiz.stem,
    options: quiz.options,
    answer: quiz.answer,
    explanation: quiz.explanation,
  }))
})

// 课程题库补足：每门课程扩到 20 题。
const EXTRA_MORE_QUESTIONS = {
  ...MORE_QUESTIONS_BIOLOGY_01,
  ...MORE_QUESTIONS_BIOLOGY_02,
  ...MORE_QUESTIONS_BIOLOGY_03,
  ...MORE_QUESTIONS_BIOLOGY_04,
  ...MORE_QUESTIONS_BIOLOGY_05,
  ...MORE_QUESTIONS_BIOLOGY_06,
  ...MORE_QUESTIONS_BIOLOGY_07,
  ...MORE_QUESTIONS_BIOLOGY_08,
  ...MORE_QUESTIONS_CHEMISTRY_01,
  ...MORE_QUESTIONS_CHEMISTRY_02,
  ...MORE_QUESTIONS_CHEMISTRY_03,
  ...MORE_QUESTIONS_CHEMISTRY_04,
  ...MORE_QUESTIONS_CHEMISTRY_05,
  ...MORE_QUESTIONS_CHEMISTRY_06,
  ...MORE_QUESTIONS_CHEMISTRY_07,
  ...MORE_QUESTIONS_CHEMISTRY_08,
  ...MORE_QUESTIONS_CHEMISTRY_09,
  ...MORE_QUESTIONS_PHYSICS_01,
  ...MORE_QUESTIONS_PHYSICS_02,
  ...MORE_QUESTIONS_PHYSICS_03,
  ...MORE_QUESTIONS_PHYSICS_04,
  ...MORE_QUESTIONS_PHYSICS_05,
  ...MORE_QUESTIONS_PHYSICS_06,
  ...MORE_QUESTIONS_PHYSICS_07,
  ...MORE_QUESTIONS_PHYSICS_08,
  ...MORE_QUESTIONS_PHYSICS_09,
  ...MORE_QUESTIONS_PHYSICS_10,
  ...MORE_QUESTIONS_PHYSICS_11,
  ...MORE_QUESTIONS_PHYSICS_12,
  ...MORE_QUESTIONS_PHYSICS_13,
  ...MORE_QUESTIONS_PHYSICS_14,
  ...MORE_QUESTIONS_PHYSICS_15,
  ...MORE_QUESTIONS_HISTORY_01,
  ...MORE_QUESTIONS_HISTORY_02,
  ...MORE_QUESTIONS_HISTORY_03,
  ...MORE_QUESTIONS_HISTORY_04,
  ...MORE_QUESTIONS_HISTORY_05,
  ...MORE_QUESTIONS_HISTORY_06,
  ...MORE_QUESTIONS_HISTORY_07,
  ...MORE_QUESTIONS_HISTORY_08,
  ...MORE_QUESTIONS_HISTORY_09,
  ...MORE_QUESTIONS_HISTORY_10,
  ...MORE_QUESTIONS_GEOGRAPHY_01,
  ...MORE_QUESTIONS_GEOGRAPHY_02,
  ...MORE_QUESTIONS_GEOGRAPHY_03,
  ...MORE_QUESTIONS_GEOGRAPHY_04,
  ...MORE_QUESTIONS_GEOGRAPHY_05,
  ...MORE_QUESTIONS_GEOGRAPHY_06,
  ...MORE_QUESTIONS_GEOGRAPHY_07,
  ...MORE_QUESTIONS_GEOGRAPHY_08,
  ...MORE_QUESTIONS_GEOGRAPHY_09,
  ...MORE_QUESTIONS_GEOGRAPHY_10,
  ...MORE_QUESTIONS_MORALITY_01,
  ...MORE_QUESTIONS_MORALITY_02,
  ...MORE_QUESTIONS_MORALITY_03,
  ...MORE_QUESTIONS_MORALITY_04,
  ...MORE_QUESTIONS_MORALITY_05,
  ...MORE_QUESTIONS_MORALITY_06,
  ...MORE_QUESTIONS_MORALITY_07,
  ...MORE_QUESTIONS_MORALITY_08,
  ...MORE_QUESTIONS_MORALITY_09,
  ...MORE_QUESTIONS_MORALITY_10,
  ...MORE_QUESTIONS_MORALITY_11,
  ...MORE_QUESTIONS_SCIENCE_01,
  ...MORE_QUESTIONS_SCIENCE_02,
  ...MORE_QUESTIONS_SCIENCE_03,
  ...MORE_QUESTIONS_SCIENCE_04,
  ...MORE_QUESTIONS_SCIENCE_05,
  ...MORE_QUESTIONS_SCIENCE_06,
  ...MORE_QUESTIONS_SCIENCE_07,
  ...MORE_QUESTIONS_SCIENCE_08,
  ...MORE_QUESTIONS_ENGLISH_01,
  ...MORE_QUESTIONS_ENGLISH_02,
  ...MORE_QUESTIONS_ENGLISH_03,
  ...MORE_QUESTIONS_ENGLISH_04,
  ...MORE_QUESTIONS_ENGLISH_05,
  ...MORE_QUESTIONS_ENGLISH_06,
  ...MORE_QUESTIONS_ENGLISH_07,
  ...MORE_QUESTIONS_ENGLISH_08,
  ...MORE_QUESTIONS_ENGLISH_09,
  ...MORE_QUESTIONS_ENGLISH_10,
  ...MORE_QUESTIONS_ENGLISH_11,
  ...MORE_QUESTIONS_ENGLISH_12,
  ...MORE_QUESTIONS_CHINESE_01,
  ...MORE_QUESTIONS_CHINESE_02,
  ...MORE_QUESTIONS_CHINESE_03,
  ...MORE_QUESTIONS_CHINESE_04,
  ...MORE_QUESTIONS_CHINESE_05,
  ...MORE_QUESTIONS_CHINESE_06,
  ...MORE_QUESTIONS_CHINESE_07,
  ...MORE_QUESTIONS_CHINESE_08,
  ...MORE_QUESTIONS_CHINESE_09,
  ...MORE_QUESTIONS_CHINESE_10,
  ...MORE_QUESTIONS_CHINESE_11,
  ...MORE_QUESTIONS_CHINESE_12,
  ...MORE_QUESTIONS_CHINESE_13,
  ...MORE_QUESTIONS_MATH_01,
  ...MORE_QUESTIONS_MATH_02,
  ...MORE_QUESTIONS_MATH_03,
  ...MORE_QUESTIONS_MATH_04,
  ...MORE_QUESTIONS_MATH_05,
  ...MORE_QUESTIONS_MATH_06,
  ...MORE_QUESTIONS_MATH_07,
  ...MORE_QUESTIONS_MATH_08,
  ...MORE_QUESTIONS_MATH_09,
  ...MORE_QUESTIONS_MATH_10,
  ...MORE_QUESTIONS_MATH_11,
  ...MORE_QUESTIONS_MATH_12,
  ...MORE_QUESTIONS_MATH_13,
  ...MORE_QUESTIONS_MATH_14,
  ...MORE_QUESTIONS_MATH_15,
  ...MORE_QUESTIONS_MATH_16,
  ...MORE_QUESTIONS_MATH_17,
  ...MORE_QUESTIONS_MATH_18,
  ...MORE_QUESTIONS_MATH_19,
  ...MORE_QUESTIONS_MATH_20,
  ...MORE_QUESTIONS_MATH_21,
  ...MORE_QUESTIONS_MATH_22,
  ...MORE_QUESTIONS_MATH_23,
  ...MORE_QUESTIONS_MATH_24,
  ...MORE_QUESTIONS_MATH_25,
  ...MORE_QUESTIONS_MATH_26,
  ...MORE_QUESTIONS_MATH_27,
  ...MORE_QUESTIONS_MATH_28,
}

const EXTRA_MORE_LESSON_QUESTIONS = Object.entries(EXTRA_MORE_QUESTIONS).flatMap(([lessonId, list]) => {
  const lesson = lessonById.get(lessonId)
  if (!lesson || !Array.isArray(list)) return []
  const grade = lessonGradeMap.get(lessonId)
  return list.map((quiz, index) => ({
    id: lessonId + '-m' + (index + 1),
    subjectId: lesson.subjectId,
    demoId: lessonId,
    courseId: lessonId,
    grade,
    stem: quiz.stem,
    options: quiz.options,
    answer: quiz.answer,
    explanation: quiz.explanation,
  }))
})
// 光学已合并进物理；同时为每道题补上年级信息，方便按年级组卷与限制访问。
export const ALL_QUESTIONS = [...QUESTION_BANK, ...LESSON_QUESTIONS, ...EXTRA_LESSON_QUESTIONS, ...EXTRA_MORE_LESSON_QUESTIONS, ...G12_BIOLOGY_EXTRA].map((question) => {
  const subjectId = question.subjectId === 'optics' ? 'physics' : question.subjectId
  const grade =
    question.grade ||
    (question.courseId ? lessonGradeMap.get(question.courseId) : null) ||
    (question.demoId ? DEMO_GRADES[question.demoId] || null : null) ||
    null
  return { ...question, subjectId, grade }
})

export function questionsOfSubject(subjectId) {
  return ALL_QUESTIONS.filter((q) => q.subjectId === subjectId)
}

export function questionsForDemo(demoId) {
  return ALL_QUESTIONS.filter((q) => q.demoId === demoId)
}

export function questionsForGrade(subjectId, grade) {
  return ALL_QUESTIONS.filter(
    (q) => q.subjectId === subjectId && (!grade || grade === '全部' || q.grade === grade),
  )
}

// 演示 / 课程小测只考该演示或课程自己的题，不混入其他知识点的题目；
// 指定年级时严格只取该年级课程题，避免低年级看到高年级内容。
export function buildPracticeSet({ subjectId, demoId, size = 5, grade = '全部' }) {
  const all = questionsOfSubject(subjectId)
  const pool = grade && grade !== '全部' ? all.filter((q) => q.grade === grade) : all
  if (!demoId) return pool
  const own = pool.filter((q) => q.demoId === demoId)
  if (own.length) return own
  const fallback = pool.filter((q) => q.demoId === null)
  return (fallback.length ? fallback : pool).slice(0, size)
}

export function countQuestions(subjectId, grade = '全部') {
  return questionsForGrade(subjectId, grade).length
}
