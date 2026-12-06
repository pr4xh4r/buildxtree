export interface BuildXLinkItem {
  id: string;
  label: string;
  subtitle: string;
  href: string;
  kind: 'projects' | 'submit' | 'founder' | 'github' | 'twitter' | 'linkedin' | 'instagram' | 'email';
}

export const BUILDX_DATA = {
  brand: {
    name: 'Build x',
    handle: 'Build x',
    role: 'Practical Projects & Community · Founded by @pr4xh4r',
    bio: 'Build x that helps !!',
    email: 'buildx.main@gmail.com',
    founderPortfolioUrl: 'https://github.com/pr4xh4r/portfolio',
    githubUrl: 'https://github.com/buildx_main',
    linkedinUrl: 'https://linkedin.com/in/buildx_main',
    twitterUrl: 'https://x.com/buildx_main',
    instagramUrl: 'https://instagram.com/buildx_main',
  },

  links: [
    {
      id: 'bx-projects',
      label: 'Helpful Projects',
      subtitle: 'Curated community builds that solve real problems',
      href: 'https://github.com/buildx_main',
      kind: 'projects',
    },
    {
      id: 'bx-submit',
      label: 'Submit a Project',
      subtitle: 'Share your hardware, AI, or software build on Build x',
      href: 'mailto:buildx.main@gmail.com?subject=Build%20x%20Project%20Submission',
      kind: 'submit',
    },
    {
      id: 'bx-founder',
      label: 'Founder · @pr4xh4r',
      subtitle: 'Portfolio, robotics & full-stack work',
      href: 'https://github.com/pr4xh4r/portfolio',
      kind: 'founder',
    },
    {
      id: 'bx-github',
      label: 'GitHub',
      subtitle: 'github.com/buildx_main',
      href: 'https://github.com/buildx_main',
      kind: 'github',
    },
    {
      id: 'bx-twitter',
      label: 'X (Twitter)',
      subtitle: 'x.com/buildx_main',
      href: 'https://x.com/buildx_main',
      kind: 'twitter',
    },
    {
      id: 'bx-linkedin',
      label: 'LinkedIn',
      subtitle: 'linkedin.com/in/buildx_main',
      href: 'https://linkedin.com/in/buildx_main',
      kind: 'linkedin',
    },
    {
      id: 'bx-instagram',
      label: 'Instagram',
      subtitle: 'instagram.com/buildx_main',
      href: 'https://instagram.com/buildx_main',
      kind: 'instagram',
    },
    {
      id: 'bx-email',
      label: 'Email',
      subtitle: 'buildx.main@gmail.com',
      href: 'mailto:buildx.main@gmail.com',
      kind: 'email',
    },
  ] as BuildXLinkItem[],
};
