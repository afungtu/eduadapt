import { useState, useEffect } from "react"
import { useLocation } from "react-router-dom"
import { generateLesson, parseLesson, generateQuizQuestions, parseQuizQuestions } from "../gemini"
import "./LearningContent.css"

// ── Courses ───────────────────────────────────────────────────────────────────
const courses = [
  {
    id: 1, title: "Intro to Programming", color: "#2563EB",
    description: "Learn the fundamentals of coding from scratch using Python",
    topics: [
      "Variables & Data Types", "Operators & Expressions", "Conditionals (if/else)",
      "Loops (for & while)", "Functions", "Scope & Namespaces",
      "Strings & String Methods", "Lists & Tuples", "Dictionaries", "Sets",
      "Arrays and Lists", "File Input and Output", "Object-Oriented Programming",
      "Classes & Objects", "Inheritance & Polymorphism", "Encapsulation & Abstraction",
      "Error Handling", "Modules and Libraries", "Recursion",
      "List Comprehensions", "Lambda Functions", "Regular Expressions",
      "Debugging Techniques", "Pseudocode and Algorithms",
    ],
  },
  {
    id: 2, title: "Data Structures", color: "#7C3AED",
    description: "Understand how data is organised and stored efficiently",
    topics: [
      "Introduction to Data Structures", "Arrays", "Linked Lists",
      "Doubly Linked Lists", "Circular Linked Lists", "Stacks", "Queues",
      "Circular Queue", "Deque (Double-Ended Queue)", "Trees", "Binary Trees",
      "Binary Search Trees", "AVL Trees", "Heaps (Min & Max)", "Hash Tables",
      "Graphs", "Adjacency Matrix vs List", "Sets and Multisets",
      "Trie", "Segment Tree", "Disjoint Set Union (Union-Find)",
      "Space Complexity Analysis",
    ],
  },
  {
    id: 3, title: "Algorithms & Complexity", color: "#0891B2",
    description: "Master problem-solving techniques and complexity analysis",
    topics: [
      "Big O Notation", "Time and Space Complexity", "Linear Search", "Binary Search",
      "Bubble Sort", "Selection Sort", "Insertion Sort", "Merge Sort", "Quick Sort",
      "Heap Sort", "Counting Sort & Radix Sort", "Recursion", "Divide and Conquer",
      "Dynamic Programming", "Memoization & Tabulation", "Greedy Algorithms",
      "Graph Traversal (BFS & DFS)", "Dijkstra's Algorithm",
      "Bellman-Ford Algorithm", "Backtracking", "Two Pointers Technique",
      "Sliding Window", "Algorithm Design Strategies",
    ],
  },
  {
    id: 4, title: "Cloud Computing", color: "#059669",
    description: "Explore modern cloud platforms, services, and deployment",
    topics: [
      "What is Cloud Computing", "IaaS, PaaS, and SaaS", "Virtualization",
      "Virtual Machines", "Containers and Docker", "Kubernetes",
      "Cloud Storage", "Serverless Computing", "AWS Core Services",
      "Microsoft Azure", "Google Cloud Platform", "Cloud Networking",
      "Load Balancing", "Auto Scaling", "DevOps and CI/CD",
      "Cloud Security Basics", "Identity & Access Management (IAM)",
      "Cloud Cost Management", "Cloud Migration", "Microservices Architecture",
    ],
  },
  {
    id: 5, title: "Introduction to UML", color: "#D97706",
    description: "Learn to design systems using UML diagrams",
    topics: [
      "What is UML?", "UML Diagram Types Overview", "Class Diagrams",
      "Object Diagrams", "Use Case Diagrams", "Sequence Diagrams",
      "Collaboration Diagrams", "State Machine Diagrams", "Activity Diagrams",
      "Component Diagrams", "Deployment Diagrams", "Package Diagrams",
      "UML Relationships", "Multiplicity & Associations",
      "Aggregation vs Composition", "Inheritance in UML",
      "UML Notation Guide", "UML Tools (draw.io, Lucidchart)", "UML Best Practices",
    ],
  },
  {
    id: 6, title: "Web Development", color: "#DB2777",
    description: "Build modern websites and web applications from scratch",
    topics: [
      "Introduction to HTML", "HTML Elements & Tags",
      "HTML Headings, Paragraphs & Text", "HTML Links & Images", "HTML Lists",
      "HTML Tables", "HTML Forms & Input", "HTML5 Semantic Elements",
      "HTML Media (Audio & Video)", "Introduction to CSS",
      "CSS Selectors & Specificity", "CSS Box Model",
      "CSS Colors & Backgrounds", "CSS Typography & Fonts",
      "CSS Flexbox", "CSS Grid", "CSS Animations & Transitions",
      "Responsive Web Design", "CSS Variables",
      "JavaScript Basics", "JavaScript Variables & Data Types",
      "JavaScript Functions & Scope", "JavaScript Arrays & Objects",
      "JavaScript Conditionals & Loops", "DOM Manipulation",
      "JavaScript Events", "JavaScript ES6+ Features",
      "Fetch API & AJAX", "Introduction to React",
      "React Components & Props", "React State & Hooks",
      "Node.js Basics", "Web Accessibility", "Web Deployment",
    ],
  },
]

// ── Knowledge Check Component ─────────────────────────────────────────────────
const LABELS = ["A", "B", "C", "D"]

function KnowledgeCheck({ course, topic, lesson }) {
  const [questions, setQuestions]   = useState([])
  const [loading, setLoading]       = useState(false)
  const [started, setStarted]       = useState(false)
  const [current, setCurrent]       = useState(0)
  const [chosen, setChosen]         = useState(null)
  const [revealed, setRevealed]     = useState(false)
  const [score, setScore]           = useState(0)
  const [finished, setFinished]     = useState(false)
  const [error, setError]           = useState("")

  async function loadQuestions() {
    setLoading(true); setError("")
    try {
      // Build a summary of the lesson for context
      const summary = [
        lesson.introduction,
        lesson.keyPoints?.join(". "),
        lesson.summary,
      ].filter(Boolean).join(" ").slice(0, 800)

      const raw     = await generateQuizQuestions(course.title, topic, summary)
      const parsed  = parseQuizQuestions(raw)
      if (parsed.length === 0) throw new Error("No questions parsed")
      setQuestions(parsed)
      setStarted(true)
      setCurrent(0); setChosen(null); setRevealed(false)
      setScore(0); setFinished(false)
    } catch {
      setError("Could not generate questions. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  function handleChoose(idx) {
    if (revealed) return
    setChosen(idx)
  }

  function handleCheck() {
    if (chosen === null) return
    setRevealed(true)
    if (chosen === questions[current].answer) setScore(s => s + 1)
  }

  function handleNext() {
    if (current + 1 < questions.length) {
      setCurrent(c => c + 1)
      setChosen(null)
      setRevealed(false)
    } else {
      setFinished(true)
    }
  }

  function handleRestart() {
    setCurrent(0); setChosen(null); setRevealed(false)
    setScore(0); setFinished(false)
  }

  const pct = questions.length > 0 ? Math.round((score / questions.length) * 100) : 0

  // ── Start screen ──
  if (!started) {
    return (
      <div className="kc-wrap">
        <div className="kc-header" style={{ borderLeftColor: course.color }}>
          <div className="kc-header-icon" style={{ background: course.color + "18", color: course.color }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 11l3 3L22 4"/>
              <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
            </svg>
          </div>
          <div>
            <h3 className="kc-title">Knowledge Check</h3>
            <p className="kc-subtitle">5 questions generated from this lesson</p>
          </div>
        </div>

        {error && <p className="kc-error">{error}</p>}

        <button
          className="kc-start-btn"
          style={{ background: course.color }}
          onClick={loadQuestions}
          disabled={loading}
        >
          {loading ? (
            <>
              <div className="kc-spinner" />
              Generating questions…
            </>
          ) : (
            <>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                <polygon points="5 3 19 12 5 21 5 3"/>
              </svg>
              Start Knowledge Check
            </>
          )}
        </button>
      </div>
    )
  }

  // ── Finished screen ──
  if (finished) {
    let badge, badgeColor
    if (pct >= 80) { badge = "Excellent!"; badgeColor = "#22C55E" }
    else if (pct >= 60) { badge = "Good Job!"; badgeColor = "#3B82F6" }
    else { badge = "Keep Studying"; badgeColor = "#F59E0B" }

    return (
      <div className="kc-wrap">
        <div className="kc-result">
          <div className="kc-result-ring" style={{ borderColor: badgeColor }}>
            <span className="kc-result-pct" style={{ color: badgeColor }}>{pct}%</span>
            <span className="kc-result-score">{score}/{questions.length}</span>
          </div>
          <p className="kc-result-badge" style={{ color: badgeColor }}>{badge}</p>
          <p className="kc-result-sub">You answered {score} out of {questions.length} questions correctly.</p>
          <div className="kc-result-actions">
            <button className="kc-retry-btn" style={{ background: course.color }} onClick={handleRestart}>
              Try Again
            </button>
            <button className="kc-new-btn" onClick={loadQuestions}>
              New Questions
            </button>
          </div>
        </div>
      </div>
    )
  }

  // ── Active quiz ──
  const q = questions[current]
  const progress = ((current) / questions.length) * 100

  return (
    <div className="kc-wrap">
      <div className="kc-quiz-header">
        <span className="kc-quiz-label" style={{ color: course.color }}>Knowledge Check</span>
        <span className="kc-quiz-count">{current + 1} / {questions.length}</span>
      </div>

      <div className="kc-progress-track">
        <div className="kc-progress-fill" style={{ width: `${progress}%`, background: course.color }} />
      </div>

      <div className="kc-question-card" style={{ borderTopColor: course.color }}>
        <p className="kc-q-num" style={{ color: course.color }}>Question {current + 1}</p>
        <p className="kc-q-text">{q.question}</p>
      </div>

      <div className="kc-options">
        {q.options.map((opt, i) => {
          let cls = "kc-option"
          if (revealed) {
            if (i === q.answer)                  cls += " correct"
            else if (i === chosen && i !== q.answer) cls += " wrong"
          } else if (chosen === i) {
            cls += " selected"
          }
          return (
            <button key={i} className={cls} onClick={() => handleChoose(i)}>
              <span className="kc-opt-label"
                style={
                  !revealed && chosen === i ? { background: course.color, color: "white" } :
                  revealed && i === q.answer ? { background: "#22C55E", color: "white" } :
                  revealed && i === chosen && i !== q.answer ? { background: "#EF4444", color: "white" } :
                  {}
                }
              >
                {LABELS[i]}
              </span>
              <span className="kc-opt-text">{opt}</span>
            </button>
          )
        })}
      </div>

      {/* Explanation after reveal */}
      {revealed && q.explain && (
        <div className="kc-explain" style={{ borderLeftColor: course.color }}>
          <p className="kc-explain-label" style={{ color: course.color }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            Explanation
          </p>
          <p className="kc-explain-text">{q.explain}</p>
        </div>
      )}

      {!revealed ? (
        <button
          className="kc-action-btn"
          style={{ background: chosen !== null ? course.color : "#CBD5E1" }}
          onClick={handleCheck}
          disabled={chosen === null}
        >
          Check Answer
        </button>
      ) : (
        <button className="kc-action-btn" style={{ background: course.color }} onClick={handleNext}>
          {current + 1 < questions.length ? "Next Question →" : "See Results"}
        </button>
      )}
    </div>
  )
}

// ── Lesson Viewer ─────────────────────────────────────────────────────────────
function LessonViewer({ course, topic, allTopics, onBack, onNavigate }) {
  const [lesson, setLesson]   = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState("")

  const topicIndex = allTopics.indexOf(topic)
  const prevTopic  = topicIndex > 0 ? allTopics[topicIndex - 1] : null
  const nextTopic  = topicIndex < allTopics.length - 1 ? allTopics[topicIndex + 1] : null

  useEffect(() => {
    let cancelled = false
    setLoading(true); setError(""); setLesson(null)

    async function load() {
      try {
        const raw    = await generateLesson(course.title, topic)
        const parsed = parseLesson(raw)
        if (!cancelled) {
          if (parsed.introduction) setLesson(parsed)
          else setError("The AI returned an unexpected response. Please try again.")
        }
      } catch (err) {
        console.error("Lesson generation error:", err.message)
        if (!cancelled) setError(`Could not load lesson: ${err.message}`)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [course.title, topic])

  return (
    <div className="lc-lesson-page">

      {/* Breadcrumb */}
      <div className="lc-breadcrumb">
        <button className="lc-breadcrumb-btn" onClick={onBack}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="15 18 9 12 15 6"/></svg>
          {course.title}
        </button>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6"/></svg>
        <span className="lc-breadcrumb-current">{topic}</span>
      </div>

      {/* Title bar */}
      <div className="lc-lesson-title-bar" style={{ borderLeftColor: course.color }}>
        <div className="lc-lesson-num" style={{ background: course.color + "18", color: course.color }}>
          {String(topicIndex + 1).padStart(2, "0")}
        </div>
        <div>
          <h1 className="lc-lesson-h1">{topic}</h1>
          <p className="lc-lesson-course-tag" style={{ color: course.color }}>{course.title}</p>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="lc-lesson-loading">
          <div className="lc-lesson-spinner" style={{ borderTopColor: course.color }} />
          <p>Generating lesson on <strong>{topic}</strong>…</p>
          <p className="lc-lesson-loading-sub">AI is writing a {course.title}-specific lesson for you</p>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="lc-lesson-error">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          <span>{error}</span>
        </div>
      )}

      {/* Lesson content */}
      {!loading && lesson && (
        <div className="lc-lesson-body">

          {/* Learning Objectives */}
          {lesson.keyPoints?.length > 0 && (
            <div className="lc-objectives-box" style={{ borderColor: course.color + "40", background: course.color + "06" }}>
              <p className="lc-objectives-title" style={{ color: course.color }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
                Learning Objectives
              </p>
              <ul className="lc-objectives-list">
                {lesson.keyPoints.map((pt, i) => (
                  <li key={i} className="lc-objectives-item">
                    <span className="lc-obj-bullet" style={{ background: course.color }} />
                    {pt}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Introduction */}
          {lesson.introduction && (
            <div className="lc-section">
              <h2 className="lc-section-h2" style={{ color: course.color }}>
                <span className="lc-section-bar" style={{ background: course.color }} />
                Introduction
              </h2>
              <p className="lc-lesson-text">{lesson.introduction}</p>
            </div>
          )}

          {/* Explanation */}
          {lesson.explanation && (
            <div className="lc-section">
              <h2 className="lc-section-h2" style={{ color: course.color }}>
                <span className="lc-section-bar" style={{ background: course.color }} />
                Detailed Explanation
              </h2>
              {lesson.explanation.split("\n\n").map((para, i) => (
                <p key={i} className="lc-lesson-text">{para}</p>
              ))}
            </div>
          )}

          {/* Code Example */}
          {lesson.codeExample && lesson.codeExample.toLowerCase() !== "n/a" && (
            <div className="lc-code-wrap">
              <div className="lc-code-header" style={{ background: course.color }}>
                <div className="lc-code-dots"><span /><span /><span /></div>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
                <span className="lc-code-label">Code Example</span>
              </div>
              <pre className="lc-code-body">{lesson.codeExample}</pre>
            </div>
          )}

          {/* More Examples */}
          {lesson.moreExamples && (
            <div className="lc-section">
              <h2 className="lc-section-h2" style={{ color: course.color }}>
                <span className="lc-section-bar" style={{ background: course.color }} />
                More Examples &amp; Real-World Use
              </h2>
              {lesson.moreExamples.split("\n\n").map((para, i) => {
                const t = para.trim()
                const isCode = t.startsWith("#") || t.startsWith("def ") || t.startsWith("class ") ||
                  t.startsWith("//") || t.startsWith("for ") || t.startsWith("if ") ||
                  t.startsWith("import ") || t.startsWith("<") || t.startsWith("const ") ||
                  t.startsWith("let ") || t.startsWith("function ") || t.startsWith("var ") ||
                  t.startsWith("$") || t.startsWith("aws ") || t.startsWith("kubectl")
                return isCode
                  ? <pre key={i} className="lc-code-body lc-code-inline">{para}</pre>
                  : <p key={i} className="lc-lesson-text">{para}</p>
              })}
            </div>
          )}

          {/* Common Mistakes */}
          {lesson.commonMistakes && (
            <div className="lc-mistakes-box">
              <p className="lc-mistakes-title">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#D97706" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                Common Mistakes to Avoid
              </p>
              {lesson.commonMistakes.split("\n\n").map((para, i) => (
                <p key={i} className="lc-lesson-text">{para}</p>
              ))}
            </div>
          )}

          {/* Did You Know */}
          {lesson.didYouKnow && (
            <div className="lc-fact-box" style={{ borderColor: course.color + "50", background: course.color + "08" }}>
              <p className="lc-fact-label" style={{ color: course.color }}>💡 Did You Know?</p>
              <p className="lc-lesson-text">{lesson.didYouKnow}</p>
            </div>
          )}

          {/* Summary */}
          {lesson.summary && (
            <div className="lc-summary-box">
              <p className="lc-summary-title" style={{ color: course.color }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                Summary
              </p>
              <p className="lc-lesson-text">{lesson.summary}</p>
            </div>
          )}

          {/* Prev / Next navigation */}
          <div className="lc-lesson-nav">
            {prevTopic ? (
              <button className="lc-nav-btn lc-nav-prev" onClick={() => onNavigate(prevTopic)} style={{ borderColor: course.color + "40" }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={course.color} strokeWidth="2.5"><polyline points="15 18 9 12 15 6"/></svg>
                <div>
                  <p className="lc-nav-dir">Previous</p>
                  <p className="lc-nav-name" style={{ color: course.color }}>{prevTopic}</p>
                </div>
              </button>
            ) : <div />}

            {nextTopic ? (
              <button className="lc-nav-btn lc-nav-next" onClick={() => onNavigate(nextTopic)} style={{ background: course.color }}>
                <div>
                  <p className="lc-nav-dir" style={{ color: "rgba(255,255,255,0.65)" }}>Next</p>
                  <p className="lc-nav-name" style={{ color: "white" }}>{nextTopic}</p>
                </div>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><polyline points="9 18 15 12 9 6"/></svg>
              </button>
            ) : <div />}
          </div>

        </div>
      )}
    </div>
  )
}

// ── Main Component ────────────────────────────────────────────────────────────
function LearningContent() {
  const location = useLocation()

  // Support deep-link from Recommendations: navigate('/learn', { state: { courseId, topic } })
  const deepLink = location.state || {}

  const [stage, setStage]                   = useState(deepLink.courseId && deepLink.topic ? "lesson" : "courses")
  const [selectedCourse, setSelectedCourse] = useState(deepLink.courseId || null)
  const [selectedTopic, setSelectedTopic]   = useState(deepLink.topic || null)
  const [panelOpen, setPanelOpen]           = useState(false)

  const course = courses.find(c => c.id === selectedCourse)

  if (stage === "lesson" && course && selectedTopic) {
    return (
      <div className="lc-w3-shell">

        {/* ── Left topic panel ── */}
        <aside className={"lc-left-panel" + (panelOpen ? " open" : "")}>
          <div className="lc-left-header">
            <button className="lc-left-back" onClick={() => { setStage("courses"); setPanelOpen(false) }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="15 18 9 12 15 6"/></svg>
              All Courses
            </button>
            <h3 className="lc-left-course-title" style={{ color: course.color }}>{course.title}</h3>
            <p className="lc-left-topic-count">{course.topics.length} topics</p>
          </div>
          <div className="lc-left-list">
            {course.topics.map((t, i) => {
              const active = t === selectedTopic
              return (
                <button
                  key={i}
                  className={"lc-left-topic-btn" + (active ? " active" : "")}
                  onClick={() => { setSelectedTopic(t); setPanelOpen(false) }}
                  style={active ? { borderLeftColor: course.color, color: course.color, background: course.color + "0D" } : {}}
                >
                  <span className="lc-left-num" style={active ? { color: course.color } : {}}>{String(i + 1).padStart(2, "0")}</span>
                  <span className="lc-left-name">{t}</span>
                  {active && (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ flexShrink: 0, marginLeft: "auto" }}>
                      <polyline points="9 18 15 12 9 6"/>
                    </svg>
                  )}
                </button>
              )
            })}
          </div>
        </aside>

        {panelOpen && <div className="lc-panel-overlay" onClick={() => setPanelOpen(false)} />}

        {/* ── Main content ── */}
        <div className="lc-main-area">
          <button className="lc-panel-toggle" onClick={() => setPanelOpen(p => !p)} style={{ background: course.color }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
              <line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/>
            </svg>
            Topics
          </button>
          <LessonViewer
            course={course}
            topic={selectedTopic}
            allTopics={course.topics}
            onBack={() => setStage("courses")}
            onNavigate={(t) => setSelectedTopic(t)}
          />
        </div>
      </div>
    )
  }

  return (
    <div className="lc-page">
      <div className="lc-header">
        <div>
          <p className="lc-header-sub">Explore &amp; Learn</p>
          <h2 className="lc-header-title">{course ? course.title : "Library"}</h2>
        </div>
        {course && (
          <button className="lc-back-btn" onClick={() => { setSelectedCourse(null); setStage("courses") }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="15 18 9 12 15 6"/></svg>
            Back
          </button>
        )}
      </div>

      {stage === "courses" && (
        <>
          {/* Stats bar */}
          <div className="lc-stats-bar">
            <div className="lc-stat-pill">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
              <span><strong>{courses.length}</strong> Courses</span>
            </div>
            <div className="lc-stat-pill">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              <span><strong>{courses.reduce((s, c) => s + c.topics.length, 0)}</strong> Topics</span>
            </div>
            <div className="lc-stat-pill">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
              <span>AI-Generated Lessons</span>
            </div>
          </div>

          <div className="lc-course-grid">
            {courses.map((c, i) => (
              <button key={c.id} className="lc-course-card" onClick={() => { setSelectedCourse(c.id); setStage("topics") }}>
                {/* Colored top banner */}
                <div className="lc-card-banner" style={{ background: `linear-gradient(135deg, ${c.color}ee, ${c.color}99)` }}>
                  <span className="lc-card-num" style={{ background: "rgba(255,255,255,0.2)" }}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="lc-card-banner-icon">
                    <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5">
                      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
                    </svg>
                  </div>
                </div>

                {/* Card body */}
                <div className="lc-card-body">
                  <p className="lc-card-title">{c.title}</p>
                  <p className="lc-card-desc">{c.description}</p>
                  <div className="lc-card-footer">
                    <span className="lc-card-count" style={{ color: c.color, background: c.color + "12" }}>
                      {c.topics.length} topics
                    </span>
                    <span className="lc-card-cta" style={{ color: c.color }}>
                      Start learning
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6"/></svg>
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </>
      )}

      {stage === "topics" && course && (
        <>
          <div className="lc-course-banner" style={{ background: `linear-gradient(130deg, ${course.color}ee, ${course.color})` }}>
            <p className="lc-banner-label">Course</p>
            <p className="lc-banner-title">{course.title}</p>
            <p className="lc-banner-desc">{course.description}</p>
            <p className="lc-banner-count">{course.topics.length} topics — AI lessons + Knowledge Check quiz</p>
          </div>
          <p className="lc-topics-label">Topics — click any topic to start learning</p>
          <div className="lc-topic-list">
            {course.topics.map((topic, i) => (
              <button key={i} className="lc-topic-item" onClick={() => { setSelectedTopic(topic); setStage("lesson") }}>
                <div className="lc-topic-num" style={{ background: course.color + "18", color: course.color }}>{String(i + 1).padStart(2, "0")}</div>
                <span className="lc-topic-title">{topic}</span>
                <div className="lc-topic-open" style={{ color: course.color, background: course.color + "12" }}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6"/></svg>
                  Read
                </div>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

export default LearningContent
