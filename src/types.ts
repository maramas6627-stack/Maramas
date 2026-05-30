/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Category = 'KORTONOL' | 'STRUCTURE' | 'ROYAL' | 'SARIYA' | 'OTHERS';

export interface Product {
  id: string;
  title: string;
  category: Category;
  description: string;
  imageUrl: string;
  specs?: string[]; // Standard structural specifications (e.g., "Alloy: 6063-T5", "Thickness: 2.0mm")
  isNew?: boolean;
}

export interface Inquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  category: Category;
  message: string;
  timestamp: string;
  status: 'New' | 'Replied' | 'Archived';
}

export interface FlutterFile {
  name: string;
  path: string;
  language: string;
  content: string;
  description: string;
}
