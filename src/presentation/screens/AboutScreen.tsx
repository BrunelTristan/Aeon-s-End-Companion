import logo from '@presentation/assets/logo.webp';
import { CloseButton } from '@presentation/components/CloseButton';
import { BulbIcon, GitHubIcon } from '@presentation/components/icons';
import { Screen, Section } from '@presentation/components/Screen';
import { useMessages } from '@presentation/i18n/useMessages';

const APP_VERSION = import.meta.env.VITE_APP_VERSION ?? 'dev';
const REPOSITORY = 'https://github.com/BrunelTristan/Aeon-s-End-Companion';

/** What the app is, its version, where to find its code, and the credits. */
export function AboutScreen() {
  const t = useMessages();
  const links = [
    { label: t.about.sourceCode, icon: <GitHubIcon />, url: REPOSITORY },
    { label: t.about.report, icon: <BulbIcon />, url: `${REPOSITORY}/issues` },
  ];
  return (
    <Screen title={t.about.title} corner={<CloseButton />}>
      <div className="max-w-2xl space-y-6">
        <div className="flex items-center gap-3.5">
          <img src={logo} alt="" width="64" height="64" className="rounded-2xl" />
          <div>
            <h2 className="text-lg font-bold text-slate-50">{t.app.title}</h2>
            <p className="text-sm text-slate-400">
              {t.app.version} {APP_VERSION}
            </p>
          </div>
        </div>
        <p className="text-slate-300">{t.about.description}</p>
        <ul className="space-y-2.5 wide:grid wide:grid-cols-2 wide:gap-3 wide:space-y-0">
          {links.map(({ label, icon, url }) => (
            <li key={url}>
              <a
                href={url}
                target="_blank"
                rel="noreferrer"
                className="flex min-h-12 items-center gap-3 rounded-xl border border-slate-700 bg-slate-900 px-4 font-semibold text-slate-100 hover:bg-slate-800"
              >
                {icon}
                <span>
                  {label} <span className="sr-only">({t.about.newTab})</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
        <Section title={t.about.creditsTitle}>
          <p className="text-sm text-slate-300">{t.about.credits}</p>
        </Section>
        <Section title={t.about.licenceTitle}>
          <p className="text-sm text-slate-300">{t.about.licence}</p>
        </Section>
      </div>
    </Screen>
  );
}
