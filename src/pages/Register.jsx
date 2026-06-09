import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { createUserWithEmailAndPassword, updateProfile, signInWithPopup } from "firebase/auth"
import { doc, setDoc } from "firebase/firestore"
import { auth, googleProvider, db } from "../firebase/config"
import "./Register.css"

function Register() {
  const navigate = useNavigate()
  const [fullName, setFullName]               = useState("")
  const [email, setEmail]                     = useState("")
  const [password, setPassword]               = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [error, setError]                     = useState("")
  const [loading, setLoading]                 = useState(false)

  const saveUser = async (user, name) => {
    await setDoc(doc(db, "users", user.uid), {
      fullName: name,
      email: user.email,
      createdAt: new Date(),
      progress: 0,
      level: "Beginner",
      role: "student",
      photoURL: user.photoURL || "",
    }, { merge: true })
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    setError("")
    if (password !== confirmPassword) { setError("Passwords do not match."); return }
    if (password.length < 6) { setError("Password must be at least 6 characters."); return }
    setLoading(true)
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password)
      await updateProfile(result.user, { displayName: fullName })
      await saveUser(result.user, fullName)
      navigate("/dashboard")
    } catch (err) {
      if (err.code === "auth/email-already-in-use")
        setError("This email is already registered. Please sign in instead.")
      else if (err.code === "auth/invalid-email")
        setError("Please enter a valid email address.")
      else
        setError("Registration failed. Please try again.")
    }
    setLoading(false)
  }

  const handleGoogle = async () => {
    setError("")
    try {
      const result = await signInWithPopup(auth, googleProvider)
      await saveUser(result.user, result.user.displayName)
      navigate("/dashboard")
    } catch (err) {
      if (err.code === "auth/popup-blocked")          setError("Popup was blocked. Please allow popups and try again.")
      else if (err.code === "auth/popup-closed-by-user") setError("Sign-in cancelled.")
      else setError("Google sign-in failed. Please try again.")
    }
  }

  return (
    <div className="reg-page">
      <div className="reg-card">

        <div className="reg-header">
          <h2>Create your account</h2>
          <p>Already have an account? <span onClick={() => navigate("/login")}>Sign in</span></p>
        </div>

        {/* Google */}
        <button className="reg-google-btn" onClick={handleGoogle}>
          <svg width="18" height="18" viewBox="0 0 48 48">
            <path fill="#FFC107" d="M43.6 20H24v8h11.3C33.6 33.1 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.7 1.1 7.8 2.9l5.7-5.7C34.1 6.5 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20c11 0 19.7-8 19.7-20 0-1.3-.1-2.7-.1-4z"/>
            <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.6 15.1 18.9 12 24 12c3 0 5.7 1.1 7.8 2.9l5.7-5.7C34.1 6.5 29.3 4 24 4 16.3 4 9.7 8.4 6.3 14.7z"/>
            <path fill="#4CAF50" d="M24 44c5.2 0 9.9-1.9 13.5-5l-6.2-5.2C29.4 35.5 26.8 36 24 36c-5.2 0-9.6-2.9-11.3-7.1L6 33.8C9.4 39.5 16.2 44 24 44z"/>
            <path fill="#1976D2" d="M43.6 20H24v8h11.3c-.8 2.3-2.4 4.2-4.4 5.5l6.2 5.2C41.4 35.4 44 30 44 24c0-1.3-.1-2.7-.4-4z"/>
          </svg>
          Continue with Google
        </button>

        <div className="reg-divider"><span>OR CREATE WITH EMAIL</span></div>

        <form onSubmit={handleRegister} className="reg-form">

          <div className="reg-field">
            <label>Full Name</label>
            <div className="reg-input-wrap">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
              <input
                type="text"
                placeholder="Your full name"
                value={fullName}
                onChange={e => setFullName(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="reg-field">
            <label>Email Address</label>
            <div className="reg-input-wrap">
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

          <div className="reg-field">
            <label>Password</label>
            <div className="reg-input-wrap">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="2">
                <rect x="3" y="11" width="18" height="11" rx="2"/>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
              <input
                type="password"
                placeholder="Min. 6 characters"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="reg-field">
            <label>Confirm Password</label>
            <div className="reg-input-wrap">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="2">
                <rect x="3" y="11" width="18" height="11" rx="2"/>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
              <input
                type="password"
                placeholder="Repeat your password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                required
              />
            </div>
          </div>

          {error && <div className="reg-error">{error}</div>}

          <button type="submit" className="reg-submit-btn" disabled={loading}>
            {loading ? "Creating Account…" : "Create Free Account"}
          </button>

          <p className="reg-terms">
            By registering, you agree to our <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a>
          </p>
        </form>

        <p className="reg-back">
          <span onClick={() => navigate("/")}>← Back to home</span>
        </p>

      </div>
    </div>
  )
}

export default Register
