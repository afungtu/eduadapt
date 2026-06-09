import { useEffect, useState } from "react"
import { db, auth } from "../firebase/config"
import { collection, getDocs, orderBy, query } from "firebase/firestore"
import "./ProgressReport.css"

const courseColors = {
  "Intro to Programming": "#2563EB",
  "Data Structures": "#7C3AED",
  "Algorithms & Complexity": "#0891B2",
  "Cloud Computing": "#059669",
  "Introduction to UML": "#D97706",
}

const allCourses = Object.keys(courseColors)

function ProgressReport() {
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchResults() {
      try {
        const user = auth.currentUser
        let firestoreData = []

        // Primary: read from Firestore user subcollection
        if (user) {
          try {
            const q = query(
              collection(db, "users", user.uid, "quizResults"),
              orderBy("completedAt", "desc")
            )
            const snap = await getDocs(q)
            firestoreData = snap.docs.map(d => ({ id: d.id, ...d.data() }))
          } catch (e) {
            console.error("Firestore read failed:", e)
          }
        }

        // Fallback: localStorage if Firestore returned nothing
        if (firestoreData.length === 0) {
          const uid = user?.uid || "anonymous"
          const local = JSON.parse(localStorage.getItem("quizResults") || "[]")
          firestoreData = local.filter(r => r.userId === uid)
          firestoreData.sort((a, b) =>
            new Date(b.completedAt || 0) - new Date(a.completedAt || 0)
          )
        }

        setResults(firestoreData)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchResults()
  }, [])

  // ── Derived stats ──
  const totalAttempts = results.length
  const avgScore = totalAttempts > 0
    ? Math.round(results.reduce((s, r) => s + r.percentage, 0) / totalAttempts)
    : 0
  const bestScore = totalAttempts > 0
    ? Math.max(...results.map(r => r.percentage))
    : 0

  // Per-course: best score
  const courseStats = allCourses.map(course => {
    const attempts = results.filter(r => r.course === course)
    const best = attempts.length > 0 ? Math.max(...attempts.map(r => r.percentage)) : null
    const avg = attempts.length > 0
      ? Math.round(attempts.reduce((s, r) => s + r.percentage, 0) / attempts.length)
      : null
    return { course, attempts: attempts.length, best, avg, color: courseColors[course] }
  })

  const attempted = courseStats.filter(c => c.best !== null)
  const notAttempted = courseStats.filter(c => c.best === null)

  // Recent 6 results
  const recent = results.slice(0, 6)

  function gradeLabel(pct) {
    if (pct >= 85) return { label: "A", color: "#22C55E" }
    if (pct >= 70) return { label: "B", color: "#3B82F6" }
    if (pct >= 55) return { label: "C", color: "#F59E0B" }
    if (pct >= 40) return { label: "D", color: "#F97316" }
    return { label: "F", color: "#EF4444" }
  }

  function formatDate(ts) {
    if (!ts) return ""
    const d = ts.toDate ? ts.toDate() : new Date(ts)
    return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" })
  }

  return (
    <div className="pr-page">

      {/* Header */}
      <div className="pr-header">
        <div>
          <p className="pr-header-sub">Your Learning Journey</p>
          <h2 className="pr-header-title">Analytics</h2>
        </div>
        <div className="pr-header-badge">LIVE</div>
      </div>

      {loading ? (
        <div className="pr-loading">
          <div className="pr-spinner"></div>
          <p>Loading your progress...</p>
        </div>
      ) : totalAttempts === 0 ? (
        /* Empty state */
        <div className="pr-empty">
          <div className="pr-empty-icon">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="1.5">
              <line x1="18" y1="20" x2="18" y2="10"/>
              <line x1="12" y1="20" x2="12" y2="4"/>
              <line x1="6" y1="20" x2="6" y2="14"/>
            </svg>
          </div>
          <p className="pr-empty-title">No quiz results yet</p>
          <p className="pr-empty-sub">Complete a quiz in the Assessment tab to start tracking your progress.</p>
        </div>
      ) : (
        <>
          {/* Overall stats */}
          <div className="pr-stats-row">
            <div className="pr-stat-card">
              <div className="pr-stat-banner" style={{ background: "#2563EB" }} />
              <div className="pr-stat-inner">
                <span className="pr-stat-val" style={{ color: "#2563EB" }}>{totalAttempts}</span>
                <span className="pr-stat-label">Quizzes Taken</span>
              </div>
            </div>
            <div className="pr-stat-card">
              <div className="pr-stat-banner" style={{ background: "#7C3AED" }} />
              <div className="pr-stat-inner">
                <span className="pr-stat-val" style={{ color: "#7C3AED" }}>{avgScore}%</span>
                <span className="pr-stat-label">Average Score</span>
              </div>
            </div>
            <div className="pr-stat-card">
              <div className="pr-stat-banner" style={{ background: "#059669" }} />
              <div className="pr-stat-inner">
                <span className="pr-stat-val" style={{ color: "#059669" }}>{bestScore}%</span>
                <span className="pr-stat-label">Best Score</span>
              </div>
            </div>
          </div>

          {/* Course breakdown */}
          {attempted.length > 0 && (
            <>
              <p className="pr-section-title">Course Performance</p>
              <div className="pr-course-list">
                {attempted.map(c => {
                  const grade = gradeLabel(c.best)
                  return (
                    <div key={c.course} className="pr-course-card">
                      <div className="pr-course-top">
                        <div className="pr-course-dot" style={{ background: c.color }}></div>
                        <p className="pr-course-name">{c.course}</p>
                        <div className="pr-course-grade" style={{ color: grade.color, background: grade.color + "18" }}>
                          {grade.label}
                        </div>
                      </div>
                      <div className="pr-bar-row">
                        <div className="pr-bar-track">
                          <div className="pr-bar-fill" style={{ width: `${c.best}%`, background: c.color }}></div>
                        </div>
                        <span className="pr-bar-pct" style={{ color: c.color }}>{c.best}%</span>
                      </div>
                      <div className="pr-course-meta">
                        <span>Best: {c.best}%</span>
                        <span>Avg: {c.avg}%</span>
                        <span>{c.attempts} attempt{c.attempts !== 1 ? "s" : ""}</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </>
          )}

          {/* Not attempted yet */}
          {notAttempted.length > 0 && (
            <>
              <p className="pr-section-title">Not Attempted Yet</p>
              <div className="pr-not-attempted">
                {notAttempted.map(c => (
                  <div key={c.course} className="pr-na-item">
                    <div className="pr-na-dot" style={{ background: c.color }}></div>
                    <span className="pr-na-name">{c.course}</span>
                    <span className="pr-na-tag">Pending</span>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Recent activity */}
          <p className="pr-section-title">Recent Activity</p>
          <div className="pr-recent-list">
            {recent.map(r => {
              const grade = gradeLabel(r.percentage)
              return (
                <div key={r.id} className="pr-recent-item">
                  <div className="pr-recent-grade" style={{ background: grade.color + "18", color: grade.color }}>
                    {grade.label}
                  </div>
                  <div className="pr-recent-info">
                    <p className="pr-recent-course">{r.course}</p>
                    <p className="pr-recent-date">{formatDate(r.completedAt)}</p>
                  </div>
                  <div className="pr-recent-score">
                    <span className="pr-recent-pct" style={{ color: grade.color }}>{r.percentage}%</span>
                    <span className="pr-recent-raw">{r.score}/{r.total}</span>
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}

export default ProgressReport
