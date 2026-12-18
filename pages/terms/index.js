import React from 'react';
import Link from 'next/link';
import LegalPage from '../../components/legal/LegalPage';

const UPDATED = '18 December 2026';

const sections = [
  {
    id: 'about',
    title: 'About Interinest',
    body: (
      <>
        <p>
          Interinest (&quot;Interinest&quot;, &quot;we&quot;, &quot;us&quot;, &quot;our&quot;) is an online marketplace that helps people
          in India discover and connect with independent interior designers, studios and design students. We operate this
          website and the related dashboards for clients and designers (together, the &quot;Platform&quot;).
        </p>
        <p>
          <strong>Interinest is an intermediary.</strong> We provide the technology to list designers, display their
          portfolios and pass on client enquiries. We do not design, supervise, execute or guarantee any interior design
          work, and we are not a party to any agreement between a client and a designer.
        </p>
      </>
    ),
  },
  {
    id: 'acceptance',
    title: 'Accepting these Terms',
    body: (
      <>
        <p>
          By browsing the Platform, creating an account, sending an enquiry or listing your work, you agree to these Terms
          &amp; Conditions and our <Link href="/privacy">Privacy Policy</Link>. If you do not agree, please do not use the
          Platform.
        </p>
        <p>
          You must be at least 18 years old and capable of entering into a binding contract under Indian law. If you use the
          Platform on behalf of a studio or company, you confirm you are authorised to bind it.
        </p>
      </>
    ),
  },
  {
    id: 'accounts',
    title: 'Accounts and roles',
    body: (
      <>
        <p>The Platform has three kinds of account:</p>
        <ul>
          <li><strong>Client / user</strong> – browse designers and projects, save favourites and send enquiries.</li>
          <li><strong>Designer</strong> – a solo designer, design studio or design student who creates a profile, uploads projects and receives enquiries.</li>
          <li><strong>Admin</strong> – Interinest staff who manage the Platform.</li>
        </ul>
        <p>
          When you send an enquiry as a guest, we create a free client account for you using the email and password you
          provide. You agree to give accurate information, keep your password confidential, and tell us promptly about any
          unauthorised use. You are responsible for all activity under your account.
        </p>
      </>
    ),
  },
  {
    id: 'clients',
    title: 'For clients',
    body: (
      <>
        <ul>
          <li>
            <strong>How enquiries work.</strong> Enquiries you send through a designer&apos;s profile or a project are
            received and reviewed by the Interinest team, who may share your enquiry and contact details with relevant
            designers so they can get in touch. We do not promise that any particular designer will respond or be
            available.
          </li>
          <li>
            <strong>Do your own checks.</strong> Designer profiles are created by the designers themselves. Please review
            portfolios, ask for references, and agree scope, fees, timelines and payment terms in writing before you hire
            anyone.
          </li>
          <li>
            <strong>Payments.</strong> Interinest does not currently collect payments for design work. Any fee you agree
            with a designer is between you and the designer. Do not pay anyone who pressures you to pay outside normal,
            documented channels.
          </li>
          <li>
            <strong>No obligation.</strong> Sending an enquiry does not oblige you to hire a designer, and does not oblige
            a designer to take on your project.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: 'designers',
    title: 'For designers',
    body: (
      <>
        <h3>Your profile and projects</h3>
        <ul>
          <li>You must provide accurate details about your identity, experience, services and pricing range, and keep them up to date.</li>
          <li>You may only upload work you created or have the right to show, and images you are allowed to publish (including any client permissions or consents needed).</li>
          <li>You must not misrepresent your qualifications, credit someone else&apos;s work as yours, or post misleading before/after material.</li>
          <li>Projects marked &quot;Published&quot; appear publicly on the Platform. Projects marked &quot;Draft&quot; are visible only to you and Interinest.</li>
        </ul>

        <h3>Leads and enquiries</h3>
        <ul>
          <li>Client enquiries are managed by the Interinest team. We may forward enquiries to designers whose profile appears relevant, but we do not guarantee any number, quality or value of leads.</li>
          <li>You are responsible for your own conversations, quotes, contracts, taxes and delivery with clients. Interinest is not liable for a client&apos;s conduct or for non-payment.</li>
          <li>Your phone number is not shown on your public profile. Clients reach you through an enquiry that we route to you.</li>
        </ul>

        <h3>Moderation</h3>
        <p>
          We may review, edit for format, unpublish or remove any profile, project or image that breaches these Terms, is
          inaccurate, or harms the Platform&apos;s reputation, with or without notice.
        </p>
      </>
    ),
  },
  {
    id: 'plans',
    title: 'Plans, fees and subscriptions',
    body: (
      <>
        <div className="legal-note">
          <strong>Early access:</strong> the Platform is currently in early access and all plans are free. Online payments
          are not yet live.
        </div>
        <p>
          We offer or plan to offer the following plans for designers: <strong>Starter</strong> (free),
          <strong> Pro</strong> and <strong>Studio</strong> (paid). Current features and prices are shown on the Plans &amp;
          Pricing page in the designer dashboard.
        </p>
        <ul>
          <li>
            <strong>Free plan limit.</strong> The Starter plan allows up to <strong>5 projects</strong> per designer. You
            will not be able to add more projects on the free plan once you reach this limit.
          </li>
          <li>
            <strong>Paid plans.</strong> When paid plans launch, the price, billing period, taxes (including GST where
            applicable), trial and refund terms will be shown to you at the time of purchase, and those terms will apply
            to that purchase.
          </li>
          <li>
            <strong>Changes and downgrades.</strong> You can change or cancel a paid plan at any time; changes take
            effect as described at purchase. If you move to a plan with a lower project limit, your existing projects are
            not deleted, but only the number allowed by your plan may remain publicly visible.
          </li>
          <li>
            <strong>Price changes.</strong> We may change plans, features or prices. We will give reasonable notice before
            a change affects a paid subscription that is already running.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: 'content',
    title: 'Your content and our content',
    body: (
      <>
        <p>
          <strong>Your content.</strong> You keep ownership of the profiles, photos, project descriptions, messages and
          other material you submit (&quot;Your Content&quot;). By submitting it, you give Interinest a non-exclusive,
          worldwide, royalty-free licence to host, display, reproduce, resize and distribute it on the Platform and in our
          marketing (for example, featuring a project on our website or social media pages, with credit to you), for as
          long as it is on the Platform and for a reasonable period afterwards to complete takedowns. You can ask us to
          stop featuring your work at any time.
        </p>
        <p>
          You promise that Your Content is lawful, does not infringe anyone&apos;s intellectual property, privacy or other
          rights, and that you have all permissions needed to share it.
        </p>
        <p>
          <strong>Our content.</strong> The Interinest name, logo, design, software, blog articles and other material we
          create are owned by or licensed to us and protected by law. You may view and share them for personal,
          non-commercial use, but you may not copy, scrape, resell or reuse them without our written permission.
        </p>
      </>
    ),
  },
  {
    id: 'conduct',
    title: 'Acceptable use',
    body: (
      <>
        <p>You agree not to:</p>
        <ul>
          <li>post false, misleading, defamatory, obscene, discriminatory or unlawful content;</li>
          <li>impersonate another person or business, or create fake profiles, reviews or enquiries;</li>
          <li>harass, threaten or spam other users, or use contact details obtained through the Platform for unsolicited marketing;</li>
          <li>scrape, crawl or bulk-download data, or use bots or automated tools without our permission;</li>
          <li>upload malware, or attempt to break, overload or gain unauthorised access to the Platform or other accounts;</li>
          <li>use the Platform for any purpose that violates applicable law.</li>
        </ul>
      </>
    ),
  },
  {
    id: 'third-party',
    title: 'Third-party services and links',
    body: (
      <p>
        The Platform relies on third-party services such as Google Firebase (authentication, database and file storage) and
        Google Tag Manager (analytics), and may link to external sites such as designers&apos; portfolios or social media
        pages. We do not control or endorse those sites or services and are not responsible for their content or practices.
      </p>
    ),
  },
  {
    id: 'disclaimer',
    title: 'Disclaimers',
    body: (
      <>
        <p>
          The Platform and everything on it is provided on an &quot;as is&quot; and &quot;as available&quot; basis. To the
          extent permitted by law, we do not give any warranty that:
        </p>
        <ul>
          <li>designers&apos; profiles, qualifications, prices or availability are accurate, complete or up to date;</li>
          <li>any designer will deliver work of a particular quality, on time or within budget;</li>
          <li>the Platform will be uninterrupted, secure or error-free.</li>
        </ul>
        <p>
          Design ideas, budgets and tips in our blog or elsewhere on the Platform are general information only and not
          professional, engineering, structural or legal advice.
        </p>
      </>
    ),
  },
  {
    id: 'liability',
    title: 'Limitation of liability',
    body: (
      <>
        <p>
          To the fullest extent permitted by law, Interinest and its owners, employees and partners will not be liable for
          any indirect, incidental, special or consequential loss, or for loss of profit, business, data or goodwill,
          arising from your use of the Platform or any dealings between clients and designers, including any dispute,
          defect, delay or non-payment.
        </p>
        <p>
          Where liability cannot be excluded, our total liability to you for any claim relating to the Platform will not
          exceed the greater of (a) the fees you paid to Interinest in the 12 months before the claim, or (b) ₹1,000.
          Nothing in these Terms limits liability that cannot be limited under Indian law.
        </p>
      </>
    ),
  },
  {
    id: 'indemnity',
    title: 'Indemnity',
    body: (
      <p>
        You agree to compensate and hold harmless Interinest from claims, losses and reasonable legal costs arising out of
        Your Content, your breach of these Terms or applicable law, or your dealings with other users.
      </p>
    ),
  },
  {
    id: 'termination',
    title: 'Suspension and termination',
    body: (
      <>
        <p>
          You may stop using the Platform and ask us to close your account at any time by writing to{' '}
          <a href="mailto:support@interinest.in">support@interinest.in</a>. We may suspend or terminate access, or remove
          content, if you breach these Terms, if required by law, or to protect users or the Platform.
        </p>
        <p>
          Sections that by their nature should continue (such as content licences already granted for completed
          takedowns, disclaimers, liability limits, indemnity and governing law) survive termination.
        </p>
      </>
    ),
  },
  {
    id: 'changes',
    title: 'Changes to these Terms',
    body: (
      <p>
        We may update these Terms from time to time. We will post the new version here with a new &quot;Last updated&quot;
        date, and for significant changes we will take reasonable steps to let you know (for example, by email or a notice
        in your dashboard). Continuing to use the Platform after an update means you accept the updated Terms.
      </p>
    ),
  },
  {
    id: 'law',
    title: 'Governing law and disputes',
    body: (
      <p>
        These Terms are governed by the laws of India. We encourage you to contact us first so we can try to resolve any
        concern informally. Subject to that, the courts of competent jurisdiction in India will have exclusive
        jurisdiction over any dispute arising from these Terms or the Platform.
      </p>
    ),
  },
  {
    id: 'contact',
    title: 'Contact and grievances',
    body: (
      <>
        <p>
          Questions about these Terms, or a complaint about content on the Platform? Write to us at{' '}
          <a href="mailto:support@interinest.in">support@interinest.in</a> (general enquiries:{' '}
          <a href="mailto:hello@interinest.in">hello@interinest.in</a>) with the subject line &quot;Grievance&quot; for
          complaints. We will acknowledge your complaint promptly and aim to resolve it within 15 days.
        </p>
        <p>You can also reach us through the <Link href="/contact">Contact page</Link>.</p>
      </>
    ),
  },
];

const TermsPage = () => (
  <LegalPage
    title="Terms & Conditions"
    pagesub="Terms & Conditions"
    metaDescription="The terms that apply when you use Interinest, a marketplace connecting clients with independent interior designers in India."
    updated={UPDATED}
    intro={
      <>
        <strong>In short:</strong> Interinest connects clients with independent interior designers. We are the
        marketplace, not the designer — contracts, fees and work are between you and the designer you choose.
      </>
    }
    sections={sections}
  />
);

export default TermsPage;
