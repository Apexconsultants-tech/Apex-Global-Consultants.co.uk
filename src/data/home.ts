/**
 * Homepage copy that is not a content collection. Edit text here, not in components.
 */
export const why = {
  eyebrow: 'Why Apex Global',
  title: 'Why businesses choose Apex Global',
  intro: 'Know who handles your work, what it will cost and what happens next.',
  points: [
    { icon: 'users', title: 'A consistent point of contact', text: 'You speak to the same accountant as your business and reporting needs evolve.' },
    { icon: 'pound', title: 'A written fee proposal', text: 'We agree the scope and fee before work starts, so you can budget with confidence.' },
    { icon: 'globe', title: 'Help with UK obligations', text: 'We guide overseas groups through UK filings and reporting for their local entity.' },
    { icon: 'cloud', title: 'A smoother software handover', text: 'We connect your bank, migrate records and show your team how to use the software.' },
    { icon: 'scales', title: 'Technical reporting support', text: 'Get help applying IFRS, UK GAAP or FRS 102 when reporting gets more complex.' },
    { icon: 'calendar', title: 'Support throughout the year', text: 'We keep track of recurring deadlines and explain what we need from you.' },
  ],
} as const;

export const steps = {
  title: 'How we work',
  intro: 'A clear path from first call to ongoing support.',
  items: [
    { title: 'Free consultation', text: 'A 30-minute call about your business, deadlines and what you need.' },
    { title: 'Fixed-fee proposal', text: 'A written proposal with a fixed fee, so you know the cost before we start.' },
    { title: 'Engagement letter & KYC checks', text: 'You sign our engagement letter online and complete know-your-client (KYC) identity checks securely.' },
    { title: 'Onboarding & HMRC authorisation', text: 'We collect your records, take over the deadlines and, for tax work, get HMRC agent authorisation.' },
    { title: 'Ongoing support', text: 'Your dedicated accountant keeps everything on track all year round.' },
  ],
} as const;

export const switching = {
  title: 'Switching accountant is easier than you think',
  text: 'Once you sign up, we contact your previous accountant, request the handover and pick up your deadlines. You do not need to manage that conversation.',
  cta: { label: 'Talk to us about switching', href: '/contact/' },
} as const;

