export default function FolderGrid({ folders, onFolderClick, renderActions }) {
  if (!folders || folders.length === 0) {
    return (
      <p className="text-gray-500 text-center mt-6 text-lg animate-pulse">
        No folders found 📂
      </p>
    );
  }

  const gradients = [
    "from-pink-500 via-red-500 to-yellow-500",
    "from-green-400 via-teal-500 to-blue-500",
    "from-purple-500 via-indigo-500 to-pink-500",
    "from-orange-400 via-yellow-500 to-pink-500",
    "from-blue-500 via-cyan-500 to-green-400",
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6 p-4">
      {folders.map((folder, index) => (
        <div
          key={folder.id}
          className={`p-5 rounded-2xl shadow-lg transform transition-all duration-300 hover:scale-105 hover:rotate-1 hover:shadow-2xl cursor-pointer 
            bg-gradient-to-tr ${gradients[index % gradients.length]} text-white`}
        >
          <div
            className="flex flex-col items-center text-center"
            onClick={() => onFolderClick(folder)}
          >
            <div className="text-4xl mb-3 animate-bounce">📁</div>
            <span className="font-semibold text-lg tracking-wide drop-shadow-md">
              {folder.name}
            </span>
          </div>

          {/* Actions */}
          <div className="mt-3 flex justify-center">
            {renderActions && (
              <div className="bg-white/20 rounded-full px-3 py-1 text-sm shadow-sm flex gap-3 hover:bg-white/30 transition">
                {renderActions(folder)}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
