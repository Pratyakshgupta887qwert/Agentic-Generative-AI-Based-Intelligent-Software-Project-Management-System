export const legalPolicies = {
  privacy: {
    title: 'Privacy Policy',
    introduction:
      'This draft describes the current frontend preview and the proposed approach for future connected services. It is provided for review and has not been legally reviewed.',
    sections: [
      {
        id: 'scope',
        title: 'Scope of this draft',
        paragraphs: [
          'AI Product & Agile Development Manager is a product in development. The current website and workspace are interface previews. Account registration, sign in, password recovery, and profile management are connected. Project persistence, document uploads, payments, and AI processing remain planned.',
          'Before a connected service launches, this policy must identify the operator, hosting locations, contact process, applicable legal basis, and relevant service providers. This draft does not claim that those launch details have been finalized.',
        ],
      },
      {
        id: 'current-data',
        title: 'Information in the current preview',
        paragraphs: [
          'Theme and sidebar preferences are stored in browser local storage on your device. You can remove those preferences through your browser storage controls.',
          'Registration and account forms send information to our application API. Account names, email addresses, profile image URLs, securely hashed passwords, and session records are stored in PostgreSQL. The contact form only validates and displays a local message preview.',
          'Deployment-specific hosting logs and infrastructure behavior must be described when a hosting environment is selected.',
        ],
      },
      {
        id: 'planned-data',
        title: 'Planned connected project information',
        paragraphs: [
          'Future connected features may need account details, workspace membership, project requirements, stories, tasks, sprint information, uploaded documents, and user-approved AI drafts to provide the service.',
          'The purpose, access permissions, retention periods, and deletion processes for these categories must be disclosed before they are collected. Teams should only provide content they are authorized to share.',
        ],
      },
      {
        id: 'ai-processing',
        title: 'AI and service providers',
        paragraphs: [
          'If connected AI features are enabled, selected project context may be processed by an LLM or embedding provider to generate suggestions or answer project questions. The relevant provider and processing scope must be disclosed before use.',
          'Provider-specific training, retention, security, and data-residency information will need to be supplied with the connected service. The current frontend preview does not call an LLM or upload project documents.',
        ],
      },
      {
        id: 'storage',
        title: 'Storage, security, and retention',
        paragraphs: [
          'Account data is stored in PostgreSQL. Passwords are securely hashed. Authentication uses HttpOnly cookies, expiring access tokens, and revocable sessions. A reviewed retention schedule and backup and deletion processes remain required for production use.',
          'Retention periods and backup/deletion behavior are not specified as implemented features in this draft. Users should not treat interface previews as secure storage for real project records.',
        ],
      },
      {
        id: 'choices',
        title: 'Your choices and requests',
        paragraphs: [
          'You can explore the current website without creating an account. Browser controls can remove local preferences, and closing or refreshing the form page clears its unsaved contents.',
          'A dedicated privacy contact and a verified request process must be published before connected services launch. The current Contact page is a local preview, not a channel that delivers privacy requests.',
        ],
      },
      {
        id: 'cookies',
        title: 'Browser preferences and tracking',
        paragraphs: [
          'The frontend uses local storage for appearance and sidebar preferences and HttpOnly cookies for authentication and request protection. Remember me keeps a session for up to 30 days. Authentication tokens are not stored in local storage. No advertising trackers or analytics integrations are included.',
          'Any future optional analytics or additional storage must be explained with the relevant consent and preference controls before activation.',
        ],
      },
      {
        id: 'changes',
        title: 'Changes and review',
        paragraphs: [
          'This is draft version 0.1 for review. Operator details, applicable requirements, third-party disclosures, and request procedures must be finalized before production use.',
          'A reviewed policy should explain how material changes are communicated and when the updated policy takes effect. No legal review or effective production date is claimed here.',
        ],
      },
    ],
  },
  terms: {
    title: 'Terms of Service',
    introduction:
      'These are proposed terms for review, not a claim of legal review or a finalized production agreement. They describe the current preview and areas that must be completed before connected services launch.',
    sections: [
      {
        id: 'service-scope',
        title: 'Current service scope',
        paragraphs: [
          'AI Product & Agile Development Manager is in development. The current website demonstrates public pages, a workspace shell, and illustrative UI components. It supports account registration, sign in, profile management, and password recovery. Project management, payments, and connected AI recommendations remain planned.',
          'Interface data, pricing, limits, and example documents are illustrative. They are not a commitment that a production feature, subscription, or service level is available.',
        ],
      },
      {
        id: 'accounts',
        title: 'Accounts and team access',
        paragraphs: [
          'Before accounts launch, reviewed terms must identify eligibility, credential responsibilities, workspace administration, membership changes, and access controls.',
          'Account access is authenticated and enforced by the application API. Keep your password private and use a unique passphrase. Team membership and storage of project records are planned for later releases.',
        ],
      },
      {
        id: 'content',
        title: 'User and project content',
        paragraphs: [
          'The proposed approach is that users retain their rights in project content they provide. A limited permission to process that content for requested service operations must be defined in the launch agreement.',
          'Users and team administrators should only supply content they have the right to use and share. The current frontend does not upload or persist project content.',
        ],
      },
      {
        id: 'ai-review',
        title: 'AI suggestions and human review',
        paragraphs: [
          'Planned AI outputs are suggestions or drafts. Users should be able to review, edit, approve, or reject them before important project changes.',
          'AI recommendations can be incomplete or incorrect. Teams remain responsible for validating requirements, estimates, risk assessments, and decisions before relying on them. No guarantee of accurate estimates, delivery dates, or complete outputs is made in this draft.',
        ],
      },
      {
        id: 'acceptable-use',
        title: 'Proposed acceptable use',
        paragraphs: [
          'The intended service should be used for lawful project planning and collaboration. Proposed restrictions include unlawful content, malicious code, abusive conduct, unauthorized access, and attempts to disrupt other users or service infrastructure.',
          'Enforcement procedures, notice requirements, and applicable legal obligations must be included in reviewed launch terms.',
        ],
      },
      {
        id: 'pricing',
        title: 'Illustrative pricing and payments',
        paragraphs: [
          'The Free, Pro, and Team plans on the Pricing page are examples. Prices, limits, and feature comparisons are not an offer to purchase; no checkout, subscription, or payment system is connected.',
          'Any future paid service must publish its final currency, taxes, billing interval, renewal, cancellation, and refund terms before a purchase is made.',
        ],
      },
      {
        id: 'availability',
        title: 'Availability and changes',
        paragraphs: [
          'This development preview may change or become unavailable. It is intended for exploring the interface, not for production project delivery.',
          'Final availability commitments, support terms, and service changes must be specified with the connected service. No production service-level agreement is included in this draft.',
        ],
      },
      {
        id: 'termination',
        title: 'Ending access and handling data',
        paragraphs: [
          'Before connected accounts launch, reviewed terms must explain suspension, account closure, workspace ownership changes, exports, and deletion of stored information.',
          'Account data and session records are stored by the service. Browser storage controls remove local preferences. Signing out revokes the current session; changing or resetting your password revokes all your sessions.',
        ],
      },
      {
        id: 'legal-review',
        title: 'Legal review and operator details',
        paragraphs: [
          'Final liability terms, governing law, dispute procedures, operator identity, and an effective date are pending legal review and launch decisions. This draft does not invent a company address or jurisdiction.',
          'A real contact and request process must be published before connected services become available. The current Contact page only previews a message locally.',
        ],
      },
    ],
  },
}
