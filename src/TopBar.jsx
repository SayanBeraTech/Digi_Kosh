export default function TopBar({ user, onLogout, searchQuery, setSearchQuery }) {
  return (
    <div className="flex flex-col md:flex-row justify-between items-center bg-white shadow-md px-6 py-4 gap-3 md:gap-0">
      
      {/* Search Bar */}
      <input
        type="text"
        placeholder="🔍 Search files and folders..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        className="border border-gray-300 rounded-full px-5 py-2 w-full md:w-1/3 focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
      />

      {/* User Info + Logout */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center font-bold">
            {user.email?.charAt(0).toUpperCase()}
          </div>
          <span className="text-gray-700 font-medium">{user.email}</span>
        </div>
        
        <button
          onClick={onLogout}
          className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg shadow-sm transition"
        >
          Logout
        </button>
      </div>
    </div>
  );
}
