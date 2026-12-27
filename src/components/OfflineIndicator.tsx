import React from 'react';
import {useOnlineStatus} from '../hooks/useOnlineStatus';

interface OfflineIndicatorProps {
  text?: string;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({text}) => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="offline-toast" role="status" aria-live="polite">
      <span className="offline-dot" />
      <span>
        {text ??
          'وضع عدم الاتصال — التغييرات تُحفظ مؤقتاً وتُزامن عند عودة الإنترنت'}
      </span>
    </div>
  );
};
