export const metadata = {
  title: "Terms of Service",
  description: "Terms governing use of the Resume AI platform.",
};

export default function TermsOfServicePage() {
  return (
    <main className="min-h-screen bg-[#fafafa] py-12 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-gray-200 p-6 sm:p-10 shadow-xs space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-purple-600 mb-2">
            Legal
          </p>
          <h1 className="text-3xl font-bold text-gray-900">Terms of Service</h1>
          <p className="text-sm text-gray-500 mt-1">Last updated: December 2026</p>
        </div>

        <section className="space-y-2 text-sm text-gray-600 leading-relaxed">
          <h2 className="text-base font-semibold text-gray-900">1. Acceptance of Terms</h2>
          <p>
            By accessing or using Resume AI, you agree to use the platform responsibly for
            personal career preparation and resume optimization.
          </p>
        </section>

        <section className="space-y-2 text-sm text-gray-600 leading-relaxed">
          <h2 className="text-base font-semibold text-gray-900">2. AI-Generated Content</h2>
          <p>
            ATS scores, optimized bullet points, cover letters, and interview answers are
            generated to assist you. You are responsible for reviewing all generated content for
            factual accuracy before submitting it to employers.
          </p>
        </section>

        <section className="space-y-2 text-sm text-gray-600 leading-relaxed">
          <h2 className="text-base font-semibold text-gray-900">3. Fair Usage</h2>
          <p>
            Guest access and automated rate limits protect service reliability for all users.
            Automated scraping, abuse, or attempts to bypass usage limits are prohibited.
          </p>
        </section>
      </div>
    </main>
  );
}
