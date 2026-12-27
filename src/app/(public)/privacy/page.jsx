export const metadata = {
  title: "Privacy Policy",
  description: "How Resume AI handles your resume files and account data.",
};

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-[#fafafa] py-12 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-gray-200 p-6 sm:p-10 shadow-xs space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-purple-600 mb-2">
            Legal
          </p>
          <h1 className="text-3xl font-bold text-gray-900">Privacy Policy</h1>
          <p className="text-sm text-gray-500 mt-1">Last updated: December 2026</p>
        </div>

        <section className="space-y-2 text-sm text-gray-600 leading-relaxed">
          <h2 className="text-base font-semibold text-gray-900">1. Information We Process</h2>
          <p>
            When you use Resume AI, we process the resume files, job descriptions, and account
            details (name, email, and authentication provider metadata) you submit solely to
            deliver resume parsing, ATS scoring, optimization, and saved-resume features.
          </p>
        </section>

        <section className="space-y-2 text-sm text-gray-600 leading-relaxed">
          <h2 className="text-base font-semibold text-gray-900">2. Temporary Processing &amp; Storage</h2>
          <p>
            Uploaded PDF and DOCX files are processed in memory and are not permanently stored as
            raw files on our servers. Parsed resume content is only saved to your account when you
            explicitly choose to save it.
          </p>
        </section>

        <section className="space-y-2 text-sm text-gray-600 leading-relaxed">
          <h2 className="text-base font-semibold text-gray-900">3. Third-Party AI Processing</h2>
          <p>
            To generate AI suggestions, cover letters, interview questions, and semantic skill
            matches, text extracts may be processed via third-party AI inference providers over
            encrypted HTTPS connections. We do not sell your personal information.
          </p>
        </section>

        <section className="space-y-2 text-sm text-gray-600 leading-relaxed">
          <h2 className="text-base font-semibold text-gray-900">4. Your Controls</h2>
          <p>
            You can view, edit, or delete your saved resumes and active sessions at any time from
            your profile or tool dashboards.
          </p>
        </section>
      </div>
    </main>
  );
}
