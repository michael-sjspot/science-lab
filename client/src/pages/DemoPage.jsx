import { useEffect } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { getDemo, getSubject } from '../data/subjects.js'
import { questionsForDemo, countQuestions, buildPracticeSet } from '../data/questions.js'
import { notifyNewBadges } from '../utils/badges.js'
import { notifyEconomy } from '../utils/economy.js'
import { useAuth } from '../auth/AuthContext.jsx'
import { api } from '../api.js'
import LensDemo from '../demos/LensDemo.jsx'
import PendulumDemo from '../demos/PendulumDemo.jsx'
import AtomDemo from '../demos/AtomDemo.jsx'
import CellDemo from '../demos/CellDemo.jsx'
import BenchDemo from '../demos/BenchDemo.jsx'
import ProjectileDemo from '../demos/ProjectileDemo.jsx'
import TitrationDemo from '../demos/TitrationDemo.jsx'
import GeneticsDemo from '../demos/GeneticsDemo.jsx'
import CircuitDemo from '../demos/CircuitDemo.jsx'
import PhDemo from '../demos/PhDemo.jsx'
import PhotosynthesisDemo from '../demos/PhotosynthesisDemo.jsx'
import PrismDemo from '../demos/PrismDemo.jsx'
import LessonDemo from '../demos/LessonDemo.jsx'
import {
  FreeFallDemo,
  SpringDemo,
  CollisionDemo,
  BuoyancyDemo,
  LeverDemo,
  PulleyDemo,
  WaveDemo,
} from '../demos/extra/PhysicsExtra.jsx'
import {
  ElectrolysisDemo,
  CombustionDemo,
  PrecipitateDemo,
  MetalDemo,
  DiffusionDemo,
  SolubilityDemo,
  BatteryDemo,
} from '../demos/extra/ChemistryExtra.jsx'
import {
  EnzymeDemo,
  OsmosisDemo,
  RespirationDemo,
  BloodTypeDemo,
  FoodChainDemo,
  PopulationDemo,
  MitosisDemo,
} from '../demos/extra/BiologyExtra.jsx'
import {
  ReflectionDemo,
  RefractionDemo,
  PlaneMirrorDemo,
  PinholeDemo,
  ConcaveLensDemo,
  FiberDemo,
  ColorMixDemo,
} from '../demos/extra/OpticsExtra.jsx'
import {
  InclineDemo,
  ElectricFieldDemo,
  EquilibriumDemo,
  CrystallizationDemo,
  HeartDemo,
  TranspirationDemo,
  TelescopeDemo,
  EyeCorrectionDemo,
  LinearFunctionDemo,
  ProbabilityDemo,
} from '../demos/extra/MoreLabs.jsx'
import {
  CircularMotionDemo,
  OrbitDemo,
  ImpulseDemo,
  EnergyDemo,
  LiquidPressureDemo,
  ThermalExpansionDemo,
  ResistanceDemo,
  InductionDemo,
} from '../demos/extra/PhysicsLabs.jsx'
import {
  ReactionRateDemo,
  MolarVolumeDemo,
  DilutionDemo,
  NeutralizationDemo,
  RustDemo,
  PeriodicTrendDemo,
  MoleculeDemo,
  FlameTestDemo,
} from '../demos/extra/ChemistryLabs.jsx'
import {
  DigestionDemo,
  KidneyDemo,
  ReflexDemo,
  BloodSugarDemo,
  ImmunityDemo,
  DnaDemo,
  SelectionDemo,
  PhototropismDemo,
} from '../demos/extra/BiologyLabs.jsx'
import {
  MicroscopeDemo,
  SphericalMirrorDemo,
  DiffractionDemo,
  InterferenceDemo,
  PolarizationDemo,
  PhotoelectricDemo,
  SpectrumDemo,
  CameraDemo,
} from '../demos/extra/OpticsLabs.jsx'
import {
  QuadraticDemo,
  UnitCircleDemo,
  PythagorasDemo,
  CircleDemo,
  StatsDemo,
  FractionLineDemo,
  BalanceDemo,
  TransformDemo,
} from '../demos/extra/MathLabs.jsx'
import {
  FrictionDemo,
  NewtonSecondDemo,
  AtwoodDemo,
  ConveyorDemo,
  TurningDemo,
  SubmarineDemo,
  BernoulliDemo,
  VesselsDemo,
  BarometerDemo,
  ConductionDemo,
} from '../demos/extra/PhysicsLabs2.jsx'
import {
  SpecificHeatDemo,
  DopplerDemo,
  StandingWaveDemo,
  CapacitorDemo,
  LorentzDemo,
  TransformerDemo,
  MotorDemo,
  SeriesParallelDemo,
  JouleDemo,
  GearDemo,
} from '../demos/extra/PhysicsLabs3.jsx'
import {
  MassConservationDemo,
  ValenceDemo,
  MolarMassDemo,
  SolutionPrepDemo,
  FiltrationDemo,
  DistillationDemo,
  ExtractionDemo,
  ColloidDemo,
  IonReactionDemo,
  RedoxDemo,
} from '../demos/extra/ChemistryLabs2.jsx'
import {
  ElectroplatingDemo,
  CorrosionDemo,
  HardWaterDemo,
  IndicatorDemo,
  PhCalcDemo,
  GasCollectDemo,
  CombustionHeatDemo,
  ChemicalBondDemo,
  IsomerDemo,
  EsterificationDemo,
} from '../demos/extra/ChemistryLabs3.jsx'
import {
  MicroscopeUseDemo,
  MeiosisDemo,
  FermentationDemo,
  AuxinDemo,
  EcopyramidDemo,
  CarbonCycleDemo,
  WaterCycleDemo,
  BiodiversityDemo,
  SamplingDemo,
  SuccessionDemo,
} from '../demos/extra/BiologyLabs2.jsx'
import {
  PedigreeDemo,
  MutationDemo,
  SexLinkedDemo,
  AllergyDemo,
  ThermoregulationDemo,
  BreathingDemo,
  SynapseDemo,
  ThyroidDemo,
  TransportDemo,
  GerminationDemo,
} from '../demos/extra/BiologyLabs3.jsx'
import {
  EclipseDemo,
  RainbowDemo,
  MirageDemo,
  ApparentDepthDemo,
  TotalPrismDemo,
  LensComboDemo,
  MagnifierDemo,
  ProjectorDemo,
  PeriscopeDemo,
  KaleidoscopeDemo,
} from '../demos/extra/OpticsLabs2.jsx'
import {
  OpticalModulationDemo,
  LaserDemo,
  FluorescenceDemo,
  InfraredTempDemo,
  UvSterilizeDemo,
  ColorFilterDemo,
  LightSpeedDemo,
  OpticalIllusionDemo,
  BrewsterDemo,
  ThreeDMovieDemo,
} from '../demos/extra/OpticsLabs3.jsx'
import {
  InverseDemo,
  ExponentialDemo,
  LogarithmDemo,
  AbsoluteDemo,
  PiecewiseDemo,
  FunctionTransformDemo,
  RootsDemo,
  InequalityDemo,
  SequenceDemo,
  ArithmeticDemo,
} from '../demos/extra/MathLabs2.jsx'
import {
  GeometricDemo,
  CountingDemo,
  BinomialDemo,
  VectorDemo,
  SineCosineDemo,
  TriangleAreaDemo,
  SimilarDemo,
  TangentDemo,
  SolidVolumeDemo,
  SectorDemo,
} from '../demos/extra/MathLabs3.jsx'

const COMPONENTS = {
  lens: LensDemo,
  pendulum: PendulumDemo,
  atom: AtomDemo,
  cell: CellDemo,
  bench: BenchDemo,
  projectile: ProjectileDemo,
  titration: TitrationDemo,
  genetics: GeneticsDemo,
  circuit: CircuitDemo,
  ph: PhDemo,
  photosynthesis: PhotosynthesisDemo,
  prism: PrismDemo,
  freefall: FreeFallDemo,
  spring: SpringDemo,
  collision: CollisionDemo,
  buoyancy: BuoyancyDemo,
  lever: LeverDemo,
  pulley: PulleyDemo,
  wave: WaveDemo,
  electrolysis: ElectrolysisDemo,
  combustion: CombustionDemo,
  precipitate: PrecipitateDemo,
  metal: MetalDemo,
  diffusion: DiffusionDemo,
  solubility: SolubilityDemo,
  battery: BatteryDemo,
  enzyme: EnzymeDemo,
  osmosis: OsmosisDemo,
  respiration: RespirationDemo,
  bloodtype: BloodTypeDemo,
  foodchain: FoodChainDemo,
  population: PopulationDemo,
  mitosis: MitosisDemo,
  reflection: ReflectionDemo,
  refraction: RefractionDemo,
  planemirror: PlaneMirrorDemo,
  pinhole: PinholeDemo,
  concavelens: ConcaveLensDemo,
  fiber: FiberDemo,
  colormix: ColorMixDemo,
  incline: InclineDemo,
  electricfield: ElectricFieldDemo,
  equilibrium: EquilibriumDemo,
  crystallization: CrystallizationDemo,
  heart: HeartDemo,
  transpiration: TranspirationDemo,
  telescope: TelescopeDemo,
  eyecorrection: EyeCorrectionDemo,
  linearfunction: LinearFunctionDemo,
  probability: ProbabilityDemo,
  circular: CircularMotionDemo,
  orbit: OrbitDemo,
  impulse: ImpulseDemo,
  energy: EnergyDemo,
  pressure: LiquidPressureDemo,
  thermal: ThermalExpansionDemo,
  resistance: ResistanceDemo,
  induction: InductionDemo,
  reactionrate: ReactionRateDemo,
  molarvolume: MolarVolumeDemo,
  dilution: DilutionDemo,
  neutralization: NeutralizationDemo,
  rust: RustDemo,
  periodictrend: PeriodicTrendDemo,
  molecule: MoleculeDemo,
  flame: FlameTestDemo,
  digestion: DigestionDemo,
  kidney: KidneyDemo,
  reflex: ReflexDemo,
  bloodsugar: BloodSugarDemo,
  immunity: ImmunityDemo,
  dna: DnaDemo,
  selection: SelectionDemo,
  phototropism: PhototropismDemo,
  microscope: MicroscopeDemo,
  spherical: SphericalMirrorDemo,
  diffraction: DiffractionDemo,
  interference: InterferenceDemo,
  polarization: PolarizationDemo,
  photoelectric: PhotoelectricDemo,
  spectrum: SpectrumDemo,
  camera: CameraDemo,
  quadratic: QuadraticDemo,
  unitcircle: UnitCircleDemo,
  pythagoras: PythagorasDemo,
  circle: CircleDemo,
  stats: StatsDemo,
  fractionline: FractionLineDemo,
  balance: BalanceDemo,
  transform: TransformDemo,
  friction: FrictionDemo,
  newtonsecond: NewtonSecondDemo,
  atwood: AtwoodDemo,
  conveyor: ConveyorDemo,
  turning: TurningDemo,
  submarine: SubmarineDemo,
  bernoulli: BernoulliDemo,
  vessels: VesselsDemo,
  barometer: BarometerDemo,
  conduction: ConductionDemo,
  specificheat: SpecificHeatDemo,
  doppler: DopplerDemo,
  standingwave: StandingWaveDemo,
  capacitor: CapacitorDemo,
  lorentz: LorentzDemo,
  transformer: TransformerDemo,
  motor: MotorDemo,
  seriesparallel: SeriesParallelDemo,
  joule: JouleDemo,
  gear: GearDemo,
  massconservation: MassConservationDemo,
  valence: ValenceDemo,
  molarmass: MolarMassDemo,
  solutionprep: SolutionPrepDemo,
  filtration: FiltrationDemo,
  distillation: DistillationDemo,
  extraction: ExtractionDemo,
  colloid: ColloidDemo,
  ionreaction: IonReactionDemo,
  redox: RedoxDemo,
  electroplating: ElectroplatingDemo,
  corrosion: CorrosionDemo,
  hardwater: HardWaterDemo,
  indicator: IndicatorDemo,
  phcalc: PhCalcDemo,
  gascollect: GasCollectDemo,
  combustionheat: CombustionHeatDemo,
  chemicalbond: ChemicalBondDemo,
  isomer: IsomerDemo,
  esterification: EsterificationDemo,
  microscopeuse: MicroscopeUseDemo,
  meiosis: MeiosisDemo,
  fermentation: FermentationDemo,
  auxin: AuxinDemo,
  ecopyramid: EcopyramidDemo,
  carboncycle: CarbonCycleDemo,
  watercycle: WaterCycleDemo,
  biodiversity: BiodiversityDemo,
  sampling: SamplingDemo,
  succession: SuccessionDemo,
  pedigree: PedigreeDemo,
  mutation: MutationDemo,
  sexlinked: SexLinkedDemo,
  allergy: AllergyDemo,
  thermoregulation: ThermoregulationDemo,
  breathing: BreathingDemo,
  synapse: SynapseDemo,
  thyroid: ThyroidDemo,
  transport: TransportDemo,
  germination: GerminationDemo,
  eclipse: EclipseDemo,
  rainbow: RainbowDemo,
  mirage: MirageDemo,
  apparentdepth: ApparentDepthDemo,
  totalprism: TotalPrismDemo,
  lenscombo: LensComboDemo,
  magnifier: MagnifierDemo,
  projector: ProjectorDemo,
  periscope: PeriscopeDemo,
  kaleidoscope: KaleidoscopeDemo,
  opticalmodulation: OpticalModulationDemo,
  laser: LaserDemo,
  fluorescence: FluorescenceDemo,
  infraredtemp: InfraredTempDemo,
  uvsterilize: UvSterilizeDemo,
  colorfilter: ColorFilterDemo,
  lightspeed: LightSpeedDemo,
  opticalillusion: OpticalIllusionDemo,
  brewster: BrewsterDemo,
  threedmovie: ThreeDMovieDemo,
  inverse: InverseDemo,
  exponential: ExponentialDemo,
  logarithm: LogarithmDemo,
  absolute: AbsoluteDemo,
  piecewise: PiecewiseDemo,
  functiontransform: FunctionTransformDemo,
  roots: RootsDemo,
  inequality: InequalityDemo,
  sequence: SequenceDemo,
  arithmetic: ArithmeticDemo,
  geometric: GeometricDemo,
  counting: CountingDemo,
  binomial: BinomialDemo,
  vector: VectorDemo,
  sinecosine: SineCosineDemo,
  trianglearea: TriangleAreaDemo,
  similar: SimilarDemo,
  tangent: TangentDemo,
  solidvolume: SolidVolumeDemo,
  sector: SectorDemo,
}

export default function DemoPage() {
  const { demoId } = useParams()
  const demo = getDemo(demoId)
  const { user } = useAuth()

  useEffect(() => {
    if (user && demo) {
      api(`/api/progress/${demo.id}`, { method: 'POST' })
        .then((d) => {
          notifyNewBadges(d?.newBadges)
          notifyEconomy(d?.rewards)
        })
        .catch(() => {})
    }
  }, [user, demo?.id])

  if (!demo) return <Navigate to="/" replace />

  const subject = getSubject(demo.subjectId)
  const Demo = COMPONENTS[demo.id]
  const demoQuestions = questionsForDemo(demo.id)
  const practiceCount = demoQuestions.length ? buildPracticeSet({ subjectId: subject.id, demoId: demo.id }).length : 0

  return (
    <div className="page demo-page" style={{ '--subject-color': subject.color, '--subject-soft': subject.soft }}>
      <nav className="breadcrumb">
        <Link to="/">首页</Link>
        <span>/</span>
        <Link to={`/s/${subject.id}`}>{subject.name}</Link>
        <span>/</span>
        <span>{demo.title}</span>
      </nav>

      <header className="demo-header">
        <div>
          <span className="chip" style={{ background: subject.soft, color: subject.color }}>
            {subject.icon} {subject.name}
          </span>
          <h1>{demo.title}</h1>
          <p>{demo.tagline}</p>
        </div>
        {user && <span className="save-hint">已记录到「{user.username}」的学习足迹</span>}
      </header>

      <div className="demo-layout">
        <section className="canvas-panel">
          {Demo ? (
            <Demo demo={demo} />
          ) : demo.kind === 'lesson' ? (
            <LessonDemo demo={demo} />
          ) : (
            <div className="empty-state">演示组件未找到。</div>
          )}
        </section>

        <aside className="demo-side">
          <div className="side-card">
            <h3>操作提示</h3>
            <ul className="tips-list">
              {demo.tips.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>

          <div className="side-card practice-side-card">
            <h3>随堂小测</h3>
            {practiceCount > 0 ? (
              <p>
                本演示有 <strong>{demoQuestions.length}</strong> 道直接相关的题，会再补几道综合题，凑成{' '}
                {practiceCount} 题的小测。
              </p>
            ) : (
              <p>这个演示暂时没有专属题，可以先练整个{subject.name}的题目。</p>
            )}
            <div className="practice-side-actions">
              {practiceCount > 0 && (
                <Link to={`/practice/${subject.id}?demo=${demo.id}`} className="btn primary small block">
                  开始随堂小测
                </Link>
              )}
              <Link to={`/practice/${subject.id}`} className="btn ghost small block">
                练整个{subject.name}（{countQuestions(subject.id)} 题）
              </Link>
            </div>
          </div>

          <div className="side-card">
            <h3>知识点</h3>
            <div className="knowledge-list">
              {demo.knowledge.map((k) => (
                <div key={k.term} className="knowledge-item">
                  <strong>{k.term}</strong>
                  <p>{k.text}</p>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
