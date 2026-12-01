// ignore: deprecated_member_use
import 'package:flutter/material.dart';
import '../models/property.dart';
import '../services/api.dart';
import '../services/favorites_service.dart';
import '../theme.dart';
import '../widgets/property_card.dart';
import 'property_details_screen.dart';

class FavoritesScreen extends StatefulWidget {
  const FavoritesScreen({super.key});

  @override
  State<FavoritesScreen> createState() => _FavoritesScreenState();
}

class _FavoritesScreenState extends State<FavoritesScreen> {
  List<Property> _favorites = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    FavoritesService.instance.addListener(_load);
    _load();
  }

  @override
  void dispose() {
    FavoritesService.instance.removeListener(_load);
    super.dispose();
  }

  Future<void> _load() async {
    setState(() => _loading = true);
    try {
      final ids = FavoritesService.instance.favoriteIds;
      if (ids.isEmpty) {
        if (!mounted) return;
        setState(() {
          _favorites = [];
          _loading = false;
        });
        return;
      }

      // Fetch all properties and filter by saved ids
      final all = await Api.searchProperties(limit: 50);
      if (!mounted) return;
      setState(() {
        _favorites = all.where((p) => ids.contains(p.id)).toList();
        _loading = false;
      });
    } catch (_) {
      if (!mounted) return;
      setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Saved Properties'),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh),
            onPressed: _load,
          ),
        ],
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator(color: AppColors.gold))
          : _favorites.isEmpty
              ? Center(
                  child: Padding(
                    padding: const EdgeInsets.all(32),
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Container(
                          padding: const EdgeInsets.all(20),
                          decoration: BoxDecoration(
                            color: AppColors.gold.withValues(alpha: 0.12),
                            shape: BoxShape.circle,
                          ),
                          child: const Icon(
                            Icons.favorite_outline,
                            size: 48,
                            color: AppColors.goldDark,
                          ),
                        ),
                        const SizedBox(height: 16),
                        const Text(
                          'No Saved Properties Yet',
                          style: TextStyle(
                            fontSize: 18,
                            fontWeight: FontWeight.w800,
                          ),
                        ),
                        const SizedBox(height: 8),
                        const Text(
                          'Tap the heart icon on any property listing to save it here for quick access.',
                          textAlign: TextAlign.center,
                          style: TextStyle(color: AppColors.textMuted, fontSize: 13),
                        ),
                      ],
                    ),
                  ),
                )
              : RefreshIndicator(
                  onRefresh: _load,
                  child: ListView.builder(
                    padding: const EdgeInsets.only(top: 8, bottom: 90),
                    itemCount: _favorites.length,
                    itemBuilder: (_, i) => PropertyCard(
                      property: _favorites[i],
                      onTap: () => Navigator.of(context).push(
                        MaterialPageRoute(
                          builder: (_) => PropertyDetailsScreen(property: _favorites[i]),
                        ),
                      ),
                    ),
                  ),
                ),
    );
  }
}
