export interface AboutContent {
  body: string;
}

export interface ResumeContent {
  body: string;
}

export interface ProjectEntry {
  slug: string;
  title: string;
  summary: string;
  stack: string[];
  url: string;
  body: string;
}

export interface ExperienceEntry {
  slug: string;
  role: string;
  organization: string;
  period: string;
  body: string;
}

export interface SiteContent {
  about: AboutContent;
  resume: ResumeContent;
  projects: ProjectEntry[];
  experience: ExperienceEntry[];
}
