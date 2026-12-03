import useDocumentTitle from '../utils/useDocumentTitle'

function LegalPage({ title, children }) {
  useDocumentTitle(title)
  return (
    <main className="legal-page">
      <h1>{title}</h1>
      <p className="legal-updated">Last updated: November 2026</p>
      {children}
    </main>
  )
}

export function Privacy() {
  return (
    <LegalPage title="Privacy Policy">
      <h2>Information we collect</h2>
      <p>We collect the details you provide when you register and build your profile, such as your name, email address, skills and professional information.</p>
      <h2>How we use it</h2>
      <p>Your information is used to operate SkillBridge, connect you with mentors and opportunities, and improve the platform. We do not sell your personal data.</p>
      <h2>Your choices</h2>
      <p>You can update or remove your profile information at any time from your account settings. For questions, contact hello@skillbridge.com.</p>
    </LegalPage>
  )
}

export function Terms() {
  return (
    <LegalPage title="Terms of Service">
      <h2>Using SkillBridge</h2>
      <p>By creating an account you agree to provide accurate information and to use the platform respectfully and lawfully.</p>
      <h2>Your content</h2>
      <p>You remain responsible for the content you publish on your profile. Content that is harmful, misleading or infringes on others&rsquo; rights may be removed.</p>
      <h2>Changes</h2>
      <p>We may update these terms as the platform evolves. Continued use of SkillBridge means you accept the updated terms.</p>
    </LegalPage>
  )
}
