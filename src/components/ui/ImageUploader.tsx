"use client";

import React, { useState, useRef } from "react";
import { uploadImagem, deleteImagem } from "@/lib/supabase/storage";
import { Upload, X, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import Image from "next/image";

interface ImageUploaderProps {
  pasta: "carousel" | "galeria" | "capas";
  multiple?: boolean;
  onUploadComplete: (urls: { url: string; path: string }[]) => void;
  currentImageUrl?: string;
  currentImageStoragePath?: string;
  label?: string;
}

interface FileProgress {
  name: string;
  progress: number;
  status: "pending" | "uploading" | "success" | "error";
  url?: string;
  path?: string;
  error?: string;
  previewUrl: string;
}

export default function ImageUploader({
  pasta,
  multiple = false,
  onUploadComplete,
  currentImageUrl,
  currentImageStoragePath,
  label = "Carregar Imagem",
}: ImageUploaderProps) {
  const [dragActive, setDragActive] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [filesQueue, setFilesQueue] = useState<FileProgress[]>([]);
  const [singlePreview, setSinglePreview] = useState<string | null>(currentImageUrl || null);
  const [isUploadingSingle, setIsUploadingSingle] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const validateFile = (file: File): string | null => {
    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowedTypes.includes(file.type)) {
      return "Apenas formatos JPG, PNG, WEBP ou GIF são aceites.";
    }
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      return "Ficheiro demasiado grande (máx 5MB).";
    }
    return null;
  };

  const startUpload = async (files: File[]) => {
    setErrorMsg(null);
    const validFiles: File[] = [];

    // Validate all files
    for (const file of files) {
      const error = validateFile(file);
      if (error) {
        setErrorMsg(error);
        return;
      }
      validFiles.push(file);
    }

    if (validFiles.length === 0) return;

    if (!multiple) {
      // Single file upload
      const file = validFiles[0];
      setIsUploadingSingle(true);
      
      // Local preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setSinglePreview(reader.result as string);
      };
      reader.readAsDataURL(file);

      try {
        // If there was an old image, try to delete it
        if (currentImageStoragePath) {
          try {
            await deleteImagem(currentImageStoragePath);
          } catch (e) {
            console.error("Failed to delete previous image:", e);
          }
        }

        const res = await uploadImagem(file, pasta);
        setSinglePreview(res.url);
        onUploadComplete([res]);
      } catch (err) {
        setErrorMsg((err as Error).message || "Erro ao carregar a imagem.");
        setSinglePreview(currentImageUrl || null);
      } finally {
        setIsUploadingSingle(false);
      }
    } else {
      // Multiple file upload (max 10)
      if (validFiles.length > 10) {
        setErrorMsg("Pode carregar no máximo 10 fotos de uma vez.");
        return;
      }

      // Initialize progress items
      const newQueue: FileProgress[] = validFiles.map((file) => ({
        name: file.name,
        progress: 0,
        status: "pending",
        previewUrl: URL.createObjectURL(file),
      }));

      setFilesQueue((prev) => [...prev, ...newQueue]);

      const uploadedResults: { url: string; path: string }[] = [];

      for (let i = 0; i < validFiles.length; i++) {
        const file = validFiles[i];
        const queueIndex = filesQueue.length + i;

        // Update status to uploading
        updateQueueItem(queueIndex, { status: "uploading", progress: 10 });

        // Simulate upload progress
        const progressInterval = setInterval(() => {
          setFilesQueue((prev) => {
            const next = [...prev];
            if (next[queueIndex] && next[queueIndex].status === "uploading") {
              const currentProgress = next[queueIndex].progress;
              if (currentProgress < 90) {
                next[queueIndex].progress = currentProgress + 10;
              }
            }
            return next;
          });
        }, 150);

        try {
          const res = await uploadImagem(file, pasta);
          clearInterval(progressInterval);
          updateQueueItem(queueIndex, {
            status: "success",
            progress: 100,
            url: res.url,
            path: res.path,
          });
          uploadedResults.push(res);
        } catch (err) {
          clearInterval(progressInterval);
          updateQueueItem(queueIndex, {
            status: "error",
            progress: 100,
            error: (err as Error).message || "Erro no upload",
          });
        }
      }

      // Filter successful uploads and notify parent
      if (uploadedResults.length > 0) {
        onUploadComplete(uploadedResults);
      }
    }
  };

  const updateQueueItem = (index: number, updates: Partial<FileProgress>) => {
    setFilesQueue((prev) => {
      const next = [...prev];
      if (next[index]) {
        next[index] = { ...next[index], ...updates };
      }
      return next;
    });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const filesArray = Array.from(e.dataTransfer.files);
      startUpload(filesArray);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const filesArray = Array.from(e.target.files);
      startUpload(filesArray);
    }
  };

  const triggerFilePicker = () => {
    fileInputRef.current?.click();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      triggerFilePicker();
    }
  };

  const clearSingleImage = async () => {
    if (currentImageStoragePath) {
      try {
        setIsUploadingSingle(true);
        await deleteImagem(currentImageStoragePath);
        onUploadComplete([]);
        setSinglePreview(null);
      } catch {
        setErrorMsg("Erro ao eliminar a imagem.");
      } finally {
        setIsUploadingSingle(false);
      }
    } else {
      setSinglePreview(null);
      onUploadComplete([]);
    }
  };

  const removeQueueItem = (index: number) => {
    setFilesQueue((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="w-full">
      <label className="block text-brand-burgundy font-serif font-semibold mb-2">
        {label}
      </label>

      {/* Drag and Drop Zone */}
      {!multiple && singlePreview ? (
        <div className="relative rounded-xl overflow-hidden border border-brand-rose/30 aspect-[16/9] bg-white group shadow-inner">
          <Image
            src={singlePreview}
            alt="Preview"
            fill
            className="object-cover"
          />
          {isUploadingSingle && (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center backdrop-blur-sm">
              <Loader2 className="w-8 h-8 text-brand-creme animate-spin" />
            </div>
          )}
          <button
            type="button"
            onClick={clearSingleImage}
            className="absolute top-2 right-2 bg-brand-burgundy text-brand-creme p-1.5 rounded-full hover:bg-red-700 transition duration-150 shadow"
            title="Remover imagem"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div
          role="button"
          tabIndex={0}
          onClick={triggerFilePicker}
          onKeyDown={handleKeyDown}
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          aria-label="Upload de imagem"
          className={`relative border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center transition-all duration-200 cursor-pointer min-h-[160px] ${
            dragActive
              ? "border-brand-rose bg-brand-rose/10 scale-[1.01]"
              : "border-brand-rose/30 bg-brand-creme/50 hover:bg-white hover:border-brand-rose/60"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple={multiple}
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={handleFileChange}
          />
          <Upload className={`w-8 h-8 mb-3 transition-colors ${dragActive ? "text-brand-rose" : "text-brand-rose/60"}`} />
          <p className="text-sm font-medium text-brand-burgundy text-center">
            {dragActive
              ? "Solte as fotos aqui..."
              : multiple
              ? "Arraste e solte fotos ou clique para navegar"
              : "Arraste e solte uma foto ou clique para navegar"}
          </p>
          <p className="text-xs text-brand-burgundy/60 mt-1">
            Formatos suportados: JPG, PNG, WEBP, GIF (máx 5MB por foto)
          </p>
        </div>
      )}

      {/* Error Alert */}
      {errorMsg && (
        <div className="flex items-center gap-2 mt-2 text-sm text-red-600 bg-red-50 p-2.5 rounded-lg border border-red-200">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Previews / Queue for Multiple File Upload */}
      {multiple && filesQueue.length > 0 && (
        <div className="mt-4 space-y-3">
          <h4 className="text-xs font-semibold text-brand-burgundy uppercase tracking-wider">
            Fila de Carregamento ({filesQueue.length})
          </h4>
          <div className="flex flex-col gap-2 max-h-[300px] overflow-y-auto pr-1">
            {filesQueue.map((item, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-2 rounded-lg bg-white border border-brand-rose/10 shadow-sm"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative w-12 h-12 rounded overflow-hidden shrink-0 border border-brand-rose/20 bg-brand-creme">
                    <Image
                      src={item.previewUrl}
                      alt="Thumbnail"
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-brand-burgundy truncate max-w-[150px] sm:max-w-[250px]">
                      {item.name}
                    </p>
                    {item.status === "uploading" && (
                      <div className="w-24 sm:w-36 bg-brand-creme rounded-full h-1.5 mt-1 overflow-hidden">
                        <div
                          className="bg-brand-rose h-1.5 rounded-full transition-all duration-150"
                          style={{ width: `${item.progress}%` }}
                        />
                      </div>
                    )}
                    {item.status === "success" && (
                      <span className="text-[10px] text-green-600 font-semibold flex items-center gap-1 mt-0.5">
                        <CheckCircle2 className="w-3 h-3" /> Concluído
                      </span>
                    )}
                    {item.status === "error" && (
                      <span className="text-[10px] text-red-600 font-semibold flex items-center gap-1 mt-0.5">
                        <AlertCircle className="w-3 h-3" /> {item.error || "Erro"}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {item.status !== "uploading" && (
                    <button
                      type="button"
                      onClick={() => removeQueueItem(index)}
                      className="text-brand-burgundy/60 hover:text-brand-burgundy p-1"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                  {item.status === "uploading" && (
                    <Loader2 className="w-4 h-4 text-brand-rose animate-spin" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
