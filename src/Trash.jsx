import { useEffect, useState } from "react";
import Sidebar from "../Sidebar";
import TopBar from "../TopBar";
import FolderGrid from "../FolderGrid";
import FileItem from "../FileItem";
import { supabase } from "../supabase";

export default function Trash({ user }) {
  const [folders, setFolders] = useState([]);
  const [files, setFiles] = useState([]);

  useEffect(() => {
    fetchTrash();
  }, []);

  async function fetchTrash() {
    const { data: folderData } = await supabase
      .from("folders")
      .select("*")
      .eq("user_id", user.id)
      .not("deleted_at", "is", null);

    const { data: fileData } = await supabase
      .from("files")
      .select("*")
      .eq("user_id", user.id)
      .not("deleted_at", "is", null);

    const filesWithUrls = await Promise.all(
      (fileData || []).map(async (f) => {
        const { data } = supabase.storage.from("drive-clone").getPublicUrl(f.path);
        return { ...f, url: data.publicUrl };
      })
    );

    setFolders(folderData || []);
    setFiles(filesWithUrls || []);
  }

  async function handleRestoreFolder(folderId) {
    await supabase.from("folders").update({ deleted_at: null }).eq("id", folderId);
    fetchTrash();
  }

  async function handleRestoreFile(fileId) {
    await supabase.from("files").update({ deleted_at: null }).eq("id", fileId);
    fetchTrash();
  }

  async function handlePermanentDeleteFolder(folderId) {
    await supabase.from("folders").delete().eq("id", folderId);
    fetchTrash();
  }

  async function handlePermanentDeleteFile(fileId) {
    await supabase.from("files").delete().eq("id", fileId);
    fetchTrash();
  }

  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1">
        <TopBar user={user} onLogout={() => supabase.auth.signOut()} />
        <div className="p-6">
          <h1 className="text-xl font-semibold mb-4">Trash</h1>

          {/* Folders */}
          <h2 className="text-lg font-semibold mb-2">Folders</h2>
          <FolderGrid
            folders={folders}
            renderActions={(folder) => (
              <div className="flex gap-3">
                <button
                  onClick={() => handleRestoreFolder(folder.id)}
                  className="text-green-600 hover:underline"
                >
                  Restore
                </button>
                <button
                  onClick={() => handlePermanentDeleteFolder(folder.id)}
                  className="text-red-600 hover:underline"
                >
                  Delete Forever
                </button>
              </div>
            )}
          />

          {/* Files */}
          <h2 className="text-lg font-semibold mt-6 mb-2">Files</h2>
          <div className="space-y-2">
            {files.map((file) => (
              <div key={file.id} className="flex justify-between items-center">
                <div className="flex-1">
                  <FileItem file={file} />
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => handleRestoreFile(file.id)}
                    className="text-green-600 hover:underline"
                  >
                    Restore
                  </button>
                  <button
                    onClick={() => handlePermanentDeleteFile(file.id)}
                    className="text-red-600 hover:underline"
                  >
                    Delete Forever
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
