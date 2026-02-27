import landscape from "../assets/Landscape.png";
import Installer from "../assets/Installer.png";
import HelpSupport from "../assets/HelpSupport.png";
import explorer from "../assets/explorer.png";
import Folder from "../assets/Folder.jpeg";
import DisplayProperty from "../assets/DisplayProperty.png";
import ControlPanel from "../assets/ControlPanel.png";
import Logo from "../assets/Logo.jpeg";
import MediaPlayer from "../assets/MediaPlayer.jpeg";
import MyMusic from "../assets/MyMusic.png";
import MyPictures from "../assets/MyPictures.png";
import Notepad from "../assets/Notepad.png";
import Paint from "../assets/Paint.png";
import PC from "../assets/PC.jpeg";
import Run from "../assets/Run.png";
import Search from "../assets/Search.png";

function Start() {
  const leftItems = [
    { label: "Internet Explorer", icon: explorer },
    { label: "Microsoft Word 2003", icon: Notepad },
    { label: "Media Player Classic", icon: MediaPlayer },
    { label: "Font Reader", icon: Notepad },
    { label: "Koodo Reader", icon: Notepad },
    { label: "Photon", icon: Notepad },
    { label: "Paint", icon: Paint },
    { label: "Tux Windows XP", icon: Notepad },
  ];

  const rightItems = [
    { label: "My Pictures", icon: MyPictures },
    { label: "My Music", icon: MyMusic },
    { label: "My Computer", icon: PC },
    { label: "Control Panel", icon: ControlPanel },
    { label: "Display Properties", icon: DisplayProperty },
    { label: "Help and Support", icon: HelpSupport },
    { label: "Installer", icon: Installer },
    { label: "Search", icon: Search },
    { label: "Run...", icon: Run },
  ];

  return (
    <div className="w-[330px] overflow-hidden rounded-t-md border border-blue-900 shadow-2xl">
      <div className="flex h-12 items-center gap-2 bg-gradient-to-r from-blue-900 via-blue-700 to-blue-400 px-3">
        <img src={Logo} alt="User" className="h-7 w-7 rounded-full border border-white/70 object-cover" />
        <span className="text-sm font-semibold text-white">Yashi</span>
      </div>

      <div className="flex h-[430px] text-[13px]">
        <div
          className="w-1/2 border-r border-blue-200 p-3"
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,0.96), rgba(255,255,255,0.96)), url(${landscape})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <div className="space-y-2">
            {leftItems.map((item) => (
              <div key={item.label} className="flex items-center gap-2">
                <img src={item.icon} alt={item.label} className="h-5 w-5 rounded-sm object-cover" />
                <span className="leading-tight">{item.label}</span>
              </div>
            ))}
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-blue-100 pt-2 font-medium">
            <div className="flex items-center gap-2">
              <img src={Folder} alt="All Programs" className="h-5 w-5 rounded-sm object-cover" />
              <span>All Programs</span>
            </div>
            <span>{">"}</span>
          </div>
        </div>

        <div className="w-1/2 bg-blue-50 p-3">
          <div className="space-y-2">
            {rightItems.map((item) => (
              <div key={item.label} className="flex items-center gap-2">
                <img src={item.icon} alt={item.label} className="h-5 w-5 rounded-sm object-cover" />
                <span className="leading-tight">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 border-t border-blue-300 bg-gradient-to-r from-blue-900 to-blue-700 p-2 text-white">
        <button
          type="button"
          className="flex items-center gap-2 rounded border border-blue-300 bg-blue-800 px-3 py-1 text-sm"
        >
          <img src={Notepad} alt="Log Off" className="h-4 w-4 object-cover" />
          <span>Log Off</span>
        </button>

        <button
          type="button"
          className="flex items-center gap-2 rounded border border-orange-300 bg-orange-500 px-3 py-1 text-sm"
        >
          <img src={PC} alt="Turn Off Computer" className="h-4 w-4 object-cover" />
          <span>Turn Off Computer</span>
        </button>
      </div>
    </div>
  );
}

export default Start;