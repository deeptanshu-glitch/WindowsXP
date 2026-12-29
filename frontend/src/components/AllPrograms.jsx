import Notepad from "../assets/Notepad.png";
import explorer from "../assets/explorer.png";
import Snake from "../assets/Snake.png";
import Paint from "../assets/Paint.png";
import PC from "../assets/PC.jpeg";

function AllPrograms({ onOpenSnake, onOpenNotepad, onOpenExplorer, onOpenPaint, onOpenTerminal, onOpenTaskManager, onClose }) {
  const items = [
    { label: "Notepad", icon: Notepad, onClick: onOpenNotepad },
    { label: "Explorer", icon: explorer, onClick: onOpenExplorer },
    { label: "Paint", icon: Paint, onClick: onOpenPaint },
    { label: "Snake", icon: Snake, onClick: onOpenSnake },
    { label: "Command Prompt", icon: Notepad, onClick: onOpenTerminal },
    { label: "Task Manager", icon: PC, onClick: onOpenTaskManager },
  ];

  return (
    <div className="w-52 rounded-md border border-blue-900 bg-white p-2 shadow-2xl">
      <div className="mb-1 border-b border-blue-100 px-2 pb-1 text-xs font-semibold text-blue-700">
        All Programs
      </div>

      <div className="space-y-1">
        {items.map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => {
              item.onClick?.();
              onClose?.();
            }}
            className="flex w-full items-center gap-2 rounded px-2 py-1 text-left text-sm hover:bg-blue-100"
          >
            <img src={item.icon} alt={item.label} className="h-5 w-5 rounded-sm object-cover" />
            <span>{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default AllPrograms;