// ignore: deprecated_member_use
import 'package:flutter/material.dart';
import '../config.dart';
import '../models/property.dart';
import '../services/api.dart';
import '../theme.dart';
import '../widgets/property_card.dart';
import 'property_details_screen.dart';

class SearchScreen extends StatefulWidget {
  final String? initialCity;
  final String? initialCategory;
  final String? initialType;

  const SearchScreen({
    super.key,
    this.initialCity,
    this.initialCategory,
    this.initialType,
  });

  @override
  State<SearchScreen> createState() => _SearchScreenState();
}

class _SearchScreenState extends State<SearchScreen> {
  final _searchCtrl = TextEditingController();
  String? _city;
  String? _category;
  String _type = 'all'; // all | SALE | RENT
  int _beds = 0;
  List<String> _cities = Site.majorCities;

  List<Property> _results = [];
  bool _loading = false;
  String? _error;

  @override
  void initState() {
    super.initState();
    _city = widget.initialCity;
    _category = widget.initialCategory;
    if (widget.initialType != null) _type = widget.initialType!.toUpperCase();
    Api.getCities(fallback: Site.majorCities).then((cities) {
      if (mounted) setState(() => _cities = cities);
    });
    _search();
  }

  @override
  void dispose() {
    _searchCtrl.dispose();
    super.dispose();
  }

  Future<void> _search() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final results = await Api.searchProperties(
        city: _city,
        category: _category,
        type: _type,
        q: _searchCtrl.text.trim().isEmpty ? null : _searchCtrl.text.trim(),
      );
      if (!mounted) return;
      // Beds are filtered client-side so 1/2 Bed can be exact matches
      // while 3+/4+ stay minimums.
      final filtered = _beds == 0
          ? results
          : results.where((p) {
              if (_beds <= 2) return p.beds == _beds;
              return p.beds >= _beds;
            }).toList();
      setState(() {
        _results = filtered;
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

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Search Properties')),
      body: Column(
        children: [
          // ---- Filters ----
          Container(
            color: Colors.white,
            padding: const EdgeInsets.fromLTRB(16, 12, 16, 12),
            child: Column(
              children: [
                TextField(
                  controller: _searchCtrl,
                  decoration: InputDecoration(
                    hintText: 'Search by title, location, address…',
                    prefixIcon: const Icon(Icons.search, color: AppColors.textMuted),
                    suffixIcon: _searchCtrl.text.isNotEmpty
                        ? IconButton(
                            icon: const Icon(Icons.clear),
                            onPressed: () {
                              _searchCtrl.clear();
                              _search();
                            },
                          )
                        : null,
                  ),
                  onSubmitted: (_) => _search(),
                  onChanged: (_) => setState(() {}),
                ),
                const SizedBox(height: 12),
                SingleChildScrollView(
                  scrollDirection: Axis.horizontal,
                  child: Row(
                    children: [
                      _chip('All', _city == null, () {
                        setState(() => _city = null);
                        _search();
                      }),
                      ..._cities.map((c) => _chip(
                            c,
                            _city == c,
                            () {
                              setState(() => _city = _city == c ? null : c);
                              _search();
                            },
                          )),
                    ],
                  ),
                ),
                const SizedBox(height: 8),
                SingleChildScrollView(
                  scrollDirection: Axis.horizontal,
                  child: Row(
                    children: [
                      _chip('All Types', _type == 'all', () {
                        setState(() => _type = 'all');
                        _search();
                      }),
                      _chip('For Sale', _type == 'SALE', () {
                        setState(() => _type = 'SALE');
                        _search();
                      }),
                      _chip('For Rent', _type == 'RENT', () {
                        setState(() => _type = 'RENT');
                        _search();
                      }),
                      const SizedBox(width: 8),
                      _chip('Houses', _category == 'House', () {
                        setState(() => _category = _category == 'House' ? null : 'House');
                        _search();
                      }),
                      _chip('Apartments', _category == 'Apartment', () {
                        setState(() => _category = _category == 'Apartment' ? null : 'Apartment');
                        _search();
                      }),
                      _chip('Plots', _category == 'Plot', () {
                        setState(() => _category = _category == 'Plot' ? null : 'Plot');
                        _search();
                      }),
                      _chip('Commercial', _category == 'Commercial', () {
                        setState(() => _category = _category == 'Commercial' ? null : 'Commercial');
                        _search();
                      }),
                      const SizedBox(width: 8),
                      _chip('1 Bed', _beds == 1, () {
                        setState(() => _beds = _beds == 1 ? 0 : 1);
                        _search();
                      }),
                      _chip('2 Beds', _beds == 2, () {
                        setState(() => _beds = _beds == 2 ? 0 : 2);
                        _search();
                      }),
                      _chip('3+ Beds', _beds == 3, () {
                        setState(() => _beds = _beds == 3 ? 0 : 3);
                        _search();
                      }),
                      _chip('4+ Beds', _beds == 4, () {
                        setState(() => _beds = _beds == 4 ? 0 : 4);
                        _search();
                      }),
                    ],
                  ),
                ),
              ],
            ),
          ),

          // ---- Results ----
          Expanded(
            child: _loading
                ? const Center(child: CircularProgressIndicator(color: AppColors.gold))
                : _error != null
                    ? Center(
                        child: Column(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            const Icon(Icons.cloud_off, size: 48, color: AppColors.textMuted),
                            const SizedBox(height: 8),
                            Text(_error!, style: const TextStyle(color: AppColors.textMuted)),
                            TextButton(onPressed: _search, child: const Text('Retry')),
                          ],
                        ),
                      )
                    : _results.isEmpty
                        ? const Center(
                            child: Text('No properties match your filters',
                                style: TextStyle(color: AppColors.textMuted)),
                          )
                        : RefreshIndicator(
                            onRefresh: _search,
                            child: ListView.builder(
                              padding: const EdgeInsets.symmetric(vertical: 8),
                              itemCount: _results.length,
                              itemBuilder: (_, i) => PropertyCard(
                                property: _results[i],
                                onTap: () => Navigator.of(context).push(
                                  MaterialPageRoute(
                                    builder: (_) =>
                                        PropertyDetailsScreen(property: _results[i]),
                                  ),
                                ),
                              ),
                            ),
                          ),
          ),
        ],
      ),
    );
  }

  Widget _chip(String label, bool selected, VoidCallback onTap) {
    return Padding(
      padding: const EdgeInsets.only(right: 8),
      child: ChoiceChip(
        label: Text(label),
        selected: selected,
        onSelected: (_) => onTap(),
        selectedColor: AppColors.navy800,
        labelStyle: TextStyle(
          fontSize: 12,
          fontWeight: FontWeight.w600,
          color: selected ? Colors.white : AppColors.text,
        ),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
        side: BorderSide(color: selected ? AppColors.navy800 : const Color(0xFFE2E8F0)),
      ),
    );
  }
}
