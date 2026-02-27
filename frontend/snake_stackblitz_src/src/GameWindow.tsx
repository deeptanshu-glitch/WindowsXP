// src/components/GameWindow.tsx
import { useEffect, useState } from 'react';

const GAME_URL = 'https://googlesnake.org/snake/';

export default function GameWindow({ onClose }: { onClose: () => void }) {
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>(
    'loading'
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      if (status === 'loading') setStatus('error');
    }, 4000);
    return () => clearTimeout(timer);
  }, [status]);

  return (
    <div className="fixed top-20 left-32 w-[900px] h-[500px] bg-black rounded shadow-lg">
      <div className="flex justify-between bg-blue-700 text-white px-3 py-1">
        <span>Google Snake</span>
        <button onClick={onClose}>✕</button>
      </div>

      {status === 'error' && (
        <div className="text-white text-center p-4">
          Cannot embed this site.
          <a href={GAME_URL} target="_blank" className="block underline mt-2">
            Open in new tab
          </a>
        </div>
      )}

      <iframe
        src={GAME_URL}
        className={`w-full h-full ${status !== 'success' ? 'hidden' : ''}`}
        onLoad={() => setStatus('success')}
      />
    </div>
  );
}
