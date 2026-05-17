import TopBar from '../components/layout/TopBar';
import ScraperForm from '../components/pro/ScraperForm';
import EmailScraperForm from '../components/pro/EmailScraperForm';
import { Puzzle, ExternalLink } from 'lucide-react';

const integrations = [
  {
    name: 'Web Scraper',
    desc: 'Import tasks from any webpage automatically.',
    status: 'available',
    component: ScraperForm,
  },
  {
    name: 'Email Scraping',
    desc: 'Automatically create tasks from your inbox (past 7 days).',
    status: 'available',
    component: EmailScraperForm,
  },
  {
    name: 'Google Calendar',
    desc: 'Sync your tasks with Google Calendar.',
    status: 'coming-soon',
  },
  {
    name: 'Notion',
    desc: 'Two-way sync with your Notion workspace.',
    status: 'coming-soon',
  },
  {
    name: 'Slack',
    desc: 'Get task notifications in your Slack channels.',
    status: 'coming-soon',
  },
];

const Integrations = () => {
  return (
    <div className="min-h-screen">
      <TopBar title="Integrations" subtitle="Connect your favorite tools" />

      <div className="px-8 py-6 space-y-6">
        {/* Render all available integrations */}
        {integrations
          .filter((i) => i.status === 'available')
          .map((integration) => (
            <div key={integration.name} className="animate-fade-in">
              <integration.component />
            </div>
          ))}

        {/* Upcoming integrations */}
        <div>
          <h3 className="text-sm font-semibold text-textMuted uppercase tracking-wider mb-4">
            Coming Soon
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {integrations
              .filter((i) => i.status === 'coming-soon')
              .map((integration) => (
                <div
                  key={integration.name}
                  className="glass-card p-5 opacity-60"
                >
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-9 h-9 rounded-lg bg-surface border border-borderline flex items-center justify-center">
                      <Puzzle className="w-4 h-4 text-textMuted" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-textMain">
                        {integration.name}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-textMuted">{integration.desc}</p>
                  <span className="inline-block mt-3 text-[10px] px-2 py-0.5 rounded-full bg-borderline text-textMuted font-medium uppercase">
                    Coming Soon
                  </span>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Integrations;
