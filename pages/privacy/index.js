import React from 'react';
import Link from 'next/link';
import LegalPage from '../../components/legal/LegalPage';

const UPDATED = '18 December 2026';

const sections = [
  {
    id: 'who',
    title: 'Who we are',
    body: (
      <p>
        Interinest (&quot;Interinest&quot;, &quot;we&quot;, &quot;us&quot;) runs an online marketplace that connects
        people in India with independent interior designers. For the personal data described in this policy, Interinest is
        the &quot;data fiduciary&quot; (the party that decides why and how the data is used). This policy explains what we
        collect, why, who we share it with, and the choices you have. It should be read with our{' '}
        <Link href="/terms">Terms &amp; Conditions</Link>.
      </p>
    ),
  },
  {
    id: 'collect',
    title: 'Information we collect',
    body: (
      <>
        <h3>Information you give us</h3>
        <ul>
          <li>
            <strong>Account details</strong> – name, email address, phone number, city and password. Your password is
            handled by Google Firebase Authentication; we never see or store it in readable form.
          </li>
          <li>
            <strong>Enquiries and contact messages</strong> – the subject, budget range, message, and your contact details
            when you enquire about a designer or project, or use our contact form.
          </li>
          <li>
            <strong>Designer profile information</strong> – profile photo, designer type (solo, studio or student),
            experience, services, design styles, typical budget range, Instagram handle, website or portfolio link, notes
            about your practice, and portfolio images.
          </li>
          <li>
            <strong>Projects</strong> – titles, descriptions, categories, locations, budgets, durations, tags and images
            that designers upload.
          </li>
          <li>
            <strong>Saved items</strong> – designers and projects you save to your list.
          </li>
        </ul>

        <h3>Information collected automatically</h3>
        <ul>
          <li>
            <strong>Sign-in cookies</strong> – small cookies (a user ID, your account type and a sign-in token) that keep
            you logged in, valid for about 3 days.
          </li>
          <li>
            <strong>Usage and device data</strong> – pages visited, links clicked, approximate location, browser, device
            type and referring pages, collected through Google Tag Manager and any analytics tools configured in it.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: 'use',
    title: 'How we use your information',
    body: (
      <ul>
        <li>to create and secure your account and let you log in;</li>
        <li>to display designer profiles and projects on the Platform;</li>
        <li>to review enquiries and connect clients with suitable designers;</li>
        <li>to respond to your messages and give support;</li>
        <li>to send service messages such as enquiry updates and account notices;</li>
        <li>to apply limits and, when paid plans launch, to manage subscriptions and billing;</li>
        <li>to understand how the Platform is used, fix problems and improve it;</li>
        <li>to detect and prevent fraud, abuse and breaches of our Terms; and</li>
        <li>to comply with the law and respond to lawful requests.</li>
      </ul>
    ),
  },
  {
    id: 'basis',
    title: 'Why we may use it (consent and lawful purposes)',
    body: (
      <p>
        We process your data with your consent (for example, when you register or send an enquiry) and for the limited
        &quot;legitimate uses&quot; the law allows, such as providing the service you asked for, keeping the Platform
        secure, and meeting legal obligations. You can withdraw consent at any time (see &quot;Your rights&quot;), though
        this may mean we can no longer provide some features.
      </p>
    ),
  },
  {
    id: 'public',
    title: 'What is public and what is private',
    body: (
      <>
        <p><strong>Public:</strong> a designer&apos;s name, photo, city, designer type, experience, services, styles,
          budget range, bio notes, Instagram handle, portfolio link, portfolio images and any projects they publish.
          Please only add information you are comfortable showing publicly.</p>
        <p><strong>Private:</strong> email addresses, phone numbers, passwords, enquiry messages, saved lists and draft
          projects are not shown publicly. A designer&apos;s phone number is not displayed on their public profile.</p>
      </>
    ),
  },
  {
    id: 'sharing',
    title: 'Who we share information with',
    body: (
      <>
        <p>We do not sell your personal data. We share it only as follows:</p>
        <ul>
          <li>
            <strong>Designers (for client enquiries).</strong> When you send an enquiry, the Interinest team may share your
            name, contact details and enquiry with relevant designers so they can respond.
          </li>
          <li>
            <strong>Service providers.</strong> Google Firebase / Google Cloud (authentication, database and file storage)
            and Google Tag Manager (analytics and tag management) process data on our behalf under their own terms and
            security commitments.
          </li>
          <li>
            <strong>Legal and safety.</strong> Authorities, courts or other parties where required by law or to protect
            rights, safety and the Platform.
          </li>
          <li>
            <strong>Business changes.</strong> A successor, if Interinest is merged with or acquired by another business,
            subject to this policy.
          </li>
        </ul>
        <p>
          Links on the Platform to external sites (such as designers&apos; portfolios, Instagram, Facebook or LinkedIn) are
          governed by those sites&apos; own privacy policies.
        </p>
      </>
    ),
  },
  {
    id: 'cookies',
    title: 'Cookies and analytics',
    body: (
      <>
        <p>We use:</p>
        <ul>
          <li><strong>Essential cookies</strong> to keep you signed in and route you to the right dashboard.</li>
          <li><strong>Analytics and tag cookies</strong> set through Google Tag Manager to measure traffic and improve the Platform.</li>
        </ul>
        <p>
          You can block or delete cookies in your browser settings. Blocking essential cookies will stop login from
          working.
        </p>
      </>
    ),
  },
  {
    id: 'retention',
    title: 'How long we keep information',
    body: (
      <p>
        We keep your information for as long as your account is active and as needed to provide the Platform, resolve
        disputes and meet legal obligations. When you close your account, we delete or anonymise your personal data within
        a reasonable period, except where we must keep some records by law. Public content may remain in search-engine
        caches or in copies made by others for a short time after removal.
      </p>
    ),
  },
  {
    id: 'security',
    title: 'Security',
    body: (
      <p>
        We use reasonable technical and organisational safeguards, including encrypted connections, managed
        authentication and access controls on our database and storage. No system is completely secure, so please use a
        strong, unique password and tell us straight away if you suspect unauthorised access.
      </p>
    ),
  },
  {
    id: 'transfers',
    title: 'Where your data is stored',
    body: (
      <p>
        Our providers may store and process data on servers inside or outside India. We choose reputable providers and
        rely on their security practices. Where the law restricts transfers to certain countries, we follow those
        restrictions.
      </p>
    ),
  },
  {
    id: 'rights',
    title: 'Your rights',
    body: (
      <>
        <p>Under applicable Indian law, including the Digital Personal Data Protection Act, 2023, you can:</p>
        <ul>
          <li>ask for a summary of the personal data we hold about you and how we use it;</li>
          <li>ask us to correct inaccurate or incomplete data;</li>
          <li>ask us to erase your data when it is no longer needed, or close your account;</li>
          <li>withdraw consent you have given; and</li>
          <li>make a complaint about how we handle your data.</li>
        </ul>
        <p>
          Designers can edit most of their information directly in the dashboard. For anything else, email{' '}
          <a href="mailto:support@interinest.in">support@interinest.in</a>. We may need to verify your identity first.
        </p>
      </>
    ),
  },
  {
    id: 'children',
    title: 'Children',
    body: (
      <p>
        The Platform is not meant for anyone under 18, and we do not knowingly collect personal data from children. If you
        believe a child has given us data, please contact us and we will delete it.
      </p>
    ),
  },
  {
    id: 'changes',
    title: 'Changes to this policy',
    body: (
      <p>
        We may update this policy as the Platform grows (for example, when paid plans or new features launch). We will
        post the updated version here with a new &quot;Last updated&quot; date and, for significant changes, tell you
        through email or a notice in your dashboard.
      </p>
    ),
  },
  {
    id: 'contact',
    title: 'Contact and grievance redressal',
    body: (
      <>
        <p>
          For privacy questions, requests or complaints, write to{' '}
          <a href="mailto:support@interinest.in">support@interinest.in</a> with the subject &quot;Privacy&quot; (general
          enquiries: <a href="mailto:hello@interinest.in">hello@interinest.in</a>). We will respond to complaints within a
          reasonable time and aim to resolve them within 15 days.
        </p>
        <p>You can also reach us through the <Link href="/contact">Contact page</Link>.</p>
      </>
    ),
  },
];

const PrivacyPage = () => (
  <LegalPage
    title="Privacy Policy"
    pagesub="Privacy Policy"
    metaDescription="How Interinest collects, uses and protects your personal information when you browse designers, send enquiries or list your work."
    updated={UPDATED}
    intro={
      <>
        <strong>In short:</strong> we collect only what we need to run the marketplace, we never sell your data, and your
        phone number and email are not shown publicly. You can ask us to correct or delete your data at any time.
      </>
    }
    sections={sections}
  />
);

export default PrivacyPage;
