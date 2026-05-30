/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Product } from './types';

// Importing generated premium images
import imgKortonol from './assets/images/maramas_kortonol_1780173021822.png';
import imgStructure from './assets/images/maramas_structure_1780173054509.png';
import imgRoyal from './assets/images/maramas_royal_1780173036287.png';
import imgSariya from './assets/images/maramas_sariya_1780173072057.png';
import imgOthers from './assets/images/maramas_others_1780173093293.png';

export const CATEGORIES = [
  { id: 'KORTONOL', label: 'CORTONOL / KORTONOL', description: 'Curtain walls & building facade profiles', icon: 'Building' },
  { id: 'STRUCTURE', label: 'STRUCTURE GLAZING', description: 'Heavy structural glazed frames & atriums', icon: 'Cpu' },
  { id: 'ROYAL', label: 'ROYAL SERIES', description: 'Premium luxury thermal sliding doors & windows', icon: 'Crown' },
  { id: 'SARIYA', label: 'SARIYA & GRILLS', description: 'High-security safety sariya structures & frames', icon: 'ShieldAlert' },
  { id: 'OTHERS', label: 'OTHERS', description: 'Custom handrails, dividers, skylights & panels', icon: 'Layers' },
] as const;

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-kortonol-1',
    title: 'Kortonol Premium Facade Profile',
    category: 'KORTONOL',
    description: 'High-density modern aluminum profile for advanced curtain wall systems. Designed for extreme wind loads with exceptional thermal breaks.',
    imageUrl: imgKortonol,
    specs: [
      'Alloy & Temper: 6063-T6',
      'Profile Thickness: 3.0mm',
      'Visual Width: 50mm structural grid',
      'Sound Insulation: Rw to 48 dB'
    ],
    isNew: true
  },
  {
    id: 'prod-royal-1',
    title: 'Royal Series Lift & Slide Door',
    category: 'ROYAL',
    description: 'Supreme double-glazed matte textured aluminum sliding door. Features super-silent German heavy-lift wheels and continuous perimeter seal for zero draft.',
    imageUrl: imgRoyal,
    specs: [
      'Alloy & Temper: 6063-T5',
      'Glass compatibility: 24mm - 38mm Double Glaze',
      'Waterproof sealing: EPDM double gaskets',
      'Profile depth: 150mm super frame'
    ],
    isNew: true
  },
  {
    id: 'prod-structure-1',
    title: 'Spider-Frame Structural Glazing',
    category: 'STRUCTURE',
    description: 'Minimalist aluminum structural frameless glazing designed for modern business atriums. Seamless glass intersections with heavy back beams.',
    imageUrl: imgStructure,
    specs: [
      'Core Alloy: 6061-T6 structural grade',
      'System: Mechanical glass fixing clamp',
      'Thermal break: EPDM thermal isolation bar',
      'Resistance: Seismic Class A compliant'
    ],
    isNew: false
  },
  {
    id: 'prod-sariya-1',
    title: 'Sariya Integrated Window Guard',
    category: 'SARIYA',
    description: 'Heavy duty carbon-steel safety sariya (grating bars) embedded flush into premium aluminum powder-coated window frames.',
    imageUrl: imgSariya,
    specs: [
      'Frame: 2.0mm thickness Royal grade aluminum',
      'Sariya rods: 12mm Solid tempered steel',
      'Coat: Anti-rust epoxy powder coat option',
      'Colors: Matte black, bronze, silver anodized'
    ],
    isNew: false
  },
  {
    id: 'prod-others-1',
    title: 'Acoustic Office Partition Wall',
    category: 'OTHERS',
    description: 'Sleek modular aluminum partition dividers with opaque textured privacy panels. Perfect for modern office partitions and high-traffic spaces.',
    imageUrl: imgOthers,
    specs: [
      'Frame width: Slimline 40mm profiles',
      'Gasketing: Multi-layer acoustic felt insertion',
      'Glazing: 8mm fluted frosted safety glass',
      'Assembly: Semi-modular click-join'
    ],
    isNew: false
  }
];

export const WORKSHOP_META = {
  name: 'Maramas Aluminium Workshop',
  phone: '+962 7 9250 8888', // professional Amman Jordan phone structure or default mobile
  whatsapp: 'https://wa.me/962792508888',
  email: 'info@maramasaluminum.com',
  address: 'Prince Hasan Street, Industrial Area, Sahab, Amman, Jordan',
  coordinates: { lat: 31.8741, lng: 35.9452 }, // Sahab industrial Amman
  workingHours: [
    { days: 'Saturday - Thursday', hours: '08:00 AM - 06:00 PM' },
    { days: 'Friday', hours: 'Closed (Family Day)' }
  ]
};
