/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Phone, MessageSquare, MapPin, Mail, Plus, Trash2, Edit2, Search, 
  Building, Cpu, Crown, ShieldAlert, Layers, Lock, Unlock, Wifi, 
  WifiOff, Sun, Moon, ExternalLink, Check, FileText, Send, Clock, 
  ArrowLeft, Share2, Sparkles, Inbox, RefreshCw, Smartphone, ZoomIn, ZoomOut
} from 'lucide-react';
import { Product, Inquiry, Category } from '../types';
import { CATEGORIES, INITIAL_PRODUCTS, WORKSHOP_META } from '../data';

// Standard local images for admin addition pickers
import imgKortonol from '../assets/images/maramas_kortonol_1780173021822.png';
import imgStructure from '../assets/images/maramas_structure_1780173054509.png';
import imgRoyal from '../assets/images/maramas_royal_1780173036287.png';
import imgSariya from '../assets/images/maramas_sariya_1780173072057.png';
import imgOthers from '../assets/images/maramas_others_1780173093293.png';

const PRESETS = [
  { label: 'Royal Glaze', url: imgRoyal, category: 'ROYAL' as Category },
  { label: 'Kortonol Facade', url: imgKortonol, category: 'KORTONOL' as Category },
  { label: 'Structural glazing', url: imgStructure, category: 'STRUCTURE' as Category },
  { label: 'Sariya Grill Guard', url: imgSariya, category: 'SARIYA' as Category },
  { label: 'Sleek Partition', url: imgOthers, category: 'OTHERS' as Category },
];

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 15, scale: 0.95 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: 'spring',
      stiffness: 110,
      damping: 14,
    },
  },
};

interface ZoomableImageProps {
  src: string;
  alt: string;
  layoutId?: string;
}

function ZoomableImage({ src, alt, layoutId }: ZoomableImageProps) {
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const handleZoomIn = () => {
    setScale(prev => Math.min(prev + 0.5, 4));
  };

  const handleZoomOut = () => {
    setScale(prev => {
      const next = Math.max(prev - 0.5, 1);
      if (next === 1) {
        setPosition({ x: 0, y: 0 });
      }
      return next;
    });
  };

  const handleDoubleClick = () => {
    setScale(prev => {
      if (prev > 1) {
        setPosition({ x: 0, y: 0 });
        return 1;
      } else {
        return 2.5;
      }
    });
  };

  // Support scroll wheel zoom inside lightbox
  const handleWheel = (e: React.WheelEvent) => {
    setScale(prev => {
      const delta = e.deltaY * -0.01;
      const next = Math.min(Math.max(prev + delta, 1), 4);
      if (next === 1) {
        setPosition({ x: 0, y: 0 });
      }
      return next;
    });
  };

  return (
    <div className="relative w-full h-[320px] flex flex-col items-center justify-center overflow-hidden select-none">
      <div 
        className="relative flex items-center justify-center w-full h-full cursor-grab active:cursor-grabbing overflow-hidden"
        onWheel={handleWheel}
      >
        <motion.div
          drag={scale > 1}
          dragConstraints={scale > 1 ? {
            left: -120 * (scale - 1),
            right: 120 * (scale - 1),
            top: -120 * (scale - 1),
            bottom: 120 * (scale - 1),
          } : { left: 0, right: 0, top: 0, bottom: 0 }}
          dragElastic={0.15}
          animate={{ scale, x: position.x, y: position.y }}
          onDragEnd={(_, info) => {
            if (scale > 1) {
              setPosition({ x: info.offset.x, y: info.offset.y });
            }
          }}
          transition={{ type: 'spring', stiffness: 220, damping: 25 }}
          className="flex items-center justify-center w-full h-full"
          onDoubleClick={handleDoubleClick}
        >
          <motion.img
            layoutId={layoutId}
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            className="max-h-[260px] max-w-[90%] w-auto object-contain rounded-xl shadow-2xl pointer-events-none"
          />
        </motion.div>
      </div>

      {/* Floating sleeker visual zoom control floating deck */}
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-3 px-3 py-1.5 rounded-full bg-slate-900/90 border border-slate-700/60 shadow-lg backdrop-blur text-white z-20">
        <button
          type="button"
          onClick={handleZoomOut}
          disabled={scale <= 1}
          className="p-1 rounded-md hover:bg-slate-800 disabled:opacity-40 transition-opacity whitespace-nowrap cursor-pointer touch-none"
          title="Zoom Out"
        >
          <ZoomOut className="w-3.5 h-3.5" />
        </button>
        <span className="text-[10px] font-mono font-bold min-w-[32px] text-center select-none">
          {scale.toFixed(1)}x
        </span>
        <button
          type="button"
          onClick={handleZoomIn}
          disabled={scale >= 4}
          className="p-1 rounded-md hover:bg-slate-800 disabled:opacity-40 transition-opacity whitespace-nowrap cursor-pointer touch-none"
          title="Zoom In"
        >
          <ZoomIn className="w-3.5 h-3.5" />
        </button>

        {scale > 1 && (
          <button
            type="button"
            onClick={() => {
              setScale(1);
              setPosition({ x: 0, y: 0 });
            }}
            className="text-[9px] font-bold text-blue-400 border border-blue-500/30 px-1.5 py-0.5 rounded-md hover:bg-blue-500/10 transition-colors uppercase font-mono whitespace-nowrap cursor-pointer touch-none"
          >
            Reset
          </button>
        )}
      </div>

      <div className="absolute top-2 left-1/2 -translate-x-1/2 text-slate-400 font-sans text-[8.5px] uppercase tracking-wider text-center pointer-events-none opacity-80 whitespace-nowrap select-none">
        Double-click or scroll to zoom • Drag to pan
      </div>
    </div>
  );
}

export interface MobileSimulatorProps {
  onNotify: (message: string, type: 'success' | 'info' | 'warning') => void;
}

export default function MobileSimulator({ onNotify }: MobileSimulatorProps) {
  // Mobile App Internal state
  const [products, setProducts] = useState<Product[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [cachedIds, setCachedIds] = useState<string[]>([]);
  
  // App configurations
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [currentTab, setCurrentTab] = useState<'home' | 'map' | 'contact' | 'admin'>('home');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Search and Category filters
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  // Contact form state
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactCategory, setContactCategory] = useState<Category>('ROYAL');
  const [contactMsg, setContactMsg] = useState('');
  const [isSubmittingForm, setIsSubmittingForm] = useState(false);

  // Admin section state
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [adminTab, setAdminTab] = useState<'upload' | 'catalog' | 'inquiries'>('upload');

  // Admin New Product Form state
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCategory, setNewCategory] = useState<Category>('ROYAL');
  const [newSpecs, setNewSpecs] = useState('Alloy: 6063-T5, Thickness: 2.0mm, Sound insulation: Rw 40dB');
  const [newImgUrl, setNewImgUrl] = useState(imgRoyal);
  const [isSavingProduct, setIsSavingProduct] = useState(false);

  // Dynamic status notifications inside the phone screen
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'info' | 'warning'>('success');

  // Load state from localStorage on init safely
  useEffect(() => {
    try {
      const storedProducts = localStorage.getItem('maramas_products');
      if (storedProducts) {
        setProducts(JSON.parse(storedProducts));
      } else {
        setProducts(INITIAL_PRODUCTS);
        localStorage.setItem('maramas_products', JSON.stringify(INITIAL_PRODUCTS));
      }

      const storedInquiries = localStorage.getItem('maramas_inquiries');
      if (storedInquiries) {
        setInquiries(JSON.parse(storedInquiries));
      } else {
        const dummyLeads: Inquiry[] = [
          {
            id: 'lead-1',
            name: 'Ahmad Al-Masri',
            phone: '+962 7 9123 4567',
            email: 'ahmad@example.com',
            category: 'ROYAL',
            message: 'Inquiring about price per square meter of Royal lift and slide folding patio doors for a villa in Dabouq.',
            timestamp: new Date(Date.now() - 3600000 * 2).toLocaleString(),
            status: 'New'
          },
          {
            id: 'lead-2',
            name: 'Rania Haddad',
            phone: '+962 7 8888 1111',
            email: 'rania@architects.io',
            category: 'KORTONOL',
            message: 'Need a structural catalog PDF and wind-load certificates for the KORTONOL facade series for our commercial building design.',
            timestamp: new Date(Date.now() - 3600000 * 12).toLocaleString(),
            status: 'Replied'
          }
        ];
        setInquiries(dummyLeads);
        localStorage.setItem('maramas_inquiries', JSON.stringify(dummyLeads));
      }

      // Pre-cache primary images for simulation
      const defaultIds = INITIAL_PRODUCTS.map(p => p.id);
      setCachedIds(defaultIds);
    } catch (e) {
      console.error('Failed to load local simulator states:', e);
    }
  }, []);

  // Save updates to localStorage
  const saveProductsToLocal = (newProdList: Product[]) => {
    setProducts(newProdList);
    localStorage.setItem('maramas_products', JSON.stringify(newProdList));
  };

  const saveInquiriesToLocal = (newInqList: Inquiry[]) => {
    setInquiries(newInqList);
    localStorage.setItem('maramas_inquiries', JSON.stringify(newInqList));
  };

  // Toast dispatch inside phone
  const showPhoneToast = (msg: string, type: 'success' | 'info' | 'warning' = 'success') => {
    setToastMessage(msg);
    setToastType(type);
    onNotify(msg, type);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // Filter products by searching and tabs
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesCategory = selectedCategory === 'ALL' || p.category === selectedCategory;
      const lowerQuery = searchQuery.toLowerCase();
      const matchesSearch = 
        p.title.toLowerCase().includes(lowerQuery) || 
        p.category.toLowerCase().includes(lowerQuery) || 
        p.description.toLowerCase().includes(lowerQuery);

      if (!matchesCategory || !matchesSearch) return false;

      // When offline, screen out images that are not cached!
      if (!isOnline) {
        return cachedIds.includes(p.id);
      }
      return true;
    });
  }, [products, selectedCategory, searchQuery, isOnline, cachedIds]);

  // Caching mechanism: Viewing any image in full-screen caches it locally on device
  const handleViewProduct = (product: Product) => {
    if (!isOnline && !cachedIds.includes(product.id)) {
      showPhoneToast('Cannot load new product. No simulated network connection.', 'warning');
      return;
    }
    
    setSelectedProduct(product);
    
    if (!cachedIds.includes(product.id)) {
      const updatedCache = [...cachedIds, product.id];
      setCachedIds(updatedCache);
      showPhoneToast(`Image offline cached successfully on device: ${product.title}`, 'success');
    }
  };

  // Contact form submission
  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName || !contactPhone || !contactMsg) {
      showPhoneToast('Please fill out all required fields.', 'warning');
      return;
    }

    setIsSubmittingForm(true);

    setTimeout(() => {
      const newInquiry: Inquiry = {
        id: `lead-${Date.now()}`,
        name: contactName,
        phone: contactPhone,
        email: contactEmail || 'N/A',
        category: contactCategory,
        message: contactMsg,
        timestamp: new Date().toLocaleString(),
        status: 'New'
      };

      const updatedLeads = [newInquiry, ...inquiries];
      saveInquiriesToLocal(updatedLeads);

      setIsSubmittingForm(false);
      setContactName('');
      setContactPhone('');
      setContactEmail('');
      setContactMsg('');
      showPhoneToast('Inquiry submitted! Admin notified.', 'success');
    }, 1200);
  };

  // Admin authentication
  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminUsername === 'admin' && adminPassword === 'admin123') {
      setIsAdminLoggedIn(true);
      showPhoneToast('Welcome back, Maramas Admin!', 'success');
    } else {
      showPhoneToast('Incorrect login credentials. Try admin / admin123', 'warning');
    }
  };

  // Delete product action (Admin Only)
  const handleDeleteProduct = (productId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = products.filter(p => p.id !== productId);
    saveProductsToLocal(updated);
    showPhoneToast('Product index removed securely.', 'success');
  };

  // Add custom catalog item (Admin Only)
  const handleAddProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newDesc) {
      showPhoneToast('Title and Description are required parameters.', 'warning');
      return;
    }

    setIsSavingProduct(true);

    setTimeout(() => {
      const splitSpecs = newSpecs.split(',').map(s => s.trim()).filter(Boolean);
      
      const newProduct: Product = {
        id: `prod-user-${Date.now()}`,
        title: newTitle,
        category: newCategory,
        description: newDesc,
        imageUrl: newImgUrl,
        specs: splitSpecs,
        isNew: true
      };

      const revisedProducts = [newProduct, ...products];
      saveProductsToLocal(revisedProducts);

      // Cache it immediately since we uploaded it
      setCachedIds(prev => [...prev, newProduct.id]);

      setIsSavingProduct(false);
      setNewTitle('');
      setNewDesc('');
      setNewSpecs('Alloy: 6063-T5, Thickness: 2.0mm');
      showPhoneToast(`Published ${newTitle} to Live Feeds!`, 'success');
      setAdminTab('catalog');
    }, 1000);
  };

  // Quick helper to categorize category icons
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'KORTONOL': return <Building className="w-4 h-4" />;
      case 'STRUCTURE': return <Cpu className="w-4 h-4" />;
      case 'ROYAL': return <Crown className="w-4 h-4" />;
      case 'SARIYA': return <ShieldAlert className="w-4 h-4" />;
      default: return <Layers className="w-4 h-4" />;
    }
  };

  return (
    <div className="w-full flex flex-col items-center justify-center p-2 lg:p-6 bg-slate-900/30 rounded-2xl border border-slate-700/50 backdrop-blur-sm">
      
      {/* Device Command Center Settings */}
      <div className="w-full max-w-sm mb-4 flex items-center justify-between gap-2 p-3 bg-slate-800 rounded-xl border border-slate-700 shadow-lg text-xs font-mono text-slate-300">
        <div className="flex items-center gap-1.5">
          <Smartphone className="w-3.5 h-3.5 text-blue-400" />
          <span className="font-semibold text-slate-100">SIMULATOR CONTROLS:</span>
        </div>
        <div className="flex items-center gap-2">
          {/* Theme switcher */}
          <button 
            onClick={() => {
              setIsDarkMode(!isDarkMode);
              showPhoneToast(`Simulated system theme changed to ${!isDarkMode ? 'Dark' : 'Light'}`, 'info');
            }} 
            className={`p-1.5 rounded-lg transition-colors border ${
              isDarkMode 
                ? 'bg-amber-500/10 text-amber-400 border-amber-500/30' 
                : 'bg-slate-700 text-slate-300 border-slate-600'
            }`}
            title="Toggle Light/Dark Theme inside Phone"
          >
            {isDarkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          </button>

          {/* Network Connection Toggle */}
          <button
            onClick={() => {
              setIsOnline(!isOnline);
              showPhoneToast(
                !isOnline 
                  ? 'Simulated online. Full database and image streams active.' 
                  : 'Simulated offline. Caching active; unvisited images disabled.',
                !isOnline ? 'success' : 'warning'
              );
            }}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg transition-colors border font-bold text-[10px] ${
              isOnline 
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' 
                : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
            }`}
          >
            {isOnline ? (
              <>
                <Wifi className="w-3 h-3" />
                <span>ONLINE</span>
              </>
            ) : (
              <>
                <WifiOff className="w-3 h-3" />
                <span>OFFLINE</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Smartphone Outer Bezel Frame */}
      <div className="relative w-full max-w-[370px] aspect-[9/19.5] rounded-[52px] border-[13px] border-slate-950 bg-slate-950 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8)] ring-[3px] ring-slate-800 ring-offset-2 ring-offset-slate-900 pointer-events-auto select-none overflow-hidden flex flex-col">
        
        {/* Dynamic Island Notch */}
        <div className="absolute top-2 left-1/2 -translate-x-1/2 w-28 h-6 bg-black rounded-2xl z-50 flex items-center justify-around px-3 py-1">
          <div className="w-2.5 h-2.5 rounded-full bg-slate-900 border border-slate-800"></div>
          <div className="w-2 h-2 rounded-full bg-slate-950"></div>
          <div className={`w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-emerald-400 animate-pulse' : 'bg-red-400'}`}></div>
        </div>

        {/* Status Bar */}
        <div className={`pt-9 px-6 pb-2 flex justify-between items-center text-[10px] font-semibold font-mono z-40 relative select-none ${
          isDarkMode ? 'bg-slate-900 text-slate-400' : 'bg-slate-100 text-slate-500'
        }`}>
          <span>12:45 PM</span>
          <div className="flex items-center gap-1.5">
            {isOnline ? <Wifi className="w-3 h-3 text-emerald-500" /> : <WifiOff className="w-3 h-3 text-rose-500" />}
            <span className="text-[9px] tracking-wide">5G</span>
            <div className="w-5 h-2.5 rounded border border-current p-0.5 flex items-center">
              <div className="h-full w-4/5 bg-current rounded-2xs"></div>
            </div>
          </div>
        </div>

        {/* Dynamic Internal Phone Toast */}
        <AnimatePresence>
          {toastMessage && (
            <motion.div
              initial={{ opacity: 0, y: -40, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              className="absolute top-16 left-4 right-4 z-50 p-2.5 rounded-xl border flex items-center gap-2 shadow-xl backdrop-blur-md font-mono text-[11px]"
              style={{
                backgroundColor: toastType === 'success' ? 'rgba(16, 185, 129, 0.93)' : toastType === 'warning' ? 'rgba(239, 68, 68, 0.93)' : 'rgba(59, 130, 246, 0.93)',
                borderColor: 'rgba(255, 255, 255, 0.15)',
                color: '#ffffff'
              }}
            >
              {toastType === 'success' ? <Check className="w-3.5 h-3.5 flex-shrink-0" /> : toastType === 'warning' ? <WifiOff className="w-3.5 h-3.5 flex-shrink-0" /> : <Sparkles className="w-3.5 h-3.5 flex-shrink-0" />}
              <span className="leading-tight font-medium">{toastMessage}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Offline Banner Indicator inside phone */}
        {!isOnline && (
          <div className="bg-rose-600 text-white text-[10px] py-1 text-center font-bold tracking-wider uppercase z-40 select-none animate-pulse">
            Simulated Offline Mode
          </div>
        )}

        {/* App Main Body Stage */}
        <div className={`flex-1 overflow-y-auto overflow-x-hidden relative flex flex-col ${
          isDarkMode ? 'bg-slate-900 text-slate-100' : 'bg-slate-50 text-slate-800'
        }`}>

          {/* Page Routing */}
          <AnimatePresence mode="wait">
            
            {/* HOME SCREEN TAB */}
            {currentTab === 'home' && (
              <motion.div
                key="home-screen"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="flex-1 flex flex-col"
              >
                {/* Visual Header */}
                <div className={`p-4 pb-3 flex flex-col justify-start gap-2.5 ${
                  isDarkMode ? 'bg-slate-800/80 border-b border-slate-700/50' : 'bg-white border-b border-slate-200'
                }`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="p-1 rounded bg-blue-600 text-white">
                        <Building className="w-5 h-5" />
                      </div>
                      <span className="font-extrabold tracking-widest text-[#1e293b] dark:text-white uppercase text-base">
                        Maramas
                      </span>
                    </div>
                    <span className="text-[10px] font-semibold text-blue-500 bg-blue-500/10 px-2 py-0.5 rounded-full uppercase">
                      Aluminium
                    </span>
                  </div>

                  {/* Search Bar at the Top */}
                  <div className="relative">
                    <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${
                      isDarkMode ? 'text-slate-400' : 'text-slate-400'
                    }`} />
                    <input
                      type="text"
                      placeholder="Search windows, doors, sariya..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className={`w-full pl-9 pr-8 py-1.5 rounded-lg text-xs leading-normal font-medium focus:outline-none transition-all ${
                        isDarkMode 
                          ? 'bg-slate-700 text-slate-100 focus:bg-slate-600 border border-slate-600' 
                          : 'bg-slate-100 text-slate-800 focus:bg-slate-200 border border-slate-200'
                      }`}
                    />
                    {searchQuery && (
                      <button 
                        onClick={() => setSearchQuery('')}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] focus:outline-none font-sans font-bold hover:text-rose-500"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>

                {/* Categories Slider */}
                <div className={`py-3 px-4 border-b ${
                  isDarkMode ? 'border-slate-800' : 'border-slate-100'
                }`}>
                  <h3 className="text-[10px] tracking-wider uppercase font-bold text-slate-400 mb-2">
                    Aluminum Categories
                  </h3>
                  <div className="flex gap-2 overflow-x-auto scrollbar-none pb-1">
                    <button
                      onClick={() => setSelectedCategory('ALL')}
                      className={`px-3 py-1 rounded-full text-[10px] font-bold tracking-wide transition-colors whitespace-nowrap leading-none ${
                        selectedCategory === 'ALL'
                          ? 'bg-blue-600 text-white'
                          : isDarkMode 
                            ? 'bg-slate-800 text-slate-400 hover:bg-slate-700' 
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      ALL ({products.length})
                    </button>
                    {CATEGORIES.map((cat) => {
                      const count = products.filter(p => p.category === cat.id).length;
                      return (
                        <button
                          key={cat.id}
                          onClick={() => setSelectedCategory(cat.id)}
                          className={`flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-bold tracking-wide transition-colors whitespace-nowrap leading-none ${
                            selectedCategory === cat.id
                              ? 'bg-blue-600 text-white'
                              : isDarkMode 
                                ? 'bg-slate-800 text-slate-400 hover:bg-slate-700' 
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {getCategoryIcon(cat.id)}
                          <span>{cat.id} ({count})</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Catalog Grid View */}
                <div className="p-4 flex-1">
                  <div className="flex items-center justify-between mb-3 text-[11px]">
                    <span className="font-bold text-slate-400">
                      Product Feed ({filteredProducts.length})
                    </span>
                    {!isOnline && (
                      <span className="text-amber-500 font-semibold flex items-center gap-0.5">
                        <WifiOff className="w-3 h-3" /> Browsing Cached
                      </span>
                    )}
                  </div>

                  {filteredProducts.length === 0 ? (
                    <div className="py-12 px-4 text-center rounded-xl border border-dashed border-slate-700/40 flex flex-col items-center justify-center">
                      <WifiOff className="w-8 h-8 text-slate-500 mb-2" />
                      <p className="text-xs font-semibold text-slate-400">No aluminum works found.</p>
                      <p className="text-[10px] text-slate-500 mt-1">
                        {!isOnline ? 'Connect Online or try previously viewed catalog items.' : 'Refine your search or categories.'}
                      </p>
                    </div>
                  ) : (
                    <motion.div
                      key={selectedCategory + searchQuery}
                      variants={containerVariants}
                      initial="hidden"
                      animate="show"
                      className="grid grid-cols-2 gap-3 pb-6"
                    >
                      {filteredProducts.map((p) => {
                        const isCached = cachedIds.includes(p.id);
                        return (
                          <motion.div
                            key={p.id}
                            variants={cardVariants}
                            layout
                            onClick={() => handleViewProduct(p)}
                            className={`group cursor-pointer rounded-2xl overflow-hidden border transition-all hover:scale-[1.02] ${
                              isDarkMode 
                                ? 'bg-slate-800 border-slate-700/50 shadow-slate-900/40' 
                                : 'bg-white border-slate-200 shadow-slate-200/50'
                            } shadow-sm relative`}
                          >
                            {/* Product AspectRatio 4:3 view */}
                            <div className="relative aspect-[4/3] w-full bg-slate-950 overflow-hidden">
                              <img
                                src={p.imageUrl}
                                alt={p.title}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover transition-transform group-hover:scale-105"
                              />

                              {/* Cache and Status badges */}
                              <div className="absolute top-1.5 left-1.5 flex flex-col gap-1">
                                {p.isNew && (
                                  <span className="bg-blue-600 text-white text-[8px] font-black uppercase px-1.5 py-0.5 rounded shadow">
                                    New
                                  </span>
                                )}
                                {isCached && (
                                  <span className="bg-emerald-500/90 text-white text-[8px] font-black px-1.5 py-0.5 rounded shadow flex items-center gap-0.5">
                                    <Check className="w-2 h-2" /> Cached
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Details brief */}
                            <div className="p-2.5">
                              <span className="text-[8px] font-bold text-blue-500 uppercase tracking-widest block">
                                {p.category}
                              </span>
                              <h4 className="text-xs font-bold truncate text-slate-900 dark:text-slate-100 mt-0.5">
                                {p.title}
                              </h4>
                              <p className="text-[10px] text-slate-500 truncate mt-0.5 leading-tight">
                                {p.description}
                              </p>
                            </div>
                          </motion.div>
                        );
                      })}
                    </motion.div>
                  )}
                </div>
              </motion.div>
            )}

            {/* LOCATION TAB */}
            {currentTab === 'map' && (
              <motion.div
                key="location-screen"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="flex-1 flex flex-col p-4"
              >
                <div className="flex items-center gap-2 mb-4">
                  <MapPin className="w-5 h-5 text-blue-500" />
                  <h2 className="text-base font-extrabold uppercase tracking-wide">Workshop Location</h2>
                </div>

                {/* Workshop Google Maps Mock Simulation */}
                <div className="relative w-full rounded-2xl overflow-hidden border border-slate-700/50 bg-slate-950 shadow-md aspect-[4/3] mb-4">
                  
                  {/* Grid visual mapping layout */}
                  <div className="absolute inset-0 bg-[#0f172a] opacity-[0.9] flex flex-col justify-between p-3 font-mono">
                    <div className="grid grid-cols-6 h-full w-full absolute inset-0 text-[8px] text-slate-700/40 pointer-events-none border border-slate-800 select-none">
                      {Array.from({ length: 24 }).map((_, i) => (
                        <div key={i} className="border border-slate-800/45 p-1 relative">
                          <span className="absolute bottom-0 right-0 p-0.5">+{i}</span>
                        </div>
                      ))}
                    </div>

                    {/* Workshop Coords Ring Pin */}
                    <div className="absolute top-[45%] left-[50%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-auto">
                      <div className="w-5 h-5 rounded-full bg-blue-600 border-2 border-white animate-ping absolute"></div>
                      <div className="w-6 h-6 rounded-full bg-blue-500 border-2 border-white flex items-center justify-center relative z-10 shadow-lg">
                        <Building className="w-3.5 h-3.5 text-white" />
                      </div>
                      <span className="mt-1 bg-blue-600 text-white text-[9px] font-mono px-1.5 py-0.5 rounded font-bold shadow-md whitespace-nowrap">
                        MARAMAS HQ
                      </span>
                    </div>

                    <div className="absolute top-2 left-2 z-10 bg-slate-900/90 border border-slate-700 text-[9px] text-blue-400 p-1.5 rounded font-bold uppercase shadow">
                      Jordan - Sahab Industrial Area
                    </div>

                    <div className="absolute bottom-2 right-2 text-right z-10 font-sans">
                      <div className="text-[10px] text-white font-black bg-black/80 px-2 py-0.5 rounded">
                        Co-ords: 31.8741° N, 35.9452° E
                      </div>
                    </div>
                  </div>
                </div>

                {/* Contact Working Schedule */}
                <div className={`p-4 rounded-xl border mb-3 flex flex-col gap-2 ${
                  isDarkMode ? 'bg-slate-800/50 border-slate-700/65' : 'bg-white border-slate-200'
                }`}>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-blue-500">
                    <Clock className="w-4 h-4" />
                    <span>WORKSHOP HOURS</span>
                  </div>
                  {WORKSHOP_META.workingHours.map((wh, idx) => (
                    <div key={idx} className="flex justify-between items-center text-[11px] font-mono">
                      <span className="font-semibold text-slate-400">{wh.days}</span>
                      <span className="text-slate-500 dark:text-slate-300">{wh.hours}</span>
                    </div>
                  ))}
                </div>

                {/* Headquarters detail */}
                <div className={`p-4 rounded-xl border flex flex-col gap-1 text-xs mb-4 ${
                  isDarkMode ? 'bg-slate-800/50 border-slate-700/65' : 'bg-white border-slate-200'
                }`}>
                  <h3 className="font-extrabold text-blue-500">ADDRESS</h3>
                  <p className="font-semibold">{WORKSHOP_META.address}</p>
                </div>

                {/* Start Navigation maps deep-link deep trigger launcher */}
                <a
                  href="https://www.google.com/maps/search/?api=1&query=31.8741,35.9452"
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-3 rounded-xl bg-blue-600 text-white text-xs font-black tracking-widest text-center shadow-lg uppercase flex items-center justify-center gap-1.5 transition-transform active:scale-[0.98]"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Start Navigation in Google Maps</span>
                </a>
              </motion.div>
            )}

            {/* CONTACT US SCREEN */}
            {currentTab === 'contact' && (
              <motion.div
                key="contact-screen"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="flex-1 flex flex-col p-4 pb-6"
              >
                <div className="flex items-center gap-2 mb-3">
                  <Phone className="w-5 h-5 text-green-500" />
                  <h2 className="text-base font-extrabold uppercase tracking-wide">Contact Us</h2>
                </div>
                <p className="text-[11px] text-slate-400 mb-4 h-auto">
                  Ready to secure high-end aluminum installations? Get immediate responses by calling us or filling in details below.
                </p>

                {/* Direct Action Dial Call Rows */}
                <div className="grid grid-cols-2 gap-2.5 mb-5 font-mono">
                  <a
                    href="tel:+962792508888"
                    className="flex flex-col items-center p-3 bg-blue-600/10 hover:bg-blue-600/20 text-blue-500 border border-blue-500/30 rounded-xl transition-colors text-center cursor-pointer"
                  >
                    <Phone className="w-5 h-5 mb-1 text-blue-500" />
                    <span className="text-[10px] font-black uppercase">Direct Call</span>
                    <span className="text-[9px] mt-0.5 text-slate-500">{WORKSHOP_META.phone}</span>
                  </a>

                  <a
                    href="https://wa.me/962792508888"
                    target="_blank"
                    rel="noreferrer"
                    className="flex flex-col items-center p-3 bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-500 border border-emerald-500/30 rounded-xl transition-colors text-center cursor-pointer"
                  >
                    <MessageSquare className="w-5 h-5 mb-1 text-emerald-500" />
                    <span className="text-[10px] font-black uppercase">WhatsApp</span>
                    <span className="text-[9px] mt-0.5 text-slate-500">Instant Chat</span>
                  </a>
                </div>

                {/* Form header message */}
                <div className="flex items-center gap-1 mb-2">
                  <Mail className="w-3.5 h-3.5 text-blue-500" />
                  <span className="text-xs font-bold text-slate-400">Request Custom Quote</span>
                </div>

                {/* Contact custom feedback message form box */}
                <form onSubmit={handleContactSubmit} className={`p-4 rounded-2xl border flex flex-col gap-3 font-sans text-xs ${
                  isDarkMode ? 'bg-slate-800/80 border-slate-700/50' : 'bg-white border-slate-200'
                }`}>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Ahmad Al-Masri"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      className={`w-full p-2 rounded-lg border focus:outline-none ${
                        isDarkMode 
                          ? 'bg-slate-700 border-slate-650 text-white focus:bg-slate-600' 
                          : 'bg-slate-50 border-slate-200 focus:bg-slate-100'
                      }`}
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Phone Number *</label>
                    <input
                      type="tel"
                      required
                      placeholder="+962 7 XXXX XXXX"
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      className={`w-full p-2 rounded-lg border focus:outline-none ${
                        isDarkMode 
                          ? 'bg-slate-700 border-slate-650 text-white focus:bg-slate-600' 
                          : 'bg-slate-50 border-slate-200 focus:bg-slate-100'
                      }`}
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Product Category Interest</label>
                    <select
                      value={contactCategory}
                      onChange={(e) => setContactCategory(e.target.value as Category)}
                      className={`w-full p-2 rounded-lg border focus:outline-none font-bold ${
                        isDarkMode 
                          ? 'bg-slate-700 border-slate-650 text-white focus:bg-slate-600' 
                          : 'bg-slate-50 border-slate-200 focus:bg-slate-100'
                      }`}
                    >
                      <option value="KORTONOL">KORTONOL Facades</option>
                      <option value="STRUCTURE">STRUCTURE GLAZING</option>
                      <option value="ROYAL">ROYAL SERIES</option>
                      <option value="SARIYA">SARIYA & GRILLS</option>
                      <option value="OTHERS">OTHERS (Custom Works)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Message Detail *</label>
                    <textarea
                      required
                      rows={3}
                      placeholder="Provide specific dimensions & specs if known"
                      value={contactMsg}
                      onChange={(e) => setContactMsg(e.target.value)}
                      className={`w-full p-2 rounded-lg border focus:outline-none ${
                        isDarkMode 
                          ? 'bg-slate-700 border-slate-650 text-white focus:bg-slate-600' 
                          : 'bg-slate-50 border-slate-200 focus:bg-slate-100'
                      }`}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmittingForm}
                    className="w-full py-2.5 rounded-lg bg-blue-600 text-white font-bold tracking-widest text-[11px] uppercase flex items-center justify-center gap-1 shadow-md hover:bg-blue-500 disabled:opacity-75 transition-colors"
                  >
                    {isSubmittingForm ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>SUBMITTING...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>SEND INQUIRY</span>
                      </>
                    )}
                  </button>
                </form>
              </motion.div>
            )}

            {/* ADMIN PORTAL SECURITY TAB */}
            {currentTab === 'admin' && (
              <motion.div
                key="admin-screen"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="flex-1 flex flex-col p-4 pb-6"
              >
                {!isAdminLoggedIn ? (
                  // Secure Login interface
                  <div className="flex-1 flex flex-col justify-center items-center py-6">
                    <div className="p-3 bg-blue-500/10 border border-blue-500/35 rounded-full mb-3 text-blue-500">
                      <Lock className="w-8 h-8" />
                    </div>
                    <h3 className="font-extrabold uppercase tracking-wide text-sm mb-1">Workshop Control Panel</h3>
                    <p className="text-[10px] text-slate-400 text-center mb-6 max-w-[240px]">
                      Provide authorization parameters of Maramas workshop administration logs.
                    </p>

                    <form onSubmit={handleAdminLogin} className={`w-full p-4 rounded-2xl border flex flex-col gap-3 text-xs ${
                      isDarkMode ? 'bg-slate-800/80 border-slate-700/50' : 'bg-white border-slate-200'
                    }`}>
                      <div>
                        <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Admin Username</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. admin"
                          value={adminUsername}
                          onChange={(e) => setAdminUsername(e.target.value)}
                          className={`w-full p-2 rounded-lg border focus:outline-none ${
                            isDarkMode ? 'bg-slate-700 border-slate-650 text-white' : 'bg-slate-50 border-slate-200'
                          }`}
                        />
                      </div>

                      <div>
                        <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Secret Key</label>
                        <input
                          type="password"
                          required
                          placeholder="e.g. admin123"
                          value={adminPassword}
                          onChange={(e) => setAdminPassword(e.target.value)}
                          className={`w-full p-2 rounded-lg border focus:outline-none ${
                            isDarkMode ? 'bg-slate-700 border-slate-650 text-white' : 'bg-slate-50 border-slate-200'
                          }`}
                        />
                      </div>

                      <div className="p-2 bg-amber-500/10 border border-amber-500/30 rounded text-[9px] text-amber-500 text-center font-mono font-medium">
                        Auth Bypass hint: admin / admin123
                      </div>

                      <button
                        type="submit"
                        className="w-full py-2.5 rounded-lg bg-blue-600 text-white text-[11px] font-black tracking-wider uppercase flex items-center justify-center gap-1 shadow-md transition-colors hover:bg-blue-500"
                      >
                        <Unlock className="w-3.5 h-3.5" />
                        <span>AUTHORIZE LOGIN</span>
                      </button>
                    </form>
                  </div>
                ) : (
                  // Authorized Admin controls
                  <div className="flex-1 flex flex-col">
                    <div className="flex items-center justify-between border-b pb-2 mb-3 border-slate-700/30">
                      <div className="flex items-center gap-1 text-xs font-bold text-blue-500">
                        <Lock className="w-4 h-4" />
                        <span>BACKOFFICE ACTIVE</span>
                      </div>
                      <button
                        onClick={() => {
                          setIsAdminLoggedIn(false);
                          showPhoneToast('Logged out securely.', 'info');
                        }}
                        className="text-[9px] font-mono text-rose-500 font-bold border border-rose-500/25 px-2 py-0.5 rounded uppercase"
                      >
                        Logout
                      </button>
                    </div>

                    {/* Admin internal navigation bar */}
                    <div className="flex gap-1 bg-slate-800/10 dark:bg-slate-800 p-1 rounded-lg text-[10px] font-bold mb-4">
                      <button 
                        onClick={() => setAdminTab('upload')}
                        className={`flex-1 py-1.5 rounded transition-all ${
                          adminTab === 'upload' 
                            ? 'bg-blue-600 text-white' 
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        Upload
                      </button>
                      <button 
                        onClick={() => setAdminTab('catalog')}
                        className={`flex-1 py-1.5 rounded transition-all ${
                          adminTab === 'catalog' 
                            ? 'bg-blue-600 text-white' 
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        Catalog ({products.length})
                      </button>
                      <button 
                        onClick={() => setAdminTab('inquiries')}
                        className={`flex-1 py-1.5 rounded transition-all flex items-center justify-center gap-1 ${
                          adminTab === 'inquiries' 
                            ? 'bg-blue-600 text-white' 
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        Inquiries ({inquiries.length})
                      </button>
                    </div>

                    {/* ADMIN INNER TABS SCREEN */}
                    {adminTab === 'upload' && (
                      <form onSubmit={handleAddProductSubmit} className="flex-1 flex flex-col gap-3 text-xs pb-4">
                        <h4 className="text-[11px] font-black uppercase text-slate-400">Publish New Aluminum Portfolio</h4>

                        {/* Image picker simulator */}
                        <div>
                          <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">
                            Portfilio Image Pick *
                          </label>
                          <div className="grid grid-cols-5 gap-1 mb-2">
                            {PRESETS.map((p, pIdx) => (
                              <button
                                type="button"
                                key={pIdx}
                                onClick={() => setNewImgUrl(p.url)}
                                className={`relative aspect-square border overflow-hidden rounded-md transition-all ${
                                  newImgUrl === p.url 
                                    ? 'border-blue-500 ring-2 ring-blue-500/20 scale-95' 
                                    : 'border-slate-700 opacity-60'
                                }`}
                              >
                                <img src={p.url} className="w-full h-full object-cover" />
                              </button>
                            ))}
                          </div>
                          <span className="text-[9px] block text-blue-500 font-medium">🛡️ Real Flutter version integrates camera & file system photo picker directly into Firestore.</span>
                        </div>

                        <div>
                          <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Work Title *</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Royal Bifolding Glass Wall"
                            value={newTitle}
                            onChange={(e) => setNewTitle(e.target.value)}
                            className={`w-full p-2 rounded-lg border focus:outline-none ${
                              isDarkMode ? 'bg-slate-705 border-slate-650 text-white' : 'bg-slate-50 border-slate-200'
                            }`}
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Classification Series</label>
                            <select
                              value={newCategory}
                              onChange={(e) => setNewCategory(e.target.value as Category)}
                              className={`w-full p-2 rounded-lg border focus:outline-none font-bold ${
                                isDarkMode ? 'bg-slate-705 text-white' : 'bg-slate-50 border-slate-200'
                              }`}
                            >
                              <option value="KORTONOL">KORTONOL</option>
                              <option value="STRUCTURE">STRUCTURE</option>
                              <option value="ROYAL">ROYAL</option>
                              <option value="SARIYA">SARIYA</option>
                              <option value="OTHERS">OTHERS</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Specs (Comma Split)</label>
                            <input
                              type="text"
                              value={newSpecs}
                              onChange={(e) => setNewSpecs(e.target.value)}
                              className={`w-full p-2 rounded-lg border focus:outline-none ${
                                isDarkMode ? 'bg-slate-705 border-slate-650 text-white' : 'bg-slate-50'
                              }`}
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Description *</label>
                          <textarea
                            required
                            rows={3}
                            placeholder="Material details, strength metrics, design finishes..."
                            value={newDesc}
                            onChange={(e) => setNewDesc(e.target.value)}
                            className={`w-full p-2 rounded-lg border focus:outline-none ${
                              isDarkMode ? 'bg-slate-705 border-slate-650 text-white' : 'bg-slate-50'
                            }`}
                          />
                        </div>

                        <button
                          type="submit"
                          disabled={isSavingProduct}
                          className="w-full mt-2 py-2.5 rounded-lg bg-blue-600 text-white font-bold uppercase text-[11px] tracking-wide flex items-center justify-center gap-1.5 shadow"
                        >
                          {isSavingProduct ? (
                            <>
                              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                              <span>UPLOADING TO STORAGE...</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5" />
                              <span>SAVE & SYNC PORTFOLIO</span>
                            </>
                          )}
                        </button>
                      </form>
                    )}

                    {adminTab === 'catalog' && (
                      <div className="flex-1 flex flex-col gap-2 overflow-y-auto max-h-[310px] pb-4">
                        <h4 className="text-[11px] font-black uppercase text-slate-400">Portfolio Indexes</h4>
                        {products.map((p) => (
                          <div 
                            key={p.id}
                            className={`p-2.5 rounded-xl border flex items-center justify-between gap-2.5 ${
                              isDarkMode ? 'bg-slate-800/80 border-slate-700/60' : 'bg-white border-slate-200'
                            }`}
                          >
                            <img src={p.imageUrl} className="w-9 h-9 object-cover rounded-md bg-black" />
                            <div className="flex-1 min-w-0">
                              <span className="text-[7.5px] font-extrabold text-blue-500 uppercase">{p.category}</span>
                              <h5 className="text-[11px] font-bold truncate text-slate-900 dark:text-slate-100">{p.title}</h5>
                            </div>
                            <button
                              onClick={(e) => handleDeleteProduct(p.id, e)}
                              className="p-1 text-rose-500 hover:bg-rose-500/10 rounded-md transition-colors"
                              title="Delete index item"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {adminTab === 'inquiries' && (
                      <div className="flex-1 flex flex-col gap-2 overflow-y-auto max-h-[310px] pb-4">
                        <h4 className="text-[11px] font-black uppercase text-slate-400">Incoming Leads ({inquiries.length})</h4>
                        {inquiries.length === 0 ? (
                          <p className="text-[11px] text-slate-500 text-center py-8">Inbox clean! No inquiries received yet.</p>
                        ) : (
                          inquiries.map((inq) => (
                            <div 
                              key={inq.id}
                              className={`p-3 rounded-2xl border flex flex-col gap-2 ${
                                isDarkMode ? 'bg-slate-801/80 border-slate-700/60' : 'bg-white border-slate-200'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <h5 className="font-extrabold text-xs">{inq.name}</h5>
                                  <p className="text-[9px] font-mono text-slate-400">{inq.phone} • {inq.email}</p>
                                </div>
                                <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded-full ${
                                  inq.status === 'New' 
                                    ? 'bg-amber-500/10 text-amber-500' 
                                    : 'bg-emerald-500/10 text-emerald-500'
                                }`}>
                                  {inq.status}
                                </span>
                              </div>
                              <p className="text-[10px] text-slate-300 bg-slate-900/40 p-2 rounded-lg font-sans">"{inq.message}"</p>
                              <div className="flex items-center justify-between text-[8px] font-mono text-slate-500">
                                <span>Interest: {inq.category}</span>
                                <span>{inq.timestamp}</span>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            )}

          </AnimatePresence>
        </div>

        {/* Global Modal Lightbox Detail Overlay inside phone */}
        <AnimatePresence>
          {selectedProduct && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/95 z-50 flex flex-col justify-between"
            >
              {/* Header inside detailed photo */}
              <div className="pt-10 px-5 flex items-center justify-between z-10 w-full">
                <button
                  onClick={() => setSelectedProduct(null)}
                  className="p-1.5 rounded-lg bg-black/50 text-white border border-white/10 flex items-center justify-center cursor-pointer hover:bg-black/80"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <div className="bg-emerald-500/90 text-white font-mono text-[9px] font-bold px-2 py-1 rounded shadow flex items-center gap-1">
                  <Check className="w-3 h-3" />
                  <span>Cached Offline</span>
                </div>
              </div>

              {/* Centered Gallery Image with aspect-ratio zoom */}
              <div className="flex-1 flex items-center justify-center overflow-hidden">
                <ZoomableImage
                  src={selectedProduct.imageUrl}
                  alt={selectedProduct.title}
                  layoutId={`product-pic-${selectedProduct.id}`}
                />
              </div>

              {/* Description sliding bottom sheet info */}
              <div className="bg-slate-900/95 border-t border-slate-800 p-5 rounded-t-[28px] text-xs font-sans text-white z-10 flex flex-col gap-3">
                <div>
                  <span className="text-[9px] font-black text-blue-500 tracking-wider uppercase block">
                    {selectedProduct.category}
                  </span>
                  <h3 className="text-sm font-extrabold mt-0.5">{selectedProduct.title}</h3>
                </div>
                
                <p className="text-[10.5px] leading-relaxed text-slate-300">
                  {selectedProduct.description}
                </p>

                {/* Technical Specifications */}
                {selectedProduct.specs && selectedProduct.specs.length > 0 && (
                  <div className="mt-1 pt-2.5 border-t border-slate-800 flex flex-col gap-1.5">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widestblock">
                      Technical Specs:
                    </span>
                    <div className="grid grid-cols-2 gap-1.5 text-[9px] font-mono text-slate-300">
                      {selectedProduct.specs.map((sp, sIdx) => (
                        <div key={sIdx} className="flex items-center gap-1.5">
                          <Check className="w-3 h-3 text-emerald-400 flex-shrink-0" />
                          <span className="truncate">{sp}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <button
                  onClick={() => setSelectedProduct(null)}
                  className="w-full mt-2 py-2 text-center rounded-xl bg-slate-800 border border-slate-700 text-white text-[11px] font-bold"
                >
                  DISMISS GALLERY
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Dynamic Global Bottom Navigation Tab bar inside phone */}
        <div className={`py-2 px-5 border-t flex justify-between items-center z-40 select-none ${
          isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-400' : 'bg-slate-100 border-slate-200 text-slate-500'
        }`}>
          <button 
            onClick={() => { setCurrentTab('home'); setSelectedProduct(null); }}
            className={`flex flex-col items-center gap-0.5 focus:outline-none transition-colors ${
              currentTab === 'home' ? 'text-blue-500' : 'hover:text-slate-200'
            }`}
          >
            <Building className="w-4 h-4" />
            <span className="text-[8px] font-bold uppercase">Gallery</span>
          </button>

          <button 
            onClick={() => { setCurrentTab('map'); setSelectedProduct(null); }}
            className={`flex flex-col items-center gap-0.5 focus:outline-none transition-colors ${
              currentTab === 'map' ? 'text-blue-500' : 'hover:text-slate-200'
            }`}
          >
            <MapPin className="w-4 h-4" />
            <span className="text-[8px] font-bold uppercase">Location</span>
          </button>

          <button 
            onClick={() => { setCurrentTab('contact'); setSelectedProduct(null); }}
            className={`flex flex-col items-center gap-0.5 focus:outline-none transition-colors ${
              currentTab === 'contact' ? 'text-blue-500' : 'hover:text-slate-200'
            }`}
          >
            <Phone className="w-4 h-4" />
            <span className="text-[8px] font-bold uppercase">Contact</span>
          </button>

          <button 
            onClick={() => { setCurrentTab('admin'); setSelectedProduct(null); }}
            className={`flex flex-col items-center gap-0.5 focus:outline-none transition-colors ${
              currentTab === 'admin' ? 'text-blue-500' : 'hover:text-slate-200'
            }`}
          >
            <Lock className="w-4 h-4" />
            <span className="text-[8px] font-bold uppercase">Admin</span>
          </button>
        </div>

        {/* Elegant home grid bar line */}
        <div className={`pb-1 flex justify-center z-40 select-none ${
          isDarkMode ? 'bg-slate-900' : 'bg-slate-100'
        }`}>
          <div className="w-28 h-1 bg-slate-500/50 rounded-full"></div>
        </div>

      </div>
    </div>
  );
}
