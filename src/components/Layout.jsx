import { useNavigate, useLocation } from "react-router-dom"
import { useEffect, useState } from "react"
import { signOut } from "firebase/auth"
import { auth } from "../firebase/config"
import "./Layout.css"

function Layout({ children }) {
  const navigate  = useNavigate()
  const location  = useLocation()
  const [userInfo, setUserInfo] = useState({ name: "Student", email: "", initials: "ST" })

  useEffect(() => {
    async function loadUser() {
      const user = auth.currentUser
      if (!user) return
      const raw      = user.displayName || user.email?.split("@")[0] || "Student"
      const parts    = raw.trim().split(" ")
      const initials = parts.length >= 2
        ? (parts[0][0] + parts[1][0]).toUpperCase()
        : raw.slice(0, 2).toUpperCase()
      setUserInfo({ name: raw, email: user.email || "", initials })
    }
    loadUser()
  }, [])

  const navItems = [
    {
      path: "/dashboard",
      label: "Dashboard",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <rect x="3" y="3" width="7" height="7" rx="1.5"/>
          <rect x="14" y="3" width="7" height="7" rx="1.5"/>
          <rect x="3" y="14" width="7" height="7" rx="1.5"/>
          <rect x="14" y="14" width="7" height="7" rx="1.5"/>
        </svg>
      ),
    },
    {
      path: "/learn",
      label: "Learning Content",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
        </svg>
      ),
    },
    {
      path: "/progress",
      label: "Progress",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="18" y1="20" x2="18" y2="10"/>
          <line x1="12" y1="20" x2="12" y2="4"/>
          <line x1="6"  y1="20" x2="6"  y2="14"/>
        </svg>
      ),
    },
    {
      path: "/recommendations",
      label: "Recommendations",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 18h6"/>
          <path d="M10 22h4"/>
          <path d="M12 2a7 7 0 0 1 7 7c0 2.5-1.3 4.7-3.3 6H8.3C6.3 13.7 5 11.5 5 9a7 7 0 0 1 7-7z"/>
        </svg>
      ),
    },
  ]

  const handleLogout = async () => {
    try { await signOut(auth) } catch { /* ignore */ }
    navigate("/login")
  }

  return (
    <div className="layout">

      {/* ── Sidebar — desktop ── */}
      <aside className="sidebar">

        {/* Brand */}
        <div className="sidebar-brand">
          <div className="sidebar-logo">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 10v6M2 10l10-5 10 5-10 5z"/>
              <path d="M6 12v5c3 3 9 3 12 0v-5"/>
            </svg>
          </div>
          <div>
            <span className="sidebar-brand-name">EduAdapt</span>
            <span className="sidebar-brand-tag">AI Learning</span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          <p className="sidebar-nav-section">MAIN MENU</p>
          {navItems.map((item) => {
            const active = location.pathname === item.path
            return (
              <button
                key={item.path}
                className={"sidebar-nav-item" + (active ? " active" : "")}
                onClick={() => navigate(item.path)}
              >
                <span className="sidebar-nav-icon">{item.icon}</span>
                <span className="sidebar-nav-label">{item.label}</span>
                {active && <span className="sidebar-active-pip" />}
              </button>
            )
          })}
        </nav>

        <div className="sidebar-spacer" />

        {/* User profile + logout */}
        <div className="sidebar-user">
          <div className="sidebar-user-avatar">{userInfo.initials}</div>
          <div className="sidebar-user-info">
            <p className="sidebar-user-name">{userInfo.name}</p>
            <p className="sidebar-user-email">{userInfo.email}</p>
          </div>
          <button className="sidebar-logout-btn" onClick={handleLogout} title="Log out">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
          </button>
        </div>

      </aside>

      {/* ── Page content ── */}
      <main className="page-content">
        {children}
      </main>

      {/* ── Bottom nav — mobile ── */}
      <nav className="bottom-nav">
        {navItems.map((item) => {
          const active = location.pathname === item.path
          return (
            <button
              key={item.path}
              className={"nav-btn" + (active ? " active" : "")}
              onClick={() => navigate(item.path)}
            >
              <span className="nav-btn-icon">{item.icon}</span>
              <span className="nav-btn-label">{item.label}</span>
              {active && <span className="nav-btn-pip" />}
            </button>
          )
        })}
      </nav>

    </div>
  )
}

export default Layout
