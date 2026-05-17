import { useState } from 'react';
import {
  Shield,
  Key,
  Bell,
  Palette,
  Loader2,
  QrCode,
  CheckCircle2,
  XCircle,
  User as UserIcon,
} from 'lucide-react';
import TopBar from '../components/layout/TopBar';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';

const Settings = () => {
  const { user, updateUser, updateProfile } = useAuth();
  const [username, setUsername] = useState(user?.username || '');
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileMessage, setProfileMessage] = useState({ type: '', text: '' });
  const [mfaSetup, setMfaSetup] = useState(null);
  const [mfaCode, setMfaCode] = useState('');
  const [mfaLoading, setMfaLoading] = useState(false);
  const [mfaMessage, setMfaMessage] = useState('');
  const [showDisableMfa, setShowDisableMfa] = useState(false);
  const [disableMfaCode, setDisableMfaCode] = useState('');

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!username || username === user?.username) return;

    setProfileLoading(true);
    setProfileMessage({ type: '', text: '' });

    try {
      await updateProfile({ username });
      setProfileMessage({ type: 'success', text: 'Username updated successfully!' });
    } catch (err) {
      setProfileMessage({ type: 'error', text: err.response?.data?.error || 'Failed to update username.' });
    } finally {
      setProfileLoading(false);
    }
  };

  const handleSetupMfa = async () => {
    setMfaLoading(true);
    try {
      const { data } = await api.post('/auth/mfa/setup');
      setMfaSetup(data);
    } catch (err) {
      setMfaMessage('Failed to setup MFA.');
    } finally {
      setMfaLoading(false);
    }
  };

  const handleEnableMfa = async () => {
    if (!mfaCode || mfaCode.length !== 6) return;
    setMfaLoading(true);
    try {
      await api.post('/auth/mfa/enable', { token: mfaCode });
      updateUser({ mfaEnabled: true });
      setMfaSetup(null);
      setMfaCode('');
      setMfaMessage('MFA enabled successfully!');
    } catch (err) {
      setMfaMessage(err.response?.data?.error || 'Failed to enable MFA.');
    } finally {
      setMfaLoading(false);
    }
  };

  const handleDisableMfa = () => {
    setShowDisableMfa(true);
    setDisableMfaCode('');
    setMfaMessage('');
  };

  const submitDisableMfa = async () => {
    if (!disableMfaCode || disableMfaCode.length !== 6) return;

    setMfaLoading(true);
    try {
      await api.post('/auth/mfa/disable', { token: disableMfaCode });
      updateUser({ mfaEnabled: false });
      setShowDisableMfa(false);
      setDisableMfaCode('');
      setMfaMessage('MFA disabled.');
    } catch (err) {
      setMfaMessage(err.response?.data?.error || 'Failed to disable MFA.');
    } finally {
      setMfaLoading(false);
    }
  };

  return (
    <div className="min-h-screen">
      <TopBar title="Settings" subtitle="Manage your account" />

      <div className="px-8 py-6 max-w-2xl space-y-6">
        {/* ─── Profile Info ─────────────────────── */}
        <div className="glass-card p-6 animate-fade-in">
          <h3 className="text-base font-semibold text-textMain flex items-center gap-2 mb-4">
            <UserIcon className="w-4 h-4 text-primary" />
            Profile
          </h3>
          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div>
              <label className="text-xs font-medium text-textMuted uppercase tracking-wider mb-1.5 block">
                Username
              </label>
              <div className="flex gap-3">
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter username"
                  className="input-field flex-1"
                  required
                />
                <button
                  type="submit"
                  disabled={profileLoading || username === user?.username}
                  className="btn-primary"
                >
                  {profileLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Changes'}
                </button>
              </div>
              {profileMessage.text && (
                <p className={`text-xs mt-2 ${profileMessage.type === 'success' ? 'text-success' : 'text-danger'}`}>
                  {profileMessage.text}
                </p>
              )}
            </div>
          </form>
        </div>
        {/* ─── Account Info ──────────────────────── */}
        <div className="glass-card p-6 animate-fade-in">
          <h3 className="text-base font-semibold text-textMain flex items-center gap-2 mb-4">
            <Key className="w-4 h-4 text-primary" />
            Account
          </h3>

          <div className="space-y-3">
            <div className="flex items-center justify-between py-2">
              <span className="text-sm text-textMuted">Email</span>
              <span className="text-sm text-textMain">{user?.email}</span>
            </div>
            <div className="border-t border-borderline" />
            <div className="flex items-center justify-between py-2">
              <span className="text-sm text-textMuted">Plan</span>
              <span
                className={`text-sm font-medium ${
                  user?.isPro ? 'text-warning' : 'text-textMain'
                }`}
              >
                {user?.isPro ? 'Pro' : 'Free'}
              </span>
            </div>
          </div>
        </div>

        {/* ─── MFA Settings ──────────────────────── */}
        <div className="glass-card p-6 animate-slide-up">
          <h3 className="text-base font-semibold text-textMain flex items-center gap-2 mb-4">
            <Shield className="w-4 h-4 text-primary" />
            Two-Factor Authentication
          </h3>

          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm text-textMain">MFA Status</p>
              <p className="text-xs text-textMuted mt-0.5">
                {user?.mfaEnabled
                  ? 'Your account is protected with 2FA.'
                  : 'Add an extra layer of security.'}
              </p>
            </div>
            {user?.mfaEnabled ? (
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1 text-xs text-success">
                  <CheckCircle2 className="w-4 h-4" />
                  Enabled
                </span>
                <button
                  onClick={handleDisableMfa}
                  disabled={mfaLoading}
                  className="btn-danger text-xs"
                >
                  Disable
                </button>
              </div>
            ) : (
              <button
                onClick={handleSetupMfa}
                disabled={mfaLoading}
                className="btn-primary text-sm"
              >
                {mfaLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  'Enable MFA'
                )}
              </button>
            )}
          </div>

          {/* MFA Setup Flow */}
          {mfaSetup && (
            <div className="mt-4 p-4 rounded-xl bg-background border border-borderline space-y-4 animate-slide-up">
              <p className="text-sm text-textMain font-medium">
                Scan this QR code with Google Authenticator:
              </p>

              <div className="flex justify-center">
                <img
                  src={mfaSetup.qrCode}
                  alt="MFA QR Code"
                  className="w-48 h-48 rounded-xl"
                />
              </div>

              <p className="text-xs text-textMuted text-center">
                Or enter this secret manually:{' '}
                <code className="text-primary bg-primary/10 px-2 py-0.5 rounded">
                  {mfaSetup.secret}
                </code>
              </p>

              <div className="flex gap-3">
                <input
                  type="text"
                  value={mfaCode}
                  onChange={(e) =>
                    setMfaCode(e.target.value.replace(/\D/g, '').slice(0, 6))
                  }
                  placeholder="6-digit code"
                  className="input-field flex-1 text-center text-lg tracking-widest"
                  maxLength={6}
                />
                <button
                  onClick={handleEnableMfa}
                  disabled={mfaCode.length !== 6 || mfaLoading}
                  className="btn-primary"
                >
                  Verify
                </button>
              </div>
            </div>
          )}

          {/* MFA Disable Flow */}
          {showDisableMfa && (
            <div className="mt-4 p-4 rounded-xl bg-background border border-borderline space-y-4 animate-slide-up">
              <p className="text-sm text-textMain font-medium">
                Enter your 6-digit code to disable MFA:
              </p>

              <div className="flex gap-3">
                <input
                  type="text"
                  value={disableMfaCode}
                  onChange={(e) =>
                    setDisableMfaCode(e.target.value.replace(/\D/g, '').slice(0, 6))
                  }
                  placeholder="6-digit code"
                  className="input-field flex-1 text-center text-lg tracking-widest"
                  maxLength={6}
                />
                <button
                  onClick={submitDisableMfa}
                  disabled={disableMfaCode.length !== 6 || mfaLoading}
                  className="btn-danger"
                >
                  Confirm Disable
                </button>
                <button
                  onClick={() => setShowDisableMfa(false)}
                  disabled={mfaLoading}
                  className="btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {mfaMessage && (
            <p
              className={`text-sm mt-3 ${
                mfaMessage.includes('success') || mfaMessage.includes('enabled')
                  ? 'text-success'
                  : 'text-danger'
              }`}
            >
              {mfaMessage}
            </p>
          )}
        </div>

        {/* ─── Security Info ─────────────────────── */}
        <div className="glass-card p-6 animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <h3 className="text-base font-semibold text-textMain flex items-center gap-2 mb-4">
            <Bell className="w-4 h-4 text-primary" />
            Security
          </h3>

          <div className="space-y-3">
            <div className="flex items-center gap-3 py-2">
              <CheckCircle2 className="w-4 h-4 text-success flex-shrink-0" />
              <div>
                <p className="text-sm text-textMain">
                  AES-256-CBC Encryption
                </p>
                <p className="text-xs text-textMuted">
                  All task data is encrypted at rest
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 py-2">
              <CheckCircle2 className="w-4 h-4 text-success flex-shrink-0" />
              <div>
                <p className="text-sm text-textMain">JWT Authentication</p>
                <p className="text-xs text-textMuted">
                  Tokens expire after 7 days
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 py-2">
              <CheckCircle2 className="w-4 h-4 text-success flex-shrink-0" />
              <div>
                <p className="text-sm text-textMain">Redis Caching</p>
                <p className="text-xs text-textMuted">
                  Encrypted data cached with 1-hour TTL
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
