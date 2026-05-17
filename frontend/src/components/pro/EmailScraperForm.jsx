import { useState } from 'react';
import { Mail, RefreshCw, Settings2, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';

const EmailScraperForm = () => {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [showConfig, setShowConfig] = useState(!user?.imapConfig?.host);
  const [showHelp, setShowHelp] = useState(false);
  
  const [config, setConfig] = useState({
    host: user?.imapConfig?.host || '',
    port: user?.imapConfig?.port || 993,
    user: user?.imapConfig?.user || '',
    password: '',
  });

  const [message, setMessage] = useState({ type: '', text: '' });

  const handleSaveConfig = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const { data } = await api.post('/scraper/email/config', config);
      updateUser({ imapConfig: data.imapConfig });
      setMessage({ type: 'success', text: 'Email configuration verified and saved!' });
      setShowConfig(false);
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.error || 'Failed to connect to IMAP server.' });
    } finally {
      setLoading(false);
    }
  };

  const handleSync = async () => {
    setSyncing(true);
    setMessage({ type: '', text: '' });

    try {
      const { data } = await api.post('/scraper/email/sync');
      if (data.imapConfig) {
        updateUser({ imapConfig: data.imapConfig });
      }
      setMessage({ type: 'success', text: data.message });
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.error || 'Sync failed.' });
    } finally {
      setSyncing(false);
    }
  };

  const handleDisconnect = async () => {
    if (!window.confirm('Are you sure you want to disconnect your email? This will clear your settings.')) return;
    setLoading(true);
    
    try {
      await api.post('/scraper/email/disconnect');
      updateUser({ imapConfig: null });
      setMessage({ type: 'success', text: 'Email disconnected successfully.' });
      setShowConfig(true);
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to disconnect email.' });
    } finally {
      setLoading(false);
    }
  };

  if (!user?.isPro) {
    return (
      <div className="glass-card p-8 text-center animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <Mail className="w-10 h-10 text-primary/40 mx-auto mb-3" />
        <p className="text-textMain font-medium mb-1">Email Scraping (Pro)</p>
        <p className="text-textMuted text-sm">
          Connect your inbox and turn emails into tasks automatically.
        </p>
      </div>
    );
  }

  return (
    <div className="glass-card p-6 animate-slide-up" style={{ animationDelay: '0.1s' }}>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <Mail className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-textMain">Email Scraping</h3>
            <p className="text-xs text-textMuted">Automatically create tasks from your inbox (last 7 days)</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setShowHelp(!showHelp)}
            className={`p-2 rounded-lg transition-colors ${showHelp ? 'bg-primary/10 text-primary' : 'text-textMuted hover:text-primary'}`}
            title="Connection Guide"
          >
            <AlertCircle className="w-4 h-4" />
          </button>
          {!showConfig && (
            <button 
              onClick={() => setShowConfig(true)}
              className="p-2 text-textMuted hover:text-primary transition-colors"
              title="Update Configuration"
            >
              <Settings2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {showHelp && (
        <div className="mb-6 p-4 rounded-xl bg-background border border-primary/20 space-y-4 animate-slide-down">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-4 h-4 text-primary mt-0.5" />
            <div>
              <p className="text-xs font-bold text-textMain uppercase mb-2">Connection Guide</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <p className="text-[10px] font-bold text-textMuted uppercase">Common IMAP Hosts</p>
                  <ul className="text-xs text-textMain space-y-1 bg-surface p-2 rounded-lg border border-borderline">
                    <li className="flex justify-between"><span>Gmail:</span> <code className="text-primary">imap.gmail.com</code></li>
                    <li className="flex justify-between"><span>Outlook:</span> <code className="text-primary">outlook.office365.com</code></li>
                    <li className="flex justify-between"><span>iCloud:</span> <code className="text-primary">imap.mail.me.com</code></li>
                  </ul>
                </div>
                <div className="space-y-2">
                  <p className="text-[10px] font-bold text-textMuted uppercase">Authentication</p>
                  <div className="text-[11px] text-textMuted leading-relaxed bg-surface p-2 rounded-lg border border-borderline">
                    <p className="mb-2">1. Use <strong>Port 993</strong>.</p>
                    <p>2. Use an <strong>App Password</strong> (from Google/Outlook security settings) instead of your primary password.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {showConfig ? (
        <form onSubmit={handleSaveConfig} className="space-y-4 max-w-lg">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-bold text-textMuted uppercase tracking-wider mb-1.5 block">IMAP Host</label>
              <input
                type="text"
                placeholder="imap.gmail.com"
                value={config.host}
                onChange={(e) => setConfig({ ...config, host: e.target.value })}
                className="input-field text-sm"
                required
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-textMuted uppercase tracking-wider mb-1.5 block">Port</label>
              <input
                type="number"
                placeholder="993"
                value={config.port}
                onChange={(e) => setConfig({ ...config, port: parseInt(e.target.value) })}
                className="input-field text-sm"
                required
              />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-bold text-textMuted uppercase tracking-wider mb-1.5 block">IMAP User</label>
              <input
                type="text"
                placeholder="you@email.com"
                value={config.user}
                onChange={(e) => setConfig({ ...config, user: e.target.value })}
                className="input-field text-sm"
                required
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-textMuted uppercase tracking-wider mb-1.5 block">App Password</label>
              <input
                type="password"
                placeholder="•••• •••• •••• ••••"
                value={config.password}
                onChange={(e) => setConfig({ ...config, password: e.target.value })}
                className="input-field text-sm"
                required
              />
            </div>
          </div>
          
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={loading} className="btn-primary py-2 px-6">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Verify & Save'}
            </button>
            {user?.imapConfig?.host && (
              <button 
                type="button" 
                onClick={() => setShowConfig(false)} 
                className="px-4 py-2 text-sm text-textMuted hover:text-textMain transition-colors"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      ) : (
        <div className="flex items-center justify-between p-4 rounded-xl bg-background border border-borderline">
          <div className="flex gap-4">
            <div>
              <p className="text-xs text-textMuted">Connected as</p>
              <p className="text-sm font-medium text-textMain">{user?.imapConfig?.user}</p>
            </div>
            <div className="w-px h-8 bg-borderline" />
            <div>
              <p className="text-xs text-textMuted">Last Sync</p>
              <p className="text-sm font-medium text-textMain">
                {user?.imapConfig?.lastSync ? new Date(user.imapConfig.lastSync).toLocaleString() : 'Never'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={handleDisconnect}
              disabled={loading || syncing}
              className="text-xs font-semibold text-danger hover:text-danger/80 transition-colors px-3 py-2"
            >
              Disconnect
            </button>
            <button 
              onClick={handleSync}
              disabled={syncing}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                syncing 
                  ? 'bg-primary/20 text-primary cursor-not-allowed' 
                  : 'bg-primary text-white hover:shadow-lg hover:shadow-primary/25 active:scale-95'
              }`}
            >
              {syncing ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4" />
              )}
              Sync Emails
            </button>
          </div>
        </div>
      )}

      {message.text && (
        <div className={`mt-4 p-3 rounded-lg flex items-center gap-2 animate-fade-in ${
          message.type === 'success' ? 'bg-success/10 text-success border border-success/20' : 'bg-danger/10 text-danger border border-danger/20'
        }`}>
          {message.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <p className="text-xs font-medium">{message.text}</p>
        </div>
      )}
    </div>
  );
};

export default EmailScraperForm;
