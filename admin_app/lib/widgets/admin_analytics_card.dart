import 'package:flutter/material.dart';
import '../config.dart';
import '../models/property.dart';
import '../theme.dart';

class AdminAnalyticsCard extends StatelessWidget {
  final List<Property> properties;
  const AdminAnalyticsCard({super.key, required this.properties});

  @override
  Widget build(BuildContext context) {
    if (properties.isEmpty) return const SizedBox.shrink();

    final totalValue = properties.fold<double>(0, (sum, p) => sum + p.price);
    final avgPrice = totalValue / properties.length;

    final houses = properties.where((p) => p.isHouse).length;
    final apartments = properties.length - houses;

    final saleCount = properties.where((p) => p.isSale).length;
    final rentCount = properties.length - saleCount;

    // City distribution
    final cityCounts = <String, int>{};
    for (final p in properties) {
      cityCounts[p.city] = (cityCounts[p.city] ?? 0) + 1;
    }
    final sortedCities = cityCounts.entries.toList()
      ..sort((a, b) => b.value.compareTo(a.value));

    return Card(
      color: AppColors.navy900,
      child: Padding(
        padding: const EdgeInsets.all(18),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Row(
              children: [
                Icon(Icons.analytics_outlined, color: AppColors.gold, size: 22),
                SizedBox(width: 8),
                Text(
                  'Portfolio Performance & Analytics',
                  style: TextStyle(
                    color: Colors.white,
                    fontSize: 16,
                    fontWeight: FontWeight.w900,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 14),

            // Top Row Metrics
            Row(
              children: [
                _metricTile('Portfolio Value', Site.formatPrice(totalValue)),
                const SizedBox(width: 12),
                _metricTile('Average Price', Site.formatPrice(avgPrice)),
              ],
            ),
            const SizedBox(height: 12),

            // Distribution Cards
            Row(
              children: [
                _subTile('Category Breakdown', '$houses Houses · $apartments Apts'),
                const SizedBox(width: 10),
                _subTile('Type Breakdown', '$saleCount For Sale · $rentCount For Rent'),
              ],
            ),

            if (sortedCities.isNotEmpty) ...[
              const SizedBox(height: 14),
              const Text(
                'Top City Inventory:',
                style: TextStyle(color: AppColors.goldBright, fontSize: 11.5, fontWeight: FontWeight.w800),
              ),
              const SizedBox(height: 6),
              Wrap(
                spacing: 8,
                runSpacing: 6,
                children: sortedCities.take(5).map((e) {
                  return Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                    decoration: BoxDecoration(
                      color: Colors.white.withValues(alpha: 0.1),
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(color: AppColors.gold.withValues(alpha: 0.3)),
                    ),
                    child: Text(
                      '${e.key}: ${e.value}',
                      style: const TextStyle(color: Colors.white, fontSize: 11, fontWeight: FontWeight.w700),
                    ),
                  );
                }).toList(),
              ),
            ],
          ],
        ),
      ),
    );
  }

  Widget _metricTile(String title, String value) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.all(12),
        decoration: BoxDecoration(
          color: Colors.white.withValues(alpha: 0.08),
          borderRadius: BorderRadius.circular(12),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(title, style: const TextStyle(color: Color(0xFFCBD5E1), fontSize: 11)),
            const SizedBox(height: 4),
            Text(value,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: const TextStyle(
                    color: AppColors.goldBright, fontSize: 15, fontWeight: FontWeight.w900)),
          ],
        ),
      ),
    );
  }

  Widget _subTile(String title, String value) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.all(10),
        decoration: BoxDecoration(
          color: Colors.white.withValues(alpha: 0.05),
          borderRadius: BorderRadius.circular(10),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(title, style: const TextStyle(color: AppColors.textMuted, fontSize: 10.5)),
            const SizedBox(height: 2),
            Text(value, style: const TextStyle(color: Colors.white, fontSize: 12, fontWeight: FontWeight.w700)),
          ],
        ),
      ),
    );
  }
}
