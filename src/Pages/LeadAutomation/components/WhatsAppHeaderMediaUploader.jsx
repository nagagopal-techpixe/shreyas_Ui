import React, { useState } from "react";

import {
  ExternalLink,
  FileText,
  Image as ImageIcon,
  LoaderCircle,
  UploadCloud,
  Video,
  X,
} from "lucide-react";

import { uploadWhatsAppAutomationMedia } from "../../../api/leadAutomationApi";

const MEDIA_RULES = {
  IMAGE: {
    accept: "image/jpeg,image/png",
    label: "JPG or PNG",
    maxBytes: 5 * 1024 * 1024,
  },

  VIDEO: {
    accept: "video/mp4,video/3gpp",
    label: "MP4 or 3GP",
    maxBytes: 16 * 1024 * 1024,
  },

  DOCUMENT: {
    accept:
      "application/pdf,text/plain,.pdf,.txt,.doc,.docx,.xls,.xlsx,.ppt,.pptx",
    label: "PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX, or TXT",
    maxBytes: 100 * 1024 * 1024,
  },
};

const formatFileSize = (size = 0) => {
  const bytes = Number(size) || 0;

  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const WhatsAppHeaderMediaUploader = ({
  step,
  headerMedia,
  onChange,
}) => {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  if (!headerMedia) {
    return null;
  }

  const format = String(headerMedia.format || "")
    .trim()
    .toUpperCase();

  const rule = MEDIA_RULES[format];

  if (!rule) {
    return null;
  }

  const inputId = `whatsapp-header-media-${step}`;

  const hasUploadedFile = Boolean(
    headerMedia.relativePath || headerMedia.url,
  );

  const resetMedia = () => {
    setUploadError("");

    onChange({
      format,
      url: "",
      filename: "",
      originalName: "",
      storedName: "",
      mimeType: "",
      size: 0,
      relativePath: "",
    });
  };

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];

    event.target.value = "";

    if (!file) {
      return;
    }

    if (file.size > rule.maxBytes) {
      setUploadError(
        `${format} file must not exceed ${Math.round(
          rule.maxBytes / (1024 * 1024),
        )} MB.`,
      );

      return;
    }

    try {
      setUploading(true);
      setUploadError("");

      const result = await uploadWhatsAppAutomationMedia({
        file,
        format,
      });

      const uploadedMedia = result?.data;

      if (
        !uploadedMedia ||
        (!uploadedMedia.relativePath && !uploadedMedia.url)
      ) {
        throw new Error(
          "The backend did not return the uploaded media details.",
        );
      }

      onChange({
        ...uploadedMedia,
        format,
      });
    } catch (error) {
      console.error("WhatsApp media upload failed:", error);

      setUploadError(
        error?.response?.data?.message ||
          error?.message ||
          "Media upload failed.",
      );
    } finally {
      setUploading(false);
    }
  };

  const renderFormatIcon = () => {
    if (format === "IMAGE") {
      return <ImageIcon size={22} />;
    }

    if (format === "VIDEO") {
      return <Video size={22} />;
    }

    return <FileText size={22} />;
  };

  return (
    <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              {renderFormatIcon()}
            </div>

            <div>
              <h5 className="text-base font-black text-[#0C1B3A]">
                Header Media
              </h5>

              <p className="mt-1 text-xs font-semibold text-amber-700">
                This template requires a {format} file.
              </p>
            </div>
          </div>
        </div>

        {hasUploadedFile && (
          <button
            type="button"
            onClick={resetMedia}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-3 py-2 text-xs font-bold text-red-600 transition hover:bg-red-50"
          >
            <X size={15} />
            Remove
          </button>
        )}
      </div>

      <div className="mt-5">
        <input
          id={inputId}
          type="file"
          accept={rule.accept}
          disabled={uploading}
          onChange={handleFileChange}
          className="hidden"
        />

        <label
          htmlFor={inputId}
          className={`flex min-h-[140px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-amber-300 bg-white px-6 py-8 text-center transition hover:border-[#C89B3C] hover:bg-amber-50/40 ${
            uploading ? "pointer-events-none opacity-70" : ""
          }`}
        >
          {uploading ? (
            <LoaderCircle
              size={32}
              className="animate-spin text-[#C89B3C]"
            />
          ) : (
            <UploadCloud size={34} className="text-[#C89B3C]" />
          )}

          <p className="mt-3 text-sm font-black text-[#0C1B3A]">
            {uploading
              ? `Uploading ${format.toLowerCase()}...`
              : hasUploadedFile
                ? `Change ${format.toLowerCase()} file`
                : `Upload ${format.toLowerCase()} file`}
          </p>

          <p className="mt-1 text-xs font-semibold text-slate-500">
            {rule.label} · Maximum{" "}
            {Math.round(rule.maxBytes / (1024 * 1024))} MB
          </p>
        </label>
      </div>

      {uploadError && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-600">
          {uploadError}
        </div>
      )}

      {hasUploadedFile && (
        <div className="mt-5 overflow-hidden rounded-2xl border border-amber-200 bg-white">
          {format === "IMAGE" && headerMedia.url && (
            <img
              src={headerMedia.url}
              alt={headerMedia.filename || "WhatsApp header"}
              className="h-56 w-full object-contain"
            />
          )}

          {format === "VIDEO" && headerMedia.url && (
            <video
              src={headerMedia.url}
              controls
              preload="metadata"
              className="h-64 w-full bg-black object-contain"
            />
          )}

          {format === "DOCUMENT" && (
            <div className="flex items-center gap-4 p-5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                <FileText size={24} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-black text-[#0C1B3A]">
                  {headerMedia.filename ||
                    headerMedia.originalName ||
                    "Document"}
                </p>

                <p className="mt-1 text-xs font-semibold text-slate-500">
                  {headerMedia.mimeType || "Document"}
                  {headerMedia.size
                    ? ` · ${formatFileSize(headerMedia.size)}`
                    : ""}
                </p>
              </div>

              {headerMedia.url && (
                <a
                  href={headerMedia.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:border-[#C89B3C] hover:text-[#C89B3C]"
                  aria-label="Open document"
                >
                  <ExternalLink size={18} />
                </a>
              )}
            </div>
          )}

          <div className="border-t border-slate-100 px-5 py-4">
            <p className="truncate text-sm font-bold text-[#0C1B3A]">
              {headerMedia.originalName ||
                headerMedia.filename ||
                "Uploaded media"}
            </p>

            <p className="mt-1 text-xs font-semibold text-emerald-600">
              Uploaded successfully
              {headerMedia.size
                ? ` · ${formatFileSize(headerMedia.size)}`
                : ""}
            </p>
          </div>
        </div>
      )}

      {format === "DOCUMENT" && hasUploadedFile && (
        <div className="mt-4">
          <label className="mb-2 block text-xs font-bold text-slate-600">
            WhatsApp Document File Name
          </label>

          <input
            type="text"
            value={headerMedia.filename || ""}
            onChange={(event) =>
              onChange({
                ...headerMedia,
                filename: event.target.value,
              })
            }
            placeholder="shreyas-one-city-brochure.pdf"
            className="w-full rounded-xl border border-amber-200 bg-white p-3 text-sm text-gray-900 outline-none focus:border-[#C89B3C]"
          />
        </div>
      )}
    </div>
  );
};

export default WhatsAppHeaderMediaUploader;