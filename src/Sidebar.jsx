export default function Sidebar({
  onNewFolder,
  onUploadFile,
  setViewMode,
  setIsTrashMode,
  setCurrentFolder,
  setFolderHistory,
  setIsMenuOpen,
  isMenuOpen
}) {
  const menuItems = [
    { label: "Home", icon: "🏠", view: "home" },
    { label: "My Drive", icon: "📂", view: "my-drive" },
    { label: "Recent", icon: "⏱", view: "recent" },
    { label: "Trash", icon: "🗑", trash: true },
    { label: "About / Contact Me", icon: "ℹ️", view: "about" },
  ];

  return (
    <div className="w-64 bg-gradient-to-b from-gray-800 via-gray-900 to-black text-white p-4 space-y-6 shadow-xl rounded-r-3xl">
      {/* + New Button */}
      <button
        onClick={() => setIsMenuOpen((prev) => !prev)}
        className="w-full py-3 rounded-xl bg-gradient-to-r from-pink-500 to-yellow-500 text-white font-semibold shadow-lg hover:scale-105 hover:shadow-2xl transition-all duration-300"
      >
        + New
      </button>

      {/* Dropdown for + New */}
      {isMenuOpen && (
        <div className="mt-2 space-y-2 bg-gray-700 rounded-lg p-3 shadow-lg">
          <button
            onClick={onNewFolder}
            className="w-full px-4 py-2 text-left rounded-md hover:bg-gray-600"
          >
            📁 New Folder
          </button>
          <button
            onClick={onUploadFile}
            className="w-full px-4 py-2 text-left rounded-md hover:bg-gray-600"
          >
            ⬆️ Upload File
          </button>
        </div>
      )}

      {/* Navigation */}
      <nav className="space-y-2">
        {menuItems.map((item, idx) => (
          <button
            key={idx}
            onClick={() => {
              if (item.trash) {
                setIsTrashMode(true);
                setCurrentFolder(null);
                setFolderHistory([]);
              } else {
                setViewMode(item.view);
                setIsTrashMode(false);
                setCurrentFolder(null);
                setFolderHistory([]);
              }
            }}
            className="flex items-center gap-3 w-full px-4 py-3 rounded-lg hover:bg-white/10 transition-all duration-300 hover:translate-x-1"
          >
            <span className="text-lg">{item.icon}</span>
            <span className="font-medium tracking-wide">{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
