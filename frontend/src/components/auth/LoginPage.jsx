import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckSquare, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';

const LoginPage = () => {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [otpStep, setOtpStep] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [accountCreated, setAccountCreated] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleToggleMode = () => {
    setIsRegistering(!isRegistering);
    setUsername('');
    setEmail('');
    setPassword('');
    setOtpStep(false);
    setOtpCode('');
    setError('');
  };

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password || (isRegistering && !otpStep && !email)) return;
    if (otpStep && !otpCode) return;

    setLoading(true);
    setError('');

    try {
      if (isRegistering && otpStep) {
        // Step 2: Verify OTP
        const response = await api.post('/auth/verify-email', { email, code: otpCode });
        
        // Temporarily store token and show success popup
        localStorage.setItem('uptask_pending_token', response.data.token);
        setAccountCreated(true);
      } else {
        // Step 1: Login or Register
        const endpoint = isRegistering ? '/auth/register' : '/auth/login';
        const response = await api.post(endpoint, { email, password });

        if (response.data.verificationRequired) {
          setOtpStep(true);
        } else if (response.data.mfaRequired) {
          navigate(`/mfa?token=${response.data.tempToken}`);
        } else if (response.data.token) {
          login(response.data.token);
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      {/* Success Modal */}
      {accountCreated && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-surface border border-borderline rounded-2xl max-w-sm w-full p-8 text-center shadow-2xl animate-slide-up">
            <div className="w-16 h-16 bg-success/10 border border-success/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckSquare className="w-8 h-8 text-success" />
            </div>
            <h3 className="text-2xl font-bold text-textMain mb-2">Account Created!</h3>
            <p className="text-textMuted mb-8 text-sm leading-relaxed">
              Your secure workspace is ready. Welcome to upTask!
            </p>
            <button
              onClick={() => {
                const pendingToken = localStorage.getItem('uptask_pending_token');
                localStorage.removeItem('uptask_pending_token');
                if (pendingToken) login(pendingToken);
              }}
              className="w-full bg-primary hover:bg-primary-hover text-white font-medium py-3 rounded-xl transition-all shadow-glow"
            >
              Continue to Dashboard
            </button>
          </div>
        </div>
      )}

      {/* Background gradient */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-primary/3 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8 animate-fade-in">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 mb-4">
            <CheckSquare className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-3xl font-bold text-textMain tracking-tight">
            upTask
          </h1>
          <p className="text-textMuted mt-2 text-sm">
            Secure, intelligent task management
          </p>
        </div>

        {/* Login card */}
        <div className="glass-card p-8 animate-slide-up">
          <h2 className="text-xl font-semibold text-textMain text-center mb-2">
            {isRegistering ? 'Create Account' : 'Welcome back'}
          </h2>
          <p className="text-textMuted text-sm text-center mb-8">
            {isRegistering ? 'Join upTask to encrypt your workspace' : 'Sign in to access your encrypted workspace'}
          </p>

          {/* Auth Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {otpStep ? (
              <div className="animate-fade-in">
                <label className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-1.5 block text-center">Enter 6-Digit Code</label>
                <p className="text-center text-xs text-textMuted mb-4">OTP sent to {email}</p>
                <input
                  type="text"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/[^0-9]/g, ''))}
                  className="w-full text-center tracking-[0.5em] font-mono text-2xl bg-[#0B111A] border border-gray-800 rounded-lg px-4 py-3 text-gray-200 focus:outline-none focus:border-blue-500 transition-colors"
                  required
                />
                <div className="text-center mt-3">
                  <button type="button" onClick={() => { setOtpStep(false); setOtpCode(''); setError(''); }} className="text-xs text-blue-500 hover:text-blue-400">
                    Wrong email? Go back
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div>
                  <label className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-1.5 block">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[#0B111A] border border-gray-800 rounded-lg px-4 py-2 text-gray-200 focus:outline-none focus:border-blue-500 transition-colors"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-1.5 block">Password</label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-[#0B111A] border border-gray-800 rounded-lg px-4 py-2 pr-10 text-gray-200 focus:outline-none focus:border-blue-500 transition-colors"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-300 focus:outline-none"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </>
            )}

            {error && <p className="text-red-500 text-sm">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 transition-all shadow-lg active:scale-[0.98]"
            >
              {loading ? 'Processing...' : isRegistering ? 'Create Account' : 'Sign In'}
            </button>
          </form>

          {!isRegistering && (
            <>
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-borderline"></div>
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-surface px-2 text-textMuted">Or continue with</span>
                </div>
              </div>

              <button
                onClick={() => window.location.href = '/auth/google'}
                className="w-full flex items-center justify-center gap-3 px-6 py-3 rounded-xl bg-white text-gray-900 font-medium hover:bg-gray-50 transition-all border border-gray-200"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                Sign in with Google
              </button>
            </>
          )}

          {!otpStep && (
            <p className="text-center text-sm text-gray-400 mt-6">
              {isRegistering ? 'Already have an account?' : "Don't have an account?"}{' '}
              <button
                type="button"
                onClick={handleToggleMode}
                className="text-blue-500 hover:text-blue-400"
              >
                {isRegistering ? 'Sign In' : 'Create Account'}
              </button>
            </p>
          )}

          {/* Privacy note */}
          <div className="mt-6 pt-6 border-t border-borderline">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-success/10 flex items-center justify-center flex-shrink-0">
                <svg
                  className="w-4 h-4 text-success"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                  />
                </svg>
              </div>
              <div>
                <p className="text-xs font-medium text-textMain">
                  Zero-Knowledge Encryption
                </p>
                <p className="text-xs text-textMuted mt-0.5">
                  All your tasks are encrypted with AES-256 before storage.
                  Your data stays private.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Features preview */}
        <div className="mt-6 grid grid-cols-3 gap-3 animate-fade-in" style={{ animationDelay: '0.3s' }}>
          {[
            { label: 'Smart NLP', desc: 'Natural input' },
            { label: 'Pomodoro', desc: 'Focus timer' },
            { label: 'Pro Tools', desc: 'Web scraper' },
          ].map((feat) => (
            <div
              key={feat.label}
              className="text-center p-3 rounded-xl bg-surface/50 border border-borderline/50"
            >
              <p className="text-xs font-medium text-textMain">{feat.label}</p>
              <p className="text-[10px] text-textMuted">{feat.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
