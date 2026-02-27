// src/Snake.tsx
import { useState } from 'react';
import GameWindow from './components/GameWindow';

export default function Snake() {
  const [open, setOpen] = useState(true);

  return (
    <div className="w-screen h-screen bg-gray-900">
      {open && <GameWindow onClose={() => setOpen(false)} />}
    </div>
  );
}
