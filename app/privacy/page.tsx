import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight, ShieldCheck } from 'lucide-react';
import { SiteHeader, SiteFooter } from '@/components/SiteHeaderFooter';
import { SITE_ORIGIN } from '@/lib/cookreel-data';

const ogImg = `${SITE_ORIGIN}/images/hero_cookreel_studio_1795527112508.jpg`;

export const metadata: Metadata = {
  title: 'Privacy Policy, GDPR Cookie Consent & Data Processors | CookReel',
  description:
    'CookReel Privacy Policy: Independent Publisher identity, GDPR/EEA & CCPA rights, strict pre-consent blocking of non-essential cookies, Sub-processors (Vercel, Cloudflare), International Data Transfers, and Children’s Privacy.',
  alternates: {
    canonical: 'https://cookreel.com/privacy',
  },
  openGraph: {
    title: 'Privacy Policy, GDPR Cookie Consent & Data Processors | CookReel',
    description:
      'CookReel Privacy Policy: Independent Publisher identity, GDPR/EEA & CCPA rights, cookie consent controls, data processors, and retention schedule.',
    url: `${SITE_ORIGIN}/privacy`,
    type: 'website',
    siteName: 'CookReel',
    images: [{ url: ogImg, width: 1200, height: 630, alt: 'CookReel Privacy Policy' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Privacy Policy, GDPR Cookie Consent & Data Processors | CookReel',
    description:
      'CookReel Privacy Policy: Data Controller identity, GDPR/EEA & CCPA rights, sub-processors, and data retention schedule.',
    images: [ogImg],
  },
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-slate-900">
      <SiteHeader activePath="/privacy" />

      <main className="flex-1 mx-auto max-w-4xl w-full px-4 sm:px-8 py-12">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs text-slate-500 mb-6"
        >
          <Link href="/" className="hover:text-amber-800 font-semibold">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-slate-800 font-bold">
            Privacy &amp; Cookie Policy
          </span>
        </nav>

        <article className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-10 shadow-xs space-y-6 text-sm text-slate-700 leading-relaxed">
          <div className="border-b border-slate-200 pb-5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-mono uppercase tracking-widest mb-2">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Effective Date: November 24, 2026 · Last Updated: November 28, 2026</span>
            </span>
            <h1 className="font-serif text-3xl font-bold text-slate-900">
              Privacy Policy, GDPR Cookie Consent &amp; Data Protection
            </h1>
          </div>

          <section className="space-y-2 rounded-xl bg-[#FAF9F6] border border-slate-200 p-5">
            <h2 className="font-serif text-xl font-bold text-slate-900">
              1. Data Controller Identity &amp; Publisher Information
            </h2>
            <p>
              For the purposes of the General Data Protection Regulation (EU) 2016/679 (&ldquo;GDPR&rdquo;), the UK GDPR, the Moroccan Law 09-08 on the Protection of Individuals with Regard to the Processing of Personal Data, and the California Consumer Privacy Act (&ldquo;CCPA/CPRA&rdquo;), the operator and Data Controller responsible for personal data processed on <strong>cookreel.com</strong> is:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm">
              <li>
                <strong>Publisher / Operator:</strong> CookReel Editorial (Independent Digital Culinary Publication)
              </li>
              <li>
                <strong>Operating Country &amp; Jurisdiction:</strong> Morocco (serving an international English-language readership)
              </li>
              <li>
                <strong>Website Domain:</strong> https://cookreel.com
              </li>
              <li>
                <strong>Data Protection &amp; Privacy Contact:</strong>{' '}
                <a
                  href="mailto:editorial@cookreel.com"
                  className="text-amber-800 font-bold underline"
                >
                  editorial@cookreel.com
                </a>
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-xl font-bold text-slate-900">
              2. Strict Pre-Consent Blocking of Non-Essential Cookies (GDPR / ePrivacy)
            </h2>
            <p>
              By default, CookReel operates in <strong>Essential-Only Mode</strong> until you make an explicit choice in our Cookie Consent Banner. You can verify in your browser&apos;s Developer Tools (`Network` and `Application` tabs) that no third-party analytics, advertising, or tracking scripts are loaded prior to your opt-in consent:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
              <li>
                <strong>Strictly Necessary Local Storage (`cookreel_cookie_consent_v1`):</strong> Stores your cookie consent choice (`essential_only` or `accepted_all`) and timestamp in your browser&apos;s localStorage only after you click a consent button.
              </li>
              <li>
                <strong>Anti-Spam Form Verification:</strong> Interactive submission forms (Contact, Recipe Reviews, Q&amp;A, and Recipe Submissions) use a local interactive session check by default (or Cloudflare Turnstile when configured via `NEXT_PUBLIC_TURNSTILE_SITE_KEY`) solely to prevent automated spam submissions without cross-site ad tracking.
              </li>
              <li>
                <strong>Optional Analytics &amp; Advertising Cookies:</strong> Only initialized if you explicitly click &ldquo;Accept All Cookies.&rdquo; You can revoke or change your choice at any time using the <strong>Manage Cookie Preferences</strong> button in the site footer.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-xl font-bold text-slate-900">
              3. Information We Collect &amp; Legal Basis for Processing
            </h2>
            <p>
              We only collect personal data that you voluntarily submit:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
              <li>
                <strong>Newsletter Subscriptions (Consent — GDPR Art. 6(1)(a)):</strong> When you enter your email address and check the explicit Privacy Policy consent box, your address is recorded in <strong>Pending Double Opt-In Confirmation (`pending_double_opt_in`)</strong> status until confirmed. You can unsubscribe or request removal at any time.
              </li>
              <li>
                <strong>Contact Inquiries (Legitimate Interest / Pre-Contractual — GDPR Art. 6(1)(b/f)):</strong> Name, email address, and message body submitted via `/contact` are used solely to reply to your editorial or technical inquiry.
              </li>
              <li>
                <strong>Public Recipe Reviews &amp; Q&amp;A Submissions (Consent — GDPR Art. 6(1)(a)):</strong> Your chosen display name and review/question text are published on the corresponding recipe or Q&amp;A page.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-xl font-bold text-slate-900">
              4. Third-Party Data Processors (Sub-Processors) &amp; International Data Transfers
            </h2>
            <p>
              To host and secure <strong>cookreel.com</strong>, we rely on the following infrastructure processors:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
              <li>
                <strong>Cloud Hosting &amp; Edge Delivery:</strong> Vercel Inc. / Google Cloud Platform (United States &amp; Global Edge Network) processes standard HTTP request logs (IP address, user-agent, and requested URL) strictly for page delivery, reliability, and DDoS mitigation.
              </li>
              <li>
                <strong>DNS, CDN &amp; Network Security:</strong> Cloudflare, Inc. (United States &amp; Global Edge Network) provides DNS resolution, TLS encryption, and network security filtering.
              </li>
              <li>
                <strong>Email Communications:</strong> Standard transactional email infrastructure used solely to respond to user-initiated inquiries sent to `editorial@cookreel.com`.
              </li>
            </ul>
            <p className="text-xs sm:text-sm pt-1">
              <strong>International Data Transfers Outside the EU/EEA:</strong> Where personal data is transferred outside the European Economic Area (EEA) or the United Kingdom (such as to cloud infrastructure servers in the United States or editorial operations in Morocco), such transfers are protected under the European Commission&apos;s <strong>Standard Contractual Clauses (SCCs)</strong> and the EU-U.S. Data Privacy Framework (for certified U.S. infrastructure providers).
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-xl font-bold text-slate-900">
              5. Data Retention Schedule
            </h2>
            <p>
              We retain personal data only for as long as necessary to fulfill the stated purpose:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm">
              <li>
                <strong>Contact Form Inquiries:</strong> Deleted automatically within <strong>90 days</strong> after your inquiry is resolved.
              </li>
              <li>
                <strong>Newsletter Subscriber Emails:</strong> Unconfirmed (`pending_double_opt_in`) addresses are purged after <strong>14 days</strong>; confirmed addresses are retained until you unsubscribe, and unsubscribed addresses are purged within <strong>7 days</strong>.
              </li>
              <li>
                <strong>Published Reader Reviews &amp; Q&amp;A Questions:</strong> Retained while the recipe remains published, or deleted within <strong>48 hours</strong> of a removal request sent to <a href="mailto:editorial@cookreel.com" className="text-amber-800 underline">editorial@cookreel.com</a>.
              </li>
              <li>
                <strong>Browser Cookie Consent Choice:</strong> Stored locally in your browser for <strong>180 days</strong> or until you clear site data.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-xl font-bold text-slate-900">
              6. Your GDPR, UK GDPR &amp; CCPA Rights &amp; Right to Lodge a Complaint
            </h2>
            <p>
              You have the right to request access to, rectification of, data portability of, restriction of processing of, or complete erasure (Right to Be Forgotten — GDPR Art. 17) of any personal data associated with your email address or name. We never sell or share personal information for cross-context behavioral advertising. To exercise your rights, email{' '}
              <a
                href="mailto:editorial@cookreel.com"
                className="text-amber-800 font-bold underline"
              >
                editorial@cookreel.com
              </a>
              .
            </p>
            <p className="text-xs sm:text-sm">
              <strong>Right to Lodge a Complaint with a Supervisory Authority (GDPR Art. 77):</strong> If you reside in the European Economic Area (EEA), the United Kingdom, or Morocco, you also have the right to lodge a complaint with your local Data Protection Supervisory Authority (such as the CNIL in France, the BfDI in Germany, the ICO in the UK, the CNDP in Morocco, or the supervisory authority in your habitual place of residence) if you believe our processing of your personal data infringes applicable data protection laws.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-xl font-bold text-slate-900">
              7. Children&apos;s Privacy (Under 16 / COPPA Under 13)
            </h2>
            <p>
              CookReel is a general-audience culinary publication and is not directed to children under the age of 16 in the EEA/UK or under the age of 13 in the United States (in compliance with the Children&apos;s Online Privacy Protection Act — COPPA). We do not knowingly collect personal information from children. If a parent or guardian believes that a child has submitted personal data to CookReel without parental consent, please contact us at{' '}
              <a
                href="mailto:editorial@cookreel.com"
                className="text-amber-800 font-bold underline"
              >
                editorial@cookreel.com
              </a>{' '}
              and we will promptly delete such information within 48 hours.
            </p>
          </section>

          <section id="affiliate-disclosure" className="space-y-2 rounded-xl bg-amber-50/70 border border-amber-200 p-5">
            <h2 className="font-serif text-xl font-bold text-slate-900">
              8. Editorial Independence, Visual Media &amp; Commercial Policy
            </h2>
            <p>
              CookReel does not embed undisclosed affiliate links or simulated store pricing. All cookware recommendations in our recipe guides (such as a 12-inch seasoned cast-iron skillet or instant-read food thermometer) are non-commercial equipment notes selected by CookReel Editorial for culinary performance. Should CookReel join any FTC-regulated affiliate program in the future, every commercial link will be explicitly marked with `rel=&quot;sponsored&quot;` and an immediate adjacent disclosure prior to click.
            </p>
          </section>
        </article>
      </main>

      <SiteFooter />
    </div>
  );
}
