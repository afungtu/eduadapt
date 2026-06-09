import { BrowserRouter, Routes, Route } from "react-router-dom"
import Layout from "./components/Layout"
import Welcome from "./pages/Welcome"
import Login from "./pages/Login"
import Register from "./pages/Register"
import Dashboard from "./pages/Dashboard"
import LearningContent from "./pages/LearningContent"
import Quiz from "./pages/Quiz"
import ProgressReport from "./pages/ProgressReport"
import Recommendations from "./pages/Recommendations"
import Chat from "./pages/Chat"
import StudyLesson from "./pages/StudyLesson"

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Auth pages — no layout */}
        <Route path="/" element={<Welcome />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Student pages — with sidebar/bottom nav */}
        <Route path="/dashboard" element={<Layout><Dashboard /></Layout>} />
        <Route path="/learn" element={<Layout><LearningContent /></Layout>} />
        <Route path="/quiz" element={<Layout><Quiz /></Layout>} />
        <Route path="/progress" element={<Layout><ProgressReport /></Layout>} />
        <Route path="/recommendations" element={<Layout><Recommendations /></Layout>} />

        {/* Study lesson — from Recommendations (with sidebar) */}
        <Route path="/study" element={<Layout><StudyLesson /></Layout>} />

        {/* Chat — full screen, no nav */}
        <Route path="/chat" element={<Chat />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
