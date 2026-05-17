import { useState, useRef, useEffect } from 'react';
import { Shield, Loader2 } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';

const MfaPrompt = () => {
  const [searchParams] = useSearchParams();
  const tempToken = searchParams.get('token');
  const { login } = useAuth();
  const navigate = useNavigate();

  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const inputRefs = useRef([]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  const handleChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;

    const newCode = [...code];
    newCode[index] = value.slice(-1);
    setCode(newCode);
    setError('');

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-submit when all digits filled
    if (newCode.every((d) => d) && index === 5) {
      handleVerify(newCode.join(''));
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pastedData.length === 6) {
      const newCode = pastedData.split('');
      setCode(newCode);
      inputRefs.current[5]?.focus();
      handleVerify(pastedData);
    }
  };

  const handleVerify = async (token) => {
    if (!tempToken) {
      setError('Invalid MFA session. Please login again.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const { data } = await api.post('/auth/mfa/verify', {
        tempToken,
        token,
      });

      login(data.token);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.response?.data?.error || 'Verification failed.');
      setCode(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Header */}
        <div className="text-center mb-8 animate-fade-in">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary/10 border border-primary/20 mb-4">
            <Shield className="w-7 h-7 text-primary" />
          </div>
          <h2 className="text-xl font-semibold text-textMain">
            Two-Factor Authentication
          </h2>
          <p className="text-sm text-textMuted mt-2">
            Enter the 6-digit code from your authenticator app
          </p>
        </div>

        {/* Code input */}
        <div className="glass-card p-6 animate-slide-up">
          <div className="flex justify-center gap-3 mb-6" onPaste={handlePaste}>
            {code.map((digit, index) => (
              <input
                key={index}
                ref={(el) => (inputRefs.current[index] = el)}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                className={`w-12 h-14 text-center text-xl font-bold rounded-xl border-2 bg-background transition-all duration-200 focus:outline-none ${
                  error
                    ? 'border-danger text-danger'
                    : digit
                    ? 'border-primary text-primary'
                    : 'border-borderline text-textMain focus:border-primary'
                }`}
              />
            ))}
          </div>

          {/* Error message */}
          {error && (
            <p className="text-danger text-sm text-center mb-4 animate-fade-in">
              {error}
            </p>
          )}

          {/* Verify button */}
          <button
            onClick={() => handleVerify(code.join(''))}
            disabled={code.some((d) => !d) || loading}
            className="btn-primary w-full"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Verifying...
              </>
            ) : (
              'Verify & Sign In'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default MfaPrompt;
