import { lazy, Suspense } from 'react'
import { Navigate, Routes, Route, useParams } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import AdminGate from './components/AdminGate.jsx'
import Home from './pages/Home.jsx'
import SiteLocked from './pages/SiteLocked.jsx'
import { useAuth } from './auth/AuthContext.jsx'

const SubjectPage = lazy(() => import('./pages/SubjectPage.jsx'))
const DemoPage = lazy(() => import('./pages/DemoPage.jsx'))
const Workshop = lazy(() => import('./pages/Workshop.jsx'))
const Practice = lazy(() => import('./pages/Practice.jsx'))
const PracticeRun = lazy(() => import('./pages/PracticeRun.jsx'))
const Exams = lazy(() => import('./pages/Exams.jsx'))
const ExamRun = lazy(() => import('./pages/ExamRun.jsx'))
const Game = lazy(() => import('./pages/Game.jsx'))
const Textbooks = lazy(() => import('./pages/Textbooks.jsx'))
const ChineseWords = lazy(() => import('./pages/ChineseWords.jsx'))
const Badges = lazy(() => import('./pages/Badges.jsx'))
const Shop = lazy(() => import('./pages/Shop.jsx'))
const Inventory = lazy(() => import('./pages/Inventory.jsx'))
const Community = lazy(() => import('./pages/Community.jsx'))
const PostDetail = lazy(() => import('./pages/PostDetail.jsx'))
const Announcements = lazy(() => import('./pages/Announcements.jsx'))
const Friends = lazy(() => import('./pages/Friends.jsx'))
const Chat = lazy(() => import('./pages/Chat.jsx'))
const Profile = lazy(() => import('./pages/Profile.jsx'))
const AdminHome = lazy(() => import('./pages/AdminHome.jsx'))
const AdminHelp = lazy(() => import('./pages/AdminHelp.jsx'))
const AdminUsers = lazy(() => import('./pages/AdminUsers.jsx'))
const AdminRewards = lazy(() => import('./pages/AdminRewards.jsx'))
const AdminBadges = lazy(() => import('./pages/AdminBadges.jsx'))
const Mailbox = lazy(() => import('./pages/Mailbox.jsx'))
const Contact = lazy(() => import('./pages/Contact.jsx'))
const Login = lazy(() => import('./pages/Login.jsx'))
const Register = lazy(() => import('./pages/Register.jsx'))
const NotFound = lazy(() => import('./pages/NotFound.jsx'))

function PageLoading() {
  return (
    <div className="page">
      <div className="empty-state" role="status">
        正在准备页面，请稍候…
      </div>
    </div>
  )
}

function LegacyOpticsRedirect() {
  const { demoId } = useParams()
  return <Navigate to={demoId ? `/s/physics/${demoId}` : '/s/physics'} replace />
}

export default function App() {
  const { site } = useAuth()

  if (site.loading) return <PageLoading />
  if (site.locked) return <SiteLocked />

  return (
    <Suspense fallback={<PageLoading />}>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/s/optics" element={<LegacyOpticsRedirect />} />
          <Route path="/s/optics/:demoId" element={<LegacyOpticsRedirect />} />
          <Route path="/s/:subjectId" element={<SubjectPage />} />
          <Route path="/s/:subjectId/:demoId" element={<DemoPage />} />
          <Route path="/textbooks" element={<Textbooks />} />
          <Route path="/chinese-words" element={<ChineseWords />} />
          <Route path="/workshop" element={<Workshop />} />
          <Route path="/practice" element={<Practice />} />
          <Route path="/practice/:subjectId" element={<PracticeRun />} />
          <Route path="/exams" element={<Exams />} />
          <Route path="/exams/:subjectId/:paperId" element={<ExamRun />} />
          <Route path="/game" element={<Game />} />
          <Route path="/badges" element={<Badges />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/inventory" element={<Inventory />} />
          <Route path="/community" element={<Community />} />
          <Route path="/community/:id" element={<PostDetail />} />
          <Route path="/announcements" element={<Announcements />} />
          <Route path="/friends" element={<Friends />} />
          <Route path="/chat/:username" element={<Chat />} />
          <Route path="/u/:username" element={<Profile />} />
          <Route path="/mail" element={<Mailbox />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/admin" element={<AdminGate><AdminHome /></AdminGate>} />
          <Route path="/admin/help" element={<AdminGate><AdminHelp /></AdminGate>} />
          <Route path="/admin/users" element={<AdminGate><AdminUsers /></AdminGate>} />
          <Route path="/admin/rewards" element={<AdminGate><AdminRewards /></AdminGate>} />
          <Route path="/admin/badges" element={<AdminGate><AdminBadges /></AdminGate>} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  )
}
