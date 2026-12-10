// ignore: deprecated_member_use
import 'package:flutter/material.dart';
import '../config.dart';
import '../models/property.dart';
import '../services/api.dart';
import '../theme.dart';
import '../widgets/admin_drawer.dart';
import '../widgets/admin_analytics_card.dart';
import 'admin_property_form_screen.dart';
import 'admin_messages_screen.dart';
import 'admin_cities_screen.dart';

class AdminDashboardScreen extends StatefulWidget {
  const AdminDashboardScreen({super.key});

  @override
  State<AdminDashboardScreen> createState() => _AdminDashboardScreenState();
}

class _AdminDashboardScreenState extends State<AdminDashboardScreen> {
  List<Property> _properties = [];
  bool _loading = true;
  String? _error;

  final _searchCtrl = TextEditingController();
  String? _statusFilter;
  bool? _featuredFilter;

  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    _searchCtrl.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final list = await Api.adminListProperties();
      if (!mounted) return;
      setState(() {
        _properties = list;
        _loading = false;
      });
    } catch (e) {
      if (!mounted) return;
      setState(() {
        _error = e.toString();
        _loading = false;
      });
    }
  }

  Future<void> _logout() async {
    await Api.clearSession();
    if (!mounted) return;
    Navigator.of(context).popUntil((r) => r.isFirst);
    setState(() {});
  }

  Future<void> _toggleFeatured(Property p) async {
    try {
      await Api.toggleFeatured(p.id, !p.isFeatured);
      _load();
    } catch (e) {
      _toast(e.toString());
    }
  }

  Future<void> _cycleStatus(Property p) async {
    const order = ['AVAILABLE', 'SOLD', 'RENTED'];
    final next = order[(order.indexOf(p.status) + 1) % order.length];
    try {
      await Api.setStatus(p.id, next);
      _load();
    } catch (e) {
      _toast(e.toString());
    }
  }

  Future<void> _delete(Property p) async {
    final confirm = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Delete property?'),
        content: Text('"${p.title}" will be permanently removed.'),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx, false), child: const Text('Cancel')),
          FilledButton(
            style: FilledButton.styleFrom(backgroundColor: Colors.red),
            onPressed: () => Navigator.pop(ctx, true),
            child: const Text('Delete'),
          ),
        ],
      ),
    );
    if (confirm != true) return;
    try {
      await Api.deleteProperty(p.id);
      _load();
    } catch (e) {
      _toast(e.toString());
    }
  }

  void _toast(String msg) {
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(msg)));
  }

  void _openForm([Property? property]) async {
    final saved = await Navigator.of(context).push<bool>(
      MaterialPageRoute(
        builder: (_) => AdminPropertyFormScreen(property: property),
      ),
    );
    if (saved == true) _load();
  }

  void _openMessages() {
    Navigator.of(context).push(
      MaterialPageRoute(builder: (_) => const AdminMessagesScreen()),
    );
  }

  void _openCities() {
    Navigator.of(context).push(
      MaterialPageRoute(builder: (_) => const AdminCitiesScreen()),
    );
  }

  List<Property> get _filteredProperties {
    return _properties.where((p) {
      if (_statusFilter != null && p.status != _statusFilter) return false;
      if (_featuredFilter == true && !p.isFeatured) return false;
      if (_searchCtrl.text.trim().isNotEmpty) {
        final q = _searchCtrl.text.trim().toLowerCase();
        final matchTitle = p.title.toLowerCase().contains(q);
        final matchCity = p.city.toLowerCase().contains(q);
        final matchLoc = p.location.toLowerCase().contains(q);
        if (!matchTitle && !matchCity && !matchLoc) return false;
      }
      return true;
    }).toList();
  }

  @override
  Widget build(BuildContext context) {
    final available = _properties.where((p) => p.status == 'AVAILABLE').length;
    final featured = _properties.where((p) => p.isFeatured).length;
    final filtered = _filteredProperties;

    return Scaffold(
      drawer: AdminDrawer(
        onAddProperty: () => _openForm(),
        onOpenMessages: _openMessages,
        onOpenCities: _openCities,
        onRefresh: _load,
        onLogout: _logout,
        onFilterStatus: (s) => setState(() => _statusFilter = s),
        onFilterFeatured: (f) => setState(() => _featuredFilter = f),
      ),
      appBar: AppBar(
        toolbarHeight: 72,
        backgroundColor: AppColors.navy800,
        leading: Builder(
          builder: (ctx) => IconButton(
            icon: const Icon(Icons.menu_rounded, color: Colors.white, size: 26),
            onPressed: () => Scaffold.of(ctx).openDrawer(),
            tooltip: 'Admin Menu',
          ),
        ),
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Row(
              children: [
                Image.asset('assets/images/realuxia_logo.png', height: 32, fit: BoxFit.contain),
                const SizedBox(width: 8),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                  decoration: BoxDecoration(
                    color: AppColors.gold,
                    borderRadius: BorderRadius.circular(10),
                  ),
                  child: const Text(
                    'ADMIN',
                    style: TextStyle(
                      color: AppColors.navy900,
                      fontSize: 10,
                      fontWeight: FontWeight.w900,
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 2),
            const Text(
              'Elevating every address.',
              style: TextStyle(
                color: AppColors.gold,
                fontSize: 10.5,
                fontWeight: FontWeight.w600,
                letterSpacing: 0.4,
              ),
            ),
          ],
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.forum_outlined, color: AppColors.goldBright),
            onPressed: _openMessages,
            tooltip: 'Direct Customer Messages',
          ),
          IconButton(icon: const Icon(Icons.refresh), onPressed: _load, tooltip: 'Refresh'),
          IconButton(icon: const Icon(Icons.logout), onPressed: _logout, tooltip: 'Logout'),
          const SizedBox(width: 4),
        ],
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => _openForm(),
        backgroundColor: AppColors.gold,
        foregroundColor: AppColors.navy900,
        elevation: 6,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(28)),
        icon: const Icon(Icons.add, size: 22),
        label: const Text('Add Property', style: TextStyle(fontWeight: FontWeight.w800)),
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator(color: AppColors.gold))
          : _error != null
              ? Center(
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Text(_error!, style: const TextStyle(color: AppColors.textMuted)),
                      const SizedBox(height: 12),
                      TextButton(onPressed: _load, child: const Text('Retry')),
                    ],
                  ),
                )
              : RefreshIndicator(
                  onRefresh: _load,
                  child: ListView(
                    padding: const EdgeInsets.fromLTRB(16, 16, 16, 90),
                    children: [
                      // ---- Analytics Overview ----
                      AdminAnalyticsCard(properties: _properties),
                      const SizedBox(height: 14),

                      // ---- Messages Quick Access Banner ----
                      Card(
                        color: AppColors.navy800,
                        child: InkWell(
                          onTap: _openMessages,
                          borderRadius: BorderRadius.circular(20),
                          child: Padding(
                            padding: const EdgeInsets.all(16),
                            child: Row(
                              children: [
                                Container(
                                  padding: const EdgeInsets.all(10),
                                  decoration: const BoxDecoration(
                                    color: AppColors.gold,
                                    shape: BoxShape.circle,
                                  ),
                                  child: const Icon(Icons.forum_rounded,
                                      color: AppColors.navy900, size: 22),
                                ),
                                const SizedBox(width: 12),
                                const Expanded(
                                  child: Column(
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    children: [
                                      Text(
                                        'Customer Direct Messages',
                                        style: TextStyle(
                                          color: Colors.white,
                                          fontSize: 15,
                                          fontWeight: FontWeight.w800,
                                        ),
                                      ),
                                      SizedBox(height: 2),
                                      Text(
                                        'Read & respond to customer questions in real time',
                                        style: TextStyle(
                                            color: Color(0xFFCBD5E1), fontSize: 12),
                                      ),
                                    ],
                                  ),
                                ),
                                const Icon(Icons.chevron_right, color: AppColors.gold),
                              ],
                            ),
                          ),
                        ),
                      ),
                      const SizedBox(height: 14),

                      // ---- Stats ----
                      Row(
                        children: [
                          _StatCard(label: 'Total', value: '${_properties.length}', icon: Icons.home_work),
                          const SizedBox(width: 10),
                          _StatCard(label: 'Available', value: '$available', icon: Icons.check_circle_outline),
                          const SizedBox(width: 10),
                          _StatCard(label: 'Featured', value: '$featured', icon: Icons.star_outline),
                        ],
                      ),
                      const SizedBox(height: 16),

                      // ---- Search & Filter Controls ----
                      Card(
                        margin: EdgeInsets.zero,
                        child: Padding(
                          padding: const EdgeInsets.all(12),
                          child: Column(
                            children: [
                              TextField(
                                controller: _searchCtrl,
                                decoration: InputDecoration(
                                  hintText: 'Filter by title, city, or location…',
                                  prefixIcon: const Icon(Icons.search, size: 20),
                                  suffixIcon: _searchCtrl.text.isNotEmpty
                                      ? IconButton(
                                          icon: const Icon(Icons.clear, size: 18),
                                          onPressed: () {
                                            _searchCtrl.clear();
                                            setState(() {});
                                          },
                                        )
                                      : null,
                                ),
                                onChanged: (_) => setState(() {}),
                              ),
                              const SizedBox(height: 10),
                              SingleChildScrollView(
                                scrollDirection: Axis.horizontal,
                                child: Row(
                                  children: [
                                    FilterChip(
                                      label: const Text('All'),
                                      selected: _statusFilter == null && _featuredFilter == null,
                                      onSelected: (_) => setState(() {
                                        _statusFilter = null;
                                        _featuredFilter = null;
                                      }),
                                    ),
                                    const SizedBox(width: 6),
                                    FilterChip(
                                      label: const Text('Available'),
                                      selected: _statusFilter == 'AVAILABLE',
                                      onSelected: (s) => setState(() {
                                        _statusFilter = s ? 'AVAILABLE' : null;
                                      }),
                                      selectedColor: AppColors.teal.withValues(alpha: 0.2),
                                    ),
                                    const SizedBox(width: 6),
                                    FilterChip(
                                      label: const Text('Rented'),
                                      selected: _statusFilter == 'RENTED',
                                      onSelected: (s) => setState(() {
                                        _statusFilter = s ? 'RENTED' : null;
                                      }),
                                      selectedColor: Colors.orange.withValues(alpha: 0.2),
                                    ),
                                    const SizedBox(width: 6),
                                    FilterChip(
                                      label: const Text('Sold'),
                                      selected: _statusFilter == 'SOLD',
                                      onSelected: (s) => setState(() {
                                        _statusFilter = s ? 'SOLD' : null;
                                      }),
                                      selectedColor: Colors.red.withValues(alpha: 0.2),
                                    ),
                                    const SizedBox(width: 6),
                                    FilterChip(
                                      label: const Text('Featured Only'),
                                      selected: _featuredFilter == true,
                                      onSelected: (f) => setState(() {
                                        _featuredFilter = f ? true : null;
                                      }),
                                      selectedColor: AppColors.gold.withValues(alpha: 0.2),
                                    ),
                                  ],
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                      const SizedBox(height: 16),

                      if (filtered.isEmpty)
                        const Padding(
                          padding: EdgeInsets.all(40),
                          child: Center(
                            child: Text('No properties match your filter. Tap "Add Property" to create one.',
                                textAlign: TextAlign.center,
                                style: TextStyle(color: AppColors.textMuted)),
                          ),
                        )
                      else
                        ...filtered.map((p) => _AdminPropertyTile(
                              property: p,
                              onEdit: () => _openForm(p),
                              onDelete: () => _delete(p),
                              onToggleFeatured: () => _toggleFeatured(p),
                              onCycleStatus: () => _cycleStatus(p),
                            )),
                    ],
                  ),
                ),
    );
  }
}

class _StatCard extends StatelessWidget {
  final String label;
  final String value;
  final IconData icon;
  const _StatCard({required this.label, required this.value, required this.icon});

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: Card(
        child: Padding(
          padding: const EdgeInsets.all(14),
          child: Column(
            children: [
              Icon(icon, color: AppColors.goldDark, size: 22),
              const SizedBox(height: 6),
              Text(value,
                  style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w800)),
              Text(label,
                  style: const TextStyle(fontSize: 11, color: AppColors.textMuted)),
            ],
          ),
        ),
      ),
    );
  }
}

class _AdminPropertyTile extends StatelessWidget {
  final Property property;
  final VoidCallback onEdit;
  final VoidCallback onDelete;
  final VoidCallback onToggleFeatured;
  final VoidCallback onCycleStatus;

  const _AdminPropertyTile({
    required this.property,
    required this.onEdit,
    required this.onDelete,
    required this.onToggleFeatured,
    required this.onCycleStatus,
  });

  Color _statusColor(String s) => switch (s) {
        'SOLD' => Colors.red,
        'RENTED' => Colors.orange,
        _ => AppColors.teal,
      };

  @override
  Widget build(BuildContext context) {
    final thumb = property.photoUrls.isNotEmpty
        ? property.photoUrls.first
        : property.fallbackImage;

    return Card(
      margin: const EdgeInsets.only(bottom: 10),
      child: Padding(
        padding: const EdgeInsets.all(12),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                ClipRRect(
                  borderRadius: BorderRadius.circular(10),
                  child: Image.network(
                    thumb,
                    width: 64,
                    height: 64,
                    fit: BoxFit.cover,
                    errorBuilder: (_, __, ___) => Container(
                      width: 64,
                      height: 64,
                      color: const Color(0xFFE8EAF2),
                      child: const Icon(Icons.home_work_outlined),
                    ),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(property.title,
                          maxLines: 2,
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(
                              fontWeight: FontWeight.w700, fontSize: 13.5)),
                      const SizedBox(height: 4),
                      Text(
                        '${Site.formatPrice(property.price)} · ${property.city} · ${property.size ?? ''}',
                        style: const TextStyle(
                            fontSize: 12, color: AppColors.textMuted),
                      ),
                    ],
                  ),
                ),
              ],
            ),
            const SizedBox(height: 10),
            Row(
              children: [
                _Pill(
                  label: property.status,
                  color: _statusColor(property.status),
                  onTap: onCycleStatus,
                ),
                const SizedBox(width: 8),
                _Pill(
                  label: property.isFeatured ? '★ Featured' : 'Feature',
                  color: property.isFeatured ? AppColors.gold : AppColors.textMuted,
                  onTap: onToggleFeatured,
                ),
                const Spacer(),
                IconButton(
                  icon: const Icon(Icons.edit_outlined, size: 20),
                  color: AppColors.navy800,
                  onPressed: onEdit,
                ),
                IconButton(
                  icon: const Icon(Icons.delete_outline, size: 20),
                  color: Colors.red,
                  onPressed: onDelete,
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

class _Pill extends StatelessWidget {
  final String label;
  final Color color;
  final VoidCallback onTap;
  const _Pill({required this.label, required this.color, required this.onTap});

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(20),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
        decoration: BoxDecoration(
          color: color.withValues(alpha: 0.12),
          borderRadius: BorderRadius.circular(20),
          border: Border.all(color: color.withValues(alpha: 0.4)),
        ),
        child: Text(label,
            style: TextStyle(
                fontSize: 11, fontWeight: FontWeight.w700, color: color)),
      ),
    );
  }
}
