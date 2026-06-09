import { useNavigate } from "react-router-dom"
import "./Welcome.css"

const features = [
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
      </svg>
    ),
    title: "AI-Generated Lessons",
    desc: "W3Schools-style lessons generated fresh for every topic",
  },
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M9 11l3 3L22 4"/>
        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
      </svg>
    ),
    title: "Smart Assessment",
    desc: "20 AI questions per topic tailored to what you just studied",
  },
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
      </svg>
    ),
    title: "Personalised Study Plan",
    desc: "AI recommends exactly what to study based on your scores",
  },
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <line x1="18" y1="20" x2="18" y2="10"/>
        <line x1="12" y1="20" x2="12" y2="4"/>
        <line x1="6"  y1="20" x2="6"  y2="14"/>
      </svg>
    ),
    title: "Progress Tracking",
    desc: "Track performance across all 6 CS courses over time",
  },
]

function Welcome() {
  const navigate = useNavigate()

  return (
    <div className="wlc-page">

      {/* Decorative blobs */}
      <div className="wlc-blob wlc-blob-1" />
      <div className="wlc-blob wlc-blob-2" />
      <div className="wlc-blob wlc-blob-3" />

      {/* ── Top: Welcome title centered ── */}
      <div className="wlc-top">
        <div className="wlc-badge">
          <span className="wlc-badge-dot" />
          AI-Powered Learning Platform
        </div>
        <h1 className="wlc-main-title">Welcome to EduAdapt</h1>
        <p className="wlc-main-sub">
          Personalised AI learning for Computer Science students.
          Lessons, quizzes, and study plans — all tailored to you.
        </p>
      </div>

      {/* ── Logo centered ── */}
      <div className="wlc-logo-block">
        <div className="wlc-logo-icon">
          <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
            <path d="M22 10v6M2 10l10-5 10 5-10 5z"/>
            <path d="M6 12v5c3 3 9 3 12 0v-5"/>
          </svg>
        </div>
        <span className="wlc-logo-name">EduAdapt</span>
        <p className="wlc-logo-tagline">Learn Smarter, Not Harder.</p>
      </div>

      {/* ── Features grid ── */}
      <div className="wlc-features">
        {features.map((f, i) => (
          <div key={i} className="wlc-feature-item">
            <div className="wlc-feature-icon">{f.icon}</div>
            <div>
              <p className="wlc-feature-title">{f.title}</p>
              <p className="wlc-feature-desc">{f.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* ── Stats ── */}
      <div className="wlc-stats">
        <div className="wlc-stat">
          <span className="wlc-stat-val">6</span>
          <span className="wlc-stat-lbl">Courses</span>
        </div>
        <div className="wlc-stat-div" />
        <div className="wlc-stat">
          <span className="wlc-stat-val">140+</span>
          <span className="wlc-stat-lbl">Topics</span>
        </div>
        <div className="wlc-stat-div" />
        <div className="wlc-stat">
          <span className="wlc-stat-val">AI</span>
          <span className="wlc-stat-lbl">Powered</span>
        </div>
      </div>

      {/* ── CTA ── */}
      <div className="wlc-cta">
        <button className="wlc-btn-primary" onClick={() => navigate("/register")}>
          Get Started — It's Free
        </button>
        <button className="wlc-btn-outline" onClick={() => navigate("/login")}>
          Already have an account? Sign In
        </button>
      </div>

    </div>
  )
}

export default Welcome
