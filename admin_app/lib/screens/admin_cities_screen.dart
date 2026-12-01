// ignore: deprecated_member_use
import 'package:flutter/material.dart';
import '../models/city.dart';
import '../services/api.dart';
import '../theme.dart';

class AdminCitiesScreen extends StatefulWidget {
  const AdminCitiesScreen({super.key});

  @override
  State<AdminCitiesScreen> createState() => _AdminCitiesScreenState();
}

class _AdminCitiesScreenState extends State<AdminCitiesScreen> {
  final _nameCtrl = TextEditingController();
  List<City> _cities = [];
  bool _loading = true;
  bool _adding = false;
  String? _error;

  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    _nameCtrl.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final list = await Api.listCities();
      if (!mounted) return;
      setState(() {
        _cities = list;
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

  Future<void> _add() async {
    final name = _nameCtrl.text.trim();
    if (name.length < 2) {
      _toast('Enter a valid city name');
      return;
    }
    setState(() => _adding = true);
    try {
      await Api.addCity(name);
      _nameCtrl.clear();
      await _load();
    } catch (e) {
      _toast(e.toString());
    } finally {
      if (mounted) setState(() => _adding = false);
    }
  }

  Future<void> _delete(City c) async {
    final confirm = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Delete city?'),
        content: Text('"${c.name}" will be removed from the top cities list.'),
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
      await Api.deleteCity(c.id);
      _load();
    } catch (e) {
      _toast(e.toString());
    }
  }

  void _toast(String msg) {
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(msg)));
  }

  Future<void> _move(int index, int direction) async {
    final target = index + direction;
    if (target < 0 || target >= _cities.length) return;
    final reordered = List<City>.from(_cities);
    final item = reordered.removeAt(index);
    reordered.insert(target, item);
    setState(() => _cities = reordered);
    try {
      await Api.reorderCities(reordered.map((c) => c.id).toList());
    } catch (e) {
      _toast(e.toString());
      _load();
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Manage Cities'),
        backgroundColor: AppColors.navy800,
        foregroundColor: Colors.white,
      ),
      body: Column(
        children: [
          // ---- Add city ----
          Container(
            color: Colors.white,
            padding: const EdgeInsets.fromLTRB(16, 12, 16, 12),
            child: Row(
              children: [
                Expanded(
                  child: TextField(
                    controller: _nameCtrl,
                    textCapitalization: TextCapitalization.words,
                    decoration: const InputDecoration(
                      hintText: 'Add a new city…',
                      prefixIcon: Icon(Icons.location_city_outlined, size: 20),
                    ),
                    onSubmitted: (_) => _add(),
                  ),
                ),
                const SizedBox(width: 10),
                FilledButton.icon(
                  onPressed: _adding ? null : _add,
                  style: FilledButton.styleFrom(
                    backgroundColor: AppColors.gold,
                    foregroundColor: AppColors.navy900,
                  ),
                  icon: _adding
                      ? const SizedBox(
                          width: 16,
                          height: 16,
                          child: CircularProgressIndicator(strokeWidth: 2),
                        )
                      : const Icon(Icons.add, size: 18),
                  label: const Text('Add'),
                ),
              ],
            ),
          ),

          // ---- List ----
          const Padding(
            padding: EdgeInsets.fromLTRB(16, 8, 16, 0),
            child: Align(
              alignment: Alignment.centerLeft,
              child: Text(
                'The first 5 cities appear in the app\'s sidebar. Use the arrows to reorder.',
                style: TextStyle(fontSize: 11.5, color: AppColors.textMuted),
              ),
            ),
          ),
          Expanded(
            child: _loading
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
                    : _cities.isEmpty
                        ? const Center(
                            child: Text('No cities yet. Add one above.',
                                style: TextStyle(color: AppColors.textMuted)),
                          )
                        : RefreshIndicator(
                            onRefresh: _load,
                            child: ListView.separated(
                              padding: const EdgeInsets.all(16),
                              itemCount: _cities.length,
                              separatorBuilder: (_, __) => const SizedBox(height: 8),
                              itemBuilder: (_, i) {
                                final c = _cities[i];
                                return Card(
                                  margin: EdgeInsets.zero,
                                  child: ListTile(
                                    leading: CircleAvatar(
                                      backgroundColor: AppColors.gold.withValues(alpha: 0.15),
                                      child: Text(
                                        '${i + 1}',
                                        style: const TextStyle(
                                            color: AppColors.goldDark,
                                            fontWeight: FontWeight.w800),
                                      ),
                                    ),
                                    title: Text(c.name,
                                        style: const TextStyle(fontWeight: FontWeight.w700)),
                                    subtitle: Text(
                                      'Position ${i + 1} — shown in the app\'s city lists',
                                      style: const TextStyle(fontSize: 11, color: AppColors.textMuted),
                                    ),
                                    trailing: Row(
                                      mainAxisSize: MainAxisSize.min,
                                      children: [
                                        IconButton(
                                          icon: const Icon(Icons.arrow_upward, size: 18),
                                          color: AppColors.navy800,
                                          onPressed: i == 0 ? null : () => _move(i, -1),
                                        ),
                                        IconButton(
                                          icon: const Icon(Icons.arrow_downward, size: 18),
                                          color: AppColors.navy800,
                                          onPressed: i == _cities.length - 1
                                              ? null
                                              : () => _move(i, 1),
                                        ),
                                        IconButton(
                                          icon: const Icon(Icons.delete_outline, color: Colors.red),
                                          onPressed: () => _delete(c),
                                        ),
                                      ],
                                    ),
                                  ),
                                );
                              },
                            ),
                          ),
          ),
        ],
      ),
    );
  }
}
