// =============================================================================
// exportResumePdf.js — Shared PDF export utility
//
// Calls /api/resume/export-batch with one or more resumes.
// Prevents duplicate concurrent calls, surfaces cooldown/error toasts,
// and delays URL.revokeObjectURL so Chrome never truncates/corrupts downloads.
// =============================================================================
import { toast } from "react-toastify";

let _exportInFlight = false;

/**
 * Export one or more resumes as a PDF (single) or ZIP (multiple) download.
 *
 * @param {Array<{ id, resumeData, templateId, fileName? }>} resumes
 * @returns {Promise<{ ok: boolean, error?: string }>}
 */
export async function exportResumePdf(resumes) {
  if (!resumes?.length) return { ok: false, error: "No resumes to export." };
  if (_exportInFlight) {
    return { ok: false, error: "An export is already in progress." };
  }

  _exportInFlight = true;
  const accessToken =
    typeof window !== "undefined"
      ? localStorage.getItem("resumeai-accessToken")
      : null;

  try {
    let res;
    try {
      res = await fetch("/api/resume/export-batch", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
        body: JSON.stringify({ resumes }),
      });
    } catch {
      const msg = "Network error while exporting PDF. Please try again.";
      toast.error(msg);
      return { ok: false, error: msg };
    }

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      const msg = body.error || `Export failed (${res.status})`;
      toast.error(msg);
      return { ok: false, error: msg };
    }

    const contentType = res.headers.get("content-type") || "";
    if (!contentType.includes("application/pdf") && !contentType.includes("application/zip")) {
      const msg = "Unexpected export response. Please try again.";
      toast.error(msg);
      return { ok: false, error: msg };
    }

    const blob = await res.blob();
    if (!blob || blob.size < 100) {
      const msg = "Generated file was empty. Please try again.";
      toast.error(msg);
      return { ok: false, error: msg };
    }

    const isSingle = resumes.length === 1;
    const defaultName = resumes[0]?.fileName
      ? resumes[0].fileName.replace(/\.pdf$/i, "")
      : resumes[0]?.resumeData?.contact?.name?.replace(/[^a-z0-9]/gi, "_") ||
        "resume";

    const downloadName = isSingle
      ? `${defaultName}.pdf`
      : `resumes_export_${Date.now()}.zip`;

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = downloadName;
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    // Delay revoking blob URL so browser finishes streaming the file to disk
    setTimeout(() => URL.revokeObjectURL(url), 10_000);

    return { ok: true };
  } catch {
    const msg = "Failed to trigger download.";
    toast.error(msg);
    return { ok: false, error: msg };
  } finally {
    _exportInFlight = false;
  }
}
