export type PathStep = {
  id: string;
  /** Short labels for the year ruler. */
  year: string;
  short: string;
  period: string;
  title: string;
  organization: string;
  location: string;
  description: string;
  tags: string[];
  image: string;
  /** Logos on a white disc are shown whole rather than cropped. */
  contain?: boolean;
};

export type Project = {
  id: number;
  title: string;
  type: string;
  techStack: string[];
  description: string;
  reflection: string;
  siteUrl: string;
  /** Text of the link to siteUrl; defaults to "Visit site". */
  siteLabel?: string;
  /** Screenshot; without one the row unfolds to text only and has no preview. */
  imagePath?: string;
  /** CSS object-position for the screenshot. */
  focus?: string;
};

export const portfolioData = {
  hero: {
    catchphrase: "I'm Yanis, optician turned full-stack developer.",
    school: 'Epitech student.',
    internship:
      "Looking for an internship from April to July 2027 to validate my second year of Bachelor's and grow my skills on real-world projects.",
    photoUrl: '/yanis-portrait.webp',
  },
  contact: {
    email: 'yanis.chelghoum@epitech.eu',
    location: 'Strasbourg, France',
    linkedin: 'https://www.linkedin.com/in/yanis-chelghoum-2536b4276/',
    github: 'https://github.com/yanischelghoum',
  },
  cvFiles: [
    { label: 'English', file: '/CV-Yanis-Chelghoum-EN.pdf' },
    { label: 'French', file: '/CV-Yanis-Chelghoum-FR.pdf' },
  ],
  Me: {
    evolution: 'This year, I consolidated my foundations in algorithms and discovered modern frameworks. This allowed me to...',
    philosophy: 'Code to solve problems, design for the user.',
  },
  /** Education and experience, oldest first. */
  path: [
    {
      id: 'highschool',
      year: '2021',
      short: 'Jean-Rostand',
      period: '2021 — 2023',
      title: 'Baccalauréat',
      organization: 'Lycée Jean-Rostand',
      location: 'Strasbourg, France',
      description: 'High school Diploma in Science, specializing in Laboratory Sciences and Biotechnologies.',
      tags: ['Science', 'Laboratory', 'Biotechnologies'],
      image: '/Rostand.png',
    },
    {
      id: 'bts',
      year: '2023',
      short: 'Alaji',
      period: '2023 — 2025',
      title: 'BTS (Brevet de Technicien Supérieur)',
      organization: 'Alaji',
      location: 'Schiltigheim, France',
      description: 'Higher Technician Certificate in Opticianry, combining optical technical skills with eyewear expertise.',
      tags: ['Optics', 'Eyewear', 'Technical Skills', 'Commercial Skills'],
      image: '/alaji.webp',
      contain: true,
    },
    {
      id: 'atol',
      year: '2023',
      short: 'Atol',
      period: '2023 — 2025',
      title: 'Apprentice Optician',
      organization: 'Atol',
      location: 'Bischheim, France',
      description:
        'Combined practical technical skills in the workshop, such as precision lens mounting and frame adjustments, with high-quality customer service, optical measurements, and sales.',
      tags: ['Optics', 'Customer Service', 'Teamwork'],
      image: '/atolbischheim.jpg',
    },
    {
      id: 'epitech',
      year: '2025',
      short: 'Epitech',
      period: '2025 — Present',
      title: "Bachelor's Degree in Digital Technologies – Software & AI Engineering",
      organization: 'Epitech',
      location: 'Strasbourg, France',
      description: 'Specializing in fullstack application development, AI engineering, and scalable cloud-based architectures.',
      tags: ['Python', 'JavaScript', 'Express', 'Next.js', 'MySQL', 'AI Engineering'],
      image: '/epitech.jpg',
    },
    {
      id: 'odygo',
      year: '2026',
      short: 'Odygo',
      period: 'Summer 2026, June – September',
      title: 'Fullstack Developer',
      organization: 'Odygo',
      location: 'Schiltigheim, France',
      description:
        "Played a pivotal role in engineering the V2 of a driving school's digital platform. Architected the new version from the ground up, handling complex backend logic, seamless API integrations, and dynamic frontend experiences.",
      tags: ['React', 'Prisma', 'TypeScript', 'Node.js', 'API Development', 'Fullstack Development'],
      image: '/og.png',
    },
  ] satisfies PathStep[] as PathStep[],
  projects: [
    {
      id: 1,
      title: 'First resume',
      type: 'School Project',
      techStack: ['Html', 'Css'],
      description: 'Create an online resume to showcase my background and skills.',
      reflection: 'This project allowed me to master the fundamentals of web development.',
      siteUrl: '',
      imagePath: '/firstresume.png',
      focus: '50% 30%',
    },
    {
      id: 2,
      title: 'E-todo',
      type: 'School Project',
      techStack: ['Next.js', 'Express', 'MySQL'],
      description: 'Develop a task management application with authentication.',
      reflection: 'This project allowed me to discover modern frameworks and deepen my skills in full-stack development.',
      siteUrl: '',
      imagePath: '/etodo.png',
    },
    {
      id: 3,
      title: 'Bracket-bot',
      type: 'School Project',
      techStack: ['Python', 'Discord API'],
      description: 'Create a Discord bot to manage gaming tournaments.',
      reflection: 'This project allowed me to explore the world of bots and APIs, and to apply my programming skills in a fun context.',
      siteUrl: '',
      imagePath: '/bracketbot.png',
    },
    {
      id: 4,
      title: 'Tardis',
      type: 'School Project',
      techStack: ['Python', 'Streamlit'],
      description: 'Develop an interface capable of predicting train delays based on historical data.',
      reflection: 'This project allowed me to apply machine learning techniques and to create a user-friendly interface for data visualization.',
      siteUrl: '',
      imagePath: '/tardis.png',
    },
    {
      id: 5,
      title: 'Ecology hackathon',
      type: 'Hackathon',
      techStack: ['Python', 'Data Analysis', 'Streamlit'],
      description: 'Analyze environmental data to identify trends and propose solutions for ecological challenges in France.',
      reflection: 'This project allowed me to apply my skills in data analysis and to contribute to an ecological cause.',
      siteUrl: '',
      imagePath: '/hackaton.png',
    },
    {
      id: 6,
      title: 'Kaiju: crisis manager',
      type: 'School Project',
      techStack: ['React + Vite', 'Fastify', 'Prisma', 'Socket.IO'],
      description: 'Crisis-management platform for real-time coordination of emergency resources across districts.',
      reflection:
        'I learned real-time communication with Socket.IO and how to enforce permissions and business rules server-side, while shipping a reliable app as a pair in under two weeks.',
      siteUrl: '',
      imagePath: '/kaiju map.png',
    },
    {
      id: 7,
      title: 'Code Clicker',
      type: 'School Project',
      techStack: ['Java 21', 'JavaFX', 'Gradle', 'JUnit 5'],
      description:
        'A 2D clicker game about software: write code, earn money, buy upgrades and AI agents, trade on a stock market and take contracts.',
      reflection:
        'Object-oriented design with a domain layer free of JavaFX (Strategy, Factory, Observer), a fixed-timestep game loop, the desk, stock market and contracts screens, and local saves, all merged through pull requests.',
      siteUrl: '',
      imagePath: '/code-clicker.webp',
    },
    {
      id: 8,
      title: 'Level Up RPG',
      type: 'School Project',
      techStack: ['React', 'Electron', 'Vite', 'Vitest'],
      description:
        'A learning game for children, received as vibe-coded legacy code (React + Electron), then cleaned up step by step and extended.',
      reflection:
        'Working safely on legacy code: characterization tests before any change, a debt register and decisions recorded as ADRs. Then new features: English and French translation, seeded randomness to replay any bug report, and faster start-up and music loading.',
      siteUrl: '',
      imagePath: '/levelup-rpg.webp',
    },
    {
      id: 9,
      title: 'Flowshopper',
      type: 'School Project',
      techStack: ['Next.js', 'TypeScript', 'Prisma', 'PostgreSQL', 'Stripe', 'WebSocket', 'Playwright'],
      description:
        "Online grocery store that suggests products matched to each customer's habits, diet and allergies, and explains every suggestion.",
      reflection:
        'Agreeing on an API contract (OpenAPI 3.1) with the AI team before writing code, then building the shop around it: Stripe checkout confirmed by webhook, live stock and sales over WebSocket, a back-office and a traffic simulator. The shop keeps working when the recommendation service is down, and every pull request runs a keyboard-only purchase test and WCAG 2.2 AA checks.',
      siteUrl: '',
      imagePath: '/flowshopper.webp',
      focus: '50% 0%',
    },
    {
      id: 10,
      title: 'Tame Night Monsters',
      type: 'Team Project',
      techStack: ['Roblox Studio', 'Luau', 'Blender', 'Python'],
      description:
        "A Roblox game made with a team of three: tame night monsters by throwing them the right candy, bring them back to your camp to earn coins, unlock new zones and steal other players' monsters.",
      reflection:
        'Running a live multiplayer game, with 2,700 visits so far: the server decides every coin and purchase, saves are protected by a session lock, and an analytics funnel showed where players dropped off. I built the voxel monsters, the zone decor and the hatching cinematic in Blender, the duel and steal rules, daily gifts and leaderboards, and kept the game light enough for phones.',
      siteUrl: 'https://www.roblox.com/games/70888122673110/Tame-Night-Monsters',
      siteLabel: 'Play on Roblox',
      imagePath: '/tame-night-monsters.webp',
    },
  ] satisfies Project[] as Project[],
  extraCurricular: [
    {
      id: 1,
      role: 'Active Member',
      organization: 'Hub Epitech',
      description: 'Participated in organizing hackathons and hosting workshops.',
    },
  ],
};
