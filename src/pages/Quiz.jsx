import { useState } from "react"
import { db, auth } from "../firebase/config"
import { collection, addDoc, serverTimestamp } from "firebase/firestore"
import { generateQuizQuestions, parseQuizQuestions } from "../gemini"
import "./Quiz.css"

// ── Shared course + topic data ────────────────────────────────────────────────
const courses = [
  {
    id: 1, title: "Intro to Programming", color: "#2563EB",
    description: "Variables, loops, functions, OOP and more",
    topics: [
      "Variables & Data Types", "Operators & Expressions", "Conditionals (if/else)",
      "Loops (for & while)", "Functions", "Strings & String Methods",
      "Lists & Tuples", "Dictionaries", "Object-Oriented Programming",
      "Classes & Objects", "Inheritance & Polymorphism", "Error Handling",
      "Modules and Libraries", "Recursion", "File Input and Output",
      "List Comprehensions", "Lambda Functions", "Debugging Techniques",
    ],
  },
  {
    id: 2, title: "Data Structures", color: "#7C3AED",
    description: "Arrays, linked lists, trees, graphs and more",
    topics: [
      "Arrays", "Linked Lists", "Doubly Linked Lists", "Stacks", "Queues",
      "Circular Queue", "Trees", "Binary Trees", "Binary Search Trees",
      "Heaps (Min & Max)", "Hash Tables", "Graphs", "Trie",
      "Sets and Multisets", "Space Complexity Analysis",
    ],
  },
  {
    id: 3, title: "Algorithms & Complexity", color: "#0891B2",
    description: "Sorting, searching, Big O and problem solving",
    topics: [
      "Big O Notation", "Time and Space Complexity", "Linear Search",
      "Binary Search", "Bubble Sort", "Selection Sort", "Insertion Sort",
      "Merge Sort", "Quick Sort", "Recursion", "Divide and Conquer",
      "Dynamic Programming", "Greedy Algorithms",
      "Graph Traversal (BFS & DFS)", "Dijkstra's Algorithm",
    ],
  },
  {
    id: 4, title: "Cloud Computing", color: "#059669",
    description: "Cloud platforms, services and deployment",
    topics: [
      "What is Cloud Computing", "IaaS, PaaS, and SaaS", "Virtualization",
      "Virtual Machines", "Containers and Docker", "Kubernetes",
      "Cloud Storage", "Serverless Computing", "AWS Core Services",
      "Microsoft Azure", "Google Cloud Platform", "Cloud Networking",
      "Load Balancing", "DevOps and CI/CD", "Cloud Security Basics",
    ],
  },
  {
    id: 5, title: "Introduction to UML", color: "#D97706",
    description: "Class, use case, sequence and activity diagrams",
    topics: [
      "What is UML?", "Class Diagrams", "Object Diagrams",
      "Use Case Diagrams", "Sequence Diagrams", "Activity Diagrams",
      "State Machine Diagrams", "Component Diagrams", "Deployment Diagrams",
      "UML Relationships", "Aggregation vs Composition",
      "Multiplicity & Associations", "UML Best Practices",
    ],
  },
  {
    id: 6, title: "Web Development", color: "#DB2777",
    description: "HTML, CSS, JavaScript, React and more",
    topics: [
      "Introduction to HTML", "HTML Forms & Input", "HTML5 Semantic Elements",
      "Introduction to CSS", "CSS Flexbox", "CSS Grid",
      "Responsive Web Design", "JavaScript Basics",
      "JavaScript Functions & Scope", "JavaScript Arrays & Objects",
      "DOM Manipulation", "JavaScript Events", "JavaScript ES6+ Features",
      "Fetch API & AJAX", "Introduction to React",
    ],
  },
]

const LABELS = ["A", "B", "C", "D"]

// ── Main Quiz Component ───────────────────────────────────────────────────────
function Quiz() {
  const [stage, setStage]               = useState("select")      // select | topics | generating | quiz | result
  const [selectedCourse, setSelectedCourse] = useState(null)
  const [selectedTopic, setSelectedTopic]   = useState(null)
  const [questions, setQuestions]       = useState([])
  const [current, setCurrent]           = useState(0)
  const [chosen, setChosen]             = useState(null)
  const [answers, setAnswers]           = useState([])
  const [revealed, setRevealed]         = useState(false)
  const [genError, setGenError]         = useState("")

  const course = courses.find(c => c.id === selectedCourse)

  // ── Generate questions ──
  async function handleStartQuiz(topic) {
    setSelectedTopic(topic)
    setStage("generating")
    setGenError("")
    try {
      const raw     = await generateQuizQuestions(course.title, topic, 20)
      const parsed  = parseQuizQuestions(raw)
      if (parsed.length < 3) throw new Error("Not enough questions generated")
      setQuestions(parsed)
      setCurrent(0); setChosen(null); setAnswers([]); setRevealed(false)
      setStage("quiz")
    } catch (err) {
      console.error("Quiz generation error:", err)
      setGenError(`Could not generate questions: ${err.message}. Please try again.`)
      setStage("topics")
    }
  }

  // ── Quiz actions ──
  function handleChoose(idx) {
    if (revealed) return
    setChosen(idx)
  }

  function handleCheck() {
    if (chosen === null) return
    setRevealed(true)
  }

  async function handleNext() {
    const newAnswers = [...answers, { chosen, correct: questions[current].answer }]
    if (current + 1 < questions.length) {
      setAnswers(newAnswers)
      setCurrent(c => c + 1)
      setChosen(null)
      setRevealed(false)
    } else {
      const score      = newAnswers.filter(a => a.chosen === a.correct).length
      const total      = questions.length
      const percentage = Math.round((score / total) * 100)
      const user       = auth.currentUser
      const resultData = {
        userId:      user?.uid || "anonymous",
        userName:    user?.displayName || user?.email?.split("@")[0] || "Student",
        courseId:    course.id,
        course:      course.title,
        topic:       selectedTopic,
        score, total, percentage,
        completedAt: new Date().toISOString(),
      }
      // Save to Firestore
      if (user) {
        try {
          await addDoc(collection(db, "users", user.uid, "quizResults"), {
            ...resultData, completedAt: serverTimestamp(),
          })
        } catch (e) { console.error("Firestore save failed:", e) }
      }
      // Save to localStorage backup
      try {
        const existing = JSON.parse(localStorage.getItem("quizResults") || "[]")
        existing.unshift(resultData)
        localStorage.setItem("quizResults", JSON.stringify(existing.slice(0, 50)))
      } catch { /* ignore */ }
      setAnswers(newAnswers)
      setStage("result")
    }
  }

  function handleRestart() {
    setStage("select")
    setSelectedCourse(null); setSelectedTopic(null)
    setQuestions([]); setCurrent(0); setChosen(null)
    setAnswers([]); setRevealed(false); setGenError("")
  }

  // ════════════════════════════════════════════════════
  // STAGE 1 — Course selection
  // ════════════════════════════════════════════════════
  if (stage === "select") {
    return (
      <div className="quiz-page">
        <div className="quiz-header">
          <div>
            <p className="quiz-header-sub">Test Your Knowledge</p>
            <h2 className="quiz-header-title">Assessment</h2>
          </div>
        </div>

        <div className="quiz-intro">
          Select a course, then choose a specific topic. The AI will generate
          <strong> 20 unique questions</strong> based on that lesson.
        </div>

        <div className="quiz-course-list">
          {courses.map((c, i) => (
            <button
              key={c.id}
              className="quiz-course-card"
              onClick={() => { setSelectedCourse(c.id); setStage("topics") }}
            >
              <div className="quiz-course-banner"
                style={{ background: `linear-gradient(135deg, ${c.color}ee, ${c.color}88)` }}>
                <span className="quiz-course-banner-num">{String(i + 1).padStart(2, "0")}</span>
                <div className="quiz-banner-icon">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5">
                    <path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
                  </svg>
                </div>
              </div>
              <div className="quiz-course-body">
                <p className="quiz-course-title">{c.title}</p>
                <p className="quiz-course-desc">{c.description}</p>
                <div className="quiz-course-footer">
                  <span className="quiz-topic-badge" style={{ color: c.color, background: c.color + "15" }}>
                    {c.topics.length} topics
                  </span>
                  <span className="quiz-card-cta" style={{ color: c.color }}>
                    Select
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6"/></svg>
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    )
  }

  // ════════════════════════════════════════════════════
  // STAGE 2 — Topic selection
  // ════════════════════════════════════════════════════
  if (stage === "topics" && course) {
    return (
      <div className="quiz-page">
        <div className="quiz-header">
          <div>
            <button className="quiz-back-btn" onClick={() => setStage("select")}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="15 18 9 12 15 6"/></svg>
              Back
            </button>
            <h2 className="quiz-header-title" style={{ marginTop: "6px" }}>Choose a Topic</h2>
            <p className="quiz-header-sub">{course.title} — select a topic to generate your quiz</p>
          </div>
        </div>

        {genError && (
          <div className="quiz-gen-error">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            {genError}
          </div>
        )}

        {/* Course banner */}
        <div className="quiz-course-top-banner" style={{ background: `linear-gradient(135deg, ${course.color}ee, ${course.color})` }}>
          <p className="quiz-banner-course-label">Course</p>
          <p className="quiz-banner-course-title">{course.title}</p>
          <p className="quiz-banner-course-sub">{course.topics.length} topics available • AI generates 20 questions per topic</p>
        </div>

        <p className="quiz-topics-label">Select a topic to begin</p>

        <div className="quiz-topic-list">
          {course.topics.map((topic, i) => (
            <button
              key={i}
              className="quiz-topic-item"
              onClick={() => handleStartQuiz(topic)}
            >
              <div className="quiz-topic-num" style={{ background: course.color + "18", color: course.color }}>
                {String(i + 1).padStart(2, "0")}
              </div>
              <span className="quiz-topic-name">{topic}</span>
              <div className="quiz-topic-start" style={{ background: course.color, color: "white" }}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                Start
              </div>
            </button>
          ))}
        </div>
      </div>
    )
  }

  // ════════════════════════════════════════════════════
  // STAGE 3 — Generating (AI loading)
  // ════════════════════════════════════════════════════
  if (stage === "generating") {
    return (
      <div className="quiz-page">
        <div className="quiz-generating">
          <div className="quiz-gen-ring" style={{ borderTopColor: course?.color }}>
            <div className="quiz-gen-inner" style={{ background: course?.color + "18" }}>
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke={course?.color} strokeWidth="1.5">
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
              </svg>
            </div>
          </div>
          <h3 className="quiz-gen-title">Generating Your Quiz…</h3>
          <p className="quiz-gen-topic" style={{ color: course?.color }}>{selectedTopic}</p>
          <p className="quiz-gen-sub">AI is creating 20 unique questions based on this topic.<br/>This may take a few seconds.</p>
          <div className="quiz-gen-dots">
            <span style={{ background: course?.color }} />
            <span style={{ background: course?.color }} />
            <span style={{ background: course?.color }} />
          </div>
        </div>
      </div>
    )
  }

  // ════════════════════════════════════════════════════
  // STAGE 4 — Active quiz
  // ════════════════════════════════════════════════════
  if (stage === "quiz" && questions.length > 0) {
    const q        = questions[current]
    const progress = (current / questions.length) * 100

    return (
      <div className="quiz-page">
        {/* Header */}
        <div className="quiz-header">
          <div>
            <p className="quiz-header-sub">{course.title} — {selectedTopic}</p>
            <h2 className="quiz-header-title">Assessment</h2>
          </div>
          <button className="quiz-exit-btn" onClick={handleRestart}>✕ Exit</button>
        </div>

        {/* Progress */}
        <div className="quiz-progress-wrap">
          <div className="quiz-progress-track">
            <div className="quiz-progress-fill" style={{ width: `${progress}%`, background: course.color }} />
          </div>
          <span className="quiz-progress-label">{current + 1}/{questions.length}</span>
        </div>

        {/* Question */}
        <div className="quiz-question-card" style={{ borderTopColor: course.color }}>
          <div className="quiz-q-num" style={{ color: course.color, background: course.color + "15" }}>
            Question {current + 1} of {questions.length}
          </div>
          <p className="quiz-q-text">{q.question}</p>
        </div>

        {/* Options */}
        <div className="quiz-options">
          {q.options.map((opt, i) => {
            let cls = "quiz-option"
            if (revealed) {
              if (i === q.answer)                    cls += " correct"
              else if (i === chosen && i !== q.answer) cls += " wrong"
            } else if (chosen === i) {
              cls += " selected"
            }
            return (
              <button key={i} className={cls} onClick={() => handleChoose(i)}>
                <span className="quiz-opt-label"
                  style={
                    !revealed && chosen === i        ? { background: course.color, color: "white" } :
                    revealed && i === q.answer       ? { background: "#22C55E", color: "white" } :
                    revealed && i === chosen && i !== q.answer ? { background: "#EF4444", color: "white" } :
                    {}
                  }
                >
                  {LABELS[i]}
                </span>
                <span className="quiz-opt-text">{opt}</span>
                {revealed && i === q.answer && (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2.5" style={{flexShrink:0}}>
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                )}
                {revealed && i === chosen && i !== q.answer && (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2.5" style={{flexShrink:0}}>
                    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                )}
              </button>
            )
          })}
        </div>

        {/* Explanation after reveal */}
        {revealed && q.explain && (
          <div className="quiz-explain" style={{ borderLeftColor: course.color }}>
            <p className="quiz-explain-label" style={{ color: course.color }}>💡 Explanation</p>
            <p className="quiz-explain-text">{q.explain}</p>
          </div>
        )}

        {/* Action button */}
        {!revealed ? (
          <button
            className="quiz-action-btn"
            style={{ background: chosen !== null ? course.color : "#CBD5E1" }}
            onClick={handleCheck}
            disabled={chosen === null}
          >
            Check Answer
          </button>
        ) : (
          <button className="quiz-action-btn" style={{ background: course.color }} onClick={handleNext}>
            {current + 1 < questions.length ? "Next Question →" : "See Results"}
          </button>
        )}
      </div>
    )
  }

  // ════════════════════════════════════════════════════
  // STAGE 5 — Results
  // ════════════════════════════════════════════════════
  if (stage === "result") {
    const score  = answers.filter(a => a.chosen === a.correct).length
    const total  = questions.length
    const pct    = Math.round((score / total) * 100)
    const wrong  = answers.filter(a => a.chosen !== a.correct)

    let feedback, grade, gradeColor
    if (pct >= 85) { grade = "A"; gradeColor = "#22C55E"; feedback = "Outstanding! Excellent understanding of this topic." }
    else if (pct >= 70) { grade = "B"; gradeColor = "#3B82F6"; feedback = "Great work! You understand most of the material well." }
    else if (pct >= 55) { grade = "C"; gradeColor = "#F59E0B"; feedback = "Good effort! Review the topics you missed and try again." }
    else if (pct >= 40) { grade = "D"; gradeColor = "#F97316"; feedback = "Keep going! Revisit the lesson material and retake the quiz." }
    else               { grade = "F"; gradeColor = "#EF4444"; feedback = "More study needed. Go through the lesson carefully and try again." }

    return (
      <div className="quiz-page">
        <div className="quiz-header">
          <div>
            <p className="quiz-header-sub">{course.title} — {selectedTopic}</p>
            <h2 className="quiz-header-title">Results</h2>
          </div>
        </div>

        {/* Score card */}
        <div className="quiz-result-card" style={{ borderTopColor: gradeColor }}>
          <div className="quiz-score-ring" style={{ borderColor: gradeColor }}>
            <span className="quiz-score-grade" style={{ color: gradeColor }}>{grade}</span>
            <span className="quiz-score-pct" style={{ color: gradeColor }}>{pct}%</span>
          </div>
          <p className="quiz-score-summary">{score} out of {total} correct</p>
          <p className="quiz-feedback" style={{ color: gradeColor }}>{feedback}</p>
          <div className="quiz-result-topic-badge" style={{ background: course.color + "15", color: course.color }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
            {selectedTopic}
          </div>
        </div>

        {/* Stats */}
        <div className="quiz-stats-row">
          <div className="quiz-stat-box">
            <span className="quiz-stat-val" style={{ color: "#22C55E" }}>{score}</span>
            <span className="quiz-stat-label">Correct</span>
          </div>
          <div className="quiz-stat-box">
            <span className="quiz-stat-val" style={{ color: "#EF4444" }}>{total - score}</span>
            <span className="quiz-stat-label">Wrong</span>
          </div>
          <div className="quiz-stat-box">
            <span className="quiz-stat-val" style={{ color: course.color }}>{pct}%</span>
            <span className="quiz-stat-label">Score</span>
          </div>
        </div>

        {/* Wrong answers review */}
        {wrong.length > 0 && (
          <>
            <p className="quiz-review-title">Questions to Review ({wrong.length})</p>
            <div className="quiz-review-list">
              {answers.map((a, i) => {
                if (a.chosen === a.correct) return null
                const q = questions[i]
                return (
                  <div key={i} className="quiz-review-item">
                    <div className="quiz-review-icon wrong">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3">
                        <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                      </svg>
                    </div>
                    <div style={{ flex: 1 }}>
                      <p className="quiz-review-q">Q{i + 1}: {q.question.length > 70 ? q.question.slice(0, 70) + "…" : q.question}</p>
                      <p className="quiz-review-ans">✓ {q.options[a.correct]}</p>
                      {q.explain && <p className="quiz-review-explain">{q.explain}</p>}
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}

        {wrong.length === 0 && (
          <div className="quiz-perfect">🎉 Perfect score! Every answer was correct.</div>
        )}

        <button className="quiz-retry-btn" style={{ background: course.color }}
          onClick={() => handleStartQuiz(selectedTopic)}>
          Retry This Topic
        </button>
        <button className="quiz-home-btn" onClick={() => { setStage("topics") }}>
          Choose Another Topic
        </button>
        <button className="quiz-home-btn" onClick={handleRestart} style={{ color: "#64748B" }}>
          Choose Another Course
        </button>
      </div>
    )
  }

  return null
}

export default Quiz
