export type ReportCategory = 'diamond' | 'gemstone' | 'jewelry';

export type TextAlign = 'left' | 'center' | 'right';

export interface TextStyle {
  fontFamily: string;
  fontSize: number;
  bold: boolean;
  italic: boolean;
  align: TextAlign;
}

export interface ReportDraft {
  category: ReportCategory;
  // Auto-generated metadata
  certificationNumber: string;
  date: string;
  // Branding placeholders (top header & bottom footer)
  labName: string;
  labEstd: string;
  labPhone: string;
  footerLine1: string;
  footerLine2: string;
  // Shared middle partition fields
  specimenIdentification: string;
  caratWt: string;
  cut: string;
  dims: string;
  fluorescence: string;
  comments: string;
  gemologist: string;
  // Diamond & Jewelry shared fields
  clarity: string;
  colour: string;
  symryFinish: string;
  // Diamond-specific Cut sub-fields
  avTable: string;
  avPav: string;
  avCrown: string;
  avGirdle: string;
  // Gemstone specific fields
  shape: string;
  transparency: string;
  color: string;
  // Specimen Image
  imageUrl: string | null;
  imageName: string | null;
  // Optional Security Hologram Image (saved with branding)
  hologramUrl: string | null;
  // Diamond Cutting Diagrams (2 uploadable images)
  cuttingImage1Url: string | null;
  cuttingImage1Name: string | null;
  cuttingImage2Url: string | null;
  cuttingImage2Name: string | null;
  // Typography customization
  headerStyle: TextStyle;
  identificationStyle: TextStyle;
}

export interface DailyCounts {
  total: number;
  diamond: number;
  gemstone: number;
  jewelry: number;
}

export const CATEGORY_META: Record<
  ReportCategory,
  {
    label: string;
    shortLabel: string;
    certificateTitle: string;
    defaultIdentification: string;
    prefix: string;
  }
> = {
  diamond: {
    label: 'Diamond Report',
    shortLabel: 'Diamond',
    certificateTitle: 'DIAMOND CERTIFICATE',
    defaultIdentification: 'NATURAL DIAMOND',
    prefix: 'DIA',
  },
  gemstone: {
    label: 'Gemstone Report',
    shortLabel: 'Gemstone',
    certificateTitle: 'GEM REPORT',
    defaultIdentification: 'Natural Turquoise',
    prefix: 'GEM',
  },
  jewelry: {
    label: 'Jewellery Report',
    shortLabel: 'Jewellery',
    certificateTitle: 'JEWELLERY CERTIFICATE',
    defaultIdentification: 'NATURAL DIAMOND',
    prefix: 'JWL',
  },
};

export const FONT_OPTIONS = [
  { label: 'Inter (Modern Sans)', value: '"Inter", system-ui, sans-serif' },
  { label: 'Playfair Display (Serif)', value: '"Playfair Display", Georgia, serif' },
  { label: 'Merriweather (Classic)', value: '"Merriweather", Georgia, serif' },
  { label: 'JetBrains Mono (Mono)', value: '"JetBrains Mono", monospace' },
];
