import {
  ArrowUpTrayIcon,
  XMarkIcon,
  DocumentIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
} from "@heroicons/react/24/outline";
import { useState } from "react";

export interface UploadedFile {
  id: string;
  name: string;
  size: number;
  status: "uploading" | "success" | "error";
  progress: number;
  file?: File;
  category?: string; // server-side document category id
}

interface FileUploadProps {
  onFilesChange: (files: UploadedFile[]) => void;
  acceptedTypes?: string;
  maxSize?: number;
  categories?: Array<{ id: string; label: string }>; // optional categories to classify each file
}

export function FileUpload({
  onFilesChange,
  acceptedTypes = ".pdf,.jpg,.jpeg,.png",
  maxSize = 10,
  categories,
}: FileUploadProps) {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return (
      Math.round((bytes / Math.pow(k, i)) * 100) / 100 +
      " " +
      sizes[i]
    );
  };

  const handleFiles = (fileList: FileList) => {
    const inputFiles = Array.from(fileList);
    const newFiles: UploadedFile[] = inputFiles.map((file) => {
      // basic client-side size validation (MB)
      const tooBig = file.size > maxSize * 1024 * 1024;
      return {
        id: Math.random().toString(36).substr(2, 9),
        name: file.name,
        size: file.size,
        status: tooBig ? "error" : "uploading",
        progress: tooBig ? 0 : 0,
        file,
        category: categories && categories.length ? categories[0].id : undefined,
      };
    });

    setFiles((prev) => [...prev, ...newFiles]);

    // Simulate upload
    newFiles.forEach((file) => {
      if (file.status === "error") return;
      simulateUpload(file.id);
    });

    onFilesChange([...files, ...newFiles]);
  };

  const simulateUpload = (fileId: string) => {
    let progress = 0;
    const interval = setInterval(() => {
      progress += 10;
      setFiles((prev) =>
        prev.map((f) =>
          f.id === fileId ? { ...f, progress } : f,
        ),
      );

      if (progress >= 100) {
        clearInterval(interval);
        setFiles((prev) =>
          prev.map((f) =>
            f.id === fileId
              ? {
                  ...f,
                  status: "success" as const,
                  progress: 100,
                }
              : f,
          ),
        );
      }
    }, 200);
  };

  const removeFile = (fileId: string) => {
    const updatedFiles = files.filter((f) => f.id !== fileId);
    setFiles(updatedFiles);
    onFilesChange(updatedFiles);
  };

  const updateCategory = (fileId: string, categoryId: string) => {
    const updated = files.map((f) =>
      f.id === fileId ? { ...f, category: categoryId } : f,
    );
    setFiles(updated);
    onFilesChange(updated);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleFileInput = (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    if (e.target.files) {
      handleFiles(e.target.files);
    }
  };

  return (
    <div className="space-y-4">
      {/* Drop Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300
          ${
            isDragging
              ? "border-[#154a84] bg-blue-50"
              : "border-[#e5eaf2] bg-white hover:border-[#154a84]"
          }
        `}
      >
        <ArrowUpTrayIcon
          className={`w-12 h-12 mx-auto mb-4 ${isDragging ? "text-[#154a84]" : "text-[#64748b]"}`}
        />
        <p className="mb-2 text-[#0f172a]">
          Arraste e solte seus arquivos aqui
        </p>
        <p className="text-sm text-[#64748b] mb-4">ou</p>
        <label className="inline-flex items-center gap-2 px-6 py-3 bg-[#154a84] text-white rounded-lg cursor-pointer hover:bg-[#0f3c6e] transition-colors">
          <ArrowUpTrayIcon className="w-4 h-4" />
          Selecionar Arquivos
          <input
            type="file"
            multiple
            accept={acceptedTypes}
            onChange={handleFileInput}
            className="hidden"
          />
        </label>
        <p className="text-xs text-[#64748b] mt-4">
          Formatos aceitos: PDF, JPG, PNG (máx. {maxSize}MB por
          arquivo)
        </p>
      </div>

      {/* Files List */}
      {files.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm text-[#64748b]">
            Arquivos ({files.length})
          </p>
          {files.map((file) => (
            <div
              key={file.id}
              className="flex items-center gap-4 p-4 bg-white rounded-lg border border-[#e5eaf2]"
            >
              <div className="shrink-0">
                {file.status === "success" && (
                  <CheckCircleIcon className="w-5 h-5 text-[#16a34a]" />
                )}
                {file.status === "error" && (
                  <ExclamationCircleIcon className="w-5 h-5 text-[#dc2626]" />
                )}
                {file.status === "uploading" && (
                  <DocumentIcon className="w-5 h-5 text-[#154a84]" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-[#0f172a] truncate">
                  {file.name}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <p className="text-xs text-[#64748b]">
                    {formatFileSize(file.size)}
                  </p>
                  {file.status === "uploading" && (
                    <p className="text-xs text-[#154a84]">
                      {file.progress}%
                    </p>
                  )}
                </div>
                {file.status === "uploading" && (
                  <div className="w-full h-1 bg-[#e5eaf2] rounded-full mt-2 overflow-hidden">
                    <div
                      className="h-full bg-[#154a84] transition-all duration-300"
                      style={{ width: `${file.progress}%` }}
                    />
                  </div>
                )}
                {categories && categories.length > 0 && (
                  <div className="mt-2">
                    <label className="text-xs text-[#64748b] mr-2">Categoria:</label>
                    <select
                      className="text-sm border rounded px-2 py-1"
                      value={file.category || categories[0].id}
                      onChange={(e) => updateCategory(file.id, e.target.value)}
                      aria-label="Categoria do documento"
                      title="Categoria do documento"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>{c.label}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
              <button
                onClick={() => removeFile(file.id)}
                className="shrink-0 p-1 hover:bg-red-50 rounded transition-colors"
                aria-label={`Remover ${file.name}`}
                title={`Remover ${file.name}`}
              >
                <XMarkIcon className="w-4 h-4 text-[#dc2626]" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}