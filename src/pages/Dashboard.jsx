import { useEffect, useState } from "react";
import Sidebar from "../Sidebar";
import TopBar from "../TopBar";
import FolderGrid from "../FolderGrid";
import FileItem from "../FileItem";
import { supabase } from "../supabase";

export default function Dashboard({ user }) {
  const [folders, setFolders] = useState([]);
  const [files, setFiles] = useState([]);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [currentFolder, setCurrentFolder] = useState(null);
  const [folderHistory, setFolderHistory] = useState([]);
  const [isTrashMode, setIsTrashMode] = useState(false);
  const [viewMode, setViewMode] = useState("home");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetchData();
  }, [currentFolder, isTrashMode, viewMode]);

  async function fetchData() {
    let folderQuery = supabase.from("folders").select("*").eq("user_id", user.id);
    let fileQuery = supabase.from("files").select("*").eq("user_id", user.id);

    if (isTrashMode) {
      folderQuery = folderQuery.not("deleted_at", "is", null);
      fileQuery = fileQuery.not("deleted_at", "is", null);
    } else {
      folderQuery = folderQuery.is("deleted_at", null);
      fileQuery = fileQuery.is("deleted_at", null);

      if (viewMode === "recent") {
        fileQuery = fileQuery.order("created_at", { ascending: false }).limit(10);
      } else if (viewMode === "my-drive") {
        if (currentFolder) {
          folderQuery = folderQuery.eq("parent_id", currentFolder);
          fileQuery = fileQuery.eq("folder_id", currentFolder);
        } else {
          folderQuery = folderQuery.is("parent_id", null);
          fileQuery = fileQuery.is("folder_id", null);
        }
      } else if (viewMode === "home") {
        fileQuery = fileQuery.order("created_at", { ascending: false }).limit(5);
        folderQuery = folderQuery.limit(5);
      }
    }

    const { data: folderData } = await folderQuery;
    const { data: fileData } = await fileQuery;

    const filesWithUrls = await Promise.all(
      (fileData || []).map(async (f) => {
        const { data } = supabase.storage.from("drive-clone").getPublicUrl(f.path);
        return { ...f, url: data.publicUrl };
      })
    );

    setFolders(folderData || []);
    setFiles(filesWithUrls || []);
  }

  function pickFile() {
    return new Promise((resolve) => {
      const input = document.createElement("input");
      input.type = "file";
      input.onchange = () => resolve(input.files[0]);
      input.click();
    });
  }

  async function handleUploadFile() {
    const file = await pickFile();
    if (!file) return;

    const filePath = `${user.id}/${Date.now()}_${file.name}`;
    const { error } = await supabase.storage.from("drive-clone").upload(filePath, file);

    if (!error) {
      await supabase.from("files").insert({
        name: file.name,
        path: filePath,
        user_id: user.id,
        folder_id: currentFolder,
      });
      fetchData();
    }
    setIsMenuOpen(false);
  }

  async function handleNewFolder() {
    const name = prompt("Enter folder name");
    if (name) {
      await supabase.from("folders").insert({
        name,
        user_id: user.id,
        parent_id: currentFolder,
      });
      fetchData();
    }
    setIsMenuOpen(false);
  }

  async function handleDeleteFolder(folderId) {
    await supabase
      .from("folders")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", folderId);
    fetchData();
  }

  async function handleDeleteFile(fileId) {
    await supabase
      .from("files")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", fileId);
    fetchData();
  }

  async function handleRestoreFolder(folderId) {
    await supabase.from("folders").update({ deleted_at: null }).eq("id", folderId);
    fetchData();
  }

  async function handleRestoreFile(fileId) {
    await supabase.from("files").update({ deleted_at: null }).eq("id", fileId);
    fetchData();
  }

  async function handleRenameFolder(folderId, oldName) {
    const newName = prompt("Enter new folder name", oldName);
    if (newName && newName !== oldName) {
      await supabase.from("folders").update({ name: newName }).eq("id", folderId);
      fetchData();
    }
  }

  async function handleRenameFile(fileId, oldName) {
    const newName = prompt("Enter new file name", oldName);
    if (newName && newName !== oldName) {
      await supabase.from("files").update({ name: newName }).eq("id", fileId);
      fetchData();
    }
  }

  async function handleShareFile(file) {
    const { data } = supabase.storage.from("drive-clone").getPublicUrl(file.path);
    const publicUrl = data.publicUrl;
    await navigator.clipboard.writeText(publicUrl);
    alert(`Link copied: ${publicUrl}`);
  }

  function handleFolderClick(folder) {
    setFolderHistory((prev) => [...prev, currentFolder]);
    setCurrentFolder(folder.id);
  }

  function handleBack() {
    if (folderHistory.length > 0) {
      const prev = [...folderHistory];
      const last = prev.pop();
      setFolderHistory(prev);
      setCurrentFolder(last);
    } else {
      setCurrentFolder(null);
    }
  }

  const filteredFolders = folders.filter(folder =>
    folder.name.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const filteredFiles = files.filter(file =>
    file.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
      <Sidebar
        onNewFolder={handleNewFolder}
        onUploadFile={handleUploadFile}
        setViewMode={(mode) => {
          setViewMode(mode);
          setIsTrashMode(false);
          setCurrentFolder(null);
        }}
        setIsTrashMode={setIsTrashMode}
        setCurrentFolder={setCurrentFolder}
        setFolderHistory={setFolderHistory}
        setIsMenuOpen={setIsMenuOpen}
        isMenuOpen={isMenuOpen}   
      />

      <div className="flex-1 flex flex-col">
        <TopBar
          user={user}
          onLogout={() => supabase.auth.signOut()}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
        />

        <div className="p-6 space-y-6 animate-fadeIn">
          {/* Header */}
          <div className="flex justify-between items-center mb-4 relative">
            <div className="flex items-center gap-3">
              {currentFolder && !isTrashMode && viewMode === "my-drive" && (
                <button
                  onClick={handleBack}
                  className="px-4 py-2 bg-gradient-to-r from-indigo-400 to-purple-500 text-white rounded-lg shadow hover:scale-105 transition-transform"
                >
                  ← Back
                </button>
              )}
              <h1 className="text-2xl font-bold text-gray-800">
                {isTrashMode
                  ? "🗑 Trash"
                  : viewMode === "recent"
                  ? "🕒 Recent Files"
                  : viewMode === "my-drive"
                  ? "📂 My Drive"
                  : viewMode === "about"
                  ? "ℹ️ About / Contact Me"
                  : "🏠 Home"}
              </h1>
            </div>
          </div>

          {/* 🏠 Home view */}
          {viewMode === "home" && (
            <div className="space-y-10">
              <section>
                <h2 className="text-lg font-semibold mb-3">⭐ Recent Folders</h2>
                <FolderGrid
                  folders={filteredFolders}
                  onFolderClick={() => {}}
                  renderActions={null}
                />
              </section>
              <section>
                <h2 className="text-lg font-semibold mb-3">⭐ Recent Files</h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredFiles.map((file) => (
                    <FileItem key={file.id} file={file} />
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* 📂 Drive, 🕒 Recent, 🗑 Trash */}
          {viewMode !== "home" && viewMode !== "about" && (
            <div className="space-y-8">
              {/* Folders */}
              <section>
                <h2 className="text-lg font-semibold">📁 Folders</h2>
                <FolderGrid
                  folders={filteredFolders}
                  onFolderClick={(folder) => {
                    if (!isTrashMode) handleFolderClick(folder);
                  }}
                  renderActions={(folder) =>
                    isTrashMode ? (
                      <button
                        onClick={() => handleRestoreFolder(folder.id)}
                        className="text-green-600 hover:underline"
                      >
                        Restore
                      </button>
                    ) : (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleRenameFolder(folder.id, folder.name)}
                          className="text-blue-600 hover:underline"
                        >
                          Rename
                        </button>
                        <button
                          onClick={() => handleDeleteFolder(folder.id)}
                          className="text-red-600 hover:underline"
                        >
                          Delete
                        </button>
                      </div>
                    )
                  }
                />
              </section>

              {/* Files */}
              <section>
                <h2 className="text-lg font-semibold">📄 Files</h2>
                <div className="space-y-2">
                  {filteredFiles.map((file) => (
                    <div
                      key={file.id}
                      className="flex justify-between items-center bg-white p-3 rounded-lg shadow hover:shadow-md transition"
                    >
                      <div
                        onClick={() => !isTrashMode && window.open(file.url, "_blank")}
                        className="cursor-pointer flex-1"
                      >
                        <FileItem file={file} />
                      </div>
                      {isTrashMode ? (
                        <button
                          onClick={() => handleRestoreFile(file.id)}
                          className="text-green-600 hover:underline"
                        >
                          Restore
                        </button>
                      ) : (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleRenameFile(file.id, file.name)}
                            className="text-blue-600 hover:underline"
                          >
                            Rename
                          </button>
                          <button
                            onClick={() => handleShareFile(file)}
                            className="text-purple-600 hover:underline"
                          >
                            Share
                          </button>
                          <button
                            onClick={() => handleDeleteFile(file.id)}
                            className="text-red-600 hover:underline"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
