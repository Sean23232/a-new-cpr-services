export const LEGAL_META: Record<string, { title: string; path: string }> = {
  privacy: { title: "Privacy Policy", path: "/privacy" }, terms: { title: "Terms & Conditions", path: "/terms" },
  cancellation: { title: "Cancellation Policy", path: "/cancellation" }, refunds: { title: "Refund Policy", path: "/refunds" },
  accessibility: { title: "Accessibility Statement", path: "/accessibility" }, cookies: { title: "Cookie Policy", path: "/cookies" },
};
export const LEGAL: Record<string, { title: string; intro: string; sections: [string,string][] }> = {
  privacy: { title: "Privacy Policy", intro: "ANEW CPR Services respects your privacy. This policy explains what information we collect when you browse, book training, or contact us — and how we use and protect it.", sections: [
    ["Information We Collect", "Contact details (name, email, phone) you provide when registering, booking, or messaging us; booking details such as course, class date, and attendee names; account details if you create a student account; and basic technical information such as browser type and pages visited."],
    ["How We Use Your Information", "To process registrations and bookings, communicate class details and schedule changes, respond to inquiries, manage student accounts, and improve our training services. We do not sell your personal information."],
    ["Booking & Registration Information", "When you submit a booking, we store the details needed to hold your seat and contact you. In registration-request mode no payment is taken online; when online payments are enabled they are processed by a third-party provider (such as Stripe) and card details never touch our servers."],
    ["Payments Through Third Parties", "If you pay online, payment is processed by our payment provider under their privacy policy. We receive only transaction confirmation details such as amount, status, and a reference — never raw card numbers."],
    ["Cookies & Analytics", "We use essential cookies to keep you signed in and remember your cart. We may use privacy-respecting analytics to understand which pages are helpful. You can control cookies in your browser settings."],
    ["Data Retention", "Booking and account records are retained as long as needed to provide training services and meet legal or accounting obligations, then deleted or anonymized."],
    ["Security Practices", "Passwords are stored hashed, accounts are protected by sign-in, and administrative access is restricted by role. No method of storage is completely secure, and we encourage strong, unique passwords."],
    ["Your Privacy Rights", "You may request access to, correction of, or deletion of your personal information, and you may opt out of non-essential communications at any time. Contact us via the Contact page to make a request."],
    ["Contact for Privacy Requests", "Use the form on our Contact page addressed to the ANEW CPR Services team. We will respond to verified requests within a reasonable timeframe."],
  ]},
  terms: { title: "Terms & Conditions", intro: "These terms govern your use of the ANEW CPR Services website and registration for training. By using this site or submitting a booking, you agree to these terms.", sections: [
    ["Training Services", "ANEW CPR Services provides CPR, first aid, and safety education. Course listings marked as samples are placeholders; final curriculum, format, and certification details are confirmed by ANEW at registration. No affiliation with any certification body is claimed unless explicitly verified and stated."],
    ["Registration & Confirmation", "Submitting a booking creates a registration request with a reference number. A seat is confirmed only when ANEW confirms your registration. In registration-request mode no payment is collected online."],
    ["Accuracy of Information", "You agree to provide accurate attendee and contact information and to inform us of any changes before your class date."],
    ["Acceptable Use", "You agree not to misuse this website, attempt unauthorized access, or submit false or harmful content through our forms."],
    ["Limitation of Liability", "To the extent permitted by law, ANEW CPR Services is not liable for indirect or consequential losses arising from website use. Training content is educational and does not replace professional medical advice."],
    ["Changes to These Terms", "We may update these terms from time to time. The version published here applies from its effective date."],
  ]},
  cancellation: { title: "Cancellation & Refund Policy", intro: "We understand plans change. This policy describes how cancellations and rescheduling requests are handled. Final terms are confirmed in your registration follow-up.", sections: [
    ["Registration Requests", "Because online payment is not yet configured, most bookings are registration requests held as pending confirmation and no payment is taken in advance. If you need to cancel a pending request, contact us or use your student account — no fee applies to unconfirmed requests."],
    ["Cancelling a Confirmed Seat", "To cancel or request rescheduling, sign in to your student account or contact us as early as possible. Seats are released back to availability once a cancellation is processed by ANEW."],
    ["Refunds for Paid Bookings", "Where payment has been made, refunds are issued to the original payment method in accordance with the payment provider's processing times, subject to the terms confirmed at registration."],
    ["Class Cancellations by ANEW", "If ANEW must cancel a session, affected students will be offered rescheduling to a future date or, where payment was made, a refund."],
    ["How to Request Changes", "Sign in and open My Bookings to request cancellation or rescheduling, or message us through the Contact page with your booking reference."],
  ]},
  accessibility: { title: "Accessibility Statement", intro: "ANEW CPR Services is committed to making our website and training accessible to everyone. We aim to follow recognized accessibility guidelines and continually improve.", sections: [
    ["Our Commitment", "We design pages with semantic structure, readable type, keyboard-navigable controls, visible focus states, and sufficient color contrast. Forms include labels and clear error messages."],
    ["Training Accessibility", "If you need accommodations for a class — mobility, hearing, vision, or learning needs — contact us before your session so we can discuss arrangements."],
    ["Feedback", "If you encounter an accessibility barrier on this website, please tell us via the Contact page with the page URL and a description of the issue. We will work to address it promptly."],
    ["Known Limitations", "Some third-party content may not be fully accessible. We review content regularly and update this statement as improvements are made."],
  ]},
  cookies: { title: "Cookie Policy", intro: "This page explains the cookies used on the ANEW CPR Services website and how you can control them.", sections: [
    ["Essential Cookies", "Required for core functionality: keeping you signed in to your student account and remembering items in your shopping cart. The site will not work correctly without these."],
    ["Preference & Analytics Cookies", "Used only where applicable to remember preferences or understand aggregate usage. We do not use advertising trackers."],
    ["Managing Cookies", "You can block or delete cookies in your browser settings at any time. Doing so may affect sign-in and cart features."],
    ["Changes", "We may update this policy when our cookie use changes."],
  ]},
};

LEGAL.refunds = {
  title: "Refund Policy",
  intro: "This policy explains how refunds are handled for ANEW CPR Services training. Final terms are confirmed in your registration follow-up.",
  sections: [
    ["No Online Payment Yet", "Online card payment is not currently enabled on this site. Registrations are submitted as requests and no money is taken at checkout. If you have not paid anything, there is nothing to refund — simply request a cancellation through your student account."],
    ["Paid Registrations", "Where payment has been made by an approved method, refunds are issued to the original payment method after ANEW confirms eligibility. Processing times depend on the payment provider."],
    ["Timing", "Refund eligibility may depend on how close your request is to the class date and whether materials have been issued. These timelines are confirmed with you at registration rather than assumed on this website."],
    ["Class Cancelled by ANEW", "If ANEW cancels a session, paid students receive a full refund or a transfer to a future class, at the student's choice."],
    ["How to Request a Refund", "Sign in to your student account and open the relevant booking to request a change, or contact the team with your booking reference."],
  ],
};
