import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function Login() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleLogin = (e) => {
    e.preventDefault()
    setError('')

    if (!username || !password) {
      setError('Please fill in all fields.')
      return
    }

    // Dummy credentials check: admin / admin
    setIsLoading(true)
    setTimeout(() => {
      setIsLoading(false)
      if (username.toLowerCase() === 'admin' && password === 'admin') {
        localStorage.setItem('isLoggedIn', 'true')
        navigate('/admin')
      } else {
        setError('Invalid username or password. (Hint: Use admin / admin)')
      }
    }, 1000)
  }

  return (
    <div className="min-h-screen bg-background flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-[var(--font-body)] animate-fade-in">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="flex justify-center items-center gap-2 mb-3">
          <span className="material-symbols-outlined text-primary text-[32px]">carpenter</span>
          <span className="font-[var(--font-headline)] text-[26px] font-bold text-primary tracking-tight">
            WoodCraft
          </span>
        </div>
        <h2 className="text-[20px] font-medium text-on-surface-variant mb-6">
          Admin Portal Log In
        </h2>
      </div>

      <div className="mt-2 sm:mx-auto sm:w-full sm:max-w-md px-4">
        <div className="bg-surface-container-lowest py-8 px-6 shadow-[var(--shadow-deep)] border border-outline-variant/60 rounded-2xl">
          <form className="space-y-5" onSubmit={handleLogin}>
            {/* Username */}
            <div>
              <label className="block font-[var(--font-label)] text-[11px] font-bold text-on-surface-variant uppercase tracking-[0.1em] mb-1.5">
                Username
              </label>
              <div className="relative">
                <span className="material-symbols-outlined text-[20px] text-on-surface-variant/60 absolute left-3 top-3 select-none">
                  person
                </span>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin"
                  disabled={isLoading}
                  className="w-full h-12 pl-10 pr-4 bg-surface-container-low border border-outline-variant rounded-xl text-[14px] text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all disabled:opacity-60"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block font-[var(--font-label)] text-[11px] font-bold text-on-surface-variant uppercase tracking-[0.1em] mb-1.5">
                Password
              </label>
              <div className="relative">
                <span className="material-symbols-outlined text-[20px] text-on-surface-variant/60 absolute left-3 top-3 select-none">
                  lock
                </span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  disabled={isLoading}
                  className="w-full h-12 pl-10 pr-4 bg-surface-container-low border border-outline-variant rounded-xl text-[14px] text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all disabled:opacity-60"
                />
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-error-container text-on-error-container p-3 rounded-lg flex items-start gap-2.5">
                <span className="material-symbols-outlined text-[18px] mt-0.5">error</span>
                <span className="text-[12px] font-semibold leading-normal">{error}</span>
              </div>
            )}

            {/* Hint Box */}
            <div className="bg-surface-container p-3.5 rounded-xl border border-outline-variant/60">
              <div className="flex items-start gap-2.5">
                <span className="material-symbols-outlined text-[18px] text-tertiary mt-0.5">info</span>
                <div>
                  <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider block">Demo Access</span>
                  <span className="text-[12px] text-on-surface-variant leading-relaxed">
                    Use <strong className="text-primary">admin</strong> as both username and password.
                  </span>
                </div>
              </div>
            </div>

            {/* Log In Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-12 deep-wood-btn rounded-xl font-[var(--font-label)] text-[13px] font-bold tracking-wider flex items-center justify-center gap-2 disabled:opacity-60 transition-all cursor-pointer"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span className="material-symbols-outlined text-[18px]">login</span>
                  Log In
                </>
              )}
            </button>
          </form>
        </div>

        <div className="text-center mt-6">
          <button
            onClick={() => navigate('/')}
            className="text-[13px] text-on-surface-variant hover:text-primary font-semibold transition-colors flex items-center gap-1.5 mx-auto"
          >
            <span className="material-symbols-outlined text-[18px]">arrow_back</span>
            Back to Public Website
          </button>
        </div>
      </div>
    </div>
  )
}
