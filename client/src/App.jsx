import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import Home from './pages/Home.jsx'
import SubjectPage from './pages/SubjectPage.jsx'
import DemoPage from './pages/DemoPage.jsx'
import Workshop from './pages/Workshop.jsx'
import Practice from './pages/Practice.jsx'
import PracticeRun from './pages/PracticeRun.jsx'
import Badges from './pages/Badges.jsx'
import Shop from './pages/Shop.jsx'
import Inventory from './pages/Inventory.jsx'
import Community from './pages/Community.jsx'
import PostDetail from './pages/PostDetail.jsx'
import Announcements from './pages/Announcements.jsx'
import Friends from './pages/Friends.jsx'
import Profile from './pages/Profile.jsx'
import AdminUsers from './pages/AdminUsers.jsx'
import AdminRewards from './pages/AdminRewards.jsx'
import AdminBadges from './pages/AdminBadges.jsx'
import Mailbox from './pages/Mailbox.jsx'
import Contact from './pages/Contact.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import NotFound from './pages/NotFound.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/s/:subjectId" element={<SubjectPage />} />
        <Route path="/s/:subjectId/:demoId" element={<DemoPage />} />
        <Route path="/workshop" element={<Workshop />} />
        <Route path="/practice" element={<Practice />} />
        <Route path="/practice/:subjectId" element={<PracticeRun />} />
        <Route path="/badges" element={<Badges />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/inventory" element={<Inventory />} />
        <Route path="/community" element={<Community />} />
        <Route path="/community/:id" element={<PostDetail />} />
        <Route path="/announcements" element={<Announcements />} />
        <Route path="/friends" element={<Friends />} />
        <Route path="/u/:username" element={<Profile />} />
        <Route path="/mail" element={<Mailbox />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/admin/users" element={<AdminUsers />} />
        <Route path="/admin/rewards" element={<AdminRewards />} />
        <Route path="/admin/badges" element={<AdminBadges />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
