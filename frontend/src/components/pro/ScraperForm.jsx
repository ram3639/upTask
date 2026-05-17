import { useState } from 'react';
import { Globe, Loader2, Download, Eye, AlertTriangle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';

const ScraperForm = () => {
  const { user } = useAuth();
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');
  const [mode, setMode] = useState('preview'); // preview | import

  if (!user?.isPro) {
    return (
      <div className="glass-card p-8 text-center">
        <AlertTriangle className="w-10 h-10 text-warning mx-auto mb-3" />
        <p className="text-textMain font-medium mb-1">Pro Feature</p>
        <p className="text-textMuted text-sm">
          Upgrade to Pro to use the web scraper.
        </p>
      </div>
    );
  }

  const handleScrape = async () => {
    if (!url.trim()) return;

    setLoading(true);
    setError('');
    setResults(null);

    try {
      const endpoint =
        mode === 'preview' ? '/api/scraper/preview' : '/api/scraper/parse';
      const { data } = await api.post(endpoint, { url });
      setResults(data);
    } catch (err) {
      setError(err.response?.data?.error || 'Scraping failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="glass-card p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <Globe className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-textMain">
              Web Scraper
            </h3>
            <p className="text-xs text-textMuted">
              Import tasks automatically from any webpage
            </p>
          </div>
        </div>

        {/* URL input */}
        <div className="flex gap-3">
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com/assignments"
            className="input-field flex-1"
          />
        </div>

        {/* Mode toggle + Submit */}
        <div className="flex items-center gap-3 mt-3">
          <div className="flex items-center bg-background rounded-lg p-0.5">
            <button
              onClick={() => setMode('preview')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-1 ${
                mode === 'preview'
                  ? 'bg-surface text-textMain shadow-sm'
                  : 'text-textMuted'
              }`}
            >
              <Eye className="w-3 h-3" />
              Preview
            </button>
            <button
              onClick={() => setMode('import')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-1 ${
                mode === 'import'
                  ? 'bg-surface text-primary shadow-sm'
                  : 'text-textMuted'
              }`}
            >
              <Download className="w-3 h-3" />
              Import
            </button>
          </div>

          <button
            onClick={handleScrape}
            disabled={!url.trim() || loading}
            className="btn-primary ml-auto"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Scraping...
              </>
            ) : mode === 'preview' ? (
              'Preview Tasks'
            ) : (
              'Import Tasks'
            )}
          </button>
        </div>

        {error && (
          <p className="text-danger text-sm mt-3 animate-fade-in">{error}</p>
        )}
      </div>

      {/* Results */}
      {results && (
        <div className="glass-card p-4 animate-slide-up">
          <p className="text-sm font-semibold text-textMain mb-3">
            {results.message ||
              `${results.items?.length || 0} items found`}
          </p>

          <div className="space-y-2 max-h-96 overflow-y-auto">
            {(results.items || results.tasks || []).map((item, i) => (
              <div
                key={i}
                className="p-3 rounded-lg bg-background border border-borderline/50"
              >
                <p className="text-sm text-textMain">{item.text}</p>
                {item.startTime && (
                  <p className="text-xs text-textMuted mt-1">
                    {new Date(item.startTime).toLocaleDateString()}
                  </p>
                )}
                {item.type && (
                  <span className="text-[10px] text-textMuted uppercase mt-1 inline-block">
                    Source: {item.type}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ScraperForm;
