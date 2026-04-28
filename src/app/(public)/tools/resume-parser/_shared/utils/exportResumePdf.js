// =============================================================================
// exportResumePdf.js — Shared PDF export utility
//
// Calls /api/resume/export-batch with a single resume.
// Returns the PDF as a file download.
// Used by: builder, single parser, bulk parser (per-card export).
// =============================================================================

/**
 * Export one or more resumes as a PDF (single) or ZIP (multiple) download.
 *
 * @param {Array<{ id, resumeData, templateId, fileName? }>} resumes
 * @returns {Promise<{ ok: boolean, error?: string }>}
 */
export async function exportResumePdf(resumes) {
  if (!resumes?.length) return { ok: false, error: "No resumes to export." };

  const accessToken =
    typeof window !== "undefined"
      ? localStorage.getItem("resumeai-accessToken")
      : null;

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
  } catch (err) {
    return { ok: false, error: "Network error. Please try again." };
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    return { ok: false, error: body.error || `Export failed (${res.status})` };
  }

  try {
    const blob = await res.blob();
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
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    return { ok: true };
  } catch (err) {
    return { ok: false, error: "Failed to trigger download." };
  }
}
