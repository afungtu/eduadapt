import { useState, useEffect } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { generateLesson, parseLesson } from "../gemini"
import "./StudyLesson.css"

const courseColors = {
  1: "#2563EB",
  2: "#7C3AED",
  3: "#0891B2",
  4: "#059669",
  5: "#D97706",
  6: "#DB2777",
}

const courseNames = {
  1: "Intro to Programming",
  2: "Data Structures",
  3: "Algorithms & Complexity",
  4: "Cloud Computing",
  5: "Introduction to UML",
  6: "Web Development",
}

function StudyLesson() {
  const location = useLocation()
  const navigate  = useNavigate()
  const { courseId, topic, from } = location.state || {}

  const color      = courseColors[courseId] || "#2563EB"
  const courseName = courseNames[courseId]  || "Course"

  const [lesson,  setLesson]  = useState(null)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState("")

  useEffect(() => {
    if (!courseId || !topic) { navigate("/recommendations"); return }
    let cancelled = false
    setLoading(true); setError(""); setLesson(null)

    async function load() {
      try {
        const raw    = await generateLesson(courseName, topic)
        const parsed = parseLesson(raw)
        if (!cancelled) {
          if (parsed.introduction) setLesson(parsed)
          else setError("AI returned an unexpected response. Please try again.")
        }
      } catch (err) {
        if (!cancelled) setError(`Could not load lesson: ${err.message}`)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [courseId, topic])

  const goBack = () => navigate(from || "/recommendations")

  return (
    <div className="sl-page">

      {/* ── Top bar ── */}
      <div className="sl-topbar" style={{ borderBottomColor: color + "30" }}>
        <button className="sl-back-btn" onClick={goBack}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
          Back to Recommendations
        </button>
        <div className="sl-topbar-badge" style={{ background: color + "15", color }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
          </svg>
          Recommended for you
        </div>
      </div>

      {/* ── Lesson title ── */}
      <div className="sl-title-bar" style={{ borderLeftColor: color }}>
        <div className="sl-course-tag" style={{ color, background: color + "12" }}>{courseName}</div>
        <h1 className="sl-title">{topic}</h1>
      </div>

      {/* ── Loading ── */}
      {loading && (
        <div className="sl-loading">
          <div className="sl-spinner" style={{ borderTopColor: color }} />
          <p>Generating lesson on <strong>{topic}</strong>…</p>
          <p className="sl-loading-sub">AI is writing a personalised lesson for you</p>
        </div>
      )}

      {/* ── Error ── */}
      {!loading && error && (
        <div className="sl-error">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          <span>{error}</span>
          <button className="sl-retry-btn" style={{ background: color }} onClick={() => window.location.reload()}>
            Try Again
          </button>
        </div>
      )}

      {/* ── Lesson content ── */}
      {!loading && lesson && (
        <div className="sl-body">

          {/* Key Points */}
          {lesson.keyPoints?.length > 0 && (
            <div className="sl-objectives" style={{ borderColor: color + "40", background: color + "06" }}>
              <p className="sl-objectives-title" style={{ color }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="9 11 12 14 22 4"/>
                  <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
                </svg>
                Learning Objectives
              </p>
              <ul className="sl-objectives-list">
                {lesson.keyPoints.map((pt, i) => (
                  <li key={i} className="sl-obj-item">
                    <span className="sl-obj-dot" style={{ background: color }} />
                    {pt}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Introduction */}
          {lesson.introduction && (
            <div className="sl-section">
              <h2 className="sl-section-h2" style={{ color }}>
                <span className="sl-section-bar" style={{ background: color }} />
                Introduction
              </h2>
              <p className="sl-text">{lesson.introduction}</p>
            </div>
          )}

          {/* Explanation */}
          {lesson.explanation && (
            <div className="sl-section">
              <h2 className="sl-section-h2" style={{ color }}>
                <span className="sl-section-bar" style={{ background: color }} />
                Explanation
              </h2>
              {lesson.explanation.split("\n\n").map((para, i) => (
                <p key={i} className="sl-text">{para}</p>
              ))}
            </div>
          )}

          {/* Code Example */}
          {lesson.codeExample && lesson.codeExample.toLowerCase() !== "n/a" && (
            <div className="sl-code-wrap">
              <div className="sl-code-header" style={{ background: color }}>
                <div className="sl-code-dots"><span /><span /><span /></div>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                  <polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>
                </svg>
                <span>Code Example</span>
              </div>
              <pre className="sl-code-body">{lesson.codeExample}</pre>
            </div>
          )}

          {/* More Examples */}
          {lesson.moreExamples && (
            <div className="sl-section">
              <h2 className="sl-section-h2" style={{ color }}>
                <span className="sl-section-bar" style={{ background: color }} />
                More Examples
              </h2>
              {lesson.moreExamples.split("\n\n").map((para, i) => {
                const t = para.trim()
                const isCode = t.startsWith("#") || t.startsWith("def ") || t.startsWith("class ") ||
                  t.startsWith("//") || t.startsWith("for ") || t.startsWith("if ") ||
                  t.startsWith("import ") || t.startsWith("<") || t.startsWith("const ") ||
                  t.startsWith("let ") || t.startsWith("function ") || t.startsWith("var ")
                return isCode
                  ? <pre key={i} className="sl-code-body sl-code-inline">{para}</pre>
                  : <p key={i} className="sl-text">{para}</p>
              })}
            </div>
          )}

          {/* Common Mistakes */}
          {lesson.commonMistakes && (
            <div className="sl-mistakes">
              <p className="sl-mistakes-title">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#D97706" strokeWidth="2">
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
                  <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
                </svg>
                Common Mistakes to Avoid
              </p>
              {lesson.commonMistakes.split("\n\n").map((para, i) => (
                <p key={i} className="sl-text">{para}</p>
              ))}
            </div>
          )}

          {/* Did You Know */}
          {lesson.didYouKnow && (
            <div className="sl-fact" style={{ borderColor: color + "50", background: color + "08" }}>
              <p className="sl-fact-label" style={{ color }}>💡 Did You Know?</p>
              <p className="sl-text">{lesson.didYouKnow}</p>
            </div>
          )}

          {/* Summary */}
          {lesson.summary && (
            <div className="sl-summary">
              <p className="sl-summary-title" style={{ color }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                  <polyline points="14 2 14 8 20 8"/>
                </svg>
                Summary
              </p>
              <p className="sl-text">{lesson.summary}</p>
            </div>
          )}

          {/* Back button at bottom */}
          <button className="sl-bottom-back" onClick={goBack} style={{ borderColor: color + "40", color }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="15 18 9 12 15 6"/>
            </svg>
            Back to Recommendations
          </button>

        </div>
      )}
    </div>
  )
}

export default StudyLesson
