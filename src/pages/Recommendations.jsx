import { useState, useEffect } from "react"
import { auth, db } from "../firebase/config"
import { collection, getDocs, orderBy, query } from "firebase/firestore"
import { generateRecommendations, parseRecommendations } from "../gemini"
import { useNavigate } from "react-router-dom"
import "./Recommendations.css"

// ── Internal course topics to recommend (links to EduAdapt lessons) ──────────
const courseTopics = {
  "Intro to Programming": {
    id: 1,
    topics: [
      "Variables & Data Types",
      "Conditionals (if/else)",
      "Loops (for & while)",
      "Functions",
      "Object-Oriented Programming",
      "Error Handling",
    ],
  },
  "Data Structures": {
    id: 2,
    topics: [
      "Arrays",
      "Linked Lists",
      "Stacks",
      "Queues",
      "Trees",
      "Hash Tables",
    ],
  },
  "Algorithms & Complexity": {
    id: 3,
    topics: [
      "Big O Notation",
      "Sorting Algorithms",
      "Searching Algorithms",
      "Recursion",
      "Dynamic Programming",
      "Greedy Algorithms",
    ],
  },
  "Cloud Computing": {
    id: 4,
    topics: [
      "What is Cloud Computing",
      "IaaS, PaaS, and SaaS",
      "Virtualization",
      "Containers and Docker",
      "Cloud Security Basics",
      "Serverless Computing",
    ],
  },
  "Introduction to UML": {
    id: 5,
    topics: [
      "What is UML?",
      "Class Diagrams",
      "Use Case Diagrams",
      "Sequence Diagrams",
      "Activity Diagrams",
      "UML Relationships",
    ],
  },
  "Web Development": {
    id: 6,
    topics: [
      "Introduction to HTML",
      "CSS Flexbox",
      "JavaScript Basics",
      "DOM Manipulation",
      "Introduction to React",
      "Responsive Web Design",
    ],
  },
}

const courseColors = {
  "Intro to Programming":    "#2563EB",
  "Data Structures":         "#7C3AED",
  "Algorithms & Complexity": "#0891B2",
  "Cloud Computing":         "#059669",
  "Introduction to UML":     "#D97706",
  "Web Development":         "#DB2777",
}

function getPaceLabel(pct) {
  if (pct === null) return { label: "Not Attempted", color: "#94A3B8", bg: "#F1F5F9" }
  if (pct >= 85)   return { label: "Excellent",     color: "#22C55E", bg: "#F0FDF4" }
  if (pct >= 70)   return { label: "Good",          color: "#3B82F6", bg: "#EFF6FF" }
  if (pct >= 55)   return { label: "Average",       color: "#F59E0B", bg: "#FFFBEB" }
  return                  { label: "Needs Review",  color: "#EF4444", bg: "#FEF2F2" }
}

function getTopicsToStudy(pct) {
  if (pct === null) return 5
  if (pct < 55)    return 4
  if (pct < 70)    return 2
  return 1
}

function Recommendations() {
  const navigate = useNavigate()
  const [userName, setUserName]   = useState("Student")
  const [quizResults, setQuizResults] = useState([])
  const [aiMessage, setAiMessage] = useState("")
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError]     = useState("")
  const [showAi, setShowAi]       = useState(false)

  useEffect(() => {
    async function loadData() {
      const user = auth.currentUser
      if (user) {
        const name = user.displayName || user.email?.split("@")[0] || "Student"
        setUserName(name.split(" ")[0])
        try {
          const q    = query(collection(db, "users", user.uid, "quizResults"), orderBy("completedAt", "desc"))
          const snap = await getDocs(q)
          if (!snap.empty) { setQuizResults(snap.docs.map(d => ({ id: d.id, ...d.data() }))); return }
        } catch (e) { console.error(e) }
      }
      const stored = JSON.parse(localStorage.getItem("quizResults") || "[]")
      setQuizResults(stored)
    }
    loadData()
  }, [])

  const courseMap = {}
  quizResults.forEach(r => {
    if (!courseMap[r.course] || r.percentage > courseMap[r.course].percentage)
      courseMap[r.course] = r
  })

  const allCourses   = Object.keys(courseTopics).map(course => ({
    course,
    courseId: courseTopics[course].id,
    percentage: courseMap[course]?.percentage ?? null,
    color: courseColors[course],
  }))
  const attempted    = allCourses.filter(c => c.percentage !== null)
  const notAttempted = allCourses.filter(c => c.percentage === null)
  const weakCourses  = allCourses.filter(c => c.percentage !== null && c.percentage < 70)
  const strongCourses= allCourses.filter(c => c.percentage !== null && c.percentage >= 70)

  async function handleAiAdvice() {
    if (attempted.length === 0) { setAiError("Take at least one quiz first so AI can analyse your performance."); return }
    setAiError(""); setAiLoading(true); setShowAi(true)
    try {
      const raw    = await generateRecommendations(userName, attempted.map(c => ({
        course: c.course, percentage: c.percentage,
        score: courseMap[c.course]?.score || 0, total: courseMap[c.course]?.total || 20,
      })))
      setAiMessage(parseRecommendations(raw))
    } catch {
      setAiError("Could not connect to AI. Please check your internet and try again.")
      setShowAi(false)
    } finally { setAiLoading(false) }
  }

  return (
    <div className="rec-page">

      {/* ── Page header ── */}
      <div className="rec-page-header">
        <div>
          <p className="rec-header-sub">Personalised for {userName}</p>
          <h2 className="rec-header-title">AI Recommendations</h2>
        </div>
        <div className="rec-header-actions">
          <button className="rec-chat-pill" onClick={() => navigate("/chat")}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
            </svg>
            Chat with AI Tutor
          </button>
        </div>
      </div>

      {/* ── Desktop 2-column layout ── */}
      <div className="rec-layout">

        {/* ════ LEFT COLUMN ════ */}
        <div className="rec-left-col">

          {/* Learning Pace Card */}
          <div className="rec-pace-card">
            <div className="rec-pace-card-header">
              <div className="rec-pace-card-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                  <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>
                </svg>
              </div>
              <div>
                <p className="rec-pace-title">Your Learning Pace</p>
                <p className="rec-pace-sub">Best score per course</p>
              </div>
            </div>

            <div className="rec-pace-list">
              {allCourses.map(c => {
                const pace = getPaceLabel(c.percentage)
                return (
                  <div key={c.course} className="rec-pace-row">
                    <div className="rec-pace-row-top">
                      <div className="rec-pace-dot" style={{ background: c.color }} />
                      <span className="rec-pace-course">{c.course}</span>
                      <span className="rec-pace-badge" style={{ color: pace.color, background: pace.bg }}>
                        {pace.label}
                      </span>
                    </div>
                    <div className="rec-pace-bar-row">
                      <div className="rec-pace-bar-wrap">
                        <div className="rec-pace-bar" style={{ width: `${c.percentage ?? 0}%`, background: c.color }} />
                      </div>
                      <span className="rec-pace-pct" style={{ color: c.percentage !== null ? c.color : "var(--text-light)" }}>
                        {c.percentage !== null ? `${c.percentage}%` : "—"}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Not attempted */}
          {notAttempted.length > 0 && quizResults.length > 0 && (
            <div className="rec-not-attempted">
              <p className="rec-na-label">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
                Not Yet Attempted
              </p>
              {notAttempted.map(c => (
                <div key={c.course} className="rec-na-row">
                  <div className="rec-na-dot" style={{ background: c.color }} />
                  <span className="rec-na-name">{c.course}</span>
                  <button className="rec-na-btn" onClick={() => navigate("/quiz")}>Take Quiz</button>
                </div>
              ))}
            </div>
          )}

          {/* Quick stats */}
          {attempted.length > 0 && (
            <div className="rec-quick-stats">
              <div className="rec-qs-item">
                <span className="rec-qs-val" style={{ color: "#2563EB" }}>{attempted.length}</span>
                <span className="rec-qs-lbl">Courses Attempted</span>
              </div>
              <div className="rec-qs-divider" />
              <div className="rec-qs-item">
                <span className="rec-qs-val" style={{ color: "#059669" }}>
                  {Math.round(attempted.reduce((s, c) => s + c.percentage, 0) / attempted.length)}%
                </span>
                <span className="rec-qs-lbl">Overall Average</span>
              </div>
              <div className="rec-qs-divider" />
              <div className="rec-qs-item">
                <span className="rec-qs-val" style={{ color: "#7C3AED" }}>{strongCourses.length}</span>
                <span className="rec-qs-lbl">Strong Courses</span>
              </div>
            </div>
          )}

        </div>

        {/* ════ RIGHT COLUMN ════ */}
        <div className="rec-right-col">

          {/* Empty state */}
          {quizResults.length === 0 && (
            <div className="rec-empty">
              <div className="rec-empty-icon">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="1.5">
                  <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
                </svg>
              </div>
              <p className="rec-empty-title">No Data Yet</p>
              <p className="rec-empty-sub">Complete a quiz in the Assessment section. Your AI recommendations will appear here based on your performance.</p>
              <button className="rec-go-quiz-btn" onClick={() => navigate("/quiz")}>Go to Assessment →</button>
            </div>
          )}

          {/* Study These First */}
          {weakCourses.length > 0 && (
            <div className="rec-section-block">
              <div className="rec-section-heading">
                <div className="rec-section-icon red">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
                    <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
                  </svg>
                </div>
                <div>
                  <p className="rec-section-title">Study These First</p>
                  <p className="rec-section-sub">Your scores show you need to review these topics</p>
                </div>
              </div>
              <div className="rec-blocks-grid">
                {weakCourses.map(c => {
                  const count  = getTopicsToStudy(c.percentage)
                  const topics = (courseTopics[c.course]?.topics || []).slice(0, count)
                  const pace   = getPaceLabel(c.percentage)
                  const cId    = courseTopics[c.course]?.id
                  return (
                    <div key={c.course} className="rec-course-block">
                      <div className="rec-course-block-header" style={{ borderLeftColor: c.color }}>
                        <span className="rec-course-block-name" style={{ color: c.color }}>{c.course}</span>
                        <span className="rec-course-block-score" style={{ color: pace.color, background: pace.bg }}>
                          {c.percentage}% — {pace.label}
                        </span>
                      </div>
                      {topics.map((topic, i) => (
                        <button
                          key={i}
                          className="rec-topic-link"
                          onClick={() => navigate("/study", { state: { courseId: cId, topic, from: "/recommendations" } })}
                        >
                          <div className="rec-topic-num" style={{ color: c.color, background: c.color + "15" }}>{i + 1}</div>
                          <span className="rec-topic-title">{topic}</span>
                          <div className="rec-topic-open">
                            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
                            </svg>
                            Study
                          </div>
                        </button>
                      ))}
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Keep It Up */}
          {strongCourses.length > 0 && (
            <div className="rec-section-block">
              <div className="rec-section-heading">
                <div className="rec-section-icon green">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                </div>
                <div>
                  <p className="rec-section-title">Keep It Up</p>
                  <p className="rec-section-sub">You are doing well — explore advanced topics next</p>
                </div>
              </div>
              <div className="rec-blocks-grid">
                {strongCourses.map(c => {
                  const allTopics = courseTopics[c.course]?.topics || []
                  const topics    = allTopics.slice(-3)
                  const cId       = courseTopics[c.course]?.id
                  return (
                    <div key={c.course} className="rec-course-block">
                      <div className="rec-course-block-header" style={{ borderLeftColor: c.color }}>
                        <span className="rec-course-block-name" style={{ color: c.color }}>{c.course}</span>
                        <span className="rec-course-block-score" style={{ color: "#22C55E", background: "#F0FDF4" }}>
                          {c.percentage}% — Strong
                        </span>
                      </div>
                      {topics.map((topic, i) => (
                        <button
                          key={i}
                          className="rec-topic-link"
                          onClick={() => navigate("/study", { state: { courseId: cId, topic, from: "/recommendations" } })}
                        >
                          <div className="rec-topic-num" style={{ color: c.color, background: c.color + "15" }}>{i + 1}</div>
                          <span className="rec-topic-title">{topic}</span>
                          <div className="rec-topic-open">
                            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
                            </svg>
                            Study
                          </div>
                        </button>
                      ))}
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* AI Plan button */}
          {quizResults.length > 0 && !showAi && (
            <button className="rec-ai-btn" onClick={handleAiAdvice} disabled={aiLoading}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
              </svg>
              Get AI Personalised Study Plan
            </button>
          )}

          {aiError && <p className="rec-error">{aiError}</p>}

          {/* AI Loading */}
          {aiLoading && (
            <div className="rec-ai-loading">
              <div className="rec-ai-pulse">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5">
                  <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
                </svg>
              </div>
              <div>
                <p className="rec-ai-loading-title">AI is building your study plan…</p>
                <p className="rec-ai-loading-sub">Analysing your quiz performance across all courses</p>
              </div>
            </div>
          )}

          {/* AI Output */}
          {showAi && aiMessage && !aiLoading && (
            <div className="rec-ai-result">
              <div className="rec-ai-result-header">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                  <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
                </svg>
                <span>AI Personalised Study Plan for {userName}</span>
              </div>
              <div className="rec-ai-blocks">
                {aiMessage.strengths && (
                  <div className="rec-ai-block green">
                    <p className="rec-ai-block-title">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                      Your Strengths
                    </p>
                    <p className="rec-ai-block-text">{aiMessage.strengths}</p>
                  </div>
                )}
                {aiMessage.areasToImprove && (
                  <div className="rec-ai-block orange">
                    <p className="rec-ai-block-title">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="2.5"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                      Areas to Improve
                    </p>
                    <p className="rec-ai-block-text">{aiMessage.areasToImprove}</p>
                  </div>
                )}
                {aiMessage.studyPlan?.length > 0 && (
                  <div className="rec-ai-block blue">
                    <p className="rec-ai-block-title">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#3B82F6" strokeWidth="2.5"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                      Weekly Study Plan
                    </p>
                    {aiMessage.studyPlan.map((item, i) => (
                      <p key={i} className="rec-ai-plan-item">
                        <span className="rec-ai-plan-dot" />
                        {item}
                      </p>
                    ))}
                  </div>
                )}
                {aiMessage.motivationalNote && (
                  <div className="rec-ai-mote">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#7C3AED" strokeWidth="2">
                      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                    </svg>
                    <p>"{aiMessage.motivationalNote}"</p>
                  </div>
                )}
              </div>
              <button className="rec-refresh-btn" onClick={handleAiAdvice}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
                </svg>
                Regenerate Plan
              </button>
            </div>
          )}

        </div>
        {/* end right col */}
      </div>
      {/* end layout */}

    </div>
  )
}

export default Recommendations
