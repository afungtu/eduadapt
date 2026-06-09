import { useState, useRef, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { chatWithTutor } from "../gemini"
import "./Chat.css"

const suggestions = [
  "Explain recursion with an example",
  "What is Big O notation?",
  "Difference between a stack and a queue",
  "What is a class diagram in UML?",
  "How does cloud computing work?",
  "What is object-oriented programming?",
]

function Chat() {
  const navigate = useNavigate()
  const [messages, setMessages] = useState([
    {
      role: "ai",
      text: "Hello! I am EduAdapt AI, your personal CS tutor. I can help you with Intro to Programming, Data Structures, Algorithms, Cloud Computing, and UML. What would you like to learn today?",
    }
  ])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, loading])

  async function handleSend(text) {
    const message = text || input.trim()
    if (!message || loading) return
    setInput("")

    const newMessages = [...messages, { role: "user", text: message }]
    setMessages(newMessages)
    setLoading(true)

    try {
      const history = newMessages.slice(1) // exclude the greeting
      const reply = await chatWithTutor(history.slice(0, -1), message)
      setMessages(prev => [...prev, { role: "ai", text: reply }])
    } catch (err) {
      console.error("Chat error:", err)
      setMessages(prev => [...prev, {
        role: "ai",
        text: `Error: ${err?.message || "Could not connect. Check console for details."}`,
      }])
    } finally {
      setLoading(false)
    }
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="chat-page">

      {/* Header */}
      <div className="chat-header">
        <button className="chat-back-btn" onClick={() => navigate("/recommendations")}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
        </button>
        <div className="chat-header-info">
          <div className="chat-ai-avatar">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
            </svg>
          </div>
          <div>
            <p className="chat-ai-name">EduAdapt AI</p>
            <p className="chat-ai-status">CS Tutor — Online</p>
          </div>
        </div>
        <button className="chat-clear-btn" onClick={() => setMessages([{
          role: "ai",
          text: "Hello! I am EduAdapt AI, your personal CS tutor. I can help you with Intro to Programming, Data Structures, Algorithms, Cloud Computing, and UML. What would you like to learn today?",
        }])}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/>
          </svg>
        </button>
      </div>

      {/* Messages */}
      <div className="chat-messages">

        {/* Suggestion chips — only show when only greeting */}
        {messages.length === 1 && (
          <div className="chat-suggestions">
            <p className="chat-suggestions-label">Try asking:</p>
            <div className="chat-chips">
              {suggestions.map((s, i) => (
                <button key={i} className="chat-chip" onClick={() => handleSend(s)}>{s}</button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={"chat-bubble-wrap " + msg.role}>
            {msg.role === "ai" && (
              <div className="chat-ai-icon">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                  <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
                </svg>
              </div>
            )}
            <div className={"chat-bubble " + msg.role}>
              <p className="chat-bubble-text">{msg.text}</p>
            </div>
          </div>
        ))}

        {loading && (
          <div className="chat-bubble-wrap ai">
            <div className="chat-ai-icon">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
              </svg>
            </div>
            <div className="chat-bubble ai typing">
              <span></span><span></span><span></span>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="chat-input-wrap">
        <div className="chat-input-row">
          <textarea
            className="chat-input"
            placeholder="Ask me anything about CS..."
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={1}
          />
          <button
            className={"chat-send-btn" + (input.trim() && !loading ? " active" : "")}
            onClick={() => handleSend()}
            disabled={!input.trim() || loading}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
              <line x1="22" y1="2" x2="11" y2="13"/>
              <polygon points="22 2 15 22 11 13 2 9 22 2"/>
            </svg>
          </button>
        </div>
        <p className="chat-hint">Press Enter to send</p>
      </div>

    </div>
  )
}

export default Chat
