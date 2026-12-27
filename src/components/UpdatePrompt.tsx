import {RefreshCw} from 'lucide-react';
import React, {useEffect, useState} from 'react';
import {applyAppUpdate, PWA_UPDATE_EVENT} from '../lib/pwaUpdate';

interface UpdatePromptProps {
  message?: string;
  buttonLabel?: string;
}

export const UpdatePrompt: React.FC<UpdatePromptProps> = ({
  message = 'تتوفر نسخة جديدة من التطبيق',
  buttonLabel = 'تحديث',
}) => {
  const [hasUpdate, setHasUpdate] = useState(false);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    const onAvailable = () => {
      setHasUpdate(true);
    };
    window.addEventListener(PWA_UPDATE_EVENT, onAvailable);
    // In case the SW event fired before this component mounted
    if ((window as unknown as {__pwaUpdateReady?: boolean}).__pwaUpdateReady) {
      setHasUpdate(true);
    }
    return () => {
      window.removeEventListener(PWA_UPDATE_EVENT, onAvailable);
    };
  }, []);

  if (!hasUpdate) return null;

  const handleUpdate = () => {
    if (updating) return;
    setUpdating(true);
    void applyAppUpdate();
  };

  return (
    <div className="update-toast" role="status" aria-live="polite">
      <span className="update-toast-text">{message}</span>
      <button
        type="button"
        className="update-toast-btn on"
        disabled={updating}
        onClick={handleUpdate}
      >
        <RefreshCw
          size={15}
          className={updating ? 'update-spin' : undefined}
          aria-hidden="true"
        />
        <span>{buttonLabel}</span>
      </button>
    </div>
  );
};
