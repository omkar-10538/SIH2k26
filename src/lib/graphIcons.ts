import type { EntityType } from '@/types';

export interface EntityVisualConfig {
  label: string;
  color: string;
  borderColor: string;
  bgColor: string;
  shape: 'ellipse' | 'round-rectangle' | 'diamond' | 'rectangle';
  iconSvg: string;
  dataUri: string;
}

function svgToDataUri(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

// Entity-Type SVG Icons (clean, line-based, minimal, professional forensic style)
const SVG_ICONS = {
  person: (color: string) => `
    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/>
      <circle cx="12" cy="7" r="4"/>
    </svg>`,
  phone: (color: string) => `
    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <rect width="14" height="20" x="5" y="2" rx="2" ry="2"/>
      <path d="M12 18h.01"/>
    </svg>`,
  vehicle: (color: string) => `
    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.5 2.8C1.4 11.3 1 12.1 1 13v3c0 .6.4 1 1 1h2"/>
      <circle cx="7" cy="17" r="2"/>
      <circle cx="17" cy="17" r="2"/>
    </svg>`,
  location: (color: string) => `
    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
      <circle cx="12" cy="10" r="3"/>
    </svg>`,
  account: (color: string) => `
    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <rect width="20" height="14" x="2" y="5" rx="2"/>
      <line x1="2" x2="22" y1="10" y2="10"/>
    </svg>`,
  organization: (color: string) => `
    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <rect width="16" height="20" x="4" y="2" rx="2" ry="2"/>
      <path d="M9 22v-4h6v4"/>
      <path d="M8 6h.01"/><path d="M16 6h.01"/><path d="M12 6h.01"/>
      <path d="M12 10h.01"/><path d="M12 14h.01"/><path d="M16 10h.01"/>
      <path d="M16 14h.01"/><path d="M8 10h.01"/><path d="M8 14h.01"/>
    </svg>`,
  event: (color: string) => `
    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M8 2v4"/><path d="M16 2v4"/>
      <rect width="18" height="18" x="3" y="4" rx="2"/>
      <path d="M3 10h18"/>
    </svg>`,
  communication: (color: string) => `
    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
    </svg>`,
  case: (color: string) => `
    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>
    </svg>`,
};

// Crime-Aesthetic Investigative Palette
// PERSON: Muted Crimson (#C94B4B)
// PHONE: Electric Amber / Copper (#D9963A)
// VEHICLE: Steel Blue (#5B8DB8)
// LOCATION: Muted Emerald (#4F9B78)
// ACCOUNT: Muted Gold (#B89B4A)
// ORGANIZATION: Muted Violet (#8067A8)
// EVENT: Cool Grey (#7D8FA3)

export const ENTITY_VISUALS: Record<EntityType, EntityVisualConfig> = {
  person: {
    label: 'Person',
    color: '#C94B4B',
    borderColor: '#C94B4B',
    bgColor: '#1c1214',
    shape: 'ellipse',
    iconSvg: SVG_ICONS.person('#C94B4B'),
    dataUri: svgToDataUri(SVG_ICONS.person('#C94B4B')),
  },
  phone: {
    label: 'Phone',
    color: '#D9963A',
    borderColor: '#D9963A',
    bgColor: '#1c1812',
    shape: 'round-rectangle',
    iconSvg: SVG_ICONS.phone('#D9963A'),
    dataUri: svgToDataUri(SVG_ICONS.phone('#D9963A')),
  },
  vehicle: {
    label: 'Vehicle',
    color: '#5B8DB8',
    borderColor: '#5B8DB8',
    bgColor: '#121820',
    shape: 'round-rectangle',
    iconSvg: SVG_ICONS.vehicle('#5B8DB8'),
    dataUri: svgToDataUri(SVG_ICONS.vehicle('#5B8DB8')),
  },
  location: {
    label: 'Location',
    color: '#4F9B78',
    borderColor: '#4F9B78',
    bgColor: '#101c17',
    shape: 'ellipse',
    iconSvg: SVG_ICONS.location('#4F9B78'),
    dataUri: svgToDataUri(SVG_ICONS.location('#4F9B78')),
  },
  account: {
    label: 'Account',
    color: '#B89B4A',
    borderColor: '#B89B4A',
    bgColor: '#1c1a12',
    shape: 'round-rectangle',
    iconSvg: SVG_ICONS.account('#B89B4A'),
    dataUri: svgToDataUri(SVG_ICONS.account('#B89B4A')),
  },
  organization: {
    label: 'Organization',
    color: '#8067A8',
    borderColor: '#8067A8',
    bgColor: '#191422',
    shape: 'round-rectangle',
    iconSvg: SVG_ICONS.organization('#8067A8'),
    dataUri: svgToDataUri(SVG_ICONS.organization('#8067A8')),
  },
  event: {
    label: 'Event',
    color: '#7D8FA3',
    borderColor: '#7D8FA3',
    bgColor: '#14171a',
    shape: 'round-rectangle',
    iconSvg: SVG_ICONS.event('#7D8FA3'),
    dataUri: svgToDataUri(SVG_ICONS.event('#7D8FA3')),
  },
  communication: {
    label: 'Communication',
    color: '#D9963A',
    borderColor: '#D9963A',
    bgColor: '#1c1812',
    shape: 'ellipse',
    iconSvg: SVG_ICONS.communication('#D9963A'),
    dataUri: svgToDataUri(SVG_ICONS.communication('#D9963A')),
  },
  case: {
    label: 'Case Anchor',
    color: '#f0883e',
    borderColor: '#f0883e',
    bgColor: '#21262d',
    shape: 'ellipse',
    iconSvg: SVG_ICONS.case('#f0883e'),
    dataUri: svgToDataUri(SVG_ICONS.case('#f0883e')),
  },
};

export function getEntityVisual(type: EntityType): EntityVisualConfig {
  return ENTITY_VISUALS[type] || ENTITY_VISUALS.person;
}
