export interface ProjectItem {
  id: string;
  number: string;
  title: string;
  summary: string;
  description: string;
  techUsed: string[];
  githubUrl: string;
  demoUrl: string;
  image?: string;
  isPlaceholder?: boolean;
}

export const PROJECTS: ProjectItem[] = [
  {
    id: 'creova',
    number: '01',
    title: 'Creova',
    summary: 'Creator & Brand Collaboration Marketplace',
    description:
      'Creova is a creator and brand collaboration marketplace. Creators can build public profiles, upload profile photos, discover campaigns, apply for opportunities, message brands, receive notifications, and track profile views, applications, messages, and collaborations. Brands can manage their company profile, publish campaigns, discover creators, review applications, communicate directly, and manage active collaborations.',
    techUsed: [],
    githubUrl: '',
    demoUrl: 'https://client-neon-nu-dldalilson.vercel.app/',
    image: 'projects/creova.jpg',
    isPlaceholder: false,
  },
  {
    id: 'project-02',
    number: '02',
    title: 'No project uploaded',
    summary: 'No project uploaded',
    description: 'No project uploaded.',
    techUsed: [],
    githubUrl: '',
    demoUrl: '',
    isPlaceholder: true,
  },
  {
    id: 'project-03',
    number: '03',
    title: 'No project uploaded',
    summary: 'No project uploaded',
    description: 'No project uploaded.',
    techUsed: [],
    githubUrl: '',
    demoUrl: '',
    isPlaceholder: true,
  },
  {
    id: 'project-04',
    number: '04',
    title: 'No project uploaded',
    summary: 'No project uploaded',
    description: 'No project uploaded.',
    techUsed: [],
    githubUrl: '',
    demoUrl: '',
    isPlaceholder: true,
  },
];
