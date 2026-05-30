import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Workouts from './pages/Workouts'
import Schedule from './pages/Schedule'
import Goals from './pages/Goals'
import Body from './pages/Body'
import Nutrition from './pages/Nutrition'
import Profile from './pages/Profile'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="/treningi" element={<Workouts />} />
        <Route path="/harmonogram" element={<Schedule />} />
        <Route path="/cele" element={<Goals />} />
        <Route path="/cialo" element={<Body />} />
        <Route path="/odzywianie" element={<Nutrition />} />
        <Route path="/profil" element={<Profile />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
