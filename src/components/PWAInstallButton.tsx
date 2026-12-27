import React, {useState} from 'react';
import {Download, X} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';

import {TRANSLATIONS, type TranslationDict} from '../lib/i18n';

interface PWAInstallButtonProps {
  t?: TranslationDict;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({t}) => {
  const dict = t ?? TRANSLATIONS.ar;
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  const steps = isIOS ? dict.installIOS : dict.installAndroid;

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={`install-btn${isInstallable ? ' on' : ''}`}
      >
        <Download size={16} aria-hidden="true" />
        <span>{dict.installBtn}</span>
      </button>

      {showGuide && (
        <div
          className="install-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-guide-title"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="install-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="planner-header" style={{marginBottom: '10px'}}>
              <h2 id="install-guide-title" style={{margin: 0}}>
                {dict.installTitle}
              </h2>
              <button
                type="button"
                aria-label={dict.close}
                onClick={() => setShowGuide(false)}
                style={{padding: '8px', minHeight: '38px'}}
              >
                <X size={18} />
              </button>
            </div>
            <p style={{margin: '8px 0 16px'}}>
              {steps.map((line, idx) => (
                <React.Fragment key={idx}>
                  {idx + 1}. {line}
                  {idx < steps.length - 1 && <br />}
                </React.Fragment>
              ))}
            </p>
            <button
              type="button"
              className="on"
              style={{width: '100%'}}
              onClick={() => setShowGuide(false)}
            >
              {dict.gotIt}
            </button>
          </div>
        </div>
      )}
    </>
  );
};
