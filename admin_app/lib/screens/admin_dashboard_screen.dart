// ignore: deprecated_member_use
import 'package:flutter/material.dart';
import '../config.dart';
import '../models/property.dart';
import '../services/api.dart';
import '../theme.dart';
import 'admin_property_form_screen.dart';

class AdminDashboardScreen extends StatefulWidget {
  const AdminDashboardScreen({super.key});

  @override
  State<AdminDashboardScreen> createState() => _AdminDashboardScreenState();
}

class _AdminDashboardScreenState extends State<AdminDashboardScreen> {
  List<Property> _properties = [];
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
    ScaffoldMessenger.of(context)
        .showSnackBar(SnackBar(content: Text(msg)));
  }

  void _openForm([Property? property]) async {
    final saved = await Navigator.of(context).push<bool>(
      MaterialPageRoute(
        builder: (_) => AdminPropertyFormScreen(property: property),
      ),
    );
    if (saved == true) _load();
  }

  @override
  Widget build(BuildContext context) {
    final available = _properties.where((p) => p.status == 'AVAILABLE').length;
    final featured = _properties.where((p) => p.isFeatured).length;

    return Scaffold(
      appBar: AppBar(
        title: const Text('Admin Dashboard'),
        actions: [
          IconButton(icon: const Icon(Icons.refresh), onPressed: _load),
          IconButton(icon: const Icon(Icons.logout), onPressed: _logout),
        ],
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => _openForm(),
        backgroundColor: AppColors.gold,
        foregroundColor: AppColors.navy900,
        icon: const Icon(Icons.add),
        label: const Text('Add Property'),
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator(color: AppColors.gold))
          : _error != null
              ? Center(
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Text(_error!, style: const TextStyle(color: AppColors.textMuted)),
                      TextButton(onPressed: _load, child: const Text('Retry')),
                    ],
                  ),
                )
              : RefreshIndicator(
                  onRefresh: _load,
                  child: ListView(
                    padding: const EdgeInsets.fromLTRB(16, 16, 16, 90),
                    children: [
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
                      if (_properties.isEmpty)
                        const Padding(
                          padding: EdgeInsets.all(40),
                          child: Center(
                            child: Text('No properties yet. Tap "Add Property" to create one.',
                                textAlign: TextAlign.center,
                                style: TextStyle(color: AppColors.textMuted)),
                          ),
                        )
                      else
                        ..._properties.map((p) => _AdminPropertyTile(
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
