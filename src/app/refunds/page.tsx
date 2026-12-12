import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";

export default function RefundsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-obsidian text-slate-100">
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6">
        <p className="text-sm font-medium text-indigo-300">Billing</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-white">Refund & Cancellation Policy</h1>
        <p className="mt-3 text-sm text-slate-400">Last updated: December 12, 2026</p>
        <div className="prose prose-invert mt-8 max-w-none prose-headings:font-display prose-headings:text-white prose-p:text-slate-300 prose-li:text-slate-300">
          <h2>Subscription cancellation</h2>
          <p>You can request cancellation of a recurring subscription at any time using available billing controls or by contacting support. Cancellation prevents the next renewal. Unless a mandatory legal rule or checkout term requires otherwise, your paid features remain available until the end of the current paid billing period. Cancelling does not automatically create a refund for a payment already collected.</p>
          <h2>Refund requests</h2>
          <p>Because FetchFlow provides access to a digital subscription service, payments are not automatically refundable once a billing period has started. However, every request will be reviewed fairly, including duplicate charges, incorrect billing, verified technical failures that prevented paid service use, and any refund rights required by applicable law or the payment provider&apos;s rules. Nothing in this policy removes a consumer right that cannot legally be excluded.</p>
          <h2>How to request help</h2>
          <p>Contact support using the Contact page and include the account email, payment date, plan and payment reference. Never send full card details, passwords, one-time codes or secret API keys. We may request reasonable information to locate the transaction and verify the request.</p>
          <h2>Processing</h2>
          <p>If a refund is approved, it will normally be sent through the original payment method. The time for the funds to appear depends on the payment provider and bank. Any applicable statutory timelines take priority.</p>
          <h2>Policy updates</h2>
          <p>This policy may be updated to reflect changes in plans, payment providers or applicable law. The policy shown at the time of purchase and mandatory legal rights will apply.</p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
