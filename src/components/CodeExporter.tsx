/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { 
  FileCode, Check, Copy, HelpCircle, Key, Server, Laptop, 
  Smartphone, FolderTree, ExternalLink, ChevronRight, CheckCircle2,
  Download, FolderArchive
} from 'lucide-react';
import JSZip from 'jszip';
import { FLUTTER_PROJECT } from '../flutter_code';

interface CodeExporterProps {
  onNotify: (message: string, type: 'success' | 'info' | 'warning') => void;
}

export default function CodeExporter({ onNotify }: CodeExporterProps) {
  const [selectedFileIdx, setSelectedFileIdx] = useState(0);
  const [copiedFile, setCopiedFile] = useState<string | null>(null);
  const [activeSetupTab, setActiveSetupTab] = useState<'firebase' | 'caching' | 'build'>('firebase');
  const [isGeneratingZip, setIsGeneratingZip] = useState(false);

  const files = FLUTTER_PROJECT;
  const currentFile = files[selectedFileIdx];

  const handleCopyCode = (content: string, name: string) => {
    navigator.clipboard.writeText(content);
    setCopiedFile(name);
    onNotify(`${name} copied to clipboard!`, 'success');
    setTimeout(() => {
      setCopiedFile(null);
    }, 2500);
  };

  const handleDownloadZip = async () => {
    setIsGeneratingZip(true);
    onNotify('Analyzing Flutter codebase layout...', 'info');

    try {
      const zip = new JSZip();

      // Bundle files into correct physical directory structures in the ZIP archive
      files.forEach((file) => {
        const parts = file.path.split('/');
        if (parts.length > 1) {
          // Recreate proper subdirectory nodes
          const folderParts = parts.slice(0, -1);
          let currentFolder = zip;
          for (const segment of folderParts) {
            currentFolder = currentFolder.folder(segment)!;
          }
          currentFolder.file(parts[parts.length - 1], file.content);
        } else {
          zip.file(file.path, file.content);
        }
      });

      // Generate zip file as an in-memory blob
      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);

      // Create interactive temporary link elements to download the zip file seamlessly
      const link = document.createElement('a');
      link.href = url;
      link.download = 'maramas_flutter_project.zip';
      document.body.appendChild(link);
      link.click();
      
      // Clean up pointer refs
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      onNotify('Download completed! Upload maramas_flutter_project.zip directly to FlutLab.', 'success');
    } catch (error) {
      console.error('Error auto-packaging ZIP stream:', error);
      onNotify('Failed to package Flutter ZIP. Let\'s try manually.', 'warning');
    } finally {
      setIsGeneratingZip(false);
    }
  };

  return (
    <div className="w-full flex flex-col p-4 md:p-6 bg-slate-900/30 rounded-2xl border border-slate-700/50 backdrop-blur-sm">
      
      {/* Header Info */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2">
          <div className="px-2.5 py-1 bg-blue-500/10 text-blue-400 border border-blue-500/30 rounded-full text-xs font-mono font-bold uppercase tracking-wider">
            FLUTTER CODE HUB
          </div>
          <span className="text-[11px] font-mono text-slate-500">Target Framework: Flutter 3.20+ SDK</span>
        </div>
        <h2 className="text-xl md:text-2xl font-black text-white tracking-tight">
          Maramas Ready-to-Build Mobile Code base
        </h2>
        <p className="text-sm text-slate-400 mt-1 max-w-3xl">
          Complete, production-ready Dart codebase designed with modern design principles. Fully integrated with Firebase Firestore, Firebase Storage, and offline caching structures out-of-the-box.
        </p>
      </div>

      {/* Download Flutter ZIP CTA for FlutLab */}
      <div className="mb-6 p-4 rounded-xl bg-gradient-to-r from-blue-950/40 via-indigo-950/20 to-slate-900/40 border border-blue-500/30 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex-1">
          <h4 className="font-extrabold text-white text-sm flex items-center gap-2">
            <Download className="w-4 h-4 text-blue-400 animate-bounce" />
            Download Complete Flutter ZIP for FlutLab (Mobile Approved)
          </h4>
          <p className="text-xs text-slate-400 mt-1">
            Generate and download a single ZIP file containing the correct Flutter project structure (with <code className="font-mono text-blue-400 font-bold">pubspec.yaml</code> at the root and <code className="font-mono text-blue-400 font-bold">lib/...</code> folders). This exact ZIP is 100% compliant with <span className="text-blue-400 font-bold">FlutLab.io</span> for mobile-only building!
          </p>
        </div>
        <button
          onClick={handleDownloadZip}
          disabled={isGeneratingZip}
          className="w-full md:w-auto flex-shrink-0 flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs tracking-wider uppercase shadow-lg shadow-blue-500/20 transition-all cursor-pointer active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isGeneratingZip ? (
            <>
              <FolderArchive className="w-4 h-4 animate-spin" />
              <span>PACKAGING...</span>
            </>
          ) : (
            <>
              <FolderArchive className="w-4 h-4" />
              <span>Get FlutLab ZIP</span>
            </>
          )}
        </button>
      </div>

      {/* Code explorer and file-list flex-grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-8">
        
        {/* Left Hand: File Explorer Navigation */}
        <div className="lg:col-span-4 flex flex-col gap-2">
          <span className="text-xs font-bold text-slate-400 mb-1 flex items-center gap-2">
            <FolderTree className="w-3.5 h-3.5 text-blue-400" /> FILE EXPLORER
          </span>
          <div className="flex flex-row lg:flex-col gap-1 overflow-x-auto lg:overflow-visible pb-1 lg:pb-0 scrollbar-none">
            {files.map((file, idx) => {
              const isSelected = selectedFileIdx === idx;
              return (
                <button
                  key={file.name}
                  onClick={() => setSelectedFileIdx(idx)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-left text-xs transition-colors whitespace-nowrap lg:whitespace-normal focus:outline-none w-auto lg:w-full ${
                    isSelected 
                      ? 'bg-blue-600 text-white font-bold shadow-md' 
                      : 'bg-slate-850 hover:bg-slate-800 text-slate-400'
                  }`}
                >
                  <FileCode className={`w-4 h-4 ${isSelected ? 'text-white' : 'text-slate-500'}`} />
                  <div className="truncate text-left">
                    <span className="block leading-tight font-mono">{file.name}</span>
                    <span className="text-[9px] opacity-75 font-normal truncate max-w-[200px] block leading-none">
                      {file.path}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Quick info card about selected file */}
          <div className="mt-2 p-3.5 bg-slate-800/60 rounded-xl border border-slate-705 text-xs text-slate-400 font-sans hidden lg:block">
            <h4 className="font-extrabold text-slate-200 mb-1 uppercase text-[10px] tracking-wider">File Synopsis:</h4>
            <p className="leading-relaxed">{currentFile.description}</p>
          </div>
        </div>

        {/* Right Hand: Code Editor Display Board */}
        <div className="lg:col-span-8 flex flex-col rounded-xl border border-slate-700 bg-slate-950 overflow-hidden shadow-2xl relative min-h-[400px]">
          {/* Editor Header Bar */}
          <div className="bg-slate-900 px-4 py-2 flex items-center justify-between border-b border-slate-800 text-xs font-mono">
            <div className="flex items-center gap-2">
              <div className="flex gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
              </div>
              <span className="text-slate-400 border-l border-slate-800 pl-2 ml-1">
                {currentFile.path}
              </span>
            </div>

            {/* Copy button */}
            <button
              onClick={() => handleCopyCode(currentFile.content, currentFile.name)}
              className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold rounded-md transition-all border border-slate-700 hover:bg-slate-800 text-slate-300"
            >
              {copiedFile === currentFile.name ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">COPIED</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>COPY CODE</span>
                </>
              )}
            </button>
          </div>

          {/* Text/Code Frame Container */}
          <div className="flex-1 overflow-auto p-4 md:p-5 font-mono text-[11px] md:text-xs text-slate-300 leading-relaxed scrollbar-none select-text">
            <pre className="whitespace-pre overflow-x-auto select-text font-mono">
              <code>{currentFile.content}</code>
            </pre>
          </div>
        </div>

      </div>

      {/* Step by Step Workspace Setup Guides */}
      <div className="w-full flex flex-col gap-4">
        <h3 className="text-sm font-black text-slate-300 tracking-wider uppercase flex items-center gap-1.5">
          <HelpCircle className="w-4 h-4 text-blue-400" /> Flutter Integration Setup Blueprint
        </h3>

        {/* Guides Inner Tabs */}
        <div className="flex gap-1 border-b border-slate-700/60 pb-px text-xs font-bold">
          <button
            onClick={() => setActiveSetupTab('firebase')}
            className={`px-4 py-2 border-b-2 transition-all duration-150 ${
              activeSetupTab === 'firebase' 
                ? 'border-blue-500 text-blue-400' 
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            1. Firebase Integration Setup
          </button>
          <button
            onClick={() => setActiveSetupTab('caching')}
            className={`px-4 py-2 border-b-2 transition-all duration-150 ${
              activeSetupTab === 'caching' 
                ? 'border-blue-500 text-blue-400' 
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            2. Photo Cache Orchestration
          </button>
          <button
            onClick={() => setActiveSetupTab('build')}
            className={`px-4 py-2 border-b-2 transition-all duration-150 ${
              activeSetupTab === 'build' 
                ? 'border-blue-500 text-blue-400' 
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            3. Android / iOS Compile Guidance
          </button>
        </div>

        {/* GUIDES DATA SHEETS */}
        <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/60 text-xs text-slate-300 leading-relaxed">
          {activeSetupTab === 'firebase' && (
            <div className="flex flex-col gap-4">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4.5 h-4.5 text-blue-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-extrabold text-slate-100 text-sm mb-1 uppercase tracking-wide">
                    Firestore Database Collections Schema
                  </h4>
                  <p className="text-slate-400">
                    Create a collection in your cloud Firestore named <code className="text-blue-400 font-mono font-bold bg-slate-850 p-0.5 rounded">products</code>. Each document can be added by the mobile admin view using the schema.
                  </p>
                  <pre className="mt-2 bg-slate-950 p-3 rounded-lg border border-slate-800 text-[10px] text-slate-400 font-mono">
{`{
  "title": "Royal Lift & Slide Patio Door",
  "category": "ROYAL",                  // Must be matching {KORTONOL, STRUCTURE, ROYAL, SARIYA, OTHERS}
  "description": "High finish aluminum profile sliding windows.",
  "imageUrl": "https://firebasestorage.googleapis.com/.../some_uuid",
  "specs": ["Alloy: 6063-T5", "Thickness: 2.0mm"],
  "isNew": true
}`}
                  </pre>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4.5 h-4.5 text-blue-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-extrabold text-slate-100 text-sm mb-1 uppercase tracking-wide">
                    Firestore Security Rules
                  </h4>
                  <p className="text-slate-400">
                    Apply these firestore security rules to allow read-access to consumers worldwide while gating writing access only to Authenticated admin logins.
                  </p>
                  <pre className="mt-2 bg-slate-950 p-3 rounded-lg border border-slate-800 text-[10px] text-slate-405 font-mono">
{`rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /products/{product} {
      allow read: if true; // Open catalog for all customers
      allow write: if request.auth != null; // Authenticated admin uploads only
    }
    match /inquiries/{inquiry} {
      allow write: if true; // Allow all customers to submit WhatsApp/Lead forms
      allow read, update, delete: if request.auth != null; // Gated for admin backoffice
    }
  }
}`}
                  </pre>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4.5 h-4.5 text-blue-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-extrabold text-slate-100 text-sm mb-1 uppercase tracking-wide">
                    Firebase Storage Bucket Configuration
                  </h4>
                  <p className="text-slate-400">
                    Allow authenticated admins to upload raw JPG/PNG profile photos directly from device gallery to the <code className="text-blue-400 font-mono font-bold bg-slate-850 p-0.5 rounded">gallery/</code> directory in Firebase Storage.
                  </p>
                  <pre className="mt-2 bg-slate-950 p-3 rounded-lg border border-slate-800 text-[10px] text-slate-405 font-mono">
{`rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /gallery/{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null; // Encrypted auth required
    }
  }
}`}
                  </pre>
                </div>
              </div>
            </div>
          )}

          {activeSetupTab === 'caching' && (
            <div className="flex flex-col gap-3">
              <h4 className="font-extrabold text-slate-100 text-sm uppercase tracking-wide mb-1 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                How the App Solves the 100% Offline Browsing Requirement
              </h4>
              <p className="text-slate-400">
                The Dart code integrates the powerful <code className="text-slate-200 font-mono bg-slate-850 px-1 py-0.5 rounded">cached_network_image</code> library paired with <code className="text-slate-200 font-mono bg-slate-850 px-1 py-0.5 rounded">flutter_cache_manager</code>. It uses a dual strategy:
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
                  <h5 className="font-extrabold text-blue-400 mb-1">1. ON-DEMAND CACHING</h5>
                  <p className="text-[11px] text-slate-405 leading-relaxed">
                    Whenever a user scrolls through the gallery grid or opens an aluminum product page, the image is automatically downloaded and compiled into the phone's persistent SQLite database cache.
                  </p>
                </div>
                
                <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
                  <h5 className="font-extrabold text-blue-400 mb-1">2. ACTIVE BACKGROUND PREFETCH</h5>
                  <p className="text-[11px] text-slate-405 leading-relaxed">
                    Inside <code className="text-slate-300 font-mono">home_screen.dart</code>, upon fetching the stream of products from Firestore, the background task <code className="text-slate-300 font-mono">_firebaseService.prefetchAllImages(products)</code> is launched. It eagerly caches all unvisited catalog images in the background so the app continues working completely without cell signal.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeSetupTab === 'build' && (
            <div className="flex flex-col gap-3.5">
              <h4 className="font-extrabold text-slate-100 text-sm uppercase tracking-wide">
                Flutter Compilation & Launch Guide
              </h4>
              <p className="text-slate-400">
                Execute these commands in your Flutter workspace terminal to initialize dependency engines, link platform keys, and deploy builds.
              </p>

              <div className="space-y-3 mt-1.5 font-mono text-[11px]">
                <div className="flex items-start gap-2.5">
                  <ChevronRight className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <span className="font-bold text-slate-200 text-xs block">Step 1: Install Dependencies & Setup App Keys</span>
                    <pre className="mt-1 bg-slate-950 p-2 rounded border border-slate-805 text-slate-400">
{`flutter pub get`}
                    </pre>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <ChevronRight className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <span className="font-bold text-slate-200 text-xs block">Step 2: Platform Settings Configuration</span>
                    <p className="text-[11px] font-sans text-slate-400 mt-0.5 leading-snug">
                      • <strong>Android:</strong> Download your <code className="text-slate-200 bg-slate-850 p-0.5 rounded font-mono text-[10px]">google-services.json</code> from Firebase Console and copy to <code className="text-white">android/app/</code>.<br/>
                      • <strong>iOS:</strong> Download your <code className="text-slate-200 bg-slate-850 p-0.5 rounded font-mono text-[10px]">GoogleService-Info.plist</code> and assign into Runner folder via Xcode.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <ChevronRight className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <span className="font-bold text-slate-200 text-xs block">Step 3: Compile and Build Apps</span>
                    <p className="text-[11px] font-sans text-slate-400 mb-1 leading-snug">
                      Compile production bundles optimized with multi-threading and cache configurations.
                    </p>
                    <pre className="bg-slate-950 p-2 rounded border border-slate-805 text-slate-400">
{`# For Android Release APK / Bundle (AAB)
flutter build apk --release
flutter build appbundle --release

# For iOS release bundle ready for TestFlight / App Store
flutter build ipa --release`}
                    </pre>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
