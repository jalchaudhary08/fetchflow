import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-obsidian text-slate-100">
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6">
        <p className="text-sm font-medium text-indigo-300">Legal</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-white">Privacy Policy</h1>
        <p className="mt-3 text-sm text-slate-400">Last updated: December 12, 2026</p>
        <div className="prose prose-invert mt-8 max-w-none prose-headings:font-display prose-headings:text-white prose-p:text-slate-300 prose-li:text-slate-300">
          <p>This policy explains how FetchFlow handles information when a workspace owner or invited client uses the service. Do not upload information unless you are authorized to share it.</p>
          <h2>Information we process</h2>
          <ul><li>Account and workspace details, such as name, email address and authentication identifiers.</li><li>Client details and document-request information entered by workspace members.</li><li>Files uploaded through a client portal, together with file metadata and review status.</li><li>Service, security and audit events needed to operate, protect and troubleshoot the service.</li><li>Billing and subscription status returned by payment providers. Payment card and bank credentials are handled by the relevant payment provider, not stored by FetchFlow.</li></ul>
          <h2>How information is used</h2>
          <p>We use information to provide document collection, file review, reminders, workspace administration, customer support, billing status, fraud prevention, security and service improvement. Optional AI pre-checks may process submitted file content to provide a preliminary quality or document-type signal. AI output is not a final approval and requires human review.</p>
          <h2>Storage and service providers</h2>
          <p>FetchFlow is designed to use Supabase for authentication and database services, Cloudflare R2 for private file storage, Resend for transactional email, Google Gemini when AI pre-check is enabled, and Stripe or Razorpay for payments when configured. These providers process information under their own terms and privacy documentation. Only enable integrations that have been properly configured.</p>
          <h2>Sharing and access</h2>
          <p>Workspace members can access information permitted by their workspace role. A client portal link may allow its recipient to submit documents for the associated request. Do not forward portal links to unauthorized people. We do not sell personal information. Information may be disclosed to service providers, when legally required, or to protect users and the service.</p>
          <h2>Retention and deletion</h2>
          <p>Information is retained while needed to provide the service, meet legal obligations, resolve disputes and enforce agreements. Workspace owners should remove documents they no longer need. Deletion requests can be submitted through the contact options on this website; some records may need to be retained for security, accounting or legal reasons.</p>
          <h2>Security</h2>
          <p>We use access controls and security measures appropriate to the service, but no internet service or storage system can be guaranteed completely secure. Workspace owners are responsible for managing team access and sharing client links safely.</p>
          <h2>Your choices and contact</h2>
          <p>You may request access, correction or deletion of personal information, subject to applicable law and legitimate retention needs. Use the Contact page to submit a request. Before accepting paid customers, the operator must publish its verified legal/business identity and a monitored privacy contact address here.</p>
          <h2>Policy changes</h2>
          <p>This policy may be updated as the service and legal requirements change. The latest version will be published on this page.</p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
