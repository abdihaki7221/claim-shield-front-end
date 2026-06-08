'use client';
import Link from 'next/link';
import { Shield, ArrowLeft } from 'lucide-react';
import { useTheme } from '@/components/ThemeContext';

const sections = [
  { title: '1. Acceptance of Terms', content: 'By accessing or using ClaimShield AI ("the Platform"), operated by Novokraft, you agree to be bound by these Terms and Conditions. If you do not agree, do not use the Platform. These terms constitute a legally binding agreement between you ("User") and Novokraft ("Company").' },
  { title: '2. Service Description', content: 'ClaimShield AI is a health insurance claims fraud detection platform that uses artificial intelligence and machine learning to analyze medical claims data, identify anomalies, and flag potentially fraudulent claims. The Platform provides risk scoring, clinical validation, and investigation tools for health insurers, government agencies (including SHA/SHIF), and healthcare providers operating in Kenya.' },
  { title: '3. Data Processing & Health Records', content: 'You acknowledge that the Platform processes sensitive health insurance claims data, which may include patient identifiers, medical diagnoses (ICD-11 codes), procedure codes, facility information, and billing amounts. By uploading data to the Platform, you represent and warrant that: (a) You have lawful authority to process this data under the Kenya Data Protection Act, 2019; (b) You have obtained all necessary consents or have a lawful basis for processing; (c) The data has been appropriately anonymized or pseudonymized where required; (d) You will not upload directly identifiable patient information (full names, national ID numbers, physical addresses) unless required for investigation purposes and legally permitted.' },
  { title: '4. Data Protection Compliance', content: 'The Platform processes data in accordance with the Kenya Data Protection Act, 2019 and the Health Act, 2017. We implement appropriate technical and organizational measures to protect personal data, including encryption in transit (TLS 1.2+) and at rest, role-based access controls, and audit logging. Data is stored in secure cloud infrastructure. We act as a Data Processor on your behalf; you remain the Data Controller responsible for compliance with data protection laws.' },
  { title: '5. Confidentiality', content: 'All claims data uploaded to the Platform is treated as strictly confidential. We will not share, sell, or disclose your data to third parties except: (a) As required by law, regulation, or court order; (b) With your explicit written consent; (c) To our authorized sub-processors who are bound by equivalent confidentiality obligations; (d) In anonymized, aggregated form for platform improvement purposes.' },
  { title: '6. AI & Machine Learning Disclaimer', content: 'The Platform uses AI/ML models (Isolation Forest, XGBoost) and clinical rules engines to detect fraud patterns. You acknowledge that: (a) AI-generated fraud scores are probabilistic assessments, not definitive findings of fraud; (b) False positives and false negatives may occur; (c) All flagged claims should be reviewed by qualified human investigators before any action is taken; (d) The Platform does not make final determinations of fraud — that responsibility remains with your organization; (e) Model accuracy may vary based on the quality and volume of training data provided.' },
  { title: '7. User Responsibilities', content: 'You agree to: (a) Maintain the security of your account credentials; (b) Use strong passwords meeting our minimum requirements; (c) Not share API keys or integration credentials; (d) Report any suspected security breaches immediately; (e) Use the Platform only for lawful claims fraud detection purposes; (f) Not attempt to reverse-engineer, decompile, or extract our AI models; (g) Comply with all applicable laws including the Kenya Insurance Act, the Social Health Insurance Act (2023), and anti-fraud regulations.' },
  { title: '8. Subscription & Billing', content: 'The Platform offers tiered subscription plans with varying claims limits and features. Prices are in Kenya Shillings (KES) and are subject to change with 30 days notice. Payment is accepted via M-Pesa and credit/debit card (Visa/Mastercard). Subscriptions auto-renew monthly unless cancelled. Refunds are available within 7 days of payment if no claims have been processed. Free trial accounts are limited to 1,000 claims and 14 days.' },
  { title: '9. API Integration', content: 'Organizations using our API integration features agree to: (a) Secure all API credentials and rotate them periodically; (b) Implement proper authentication (Basic Auth or Bearer Token) on webhook endpoints; (c) Handle webhook payloads in accordance with data protection requirements; (d) Not exceed rate limits (1,000 requests per minute); (e) Accept that API availability is subject to our SLA (99.5% uptime target).' },
  { title: '10. Limitation of Liability', content: 'To the maximum extent permitted by law: (a) The Platform is provided "as is" without warranties of any kind; (b) We do not guarantee detection of all fraudulent claims; (c) We are not liable for decisions made based on Platform outputs; (d) Our total liability shall not exceed the fees paid by you in the 12 months preceding the claim; (e) We are not liable for indirect, consequential, or punitive damages.' },
  { title: '11. Intellectual Property', content: 'All intellectual property in the Platform, including AI models, algorithms, clinical rules, user interface, and documentation, belongs to Novokraft. Your subscription grants a non-exclusive, non-transferable license to use the Platform during the subscription period. Claims data you upload remains your property.' },
  { title: '12. Termination', content: 'Either party may terminate this agreement with 30 days written notice. We may terminate immediately if you: (a) Breach these terms; (b) Use the Platform for unlawful purposes; (c) Fail to pay subscription fees after 14 days notice. Upon termination, you may export your data within 30 days, after which it will be deleted.' },
  { title: '13. Governing Law', content: 'These Terms are governed by the laws of the Republic of Kenya. Any disputes shall be resolved through arbitration in Nairobi under the Arbitration Act, 1995, before resorting to the courts of Kenya.' },
  { title: '14. Contact', content: 'For questions about these Terms, contact Novokraft at: legal@novokraft.com or through the Platform support channels.' },
];

export default function TermsPage() {
  const { isDark } = useTheme();

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <header className="sticky top-0 z-40 px-6 py-4 backdrop-blur-xl flex items-center gap-4" style={{ background: isDark ? 'rgba(6,10,19,0.9)' : 'rgba(240,242,247,0.9)', borderBottom: '1px solid var(--glass-border)' }}>
        <Link href="/signup" className="p-2 rounded-lg" style={{ color: 'var(--text-muted)' }}><ArrowLeft size={20} /></Link>
        <div className="flex items-center gap-2">
          <Shield size={20} style={{ color: 'var(--accent)' }} />
          <span className="heading font-bold text-lg" style={{ color: 'var(--text)' }}>Terms & Conditions</span>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-6 py-10">
        <div className="text-center mb-10">
          <h1 className="heading text-3xl font-extrabold mb-3" style={{ color: 'var(--text)' }}>Terms and Conditions</h1>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Last updated: May 2025 · ClaimShield AI by Novokraft</p>
        </div>

        <div className="glass-static p-4 mb-8 text-sm" style={{ color: 'var(--warning)', background: 'var(--warning-dim)', border: '1px solid var(--warning)' }}>
          <strong>Important:</strong> This platform processes sensitive health insurance data. By using ClaimShield AI, you confirm compliance with the Kenya Data Protection Act, 2019 and all applicable health information regulations.
        </div>

        <div className="space-y-8">
          {sections.map((s, i) => (
            <div key={i}>
              <h2 className="heading text-lg font-bold mb-3" style={{ color: 'var(--text)' }}>{s.title}</h2>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{s.content}</p>
            </div>
          ))}
        </div>

        <div className="text-center mt-12 mb-8">
          <Link href="/signup" className="btn-primary text-sm py-3 px-8"><ArrowLeft size={16} /> Back to Sign Up</Link>
        </div>
      </div>
    </div>
  );
}
