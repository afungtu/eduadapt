import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { signInWithEmailAndPassword, signInWithPopup, sendPasswordResetEmail, fetchSignInMethodsForEmail } from "firebase/auth"
import { auth, googleProvider } from "../firebase/config"
import "./Login.css"

function getErrorMessage(code) {
  switch (code) {
    case "auth/user-not-found":      return "No account found with this email. Please register first."
    case "auth/wrong-password":      return "Incorrect password. Use Forgot Password to reset it."
    case "auth/invalid-credential":  return "Incorrect email or password. Please try again."
    case "auth/invalid-email":       return "Please enter a valid email address."
    case "auth/too-many-requests":   return "Too many failed attempts. Please wait a moment and try again."
    case "auth/user-disabled":       return "This account has been disabled."
    default:                         return "Sign-in failed. Please check your details and try again."
  }
}

function Login() {
  const navigate = useNavigate()
  const [email, setEmail]               = useState("")
  const [password, setPassword]         = useState("")
  const [error, setError]               = useState("")
  const [loading, setLoading]           = useState(false)
  const [resetSent, setResetSent]       = useState(false)
  const [resetLoading, setResetLoading] = useState(false)

  const handleLogin = async (e) => {
    e.preventDefault()
    setError(""); setResetSent(false); setLoading(true)
    try {
      await signInWithEmailAndPassword(auth, email, password)
      navigate("/dashboard")
    } catch (err) {
      if (err.code === "auth/invalid-credential" || err.code === "auth/wrong-password" || err.code === "auth/user-not-found") {
        try {
          const methods = await fetchSignInMethodsForEmail(auth, email)
          if (methods.includes("google.com") && !methods.includes("password")) {
            setError("This account was created with Google. Please use 'Continue with Google' to sign in.")
            setLoading(false); return
          }
        } catch { /* fall through */ }
      }
      setError(getErrorMessage(err.code))
    }
    setLoading(false)
  }

  const handleGoogle = async () => {
    setError(""); setResetSent(false)
    try {
      await signInWithPopup(auth, googleProvider)
      navigate("/dashboard")
    } catch (err) {
      if (err.code === "auth/popup-blocked")          setError("Popup was blocked. Please allow popups and try again.")
      else if (err.code === "auth/popup-closed-by-user") setError("Sign-in cancelled.")
      else if (err.code === "auth/unauthorized-domain")  setError("Domain not authorised. Contact support.")
      else setError("Google sign-in failed. Please try again.")
    }
  }

  const handleForgotPassword = async () => {
    if (!email.trim()) { setError("Enter your email above first."); return }
    setResetLoading(true); setError("")
    try {
      await sendPasswordResetEmail(auth, email.trim())
      setResetSent(true)
    } catch (err) { setError(getErrorMessage(err.code)) }
    setResetLoading(false)
  }

  return (
    <div className="login-page">
      <div className="login-card">

        <div className="login-header">
          <h2>Sign in to your account</h2>
          <p>New to EduAdapt? <span onClick={() => navigate("/register")}>Create an account</span></p>
        </div>

        {/* Google */}
        <button className="login-google-btn" onClick={handleGoogle}>
          <svg width="18" height="18" viewBox="0 0 48 48">
            <path fill="#FFC107" d="M43.6 20H24v8h11.3C33.6 33.1 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.7 1.1 7.8 2.9l5.7-5.7C34.1 6.5 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20c11 0 19.7-8 19.7-20 0-1.3-.1-2.7-.1-4z"/>
            <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.6 15.1 18.9 12 24 12c3 0 5.7 1.1 7.8 2.9l5.7-5.7C34.1 6.5 29.3 4 24 4 16.3 4 9.7 8.4 6.3 14.7z"/>
            <path fill="#4CAF50" d="M24 44c5.2 0 9.9-1.9 13.5-5l-6.2-5.2C29.4 35.5 26.8 36 24 36c-5.2 0-9.6-2.9-11.3-7.1L6 33.8C9.4 39.5 16.2 44 24 44z"/>
            <path fill="#1976D2" d="M43.6 20H24v8h11.3c-.8 2.3-2.4 4.2-4.4 5.5l6.2 5.2C41.4 35.4 44 30 44 24c0-1.3-.1-2.7-.4-4z"/>
          </svg>
          Continue with Google
        </button>

        <div className="login-divider"><span>OR SIGN IN WITH EMAIL</span></div>

        <form onSubmit={handleLogin} className="login-form">
          <div className="login-field">
            <label>Email Address</label>
            <div className="login-input-wrap">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="2">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                <polyline points="22,6 12,13 2,6"/>
              </svg>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="login-field">
            <div className="login-field-row">
              <label>Password</label>
              <button type="button" className="login-forgot" onClick={handleForgotPassword} disabled={resetLoading}>
                {resetLoading ? "Sending…" : "Forgot password?"}
              </button>
            </div>
            <div className="login-input-wrap">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="2">
                <rect x="3" y="11" width="18" height="11" rx="2"/>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          {error    && <div className="login-error">{error}</div>}
          {resetSent && <div className="login-success">Password reset email sent to <strong>{email}</strong>. Check your inbox.</div>}

          <button type="submit" className="login-submit-btn" disabled={loading}>
            {loading ? "Signing in…" : "Sign In"}
          </button>
        </form>

        <p className="login-back">
          <span onClick={() => navigate("/")}>← Back to home</span>
        </p>

      </div>
    </div>
  )
}

export default Login
