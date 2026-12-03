import { Routes, Route } from 'react-router-dom'

import PublicLayout from './components/PublicLayout'
import DashboardLayout from './components/DashboardLayout'
import ProtectedRoute from './components/ProtectedRoute'
import GuestRoute from './components/GuestRoute'
import RoleRoute from './components/RoleRoute'
import ScrollToTop from './components/ScrollToTop'
import ErrorBoundary from './components/ErrorBoundary'
import AuthBootstrap from './components/AuthBootstrap'

import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Explore from './pages/Explore'
import Mentors from './pages/Mentors'
import Opportunities from './pages/Opportunities'
import PublicProfile from './pages/PublicProfile'
import { Privacy, Terms } from './pages/Legal'
import NotFound from './pages/NotFound'

import Dashboard from './pages/Dashboard'
import Profile from './pages/Profile'
import EditProfile from './pages/EditProfile'
import Skills from './pages/Skills'
import AddSkill from './pages/AddSkill'
import EditSkill from './pages/EditSkill'
import Notifications from './pages/Notifications'
import Settings from './pages/Settings'
import Activity from './pages/Activity'
import MentorRequests from './pages/MentorRequests'
import MentorProfile from './pages/MentorProfile'
import ManageOpportunities from './pages/ManageOpportunities'
import OpportunityForm from './pages/OpportunityForm'

export default function App() {
  return (
    <ErrorBoundary>
      <ScrollToTop />
      <AuthBootstrap />
      <Routes>
        {/* Public pages (navbar + footer) */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/mentors" element={<Mentors />} />
          <Route path="/opportunities" element={<Opportunities />} />
          <Route path="/members/:id" element={<PublicProfile />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
        </Route>

        {/* Login / register (redirect away when already logged in) */}
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        {/* Authenticated area (sidebar layout) */}
        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/profile/edit" element={<EditProfile />} />
            <Route path="/skills" element={<Skills />} />
            <Route path="/skills/add" element={<AddSkill />} />
            <Route path="/skills/edit/:id" element={<EditSkill />} />
            <Route path="/activity" element={<Activity />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/settings" element={<Settings />} />

            <Route element={<RoleRoute roles={['mentor']} />}>
              <Route path="/mentor/requests" element={<MentorRequests />} />
              <Route path="/mentor/profile" element={<MentorProfile />} />
            </Route>

            <Route element={<RoleRoute roles={['recruiter', 'admin']} />}>
              <Route path="/manage/opportunities" element={<ManageOpportunities />} />
              <Route path="/manage/opportunities/new" element={<OpportunityForm />} />
              <Route path="/manage/opportunities/:id/edit" element={<OpportunityForm />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </ErrorBoundary>
  )
}
