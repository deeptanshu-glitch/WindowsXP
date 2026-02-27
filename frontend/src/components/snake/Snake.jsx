import GameWindow from "./GameWindow.jsx";

// Wrapper component that forwards embedded flag and onClose
function Snake({ onClose, isEmbedded = false }) {
  return <GameWindow onClose={onClose} isEmbedded={isEmbedded} />;
}

export default Snake;
