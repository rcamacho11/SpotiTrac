// A short confirmation that settles by itself (Figma: Toast).
import React, { useCallback, useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import './Toast.css';

export function useToast(duration = 2400) {
  const [message, setMessage] = useState(null);
  const timer = useRef(null);
  const show = useCallback(
    (text) => {
      clearTimeout(timer.current);
      setMessage(text);
      timer.current = setTimeout(() => setMessage(null), duration);
    },
    [duration],
  );
  useEffect(() => () => clearTimeout(timer.current), []);
  return [message, show];
}

export default function Toast({ message }) {
  return (
    <div className="toast-region" role="status" aria-live="polite">
      {message && (
        <div className="toast">
          <span className="toast__check">
            <Icon name="check" size={14} />
          </span>
          {message}
        </div>
      )}
    </div>
  );
}
