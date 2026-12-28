import { signIn, wordingOf } from './api.ts'
import { useState } from './ui/index.ts'
import { navigate } from './ui/router.tsx'
import { returnPath } from './paths.ts'

// Only the presence of ?logout is read, never its value, and ?next= is followed only when it is a path in this
// app and is never shown: neither can be used to put text on the page or send the user elsewhere.
export default function SignInPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [failed, setFailed] = useState<string | null>(null)
  const signedOut = new URLSearchParams(window.location.search).has('logout')

  const submit = (event: SubmitEvent) => {
    event.preventDefault()
    setFailed(null)
    signIn(email, password)
      .then(() => navigate(returnPath(window.location.search), { replace: true }))
      .catch((failure) => setFailed(wordingOf(failure, 'Could not sign in. Try again.')))
  }

  return (
    <main className="sign-in">
      <form className="card" aria-labelledby="sign-in-heading" onSubmit={submit}>
        <h1 id="sign-in-heading">Sign in</h1>
        {failed && <p role="alert" className="error">{failed}</p>}
        {signedOut && !failed && <p role="status" className="notice">You are signed out.</p>}
        <label>
          Email
          <input type="email" name="username" autoComplete="username" value={email} required autoFocus
            aria-describedby="email-hint"
            onChange={(e) => setEmail(e.target.value)} />
        </label>
        <Hint id="email-hint" text="Use the email address your Admin added for you." />
        <label>
          Password
          <input type="password" name="password" autoComplete="current-password" value={password} required
            aria-describedby="password-hint"
            onChange={(e) => setPassword(e.target.value)} />
        </label>
        <Hint id="password-hint" text="Forgot it? Ask your Admin for a new one." />
        <button type="submit" className="primary">Sign in</button>
      </form>
    </main>
  )
}

function Hint({ id, text }: { id: string; text: string }) {
  return <p id={id} className="hint">{text}</p>
}
