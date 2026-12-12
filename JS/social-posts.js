/*
   Social Media Proof — content config
   Add your notable posts here; the homepage renders them
   automatically. No HTML changes needed.

   Each post: { title, url, note (optional), date (optional) }
   Example:
     { title: 'How I cut memory use by 70% on EC2',
       url: 'https://www.linkedin.com/posts/...',
       note: 'Short line about the post.',
       date: 'Jun 2025' }

   Platforms with no posts show a profile link instead.
   Leave `profile` empty to show a "coming soon" message.
*/
window.SOCIAL_CONTENT = {
  linkedin: {
    label: 'LinkedIn',
    profile: 'https://www.linkedin.com/in/dyuuz',
    posts: [{ title: 'How I built a smart system for a makeup brannd.',
       url: 'https://lnkd.in/p/evS_8mJv',
       note: 'Built an automated platform for managing makeup classes, bookings, payments, customer onboarding, and business communications.',
       date: 'Nov 2025' }]
  },
  x: {
    label: 'X (Twitter)',
    profile: 'https://x.com/PearlAviz',
    posts: []
  },
    medium: {
    label: 'Medium',
    profile: 'https://medium.com/@dyuuz',
    posts: []
  },
  instagram: {
    label: 'Instagram',
    profile: '',
    posts: []
  }
};