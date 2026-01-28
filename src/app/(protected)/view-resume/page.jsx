"use client";

import { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import {
  Upload,
  FileSearch,
  Trash2,
  Eye,
  Download,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Maximize,
} from "lucide-react";
import { toast } from "react-toastify";
import JSZip from "jszip";
import { saveAs } from "file-saver";

// const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:4000";

export default function ViewResume() {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [fileMeta, setFileMeta] = useState(null);
  const inputRef = useRef(null);
  const dropRef = useRef(null);

  // Load cached images
  useEffect(() => {
    try {
      const cached = localStorage.getItem("resume_images");
      if (cached) setImages(JSON.parse(cached));
      const meta = localStorage.getItem("resume_meta");
      if (meta) setFileMeta(JSON.parse(meta));
    } catch {
      localStorage.removeItem("resume_images");
      localStorage.removeItem("resume_meta");
    }
  }, []);

  // Drag & Drop handlers
  useEffect(() => {
    const div = dropRef.current;
    if (!div) return;

    const handleDrop = (e) => {
      e.preventDefault();
      if (e.dataTransfer.files.length > 0) {
        handleUpload({ target: { files: e.dataTransfer.files } });
      }
    };

    const handleDragOver = (e) => e.preventDefault();

    div.addEventListener("drop", handleDrop);
    div.addEventListener("dragover", handleDragOver);

    return () => {
      div.removeEventListener("drop", handleDrop);
      div.removeEventListener("dragover", handleDragOver);
    };
  }, []);

  async function handleUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    // File validation
    const allowed = [".pdf", ".doc", ".docx"];
    const ext = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
    if (!allowed.includes(ext)) {
      toast.error("Only PDF or DOC/DOCX files are allowed.");
      return;
    }

    setLoading(true);
    setProgress(0);

    try {
      const fd = new FormData();
      fd.append("file", file);

      const res = await fetch(`${BACKEND}/api/convert-to-images`, {
        method: "POST",
        body: fd,
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || "Conversion failed");
      }

      const data = await res.json();

      if (!Array.isArray(data.images) || data.images.length === 0)
        throw new Error("No images returned from server");

      setImages(data.images);
      setCurrentPage(0);
      setZoom(1);
      localStorage.setItem("resume_images", JSON.stringify(data.images));

      // Save file metadata
      const meta = {
        name: file.name,
        size: (file.size / 1024).toFixed(2) + " KB",
        pages: data.pages,
        uploadedAt: new Date().toLocaleString(),
      };
      setFileMeta(meta);
      localStorage.setItem("resume_meta", JSON.stringify(meta));

      toast.success("Resume converted successfully");
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Upload failed");
    } finally {
      setLoading(false);
      setProgress(0);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function clearResume() {
    localStorage.removeItem("resume_images");
    localStorage.removeItem("resume_meta");
    setImages([]);
    setFileMeta(null);
    setCurrentPage(0);
    setZoom(1);
    toast.info("Resume cleared");
  }

  function openImage(img) {
    const win = window.open();
    win.document.write(
      `<img src="${img}" style="max-width:100%;margin:auto;display:block"/>`,
    );
  }

  function downloadImage(img, idx) {
    const a = document.createElement("a");
    a.href = img;
    a.download = `resume_page_${idx + 1}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  async function downloadAll() {
    if (!images.length) return;
    const zip = new JSZip();
    images.forEach((img, idx) => {
      const base64 = img.split(",")[1];
      zip.file(`resume_page_${idx + 1}.png`, base64, { base64: true });
    });
    const content = await zip.generateAsync({ type: "blob" });
    saveAs(content, "resume_pages.zip");
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 to-indigo-700 p-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-6xl mx-auto bg-white/10 backdrop-blur-xl p-6 rounded-2xl shadow-xl"
      >
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-center text-white gap-4">
          <div className="flex items-center gap-3">
            <FileSearch className="w-7 h-7" />
            <h1 className="text-3xl font-bold">View Resume</h1>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="flex items-center gap-2 px-4 py-2 bg-white/10 rounded-xl hover:bg-white/20 text-white"
              disabled={loading}
            >
              <Upload className="w-4 h-4" />
              Upload
            </button>
            <input
              ref={inputRef}
              type="file"
              hidden
              accept=".pdf,.doc,.docx"
              onChange={handleUpload}
            />
            <button
              onClick={clearResume}
              className="px-3 py-2 bg-red-500/20 rounded-xl hover:bg-red-500/30"
              disabled={loading}
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              onClick={downloadAll}
              className="px-3 py-2 bg-green-500/20 rounded-xl hover:bg-green-500/30"
              disabled={images.length === 0}
            >
              Download All
            </button>
          </div>
        </div>

        {/* Metadata */}
        {fileMeta && (
          <div className="mt-4 text-white/90 text-sm">
            <p>
              <strong>File:</strong> {fileMeta.name}
            </p>
            <p>
              <strong>Size:</strong> {fileMeta.size}
            </p>
            <p>
              <strong>Pages:</strong> {fileMeta.pages}
            </p>
            <p>
              <strong>Uploaded:</strong> {fileMeta.uploadedAt}
            </p>
          </div>
        )}

        {/* Drag & Drop */}
        <div
          ref={dropRef}
          className="mt-6 p-6 border-2 border-dashed border-white/30 rounded-xl text-center text-white cursor-pointer hover:border-white"
        >
          Drag & Drop Resume Here
        </div>

        {/* Content */}
        <div className="mt-6 text-center">
          {loading && (
            <div className="text-white text-center">
              <p>Processing resume…</p>
              <div className="w-full bg-white/20 h-2 rounded mt-2 overflow-hidden">
                <div
                  className="bg-white h-2 rounded"
                  style={{ width: `${progress}%`, transition: "width 0.3s" }}
                ></div>
              </div>
            </div>
          )}

          {!loading && images.length === 0 && (
            <p className="text-white/80 text-center mt-10">
              Upload a PDF or DOCX to preview your resume.
            </p>
          )}

          {/* Page Controls */}
          {images.length > 0 && (
            <div className="flex justify-center items-center gap-4 mt-4 text-white">
              <button
                onClick={() => setCurrentPage((p) => Math.max(p - 1, 0))}
                disabled={currentPage === 0}
              >
                <ChevronLeft /> Prev
              </button>
              <span>
                Page {currentPage + 1} / {images.length}
              </span>
              <button
                onClick={() =>
                  setCurrentPage((p) => Math.min(p + 1, images.length - 1))
                }
                disabled={currentPage === images.length - 1}
              >
                Next <ChevronRight />
              </button>
              <button onClick={() => setZoom((z) => Math.min(z + 0.2, 3))}>
                <ZoomIn />
              </button>
              <button onClick={() => setZoom((z) => Math.max(z - 0.2, 0.5))}>
                <ZoomOut />
              </button>
              <button onClick={() => setZoom(1)}>
                <Maximize />
              </button>
            </div>
          )}

          {/* Image Display */}
          {images.length > 0 && (
            <motion.div
              key={currentPage}
              className="mt-6 flex justify-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <img
                src={images[currentPage]}
                alt={`page-${currentPage + 1}`}
                className="rounded-lg shadow-md"
                style={{
                  transform: `scale(${zoom})`,
                  transformOrigin: "top center",
                }}
              />
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
