// =============================================================================
// /api/resume/export-batch/route.js — Bulk PDF export endpoint
//
// Template handling: zero direct template imports here.
// getTemplateComponent(id) from templateRegistry.js handles all loading.
// Adding a new template = one line in templateRegistry.js. Done.
//
// vercel.json (project root):
//   {
//     "functions": {
//       "app/api/resume/export-batch/route.js": { "maxDuration": 60 }
//     }
//   }
// =============================================================================

export const runtime = "nodejs";
export const maxDuration = 60;

import { NextResponse } from "next/server";
import chromium from "@sparticuz/chromium";
import puppeteer from "puppeteer-core";
import JSZip from "jszip";
import { createElement } from "react";

// Registry — the only template-related import needed in this file.
// getTemplateComponent(id) dynamically loads whichever component is needed.
import { getTemplateComponent } from "@/resume_templates/hooks/templateRegistry";

const MAX_BATCH_SIZE = 5;

// -----------------------------------------------------------------------------
// renderResumeHTML
//
// Loads the template component via registry (dynamic import, Node.js cached),
// renders it to static HTML, wraps with Tailwind CDN + base styles.
// react-dom/server is dynamically imported to bypass Next.js 15 build check.
// -----------------------------------------------------------------------------
async function renderResumeHTML(resumeData, templateId, sectionOrder) {
  const { renderToStaticMarkup } = await import("react-dom/server");
  const TemplateComponent = await getTemplateComponent(templateId);

  const templateMarkup = renderToStaticMarkup(
    createElement(TemplateComponent, { resumeData, sectionOrder }),
  );

  // Inlined from template's <style jsx> — styled-jsx is a Next.js runtime
  // feature, no-op in renderToStaticMarkup, so injected manually here.
  // Template padding (p-[0.5in]) controls margins — page.pdf margin stays 0.
  const baseStyles = `
    /* Base font — Puppeteer uses system fonts; Georgia covers serif templates */
    .resume-template {
      font-family: Georgia, "Times New Roman", serif;
    }

    /* Links print as black text with no underline */
    a {
      color: black !important;
      text-decoration: none !important;
    }

    /* Ensure colour backgrounds and borders print correctly */
    * {
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    /* Lucide icons: SVGs render fine in Puppeteer — do NOT hide them here.
       Each template's own print styles can hide them if needed. */

    /* Letter page, zero margin — template padding controls the whitespace */
    @page { size: letter; margin: 0; }

    p, li { orphans: 3; widows: 3; }
  `;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <!-- Preconnect for faster CDN font loading -->
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <!-- Tailwind CDN — classes used by the resume templates -->
  <script src="https://cdn.tailwindcss.com"></script>
  <style>${baseStyles}</style>
</head>
<body class="bg-white m-0 p-0">
  ${templateMarkup}
</body>
</html>`;
}

// -----------------------------------------------------------------------------
// Auth
// -----------------------------------------------------------------------------
async function validateToken(authHeader) {
  if (!authHeader?.startsWith("Bearer ")) {
    console.error(
      "[validateToken] Missing or invalid authorization header format",
    );
    return false;
  }
  try {
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
    if (!backendUrl) {
      console.error("[validateToken] NEXT_PUBLIC_BACKEND_URL not set");
      return false;
    }

    const authUrl = `${backendUrl}/api/auth/me`;
    console.log(`[validateToken] Making request to: ${authUrl}`);

    const res = await fetch(authUrl, {
      headers: { Authorization: authHeader },
      signal: AbortSignal.timeout(5000),
    });

    console.log(`[validateToken] Backend response status: ${res.status}`);

    if (!res.ok) {
      const body = await res.text();
      console.error(
        `[validateToken] Auth failed - Status: ${res.status}, Body: ${body}`,
      );
      return false;
    }

    return true;
  } catch (err) {
    console.error(
      `[validateToken] Error during token validation:`,
      err.message,
    );
    return false;
  }
}

// -----------------------------------------------------------------------------
// Cross-platform browser launcher
// -----------------------------------------------------------------------------
async function launchBrowser() {
  if (process.env.CHROME_EXECUTABLE_PATH) {
    return puppeteer.launch({
      executablePath: process.env.CHROME_EXECUTABLE_PATH,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
      headless: true,
      defaultViewport: { width: 1280, height: 800 },
    });
  }

  if (process.env.VERCEL) {
    return puppeteer.launch({
      args: chromium.args,
      defaultViewport: chromium.defaultViewport,
      executablePath: await chromium.executablePath(),
      headless: chromium.headless,
    });
  }

  if (process.platform === "win32") {
    const fs = await import("fs");
    const candidates = [
      "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
      "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
      `${process.env.LOCALAPPDATA}\\Google\\Chrome\\Application\\chrome.exe`,
      `${process.env.LOCALAPPDATA}\\Chromium\\Application\\chrome.exe`,
    ];
    const executablePath = candidates.find((p) => p && fs.existsSync(p));
    if (!executablePath) {
      throw new Error(
        "Chrome not found. Install Chrome or set CHROME_EXECUTABLE_PATH in .env.local",
      );
    }
    return puppeteer.launch({
      executablePath,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
      headless: true,
      defaultViewport: { width: 1280, height: 800 },
    });
  }

  return puppeteer.launch({
    executablePath:
      process.platform === "darwin"
        ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
        : "/usr/bin/google-chrome",
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
    headless: true,
    defaultViewport: { width: 1280, height: 800 },
  });
}

// -----------------------------------------------------------------------------
// POST handler
// -----------------------------------------------------------------------------
// In-memory fallback cooldown (30s) in case backend export-guard is unreachable
const _localExportCooldown = new Map();
const EXPORT_COOLDOWN_SECONDS = 15;

async function checkExportGuard(request) {
  const authHeader = request.headers.get("authorization");
  const forwarded = request.headers.get("x-forwarded-for") || "";
  const clientIp = forwarded.split(",")[0].trim() || "unknown";
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;

  if (backendUrl) {
    try {
      const headers = { "Content-Type": "application/json" };
      if (authHeader) headers["Authorization"] = authHeader;
      if (clientIp !== "unknown") headers["X-Forwarded-For"] = clientIp;

      const res = await fetch(`${backendUrl.replace(/\/$/, "")}/api/resume/export-guard`, {
        method: "POST",
        headers,
        signal: AbortSignal.timeout(5000),
      });

      if (res.status === 429) {
        const data = await res.json().catch(() => ({}));
        return {
          allowed: false,
          retryAfter: data.retryAfter || EXPORT_COOLDOWN_SECONDS,
          message: data.message || `Please wait ${EXPORT_COOLDOWN_SECONDS} seconds before exporting another PDF.`,
        };
      }
      if (res.ok) {
        const data = await res.json();
        return { allowed: true, maxBatch: data.maxBatch || 1 };
      }
    } catch (err) {
      console.warn("[export-batch] export-guard unreachable, using local cooldown:", err.message);
    }
  }

  // Fallback in-memory 30-second freeze per IP
  const now = Date.now();
  const last = _localExportCooldown.get(clientIp) || 0;
  const elapsed = (now - last) / 1000;
  if (elapsed < EXPORT_COOLDOWN_SECONDS) {
    const retryAfter = Math.ceil(EXPORT_COOLDOWN_SECONDS - elapsed);
    return {
      allowed: false,
      retryAfter,
      message: `Please wait ${retryAfter} seconds before exporting another PDF.`,
    };
  }
  _localExportCooldown.set(clientIp, now);
  return { allowed: true, maxBatch: authHeader ? MAX_BATCH_SIZE : 1 };
}

export async function POST(request) {
  const guard = await checkExportGuard(request);
  if (!guard.allowed) {
    return NextResponse.json(
      { error: guard.message, retryAfter: guard.retryAfter },
      { status: 429, headers: { "Retry-After": String(guard.retryAfter) } },
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { resumes } = body;

  if (!Array.isArray(resumes) || resumes.length === 0) {
    return NextResponse.json(
      { error: "resumes array is required and must not be empty" },
      { status: 400 },
    );
  }

  const allowedMax = Math.min(MAX_BATCH_SIZE, guard.maxBatch || 1);
  if (resumes.length > allowedMax) {
    return NextResponse.json(
      {
        error:
          allowedMax === 1
            ? "Guests can export 1 PDF at a time. Sign in to export up to 5 resumes in bulk."
            : `Maximum ${allowedMax} resumes per batch`,
      },
      { status: 400 },
    );
  }

  let browser;
  try {
    browser = await launchBrowser();
  } catch (err) {
    console.error("Browser launch failed:", err);
    return NextResponse.json(
      { error: "PDF generation service unavailable", detail: err.message },
      { status: 503 },
    );
  }

  const zip = new JSZip();
  const errors = [];
  let singleResumePdfBuffer = null;
  let singleResumePdfFileName = null;

  try {
    for (const item of resumes) {
      const { id, resumeData, templateId, fileName, sectionOrder } = item;

      if (!resumeData) {
        errors.push({ id, error: "Missing resumeData" });
        continue;
      }

      try {
        const page = await browser.newPage();
        const html = await renderResumeHTML(
          resumeData,
          templateId,
          sectionOrder,
        );

        await page.setContent(html, { waitUntil: "networkidle0" });

        // Wait for Tailwind CDN to finish processing all utility classes.
        // Without this pause, styles may be unapplied and cause extra PDF pages.
        await page.evaluate(
          () =>
            new Promise((resolve) => {
              requestAnimationFrame(() => requestAnimationFrame(resolve));
            }),
        );

        // Letter width at 96dpi = 816px. This ensures responsive Tailwind
        // classes apply at the correct breakpoint during PDF rendering.
        await page.setViewport({ width: 816, height: 1056 });

        const resumePdfBuffer = await page.pdf({
          format: "Letter",
          printBackground: true,
          preferCSSPageSize: true,
          margin: { top: "0", right: "0", bottom: "0", left: "0" },
        });

        await page.close();

        // Generate timestamp in format YYYYMMDDHHMMSS
        const now = new Date();
        const timestamp = now
          .toISOString()
          .replace(/[-T:.Z]/g, "")
          .slice(0, 14);

        const pdfFileName =
          fileName ||
          `${
            resumeData.contact?.name?.replace(/[^a-z0-9]/gi, "_") || "resume"
          }_${timestamp}.pdf`;

        // For single resume, store the PDF buffer; for multiple, add to zip
        if (resumes.length === 1) {
          singleResumePdfBuffer = resumePdfBuffer;
          singleResumePdfFileName = pdfFileName;
        } else {
          zip.file(pdfFileName, resumePdfBuffer);
        }
      } catch (err) {
        console.error(`PDF failed for ${id}:`, err);
        errors.push({ id, error: err.message });
      }
    }
  } finally {
    await browser.close();
  }

  // If only 1 resume was generated successfully, return it as a single PDF
  if (resumes.length === 1) {
    if (!singleResumePdfBuffer) {
      return NextResponse.json(
        { error: "PDF generation failed", details: errors },
        { status: 500 },
      );
    }

    const pdfNodeBuffer = Buffer.from(singleResumePdfBuffer);
    if (pdfNodeBuffer.length < 100) {
      return NextResponse.json(
        { error: "Generated PDF was empty or corrupted" },
        { status: 500 },
      );
    }

    return new NextResponse(pdfNodeBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Length": String(pdfNodeBuffer.length),
        "Content-Disposition": `attachment; filename="${singleResumePdfFileName}"`,
      },
    });
  }

  // For multiple resumes, return as zip
  if (Object.keys(zip.files).length === 0) {
    return NextResponse.json(
      { error: "All PDF generations failed", details: errors },
      { status: 500 },
    );
  }

  const zipBuffer = await zip.generateAsync({ type: "nodebuffer" });

  return new NextResponse(zipBuffer, {
    status: 200,
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="resumes_export_${Date.now()}.zip"`,
      "X-Export-Count": String(Object.keys(zip.files).length),
      "X-Error-Count": String(errors.length),
    },
  });
}
