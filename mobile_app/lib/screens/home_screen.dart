// ignore: deprecated_member_use
import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import '../config.dart';
import '../models/property.dart';
import '../services/api.dart';
import '../theme.dart';
import '../widgets/property_card.dart';
import '../widgets/app_drawer.dart';
import '../widgets/whatsapp_logo.dart';
import 'property_details_screen.dart';
import 'search_screen.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  List<Property> _featured = [];
  List<Property> _latest = [];
  bool _loading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final results = await Future.wait([
        Api.searchProperties(limit: 8),
        Api.searchProperties(limit: 12),
      ]);
      if (!mounted) return;
      setState(() {
        _latest = results[0];
        _featured = results[1].where((p) => p.isFeatured).toList();
        _loading = false;
      });
    } catch (e) {
      if (!mounted) return;
      setState(() {
        _error = '$e\n\n(API: ${Api.baseUrl})';
        _loading = false;
      });
    }
  }

  void _open(Property p) {
    Navigator.of(context).push(
      MaterialPageRoute(builder: (_) => PropertyDetailsScreen(property: p)),
    );
  }

  void _openSearch({String? city, String? category, String? type}) {
    Navigator.of(context).push(
      MaterialPageRoute(
        builder: (_) => SearchScreen(
            initialCity: city, initialCategory: category, initialType: type),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: RefreshIndicator(
        onRefresh: _load,
        child: CustomScrollView(
          slivers: [
            // ---- Header ----
            SliverAppBar(
              floating: true,
              snap: true,
              toolbarHeight: 84.0,
              backgroundColor: AppColors.navy800,
              leading: Builder(
                builder: (ctx) => IconButton(
                  icon: const Icon(Icons.menu_rounded,
                      color: Colors.white, size: 28),
                  onPressed: () => appScaffoldKey.currentState?.openDrawer(),
                  tooltip: 'Menu',
                ),
              ),
              title: const _Logo(),
              actions: [
                IconButton(
                  icon: const Icon(Icons.search, color: Colors.white, size: 26),
                  onPressed: () => _openSearch(),
                ),
                const SizedBox(width: 4),
              ],
            ),

            // ---- Hero ----
            SliverToBoxAdapter(
              child: Container(
                margin: const EdgeInsets.fromLTRB(16, 12, 16, 0),
                padding: const EdgeInsets.all(24),
                decoration: BoxDecoration(
                  gradient: const LinearGradient(
                    colors: [
                      AppColors.navy900,
                      AppColors.navy800,
                      AppColors.navy700
                    ],
                    begin: Alignment.topLeft,
                    end: Alignment.bottomRight,
                  ),
                  borderRadius: BorderRadius.circular(24),
                  boxShadow: [
                    BoxShadow(
                      color: AppColors.navy900.withValues(alpha: 0.18),
                      blurRadius: 16,
                      offset: const Offset(0, 6),
                    ),
                  ],
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Container(
                      padding: const EdgeInsets.symmetric(
                          horizontal: 10, vertical: 4),
                      decoration: BoxDecoration(
                        color: AppColors.gold.withValues(alpha: 0.2),
                        borderRadius: BorderRadius.circular(20),
                        border: Border.all(
                            color: AppColors.gold.withValues(alpha: 0.4)),
                      ),
                      child: const Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Icon(Icons.workspace_premium,
                              color: AppColors.gold, size: 14),
                          SizedBox(width: 4),
                          Text(
                            'REALUXIA GOLD',
                            style: TextStyle(
                              color: AppColors.goldBright,
                              fontSize: 10.5,
                              fontWeight: FontWeight.w800,
                              letterSpacing: 0.8,
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 12),
                    const Text(
                      'Find Your\nDream Property',
                      style: TextStyle(
                        color: Colors.white,
                        fontSize: 26,
                        fontWeight: FontWeight.w800,
                        height: 1.2,
                      ),
                    ),
                    const SizedBox(height: 8),
                    const Text(
                      'Premium apartments & houses for sale and rent across Pakistan\'s major cities.',
                      style: TextStyle(
                          color: Color(0xFFCBD5E1), fontSize: 13, height: 1.5),
                    ),
                    const SizedBox(height: 18),
                    SizedBox(
                      width: double.infinity,
                      child: ElevatedButton.icon(
                        onPressed: () => _openSearch(),
                        icon: const Icon(Icons.search),
                        label: const Text('Search Properties'),
                        style: ElevatedButton.styleFrom(
                          backgroundColor: AppColors.gold,
                          foregroundColor: AppColors.navy900,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ),

            // ---- Categories ----
            SliverToBoxAdapter(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  _SectionHeader(
                      title: 'Browse by Category',
                      onSeeAll: () => _openSearch()),
                  SizedBox(
                    height: 110,
                    child: ListView(
                      scrollDirection: Axis.horizontal,
                      padding: const EdgeInsets.symmetric(horizontal: 16),
                      children: [
                        _CategoryTile(
                          icon: Icons.home_work_rounded,
                          label: 'Property for Sale',
                          onTap: () => _openSearch(type: 'SALE'),
                        ),
                        _CategoryTile(
                          icon: Icons.key_rounded,
                          label: 'Property for Rent',
                          onTap: () => _openSearch(type: 'RENT'),
                        ),
                        _CategoryTile(
                          icon: Icons.home_rounded,
                          label: 'Houses',
                          onTap: () => _openSearch(category: 'House'),
                        ),
                        _CategoryTile(
                          icon: Icons.apartment_rounded,
                          label: 'Apartments',
                          onTap: () => _openSearch(category: 'Apartment'),
                        ),
                        _CategoryTile(
                          icon: Icons.landscape_rounded,
                          label: 'Plots',
                          onTap: () => _openSearch(category: 'Plot'),
                        ),
                        _CategoryTile(
                          icon: Icons.business_rounded,
                          label: 'Commercial',
                          onTap: () => _openSearch(category: 'Commercial'),
                        ),
                        _CategoryTile(
                          icon: Icons.sell_outlined,
                          label: 'For Sale',
                          onTap: () => _openSearch(type: 'SALE'),
                        ),
                        _CategoryTile(
                          icon: Icons.vpn_key_outlined,
                          label: 'For Rent',
                          onTap: () => _openSearch(type: 'RENT'),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),

            // ---- Cities ----
            SliverToBoxAdapter(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const _SectionHeader(title: 'Top Cities'),
                  FutureBuilder<List<String>>(
                    future: Api.getCities(fallback: Site.majorCities),
                    builder: (context, snap) {
                      final cities = snap.data ?? Site.majorCities;
                      return SizedBox(
                        height: 44,
                        child: ListView.separated(
                          scrollDirection: Axis.horizontal,
                          padding: const EdgeInsets.symmetric(horizontal: 16),
                          itemCount: cities.length,
                          separatorBuilder: (_, __) => const SizedBox(width: 8),
                          itemBuilder: (_, i) {
                            final city = cities[i];
                            return ActionChip(
                              label: Text(city),
                              onPressed: () => _openSearch(city: city),
                              backgroundColor: Colors.white,
                              side: const BorderSide(color: Color(0xFFE2E8F0)),
                              labelStyle: const TextStyle(
                                  fontSize: 12,
                                  fontWeight: FontWeight.w600,
                                  color: AppColors.text),
                            );
                          },
                        ),
                      );
                    },
                  ),
                ],
              ),
            ),

            // ---- Featured ----
            if (_featured.isNotEmpty) ...[
              SliverToBoxAdapter(
                child: _SectionHeader(
                  title: 'Featured Properties',
                  onSeeAll: () => _openSearch(),
                ),
              ),
              SliverList(
                delegate: SliverChildBuilderDelegate(
                  (_, i) => PropertyCard(
                    property: _featured[i],
                    onTap: () => _open(_featured[i]),
                  ),
                  childCount: _featured.length,
                ),
              ),
            ],

            // ---- Latest ----
            SliverToBoxAdapter(
              child: _SectionHeader(
                  title: 'Latest Listings', onSeeAll: () => _openSearch()),
            ),
            if (_loading)
              const SliverToBoxAdapter(
                child: Padding(
                  padding: EdgeInsets.all(40),
                  child: Center(
                      child: CircularProgressIndicator(color: AppColors.gold)),
                ),
              )
            else if (_error != null)
              SliverToBoxAdapter(
                child: _ErrorState(message: _error!, onRetry: _load),
              )
            else if (_latest.isEmpty)
              const SliverToBoxAdapter(
                child: Padding(
                  padding: EdgeInsets.all(40),
                  child: Center(
                    child: Text('No properties found',
                        style: TextStyle(color: AppColors.textMuted)),
                  ),
                ),
              )
            else
              SliverList(
                delegate: SliverChildBuilderDelegate(
                  (_, i) => PropertyCard(
                    property: _latest[i],
                    onTap: () => _open(_latest[i]),
                  ),
                  childCount: _latest.length,
                ),
              ),

            // ---- WhatsApp CTA ----
            SliverToBoxAdapter(
              child: Container(
                margin: const EdgeInsets.all(16),
                padding: const EdgeInsets.all(24),
                decoration: BoxDecoration(
                  gradient: const LinearGradient(
                    colors: [AppColors.navy800, AppColors.navy700],
                  ),
                  borderRadius: BorderRadius.circular(24),
                ),
                child: Column(
                  children: [
                    const WhatsAppIcon(size: 40, color: Color(0xFF25D366)),
                    const SizedBox(height: 12),
                    const Text(
                      'Enquire on WhatsApp',
                      style: TextStyle(
                        color: Colors.white,
                        fontSize: 20,
                        fontWeight: FontWeight.w800,
                      ),
                    ),
                    const SizedBox(height: 8),
                    const Text(
                      'Get instant responses about any property from our team.',
                      textAlign: TextAlign.center,
                      style: TextStyle(color: Color(0xFFCBD5E1), fontSize: 13),
                    ),
                    const SizedBox(height: 16),
                    SizedBox(
                      width: double.infinity,
                      child: ElevatedButton.icon(
                        onPressed: () => launchUrl(
                          Uri.parse(Site.whatsappLink()),
                          mode: LaunchMode.externalApplication,
                        ),
                        icon: const WhatsAppIcon(size: 20, color: Colors.white),
                        label: const Text('Chat on WhatsApp'),
                        style: ElevatedButton.styleFrom(
                          backgroundColor: const Color(0xFF25D366),
                          foregroundColor: Colors.white,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ),

            const SliverToBoxAdapter(child: SizedBox(height: 100)),
          ],
        ),
      ),
    );
  }
}

class _Logo extends StatelessWidget {
  const _Logo();

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.center,
      children: [
        ClipRRect(
          borderRadius: BorderRadius.circular(8),
          child: Image.asset(
            'assets/images/realuxia_logo.png',
            height: 46,
            fit: BoxFit.contain,
          ),
        ),
        const SizedBox(width: 10),
        const Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisAlignment: MainAxisAlignment.center,
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(
              'REALUXIA GOLD',
              style: TextStyle(
                color: Colors.white,
                fontSize: 17,
                fontWeight: FontWeight.w900,
                letterSpacing: 1.1,
                height: 1.1,
              ),
            ),
            SizedBox(height: 3),
            Text(
              'Elevating every address.',
              style: TextStyle(
                color: AppColors.gold,
                fontSize: 11,
                fontWeight: FontWeight.w700,
                letterSpacing: 0.5,
                height: 1.1,
              ),
            ),
          ],
        ),
      ],
    );
  }
}

class _SectionHeader extends StatelessWidget {
  final String title;
  final VoidCallback? onSeeAll;
  const _SectionHeader({required this.title, this.onSeeAll});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(20, 24, 16, 12),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(title,
              style: const TextStyle(
                  fontSize: 18,
                  fontWeight: FontWeight.w800,
                  color: AppColors.text)),
          if (onSeeAll != null)
            TextButton(
              onPressed: onSeeAll,
              child: const Text('See all',
                  style: TextStyle(
                      color: AppColors.goldDark, fontWeight: FontWeight.w700)),
            ),
        ],
      ),
    );
  }
}

class _CategoryTile extends StatelessWidget {
  final IconData icon;
  final String label;
  final VoidCallback onTap;
  const _CategoryTile(
      {required this.icon, required this.label, required this.onTap});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 4),
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(16),
        child: Container(
          width: label.startsWith('Property') ? 128 : 84,
          padding: const EdgeInsets.symmetric(vertical: 14),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(16),
            border: Border.all(color: const Color(0xFFE8EAF2)),
          ),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Container(
                width: label.startsWith('Property') ? 54 : 40,
                height: label.startsWith('Property') ? 48 : 40,
                decoration: BoxDecoration(
                  color: const Color(0xFFF1F3F5),
                  borderRadius: BorderRadius.circular(10),
                ),
                child: Icon(icon, color: AppColors.navy800, size: 26),
              ),
              const SizedBox(height: 6),
              Text(label,
                  maxLines: label.startsWith('Property') ? 2 : 1,
                  overflow: TextOverflow.ellipsis,
                  style: const TextStyle(
                      fontSize: 11.5,
                      fontWeight: FontWeight.w600,
                      color: AppColors.text)),
            ],
          ),
        ),
      ),
    );
  }
}

class _ErrorState extends StatelessWidget {
  final String message;
  final VoidCallback onRetry;
  const _ErrorState({required this.message, required this.onRetry});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.all(32),
      child: Column(
        children: [
          const Icon(Icons.cloud_off, size: 48, color: AppColors.textMuted),
          const SizedBox(height: 12),
          Text(message,
              textAlign: TextAlign.center,
              style: const TextStyle(color: AppColors.textMuted)),
          const SizedBox(height: 12),
          OutlinedButton(onPressed: onRetry, child: const Text('Retry')),
        ],
      ),
    );
  }
}
