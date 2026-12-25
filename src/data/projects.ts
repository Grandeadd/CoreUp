import type { ImageMetadata } from 'astro';
import holyprintCover from '../assets/projects/holyprint.webp';
import uyutlavCover from '../assets/projects/uyutlav.webp';
import yourSiteCover from '../assets/projects/your-site.webp';

export type ProjectSlug = 'holyprint' | 'uyutlav' | 'your-site';

export interface Project {
  slug: ProjectSlug;
  title: string;
  titleParts: readonly string[];
  cover: ImageMetadata;
  href: string;
  featured?: boolean;
}

export const PROJECTS: readonly Project[] = [
  {
    slug: 'holyprint',
    title: 'Holyprint',
    titleParts: ['Holyprint'],
    cover: holyprintCover,
    href: '/previews/holyprint/index.html',
    featured: true,
  },
  {
    slug: 'uyutlav',
    title: 'УютЛав',
    titleParts: ['УютЛав'],
    cover: uyutlavCover,
    href: '/previews/uyutlav/index.html',
  },
  {
    slug: 'your-site',
    title: 'Your Site',
    titleParts: ['Your', 'Site'],
    cover: yourSiteCover,
    href: '/previews/your-site/index.html',
  },
];
