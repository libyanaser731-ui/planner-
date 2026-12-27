import {ArrowLeft, ArrowRight, ShieldCheck} from 'lucide-react';
import React from 'react';
import type {AppLang, TranslationDict} from '../lib/i18n';

interface PrivacyPageProps {
  t: TranslationDict;
  lang: AppLang;
  onBack: () => void;
  standalone?: boolean;
}

export const PrivacyPage: React.FC<PrivacyPageProps> = ({
  t,
  lang,
  onBack,
  standalone = false,
}) => {
  const BackIcon = lang === 'ar' ? ArrowRight : ArrowLeft;

  const content = (
    <section className="settings-page" aria-labelledby="privacy-title">
      <div className="settings-topbar">
        <button type="button" className="settings-back-btn" onClick={onBack}>
          <BackIcon size={18} aria-hidden="true" />
          <span>{t.back}</span>
        </button>
        <h2 id="privacy-title" className="settings-heading">
          {t.privacyTitle}
        </h2>
      </div>

      <div className="grid">
        <section className="card wide">
          <div className="row" style={{marginBottom: '6px'}}>
            <ShieldCheck size={22} aria-hidden="true" />
            <strong style={{fontSize: '18px'}}>{t.appName}</strong>
          </div>
          <p style={{marginTop: '8px', marginBottom: 0}}>{t.privacyIntro}</p>
        </section>

        {t.privacyItems.map((item) => (
          <section key={item.title} className="card">
            <h2>{item.title}</h2>
            <p style={{margin: 0}}>{item.body}</p>
          </section>
        ))}
      </div>
    </section>
  );

  if (standalone) {
    return <main id="app">{content}</main>;
  }

  return content;
};
