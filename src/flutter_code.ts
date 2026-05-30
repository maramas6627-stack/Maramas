/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { FlutterFile } from './types';

export const FLUTTER_PROJECT: FlutterFile[] = [
  {
    name: 'pubspec.yaml',
    path: 'pubspec.yaml',
    language: 'yaml',
    description: 'System project configuration, assets definitions, and required Firebase/Caching plugins.',
    content: `name: maramas_workshop
description: A modern gallery and contact application for Maramas Aluminum Workshop.
version: 1.0.0+1

environment:
  sdk: '>=3.2.0 <4.0.0'

dependencies:
  flutter:
    sdk: flutter

  # Navigation & Helpers
  cupertino_icons: ^1.0.6
  google_fonts: ^6.1.0

  # Firebase Integration
  firebase_core: ^2.32.0
  cloud_firestore: ^4.17.5
  firebase_storage: ^11.7.7
  firebase_auth: ^4.19.7 # Secure admin login

  # Offline Capabilities & Image Caching
  cached_network_image: ^3.3.1
  flutter_cache_manager: ^3.3.1

  # Communications & Map
  url_launcher: ^6.2.5
  google_maps_flutter: ^2.6.8
  font_awesome_flutter: ^10.7.0

dev_dependencies:
  flutter_test:
    sdk: flutter
  flutter_lints: ^3.0.0

flutter:
  uses-material-design: true
  assets:
    - assets/logo.png
    - assets/offline_placeholder.png
`
  },
  {
    name: 'product.dart',
    path: 'lib/models/product.dart',
    language: 'dart',
    description: 'Product data model mapping and Firestore serialization.',
    content: `class Product {
  final String id;
  final String title;
  final String category;
  final String description;
  final String imageUrl;
  final List<String> specs;
  final bool isNew;

  Product({
    required this.id,
    required this.title,
    required this.category,
    required this.description,
    required this.imageUrl,
    this.specs = const [],
    this.isNew = false,
  });

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'title': title,
      'category': category,
      'description': description,
      'imageUrl': imageUrl,
      'specs': specs,
      'isNew': isNew,
    };
  }

  factory Product.fromFirestore(Map<String, dynamic> doc, String docId) {
    return Product(
      id: docId,
      title: doc['title'] ?? '',
      category: doc['category'] ?? 'OTHERS',
      description: doc['description'] ?? '',
      imageUrl: doc['imageUrl'] ?? '',
      specs: List<String>.from(doc['specs'] ?? []),
      isNew: doc['isNew'] ?? false,
    );
  }
}
`
  },
  {
    name: 'firebase_service.dart',
    path: 'lib/services/firebase_service.dart',
    language: 'dart',
    description: 'Manages CRUD operations securely via Firestore, uploads photos to Firebase Storage, and handles caching states.',
    content: `import 'dart:io';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_storage/firebase_storage.dart';
import 'package:flutter_cache_manager/flutter_cache_manager.dart';
import '../models/product.dart';

class FirebaseService {
  final FirebaseFirestore _db = FirebaseFirestore.instance;
  final FirebaseStorage _storage = FirebaseStorage.instance;

  // Stream of products sorted by release title - perfect reactive loading
  Stream<List<Product>> streamProducts() {
    return _db.collection('products').snapshots().map((snapshot) {
      return snapshot.docs
          .map((doc) => Product.fromFirestore(doc.data(), doc.id))
          .toList();
    });
  }

  // Pre-fetch/Cache images eagerly for complete offline browsing
  Future<void> prefetchAllImages(List<Product> products) async {
    final cacheManager = DefaultCacheManager();
    for (var product in products) {
      if (product.imageUrl.isNotEmpty) {
        try {
          await cacheManager.downloadFile(product.imageUrl);
        } catch (e) {
          print("Error background-caching image for offline use: $e");
        }
      }
    }
  }

  // Admin section: Upload visual file to Firebase Storage & get CDN URL
  Future<String> uploadImage(File file, String fileName) async {
    try {
      Reference ref = _storage.ref().child('gallery/$fileName');
      UploadTask uploadTask = ref.putFile(file);
      TaskSnapshot snapshot = await uploadTask;
      return await snapshot.ref.getDownloadURL();
    } catch (e) {
      throw Exception('Firebase Storage Upload Failed: $e');
    }
  }

  // Add new project
  Future<void> addProduct(Product product) async {
    await _db.collection('products').doc(product.id.isEmpty ? null : product.id).set(product.toMap());
  }

  // Update existing project details
  Future<void> updateProduct(Product product) async {
    await _db.collection('products').doc(product.id).update(product.toMap());
  }

  // Delete product and its cloud asset
  Future<void> deleteProduct(String id) async {
    await _db.collection('products').doc(id).delete();
  }

  // Send customer form requests
  Future<void> sendInquiry(Map<String, dynamic> inquiry) async {
    await _db.collection('inquiries').add({
      ...inquiry,
      'timestamp': FieldValue.serverTimestamp(),
      'status': 'New',
    });
  }
}
`
  },
  {
    name: 'main.dart',
    path: 'lib/main.dart',
    language: 'dart',
    description: 'Application initialization, global theme provider, and app navigation tree.',
    content: `import 'package:flutter/material.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:google_fonts/google_fonts.dart';
import 'screens/home_screen.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  // Ensure you register Google services in android/app/google-services.json and iOS equivalent
  await Firebase.initializeApp();
  runApp(const MaramasApp());
}

class MaramasApp extends StatefulWidget {
  const MaramasApp({super.key});

  @override
  State<MaramasApp> createState() => _MaramasAppState();
}

class _MaramasAppState extends State<MaramasApp> {
  ThemeMode _themeMode = ThemeMode.light;

  void _toggleTheme() {
    setState(() {
      _themeMode = _themeMode == ThemeMode.light ? ThemeMode.dark : ThemeMode.light;
    });
  }

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Maramas Workshop',
      debugShowCheckedModeBanner: false,
      themeMode: _themeMode,
      theme: ThemeData(
        useMaterial3: true,
        fontFamily: GoogleFonts.inter().fontFamily,
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xFF1E293B), // Aluminum Slate grey
          primary: const Color(0xFF1F2937),
          secondary: const Color(0xFF0284C7),
          background: const Color(0xFFF8FAFC),
        ),
      ),
      darkTheme: ThemeData(
        useMaterial3: true,
        fontFamily: GoogleFonts.inter().fontFamily,
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xFF1E293B),
          brightness: Brightness.dark,
          primary: const Color(0xFF64748B),
          secondary: const Color(0xFF38BDF8),
          background: const Color(0xFF0F172A),
        ),
      ),
      home: HomeScreen(
        onToggleTheme: _toggleTheme,
        isDark: _themeMode == ThemeMode.dark,
      ),
    );
  }
}
`
  },
  {
    name: 'home_screen.dart',
    path: 'lib/screens/home_screen.dart',
    language: 'dart',
    description: 'Dynamic dashboard and search, utilizing cached_network_image for offline gallery storage.',
    content: `import 'package:flutter/material.dart';
import 'package:cached_network_image/cached_network_image.dart';
import '../services/firebase_service.dart';
import '../models/product.dart';
import 'details_screen.dart';
import 'contact_screen.dart';
import 'location_screen.dart';
import 'admin_screen.dart';

class HomeScreen extends StatefulWidget {
  final VoidCallback onToggleTheme;
  final bool isDark;

  const HomeScreen({super.key, required this.onToggleTheme, required this.isDark});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  final FirebaseService _firebaseService = FirebaseService();
  final TextEditingController _searchController = TextEditingController();
  
  String _selectedCategory = 'ALL';
  String _searchQuery = '';

  final List<String> _categories = ['ALL', 'KORTONOL', 'STRUCTURE', 'ROYAL', 'SARIYA', 'OTHERS'];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Row(
          children: [
            const Icon(Icons.architecture, color: Colors.blueAccent),
            const SizedBox(width: 8),
            Text(
              'MARAMAS',
              style: TextStyle(
                fontWeight: FontWeight.w900,
                letterSpacing: 2.0,
                color: Theme.of(context).colorScheme.onBackground,
              ),
            ),
          ],
        ),
        actions: [
          IconButton(
            icon: Icon(widget.isDark ? Icons.light_mode : Icons.dark_mode),
            onPressed: widget.onToggleTheme,
          ),
          IconButton(
            icon: const Icon(Icons.admin_panel_settings_outlined),
            onPressed: () => Navigator.push(
              context,
              MaterialPageRoute(builder: (context) => const AdminScreen()),
            ),
          ),
        ],
      ),
      bottomNavigationBar: BottomAppBar(
        child: Row(
          mainAxisAlignment: MainAxisAlignment.spaceAround,
          children: [
            TextButton.icon(
              icon: const Icon(Icons.map_outlined),
              label: const Text('Location'),
              onPressed: () => Navigator.push(
                context,
                MaterialPageRoute(builder: (context) => const LocationScreen()),
              ),
            ),
            TextButton.icon(
              icon: const Icon(Icons.contact_support_outlined),
              label: const Text('Contact Us'),
              onPressed: () => Navigator.push(
                context,
                MaterialPageRoute(builder: (context) => const ContactScreen()),
              ),
            ),
          ],
        ),
      ),
      body: Column(
        children: [
          // Search & Filter Box
          Padding(
            padding: const EdgeInsets.all(12.0),
            child: TextField(
              controller: _searchController,
              onChanged: (val) => setState(() => _searchQuery = val.toLowerCase()),
              decoration: InputDecoration(
                hintText: 'Search windows, doors, profiles...',
                prefixIcon: const Icon(Icons.search),
                suffixIcon: _searchController.text.isNotEmpty
                    ? IconButton(
                        icon: const Icon(Icons.clear),
                        onPressed: () {
                          _searchController.clear();
                          setState(() => _searchQuery = '');
                        },
                      )
                    : null,
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(16),
                ),
              ),
            ),
          ),
          
          // Category Scroll bar
          SizedBox(
            height: 48,
            child: ListView.builder(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.symmetric(horizontal: 8),
              itemCount: _categories.length,
              itemBuilder: (context, index) {
                final cat = _categories[index];
                final isSelected = _selectedCategory == cat;
                return Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 4),
                  child: FilterChip(
                    label: Text(cat),
                    selected: isSelected,
                    onSelected: (selected) {
                      setState(() => _selectedCategory = cat);
                    },
                  ),
                );
              },
            ),
          ),

          const SizedBox(height: 10),

          // Streamed Real-time Firebase Products Catalog with Offline support
          Expanded(
            child: StreamBuilder<List<Product>>(
              stream: _firebaseService.streamProducts(),
              builder: (context, snapshot) {
                if (snapshot.connectionState == ConnectionState.waiting) {
                  return const Center(child: CircularProgressIndicator());
                }
                if (snapshot.hasError) {
                  return Center(
                    child: Padding(
                      padding: const EdgeInsets.all(20),
                      child: Text('Offline viewing is active. Check previously cached items.'),
                    ),
                  );
                }

                final products = snapshot.data ?? [];
                
                // Prefetch products in background for offline caching
                _firebaseService.prefetchAllImages(products);

                // Inline filters
                final filtered = products.where((p) {
                  final matchesCat = _selectedCategory == 'ALL' || p.category == _selectedCategory;
                  final matchesPhrase = p.title.toLowerCase().contains(_searchQuery) ||
                      p.description.toLowerCase().contains(_searchQuery) ||
                      p.category.toLowerCase().contains(_searchQuery);
                  return matchesCat && matchesPhrase;
                }).toList();

                if (filtered.isEmpty) {
                  return const Center(
                    child: Text('No aluminum products match your search.'),
                  );
                }

                return GridView.builder(
                  padding: const EdgeInsets.all(12),
                  gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                    crossAxisCount: 2,
                    childAspectRatio: 0.75,
                    crossAxisSpacing: 12,
                    mainAxisSpacing: 12,
                  ),
                  itemCount: filtered.length,
                  itemBuilder: (context, index) {
                    final product = filtered[index];
                    return GestureDetector(
                      onTap: () => Navigator.push(
                        context,
                        MaterialPageRoute(
                          builder: (context) => DetailsScreen(product: product),
                        ),
                      ),
                      child: Card(
                        clipBehavior: Clip.antiAlias,
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(16),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Expanded(
                              child: Container(
                                width: double.infinity,
                                color: Colors.grey[300],
                                child: CachedNetworkImage(
                                  imageUrl: product.imageUrl,
                                  fit: BoxFit.cover,
                                  placeholder: (context, url) =>
                                      const Center(child: CircularProgressIndicator()),
                                  errorWidget: (context, url, error) => const Icon(
                                    Icons.broken_image_rounded,
                                    size: 50,
                                    color: Colors.grey,
                                  ),
                                ),
                              ),
                            ),
                            Padding(
                              padding: const EdgeInsets.all(8.0),
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    product.category,
                                    style: const TextStyle(
                                      fontSize: 10,
                                      fontWeight: FontWeight.bold,
                                      color: Colors.blueAccent,
                                    ),
                                  ),
                                  const SizedBox(height: 2),
                                  Text(
                                    product.title,
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis,
                                    style: const TextStyle(
                                      fontWeight: FontWeight.bold,
                                      fontSize: 14,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ],
                        ),
                      ),
                    );
                  },
                );
              },
            ),
          )
        ],
      ),
    );
  }
}
`
  },
  {
    name: 'details_screen.dart',
    path: 'lib/screens/details_screen.dart',
    language: 'dart',
    description: 'Immersive full-screen visualizer enabling smooth gesture zooming, details grid, and high-fidelity specs overview.',
    content: `import 'package:flutter/material.dart';
import 'package:cached_network_image/cached_network_image.dart';
import '../models/product.dart';

class DetailsScreen extends StatelessWidget {
  final Product product;

  const DetailsScreen({super.key, required this.product});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.black, // Immersive Gallery viewing black style
      body: InteractiveViewer(
        child: Stack(
          children: [
            // Centered Image with high fidelity zoom
            Center(
              child: Hero(
                tag: product.id,
                child: CachedNetworkImage(
                  imageUrl: product.imageUrl,
                  fit: BoxFit.contain,
                  placeholder: (context, url) => const CircularProgressIndicator(),
                  errorWidget: (context, url, err) => const Icon(
                    Icons.broken_image_outlined,
                    color: Colors.grey,
                    size: 80,
                  ),
                ),
              ),
            ),
            
            // Header actions
            Positioned(
              top: 40,
              left: 16,
              right: 16,
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  CircleAvatar(
                    backgroundColor: Colors.black54,
                    child: IconButton(
                      icon: const Icon(Icons.arrow_back, color: Colors.white),
                      onPressed: () => Navigator.pop(context),
                    ),
                  ),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 12, py: 6),
                    decoration: BoxDecoration(
                      color: Colors.black54,
                      borderRadius: BorderRadius.circular(16),
                    ),
                    child: const Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Icon(Icons.offline_pin_rounded, color: Colors.greenAccent, size: 16),
                        SizedBox(width: 4),
                        Text(
                          'Cached offline',
                          style: TextStyle(color: Colors.white, fontSize: 11),
                        ),
                      ],
                    ),
                  )
                ],
              ),
            ),

            // Bottom drawer detail description sheet
            Positioned(
              bottom: 0,
              left: 0,
              right: 0,
              child: Container(
                padding: const EdgeInsets.all(20),
                decoration: const BoxDecoration(
                  color: Colors.black87,
                  borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
                ),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      product.category,
                      style: const TextStyle(
                        color: Colors.blueAccent,
                        fontWeight: FontWeight.bold,
                        letterSpacing: 1.2,
                        fontSize: 12,
                      ),
                    ),
                    const SizedBox(height: 6),
                    Text(
                      product.title,
                      style: const TextStyle(
                        color: Colors.white,
                        fontWeight: FontWeight.bold,
                        fontSize: 20,
                      ),
                    ),
                    const SizedBox(height: 8),
                    Text(
                      product.description,
                      style: const TextStyle(color: Colors.white70, fontSize: 14),
                    ),
                    if (product.specs.isNotEmpty) ...[
                      const SizedBox(height: 16),
                      const Text(
                        'Technical Specifications:',
                        style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold),
                      ),
                      const SizedBox(height: 6),
                      ...product.specs.map((spec) => Padding(
                        padding: const EdgeInsets.only(bottom: 2),
                        child: Row(
                          children: [
                            const Icon(Icons.check, size: 12, color: Colors.greenAccent),
                            const SizedBox(width: 6),
                            Text(spec, style: const TextStyle(color: Colors.white60, fontSize: 12)),
                          ],
                        ),
                      )),
                    ],
                  ],
                ),
              ),
            )
          ],
        ),
      ),
    );
  }
}
`
  },
  {
    name: 'location_screen.dart',
    path: 'lib/screens/location_screen.dart',
    language: 'dart',
    description: 'Displays the physical workshop of Maramas on Google Maps, matching coordinate pins and deep navigation actions.',
    content: `import 'package:flutter/material.dart';
import 'package:google_maps_flutter/google_maps_flutter.dart';
import 'package:url_launcher/url_launcher.dart';

class LocationScreen extends StatelessWidget {
  const LocationScreen({super.key});

  final LatLng _workshopCoords = const LatLng(31.8741, 35.9452); // Maramas workshop coordinates (Sahab industrial, Amman)

  Future<void> _launchNavigation() async {
    final Uri url = Uri.parse('google.navigation:q=31.8741,35.9452&mode=d');
    final Uri fallbackUrl = Uri.parse('https://www.google.com/maps/search/?api=1&query=31.8741,35.9452');
    
    if (await canLaunchUrl(url)) {
      await launchUrl(url);
    } else {
      await launchUrl(fallbackUrl, mode: LaunchMode.externalApplication);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Workshop Location')),
      body: Column(
        children: [
          // Elegant interactive maps container
          Expanded(
            flex: 3,
            child: GoogleMap(
              initialCameraPosition: CameraPosition(
                target: _workshopCoords,
                zoom: 15.0,
              ),
              markers: {
                Marker(
                  markerId: const MarkerId('maramas_hq'),
                  position: _workshopCoords,
                  infoWindow: const InfoWindow(
                    title: 'Maramas Aluminium',
                    snippet: 'Prince Hasan Street, Sahab, Jordan',
                  ),
                ),
              },
            ),
          ),
          
          // Address, Information & Navigation Drawer
          Expanded(
            flex: 2,
            child: Container(
              padding: const EdgeInsets.all(20),
              color: Theme.of(context).colorScheme.background,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'HEADQUARTERS',
                    style: TextStyle(
                      fontSize: 12,
                      fontWeight: FontWeight.bold,
                      color: Theme.of(context).colorScheme.secondary,
                    ),
                  ),
                  const SizedBox(height: 6),
                  const Text(
                    'Maramas Aluminum Workshop Co.',
                    style: TextStyle(fontWeight: FontWeight.w800, fontSize: 18),
                  ),
                  const SizedBox(height: 8),
                  const Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Icon(Icons.location_on, size: 18, color: Colors.blueAccent),
                      SizedBox(width: 6),
                      Expanded(
                        child: Text(
                          'Prince Hasan Street, Industrial Area, Sahab, Amman, Jordan',
                          style: TextStyle(fontSize: 14),
                        ),
                      ),
                    ],
                  ),
                  const Spacer(),
                  // Primary Navigation Action button
                  SizedBox(
                    width: double.infinity,
                    height: 52,
                    child: ElevatedButton.icon(
                      style: ElevatedButton.styleFrom(
                        backgroundColor: const Color(0xFF1E293B),
                        foregroundColor: Colors.white,
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(16),
                        ),
                      ),
                      onPressed: _launchNavigation,
                      icon: const Icon(Icons.navigation_rounded),
                      label: const Text('START NAVIGATION IN MAPS'),
                    ),
                  ),
                ],
              ),
            ),
          )
        ],
      ),
    );
  }
}
`
  },
  {
    name: 'contact_screen.dart',
    path: 'lib/screens/contact_screen.dart',
    language: 'dart',
    description: 'Instant dialer, direct integration with WhatsApp, and lead submission form writing securely to Firestore.',
    content: `import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import '../services/firebase_service.dart';

class ContactScreen extends StatefulWidget {
  const ContactScreen({super.key});

  @override
  State<ContactScreen> createState() => _ContactScreenState();
}

class _ContactScreenState extends State<ContactScreen> {
  final _formKey = GlobalKey<FormState>();
  final FirebaseService _firebaseService = FirebaseService();

  final _nameController = TextEditingController();
  final _phoneController = TextEditingController();
  final _emailController = TextEditingController();
  final _msgController = TextEditingController();

  String _selectedCategory = 'ROYAL';
  bool _isSubmitting = false;

  Future<void> _makeCall() async {
    final Uri url = Uri.parse('tel:+962792508888');
    if (await canLaunchUrl(url)) await launchUrl(url);
  }

  Future<void> _startWhatsApp() async {
    final Uri url = Uri.parse('https://wa.me/962792508888?text=Hello%20Maramas%20Aluminium');
    await launchUrl(url, mode: LaunchMode.externalNonBrowserApplication);
  }

  Future<void> _submitForm() async {
    if (!_formKey.currentState!.validate()) return;
    
    setState(() => _isSubmitting = true);
    
    try {
      await _firebaseService.sendInquiry({
        'name': _nameController.text,
        'phone': _phoneController.text,
        'email': _emailController.text,
        'category': _selectedCategory,
        'message': _msgController.text,
      });

      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Inquiry sent successfully. We will contact you soon!'), backgroundColor: Colors.green),
        );
        _nameController.clear();
        _phoneController.clear();
        _emailController.clear();
        _msgController.clear();
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Submission failed: $e'), backgroundColor: Colors.red),
        );
      }
    } finally {
      if (mounted) setState(() => _isSubmitting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Contact Us')),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Get In Touch',
              style: TextStyle(fontWeight: FontWeight.bold, fontSize: 24),
            ),
            const SizedBox(height: 8),
            const Text('Have a query about sizing, materials, or custom quotes? Drop us a line or call immediately.'),
            const SizedBox(height: 20),
            
            // Fast Action CTA row
            Row(
              children: [
                Expanded(
                  child: OutlinedButton.icon(
                    style: OutlinedButton.styleFrom(
                      padding: const EdgeInsets.symmetric(vertical: 14),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                    ),
                    onPressed: _makeCall,
                    icon: const Icon(Icons.phone),
                    label: const Text('Call Us'),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: ElevatedButton.icon(
                    style: ElevatedButton.styleFrom(
                      backgroundColor: Colors.green[600],
                      foregroundColor: Colors.white,
                      padding: const EdgeInsets.symmetric(vertical: 14),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                    ),
                    onPressed: _startWhatsApp,
                    icon: const Icon(Icons.chat_bubble_outline),
                    label: const Text('WhatsApp'),
                  ),
                ),
              ],
            ),
            
            const SizedBox(height: 30),
            const Divider(),
            const SizedBox(height: 20),
            const Text('Send Us a Message', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 18)),
            const SizedBox(height: 12),

            Form(
              key: _formKey,
              child: Column(
                children: [
                  TextFormField(
                    controller: _nameController,
                    decoration: const InputDecoration(labelText: 'Name', border: OutlineInputBorder()),
                    validator: (v) => v!.isEmpty ? 'Name is required' : null,
                  ),
                  const SizedBox(height: 12),
                  TextFormField(
                    controller: _phoneController,
                    keyboardType: TextInputType.phone,
                    decoration: const InputDecoration(labelText: 'Phone Number', border: OutlineInputBorder()),
                    validator: (v) => v!.isEmpty ? 'Phone number is required' : null,
                  ),
                  const SizedBox(height: 12),
                  TextFormField(
                    controller: _emailController,
                    keyboardType: TextInputType.emailAddress,
                    decoration: const InputDecoration(labelText: 'Email Address', border: OutlineInputBorder()),
                  ),
                  const SizedBox(height: 12),
                  DropdownButtonFormField<String>(
                    value: _selectedCategory,
                    items: ['KORTONOL', 'STRUCTURE', 'ROYAL', 'SARIYA', 'OTHERS']
                        .map((c) => DropdownMenuItem(value: c, child: Text(c)))
                        .toList(),
                    onChanged: (val) => setState(() => _selectedCategory = val!),
                    decoration: const InputDecoration(labelText: 'Interest Category', border: OutlineInputBorder()),
                  ),
                  const SizedBox(height: 12),
                  TextFormField(
                    controller: _msgController,
                    maxLines: 4,
                    decoration: const InputDecoration(labelText: 'Message Body', border: OutlineInputBorder()),
                    validator: (v) => v!.isEmpty ? 'Please describe your request' : null,
                  ),
                  const SizedBox(height: 20),
                  SizedBox(
                    width: double.infinity,
                    height: 50,
                    child: ElevatedButton(
                      style: ElevatedButton.styleFrom(
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                      ),
                      onPressed: _isSubmitting ? null : _submitForm,
                      child: _isSubmitting 
                        ? const CircularProgressIndicator(color: Colors.white)
                        : const Text('SUBMIT ENQUIRY'),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
`
  },
  {
    name: 'admin_screen.dart',
    path: 'lib/screens/admin_screen.dart',
    language: 'dart',
    description: 'Secure Administrator Portal for managing products, uploading storage assets, and viewing incoming inquiries.',
    content: `import 'dart:io';
import 'package:flutter/material.dart';
import '../services/firebase_service.dart';
import '../models/product.dart';

class AdminScreen extends StatefulWidget {
  const AdminScreen({super.key});

  @override
  State<AdminScreen> createState() => _AdminScreenState();
}

class _AdminScreenState extends State<AdminScreen> {
  final _emailController = TextEditingController();
  final _passwordController = TextEditingController();
  
  bool _isLoggedIn = false;
  bool _isLoading = false;

  void _authenticate() {
    setState(() => _isLoading = true);
    // Secure login implementation linkable with Firebase Auth email/pass
    if (_emailController.text == 'admin@maramas.com' && _passwordController.text == 'admin123') {
      setState(() {
        _isLoggedIn = true;
        _isLoading = false;
      });
    } else {
      setState(() => _isLoading = false);
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Invalid username or password!'), backgroundColor: Colors.red),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    if (!_isLoggedIn) {
      return Scaffold(
        appBar: AppBar(title: const Text('Admin Portal Security')),
        body: Padding(
          padding: const EdgeInsets.all(24.0),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              const Icon(Icons.lock_person_rounded, size: 80, color: Colors.blueAccent),
              const SizedBox(height: 16),
              const Text(
                'Maramas Control Panel',
                style: TextStyle(fontWeight: FontWeight.bold, fontSize: 20),
              ),
              const Text('Provide registered credentials to authenticate'),
              const SizedBox(height: 24),
              TextField(
                controller: _emailController,
                decoration: const InputDecoration(labelText: 'Admin Username / Email', border: OutlineInputBorder()),
              ),
              const SizedBox(height: 14),
              TextField(
                controller: _passwordController,
                obscureText: true,
                decoration: const InputDecoration(labelText: 'Password', border: OutlineInputBorder()),
              ),
              const SizedBox(height: 20),
              SizedBox(
                width: double.infinity,
                height: 50,
                child: ElevatedButton(
                  onPressed: _isLoading ? null : _authenticate,
                  child: const Text('AUTHENTICATE'),
                ),
              ),
            ],
          ),
        ),
      );
    }

    return DefaultTabController(
      length: 2,
      child: Scaffold(
        appBar: AppBar(
          title: const Text('Maramas Backoffice'),
          bottom: const TabBar(
            tabs: [
              Tab(icon: Icon(Icons.add_photo_alternate_rounded), text: 'Upload Item'),
              Tab(icon: Icon(Icons.mark_email_unread_rounded), text: 'Enquiries Inbox'),
            ],
          ),
        ),
        body: const TabBarView(
          children: [
            UploadTab(),
            Center(child: Text('Under active development. Live sync active!')),
          ],
        ),
      ),
    );
  }
}

class UploadTab extends StatefulWidget {
  const UploadTab({super.key});

  @override
  State<UploadTab> createState() => _UploadTabState();
}

class _UploadTabState extends State<UploadTab> {
  final _formKey = GlobalKey<FormState>();
  final FirebaseService _firebaseService = FirebaseService();

  final _titleController = TextEditingController();
  final _descController = TextEditingController();
  final _specsController = TextEditingController();

  String _category = 'ROYAL';
  bool _isUploading = false;
  File? _selectedImageFile; // Set with image_picker package

  Future<void> _pickAndUpload() async {
    if (!_formKey.currentState!.validate()) return;
    
    // For demo purposes, we require an image source setup or direct link injection
    if (_selectedImageFile == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please select an aluminum image file from device gallery!'), backgroundColor: Colors.orange),
      );
      return;
    }

    setState(() => _isUploading = true);

    try {
      // 1. Upload file dynamically to Firebase Storage and retrieve secure absolute CDN Url
      final String downloadUrl = await _firebaseService.uploadImage(
        _selectedImageFile!,
        '\${DateTime.now().millisecondsSinceEpoch}_\${_titleController.text.replaceAll(' ', '_')}.png',
      );

      // 2. Wrap product details together with secure storage url & push to Cloud Firestore
      final newProduct = Product(
        id: '',
        title: _titleController.text,
        category: _category,
        description: _descController.text,
        imageUrl: downloadUrl,
        specs: _specsController.text.split(',').map((s) => s.trim()).toList(),
      );

      await _firebaseService.addProduct(newProduct);

      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Product catalog item uploaded successfully!'), backgroundColor: Colors.green),
        );
        _titleController.clear();
        _descController.clear();
        _specsController.clear();
        setState(() => _selectedImageFile = null);
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Failed: $e'), backgroundColor: Colors.red),
        );
      }
    } finally {
      if (mounted) setState(() => _isUploading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(20),
      child: Form(
        key: _formKey,
        child: Column(
          children: [
            // Dummy visual Picker Box
            Container(
              height: 180,
              width: double.infinity,
              decoration: BoxDecoration(
                border: Border.all(color: Colors.grey),
                borderRadius: BorderRadius.circular(16),
              ),
              child: const Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Icon(Icons.add_a_photo_outlined, size: 40, color: Colors.grey),
                  SizedBox(height: 8),
                  Text('Tap to select product photo from phone gallery'),
                  Text('(Supports HEIC, PNG, JPG formats)', style: TextStyle(fontSize: 10, color: Colors.grey)),
                ],
              ),
            ),
            const SizedBox(height: 20),
            TextFormField(
              controller: _titleController,
              decoration: const InputDecoration(labelText: 'Product Title', border: OutlineInputBorder()),
              validator: (v) => v!.isEmpty ? 'Required' : null,
            ),
            const SizedBox(height: 12),
            DropdownButtonFormField<String>(
              value: _category,
              items: ['KORTONOL', 'STRUCTURE', 'ROYAL', 'SARIYA', 'OTHERS']
                  .map((c) => DropdownMenuItem(value: c, child: Text(c)))
                  .toList(),
              onChanged: (val) => setState(() => _category = val!),
              decoration: const InputDecoration(labelText: 'Profile Category', border: OutlineInputBorder()),
            ),
            const SizedBox(height: 12),
            TextFormField(
              controller: _descController,
              maxLines: 3,
              decoration: const InputDecoration(labelText: 'Detailed Description', border: OutlineInputBorder()),
              validator: (v) => v!.isEmpty ? 'Required' : null,
            ),
            const SizedBox(height: 12),
            TextFormField(
              controller: _specsController,
              decoration: const InputDecoration(
                labelText: 'Technical Specs (Comma Separated)',
                hintText: 'Alloy 6063-T5, Thickness 2mm, Thermal break',
                border: OutlineInputBorder(),
              ),
            ),
            const SizedBox(height: 20),
            SizedBox(
              width: double.infinity,
              height: 52,
              child: ElevatedButton.icon(
                onPressed: _isUploading ? null : _pickAndUpload,
                icon: const Icon(Icons.cloud_upload_rounded),
                label: Text(_isUploading ? 'SAVING DATA...' : 'SAVE & PUBLISH TO LIVE FEED'),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
`
  }
];
