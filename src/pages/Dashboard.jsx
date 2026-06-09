import { useEffect, useState } from "react"
import { auth } from "../firebase/config"
import { useNavigate } from "react-router-dom"
import "./Dashboard.css"

function StatCard({ value, label, icon, color, bg }) {
  return (
    <div className="dash-stat-card">
      <div className="dash-stat-banner" style={{ background: color }} />
      <div className="dash-stat-inner">
        <div className="dash-stat-icon" style={{ background: bg, color }}>
          {icon}
        </div>
        <div>
          <p className="dash-stat-value" style={{ color }}>{value}</p>
          <p className="dash-stat-label">{label}</p>
        </div>
      </div>
    </div>
  )
}

function Dashboard() {
  const navigate   = useNavigate()
  const [userName, setUserName] = useState("Student")
  const [stats, setStats] = useState({ quizzes: 0, avgScore: 0, courses: 0, best: 0 })
  const user = auth.currentUser

  useEffect(() => {
    if (user) {
      const name = user.displayName || user.email?.split("@")[0] || "Student"
      setUserName(name.split(" ")[0])
    }
    try {
      const all     = JSON.parse(localStorage.getItem("quizResults") || "[]")
      const mine    = all.filter(r => r.userId === (user?.uid || "anonymous"))
      const quizzes = mine.length
      const avgScore = quizzes > 0
        ? Math.round(mine.reduce((s, r) => s + r.percentage, 0) / quizzes)
        : 0
      const courses = new Set(mine.map(r => r.course)).size
      const best    = quizzes > 0 ? Math.max(...mine.map(r => r.percentage)) : 0
      setStats({ quizzes, avgScore, courses, best })
    } catch { /* ignore */ }
  }, [user])

  const hour = new Date().getHours()
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening"
  const today = new Date().toLocaleDateString("en-GB", {
    weekday: "long", day: "numeric", month: "long", year: "numeric"
  })

  return (
    <div className="dashboard">

      {/* ── Header ── */}
      <div className="dash-header">
        <div>
          <p className="dash-date">{today}</p>
          <h1 className="dash-greeting">{greeting}, {userName} 👋</h1>
          <p className="dash-sub">Ready to learn something new today?</p>
        </div>
        <button className="dash-bell" title="Notifications">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
            <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
          </svg>
        </button>
      </div>

      {/* ── Hero card ── */}
      <div className="level-card">
        <div className="level-card-inner">
          <div>
            <p className="level-card-tag">YOUR LEARNING PLATFORM</p>
            <h2 className="level-card-title">EduAdapt</h2>
            <p className="level-card-sub">AI-powered personalized learning</p>
          </div>
          <div className="level-card-icon">
            <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5">
              <path d="M22 10v6M2 10l10-5 10 5-10 5z"/>
              <path d="M6 12v5c3 3 9 3 12 0v-5"/>
            </svg>
          </div>
        </div>
        <div className="level-card-footer">
          <div className="level-card-stat">
            <span className="level-card-stat-val">{stats.quizzes}</span>
            <span className="level-card-stat-lbl">Quizzes</span>
          </div>
          <div className="level-card-divider" />
          <div className="level-card-stat">
            <span className="level-card-stat-val">{stats.avgScore}%</span>
            <span className="level-card-stat-lbl">Avg Score</span>
          </div>
          <div className="level-card-divider" />
          <div className="level-card-stat">
            <span className="level-card-stat-val">{stats.courses}</span>
            <span className="level-card-stat-lbl">Courses</span>
          </div>
        </div>
      </div>

      {/* ── Stats grid ── */}
      <div className="dash-stats-grid">
        <StatCard
          value={stats.quizzes}
          label="Quizzes Taken"
          color="#7C3AED"
          bg="#EDE9FE"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>}
        />
        <StatCard
          value={stats.avgScore > 0 ? `${stats.avgScore}%` : "—"}
          label="Average Score"
          color="#059669"
          bg="#D1FAE5"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>}
        />
        <StatCard
          value={stats.courses}
          label="Courses Active"
          color="#0891B2"
          bg="#CFFAFE"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>}
        />
        <StatCard
          value={stats.best > 0 ? `${stats.best}%` : "—"}
          label="Best Score"
          color="#D97706"
          bg="#FEF3C7"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>}
        />
      </div>

      {/* ── Progress card ── */}
      <div className="progress-card">
        <div className="progress-card-banner" />
        <div className="progress-card-inner">
          <div className="progress-card-header">
            <div>
              <p className="progress-card-label">Overall Progress</p>
              <p className="progress-card-sub">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
                {stats.courses} of 6 courses started
              </p>
            </div>
            <span className="progress-card-pct">{stats.avgScore}%</span>
          </div>
          <div className="progress-bar-track">
            <div className="progress-bar-fill" style={{ width: `${stats.avgScore}%` }} />
          </div>
          <div className="progress-milestones">
            {[25, 50, 75, 100].map(m => (
              <div key={m} className={"progress-milestone" + (stats.avgScore >= m ? " reached" : "")}>
                <div className="progress-milestone-dot" />
                <span>{m}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Quick actions ── */}
      <div>
        <p className="dash-section-title">Quick Actions</p>
        <div className="action-list">

          <button className="action-item filled" onClick={() => navigate("/learn")}>
            <div className="action-item-strip" style={{ background: "rgba(255,255,255,0.2)" }} />
            <div className="action-item-icon filled-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
              </svg>
            </div>
            <div className="action-item-text">
              <span className="action-item-label">Learning Content</span>
              <span className="action-item-desc">AI-generated W3Schools-style lessons</span>
            </div>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="2.5" style={{marginRight:"18px"}}><polyline points="9 18 15 12 9 6"/></svg>
          </button>

          <button className="action-item outline" onClick={() => navigate("/quiz")}>
            <div className="action-item-strip" style={{ background: "var(--primary)" }} />
            <div className="action-item-icon outline-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2">
                <path d="M9 11l3 3L22 4"/>
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
              </svg>
            </div>
            <div className="action-item-text">
              <span className="action-item-label blue">Take Assessment</span>
              <span className="action-item-desc">20-question course quizzes</span>
            </div>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2.5" style={{marginRight:"18px"}}><polyline points="9 18 15 12 9 6"/></svg>
          </button>

          <button className="action-item outline" onClick={() => navigate("/progress")}>
            <div className="action-item-strip" style={{ background: "#7C3AED" }} />
            <div className="action-item-icon outline-icon" style={{ background: "rgba(124,58,237,0.08)" }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#7C3AED" strokeWidth="2">
                <line x1="18" y1="20" x2="18" y2="10"/>
                <line x1="12" y1="20" x2="12" y2="4"/>
                <line x1="6"  y1="20" x2="6"  y2="14"/>
              </svg>
            </div>
            <div className="action-item-text">
              <span className="action-item-label" style={{ color: "#7C3AED" }}>View Progress</span>
              <span className="action-item-desc">Analytics and performance report</span>
            </div>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#7C3AED" strokeWidth="2.5" style={{marginRight:"18px"}}><polyline points="9 18 15 12 9 6"/></svg>
          </button>

          <button className="action-item outline" onClick={() => navigate("/recommendations")}>
            <div className="action-item-strip" style={{ background: "#059669" }} />
            <div className="action-item-icon outline-icon" style={{ background: "rgba(5,150,105,0.08)" }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#059669" strokeWidth="2">
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
              </svg>
            </div>
            <div className="action-item-text">
              <span className="action-item-label" style={{ color: "#059669" }}>Recommendations</span>
              <span className="action-item-desc">Personalized study plan</span>
            </div>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#059669" strokeWidth="2.5" style={{marginRight:"18px"}}><polyline points="9 18 15 12 9 6"/></svg>
          </button>

        </div>
      </div>

      {/* ── AI tip card ── */}
      <div className="dash-ai-tip">
        <div className="dash-ai-tip-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
          </svg>
        </div>
        <div className="dash-ai-tip-content">
          <p className="dash-ai-tip-title">AI Tutor Available</p>
          <p className="dash-ai-tip-text">Get instant answers to your Squestions — available 24/7.</p>
        </div>
        <button className="dash-ai-tip-btn" onClick={() => navigate("/chat")}>Chat</button>
      </div>

    </div>
  )
}

export default Dashboard
