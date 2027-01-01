"use client";
import "./file-upload-dropzone.css";

import { useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

export interface FileUploadDropzoneProps {
  accept?: string;
  ariaLabel?: string;
  className?: string;
  disabled?: boolean;
  files?: readonly File[];
  maxFiles?: number;
  maxSize?: number;
  multiple?: boolean;
  onFilesChange?: (files: File[]) => void;
  uploading?: boolean;
  uploadProgress?: number;
}

function matchesAccept(file: File, accept: string): boolean {
  const rules = accept.split(",").map((rule) => rule.trim().toLocaleLowerCase()).filter(Boolean);
  if (rules.length === 0) return true;
  return rules.some((rule) => {
    if (rule.startsWith(".")) return file.name.toLocaleLowerCase().endsWith(rule);
    if (rule.endsWith("/*")) return file.type.startsWith(rule.slice(0, -1));
    return file.type.toLocaleLowerCase() === rule;
  });
}

function formatFileSize(size: number): string {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

export function FileUploadDropzone({
  accept = "",
  ariaLabel = "Upload files",
  className = "",
  disabled = false,
  files,
  maxFiles,
  maxSize = 10 * 1024 * 1024,
  multiple = true,
  onFilesChange,
  uploading = false,
  uploadProgress = 0,
}: FileUploadDropzoneProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const reducedMotion = useReducedMotion();
  const [internalFiles, setInternalFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState("");
  const selectedFiles = files ?? internalFiles;
  const progress = Number.isFinite(uploadProgress) ? Math.max(0, Math.min(100, uploadProgress)) : 0;
  const sizeLimit = Number.isFinite(maxSize) ? Math.max(0, maxSize) : 10 * 1024 * 1024;
  const fileLimit = multiple && maxFiles !== undefined && Number.isFinite(maxFiles)
    ? Math.max(1, Math.floor(maxFiles)) : multiple ? Number.MAX_SAFE_INTEGER : 1;
  const unavailable = disabled || uploading;

  function commitFiles(next: File[]) {
    if (files === undefined) setInternalFiles(next);
    onFilesChange?.(next);
  }

  function addFiles(fileList: FileList | readonly File[]) {
    if (unavailable) return;
    const incoming = Array.from(fileList);
    if (!multiple && incoming.length > 1) {
      setError("Choose one file at a time.");
      return;
    }
    const invalidType = incoming.find((file) => !matchesAccept(file, accept));
    if (invalidType) {
      setError(`${invalidType.name} is not an accepted file type.`);
      return;
    }
    const oversized = incoming.find((file) => file.size > sizeLimit);
    if (oversized) {
      setError(`${oversized.name} exceeds the ${formatFileSize(sizeLimit)} size limit.`);
      return;
    }
    const combined = multiple ? [...selectedFiles, ...incoming] : incoming.slice(0, 1);
    if (combined.length > fileLimit) {
      setError(`You can select up to ${fileLimit} files.`);
      return;
    }
    setError("");
    commitFiles(combined);
  }

  function removeFile(index: number) {
    commitFiles(selectedFiles.filter((_, fileIndex) => fileIndex !== index));
  }

  return (
    <section aria-label={ariaLabel} className={`reign-loading-bay w-full space-y-3 ${className}`} data-loaded={selectedFiles.length>0}>
      <input
        accept={accept || undefined}
        className="sr-only"
        disabled={unavailable}
        id={inputId}
        multiple={multiple}
        onChange={(event) => {
          if (event.currentTarget.files) addFiles(event.currentTarget.files);
          event.currentTarget.value = "";
        }}
        ref={inputRef}
        tabIndex={-1}
        type="file"
      />
      <div
        className={`rounded-2xl border border-dashed p-6 text-center transition-colors ${isDragging ? "border-blue-400 bg-blue-400/10" : "border-white/20 bg-white/[0.025]"} ${disabled ? "cursor-not-allowed opacity-50" : ""}`}
        onDragEnter={(event) => {
          event.preventDefault();
          if (!unavailable) setIsDragging(true);
        }}
        onDragLeave={(event) => {
          event.preventDefault();
          const nextTarget = event.relatedTarget;
          if (
            event.currentTarget === event.target
            || !(nextTarget instanceof Node)
            || !event.currentTarget.contains(nextTarget)
          ) {
            setIsDragging(false);
          }
        }}
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          if (!unavailable) addFiles(event.dataTransfer.files);
        }}
      >
        <div aria-hidden="true" className="mx-auto mb-3 flex size-10 items-center justify-center rounded-full bg-blue-400/10 text-blue-300">
          <svg fill="none" height="20" viewBox="0 0 24 24" width="20">
            <path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5M5 15v4h14v-4" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" />
          </svg>
        </div>
        <p className="text-sm font-medium text-white">Drop files here, or</p>
        <button
          className="mt-1 text-sm font-medium text-blue-300 underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400"
          disabled={unavailable}
          onClick={() => inputRef.current?.click()}
          type="button"
        >
          browse to upload
        </button>
        <p className="mt-2 text-xs text-white/45">
          {accept ? `Accepted: ${accept}` : "Any file type"} · Up to {formatFileSize(sizeLimit)}
        </p>
      </div>

      <div className="reign-loading-manifest" aria-hidden="true"><span>MANIFEST</span><span>{selectedFiles.length} FILE{selectedFiles.length===1?"":"S"}</span></div>
      {error && <p className="text-sm text-red-300" role="alert">{error}</p>}

      {uploading && (
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-white/60">
            <span>Uploading</span><span>{Math.round(progress)}%</span>
          </div>
          <div
            aria-label="Upload progress"
            aria-valuemax={100}
            aria-valuemin={0}
            aria-valuenow={Math.round(progress)}
            className="h-1.5 overflow-hidden rounded-full bg-white/10"
            role="progressbar"
          >
            <motion.div
              animate={{ width: `${progress}%` }}
              className="h-full rounded-full bg-blue-400"
              initial={false}
              transition={{ duration: reducedMotion ? 0 : 0.25 }}
            />
          </div>
        </div>
      )}

      <ul aria-label="Selected files" className="space-y-2">
        <AnimatePresence initial={false}>
          {selectedFiles.map((file, index) => (
            <motion.li
              animate={{ opacity: 1, height: "auto" }}
              className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.035] px-3 py-2"
              exit={reducedMotion ? undefined : { opacity: 0, height: 0 }}
              initial={reducedMotion ? false : { opacity: 0, height: 0 }}
              key={`${file.name}:${file.size}:${file.lastModified}:${index}`}
            >
              <span className="min-w-0">
                <span className="block truncate text-sm text-white/85">{file.name}</span>
                <span className="text-xs text-white/45">{formatFileSize(file.size)}</span>
              </span>
              <button
                aria-label={`Remove ${file.name}`}
                className="rounded-md px-2 py-1 text-xs text-white/55 hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400"
                disabled={disabled || uploading}
                onClick={() => removeFile(index)}
                type="button"
              >
                Remove
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </section>
  );
}
