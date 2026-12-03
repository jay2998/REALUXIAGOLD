// ignore: deprecated_member_use
import 'package:flutter/material.dart';
import '../screens/admin_cities_screen.dart';
import '../screens/admin_messages_screen.dart';
import '../services/api.dart';
import '../theme.dart';

class AdminDrawer extends StatelessWidget {
  final VoidCallback onAddProperty;
  final VoidCallback onRefresh;
  final VoidCallback onLogout;
  final ValueChanged<String?>? onFilterStatus;
  final ValueChanged<bool?>? onFilterFeatured;

  const AdminDrawer({
    super.key,
    required this.onAddProperty,
    required this.onRefresh,
    required this.onLogout,
    this.onFilterStatus,
    this.onFilterFeatured,
  });

  @override
  Widget build(BuildContext context) {
    return Drawer(
      child: Column(
        children: [
          // ---- Header ----
          Container(
            width: double.infinity,
            padding: EdgeInsets.fromLTRB(
              20,
              MediaQuery.of(context).padding.top + 20,
              20,
              24,
            ),
            decoration: const BoxDecoration(
              gradient: LinearGradient(
                colors: [AppColors.navy900, AppColors.navy800, AppColors.navy700],
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
              ),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Image.asset(
                      'assets/images/realuxia_logo.png',
                      height: 40,
                      fit: BoxFit.contain,
                    ),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                      decoration: BoxDecoration(
                        color: AppColors.gold,
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: const Text(
                        'ADMIN',
                        style: TextStyle(
                          color: AppColors.navy900,
                          fontSize: 11,
                          fontWeight: FontWeight.w900,
                          letterSpacing: 0.8,
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                const Text(
                  'Elevating every address.',
                  style: TextStyle(
                    color: AppColors.gold,
                    fontSize: 12,
                    fontWeight: FontWeight.w600,
                    letterSpacing: 0.5,
                  ),
                ),
                const SizedBox(height: 12),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                  decoration: BoxDecoration(
                    color: Colors.white.withValues(alpha: 0.08),
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: Row(
                    children: [
                      const Icon(Icons.admin_panel_settings_outlined,
                          color: AppColors.gold, size: 16),
                      const SizedBox(width: 8),
                      Expanded(
                        child: Text(
                          Api.adminEmail ?? 'admin@realuxiagold.com',
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(
                              color: Color(0xFFCBD5E1), fontSize: 11.5),
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),

          // ---- Navigation Options ----
          Expanded(
            child: ListView(
              padding: const EdgeInsets.symmetric(vertical: 8),
              children: [
                ListTile(
                  leading: const Icon(Icons.dashboard_outlined, color: AppColors.navy800),
                  title: const Text('Dashboard Overview',
                      style: TextStyle(fontWeight: FontWeight.w700)),
                  onTap: () {
                    Navigator.pop(context);
                    onFilterStatus?.call(null);
                    onFilterFeatured?.call(null);
                  },
                ),
                ListTile(
                  leading: const Icon(Icons.add_circle_outline, color: AppColors.goldDark),
                  title: const Text('Add New Property',
                      style: TextStyle(fontWeight: FontWeight.w700, color: AppColors.goldDark)),
                  onTap: () {
                    Navigator.pop(context);
                    onAddProperty();
                  },
                ),

                ListTile(
                  leading: const Icon(Icons.chat_bubble_outline_rounded, color: Colors.green),
                  title: const Text('Customer Messages',
                      style: TextStyle(fontWeight: FontWeight.w700)),
                  subtitle: const Text('In-app messages from the customer app',
                      style: TextStyle(fontSize: 11, color: AppColors.textMuted)),
                  onTap: () {
                    Navigator.pop(context);
                    Navigator.of(context).push(
                      MaterialPageRoute(builder: (_) => const AdminMessagesScreen()),
                    );
                  },
                ),
                ListTile(
                  leading: const Icon(Icons.location_city_outlined, color: AppColors.navy800),
                  title: const Text('Manage Cities',
                      style: TextStyle(fontWeight: FontWeight.w700)),
                  subtitle: const Text('Top cities shown in the customer app',
                      style: TextStyle(fontSize: 11, color: AppColors.textMuted)),
                  onTap: () {
                    Navigator.pop(context);
                    Navigator.of(context).push(
                      MaterialPageRoute(builder: (_) => const AdminCitiesScreen()),
                    );
                  },
                ),

                const Divider(indent: 16, endIndent: 16, height: 24, color: AppColors.borderLight),

                const Padding(
                  padding: EdgeInsets.fromLTRB(16, 4, 16, 6),
                  child: Text(
                    'QUICK FILTERS',
                    style: TextStyle(
                      fontSize: 11,
                      fontWeight: FontWeight.w800,
                      color: AppColors.goldDark,
                      letterSpacing: 0.8,
                    ),
                  ),
                ),
                ListTile(
                  leading: const Icon(Icons.check_circle_outline, color: AppColors.teal),
                  title: const Text('Available Listings'),
                  onTap: () {
                    Navigator.pop(context);
                    onFilterStatus?.call('AVAILABLE');
                  },
                ),
                ListTile(
                  leading: const Icon(Icons.sell_outlined, color: Colors.orange),
                  title: const Text('Rented Listings'),
                  onTap: () {
                    Navigator.pop(context);
                    onFilterStatus?.call('RENTED');
                  },
                ),
                ListTile(
                  leading: const Icon(Icons.remove_circle_outline, color: Colors.red),
                  title: const Text('Sold Listings'),
                  onTap: () {
                    Navigator.pop(context);
                    onFilterStatus?.call('SOLD');
                  },
                ),
                ListTile(
                  leading: const Icon(Icons.star_outline, color: AppColors.gold),
                  title: const Text('Featured Listings Only'),
                  onTap: () {
                    Navigator.pop(context);
                    onFilterFeatured?.call(true);
                  },
                ),

                const Divider(indent: 16, endIndent: 16, height: 24, color: AppColors.borderLight),

                ListTile(
                  leading: const Icon(Icons.refresh, color: AppColors.navy800),
                  title: const Text('Refresh Data'),
                  onTap: () {
                    Navigator.pop(context);
                    onRefresh();
                  },
                ),
              ],
            ),
          ),

          // ---- Logout Button ----
          Container(
            padding: const EdgeInsets.all(16),
            decoration: const BoxDecoration(
              border: Border(top: BorderSide(color: AppColors.borderLight)),
            ),
            child: SizedBox(
              width: double.infinity,
              child: OutlinedButton.icon(
                onPressed: () {
                  Navigator.pop(context);
                  onLogout();
                },
                icon: const Icon(Icons.logout, color: Colors.red),
                label: const Text('Sign Out', style: TextStyle(color: Colors.red)),
                style: OutlinedButton.styleFrom(
                  side: const BorderSide(color: Colors.red),
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
