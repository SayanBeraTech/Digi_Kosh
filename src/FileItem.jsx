export default function FileItem({ file, onDelete, onDownload }) {
  return (
    <div className="p-4 border rounded-lg bg-white shadow hover:shadow-lg transition flex flex-col justify-between">
      {/* File Icon & Name */}
      <div className="flex items-center gap-2 cursor-pointer">
        📄 <span className="font-semibold break-words">{file.name}</span>
      </div>

      {/* Actions */}
      <div className="mt-3 flex gap-3 text-sm">
        <a
          href={file.url}
          target="_blank"
          rel="noreferrer"
          className="text-blue-500 hover:underline"
        >
          Open
        </a>

        {onDownload && (
          <button
            onClick={() => onDownload(file)}
            className="text-green-500 hover:underline"
          >
            Download
          </button>
        )}

        {onDelete && (
          <button
            onClick={() => onDelete(file)}
            className="text-red-500 hover:underline"
          >
            Delete
          </button>
        )}
      </div>
    </div>
  );
}
