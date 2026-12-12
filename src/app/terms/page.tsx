import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";

export default function TermsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-obsidian text-slate-100">
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6">
        <p className="text-sm font-medium text-indigo-300">Legal</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-white">Terms of Service</h1>
        <p className="mt-3 text-sm text-slate-400">Last updated: December 12, 2026</p>
        <div className="prose prose-invert mt-8 max-w-none prose-headings:font-display prose-headings:text-white prose-p:text-slate-300 prose-li:text-slate-300">
          <p>These terms govern access to FetchFlow. By creating an account or using the service, you agree to these terms. If you use FetchFlow for an organization, you confirm that you are authorized to bind that organization.</p>
          <h2>The service</h2>
          <p>FetchFlow provides workspace tools to create document requests, share client upload links, review submitted files, send reminders and manage related records. Features may depend on your plan, region, provider availability and configuration. We may change or discontinue features with reasonable notice where practicable.</p>
          <h2>Accounts and workspaces</h2>
          <p>You must provide accurate account information, keep credentials secure and promptly notify us of suspected unauthorized access. You are responsible for activity under your account and for assigning appropriate workspace permissions.</p>
          <h2>Acceptable use</h2>
          <ul><li>Use the service only for lawful purposes and only with authority to collect the documents you request.</li><li>Do not upload malware, infringing content, unlawful material or information you are not permitted to process.</li><li>Do not attempt to access another workspace, bypass security controls, disrupt the service or misuse client portal links.</li><li>Do not use automated outputs as a substitute for legally or professionally required human review.</li></ul>
          <h2>Customer content and responsibilities</h2>
          <p>You retain your rights in content you submit. You grant FetchFlow the limited permission needed to host, transmit, scan, organize and process that content to provide the service. You are responsible for providing required privacy notices, obtaining lawful authority or consent, setting appropriate retention periods and responding to data-subject requests.</p>
          <h2>Plans, billing and cancellation</h2>
          <p>Plan features and prices are displayed on the Billing page and at checkout. Paid subscriptions renew according to the billing interval shown by the payment provider until cancelled. You may request cancellation through the account billing controls or support. Unless the checkout terms say otherwise, cancellation stops the next renewal; access generally continues through the already-paid period. Taxes, currency conversion and payment-provider charges may apply as disclosed at checkout.</p>
          <h2>Third-party services</h2>
          <p>Some features rely on third-party services such as Supabase, Cloudflare, Resend, Google Gemini, Stripe and Razorpay. Their availability and terms are outside FetchFlow&apos;s direct control. You may need to accept their terms to use related features.</p>
          <h2>Availability, disclaimers and liability</h2>
          <p>We aim to keep FetchFlow available and secure but do not promise uninterrupted or error-free operation. The service is provided subject to applicable law. To the extent permitted by law, implied warranties are excluded and liability is limited to direct loss caused by our proven breach, subject to any mandatory consumer rights that cannot be excluded.</p>
          <h2>Suspension and termination</h2>
          <p>We may restrict or suspend access where reasonably necessary to protect users, investigate abuse, comply with law, address non-payment or prevent security risks. You may stop using the service and request account closure through support.</p>
          <h2>Changes and contact</h2>
          <p>We may update these terms by publishing a revised version. Material changes will be communicated where required. The service operator&apos;s verified legal identity, business address and support contact must be completed before paid public launch. Use the Contact page for questions.</p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
