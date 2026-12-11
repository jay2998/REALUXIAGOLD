// ignore: deprecated_member_use
import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import '../config.dart';
import '../services/theme_service.dart';
import '../theme.dart';
import '../screens/search_screen.dart';
import '../screens/customer_chat_screen.dart';
import '../screens/property_compare_screen.dart';
import '../widgets/whatsapp_logo.dart';

/// Key for the root Scaffold in main.dart so tab screens can open the drawer.
final appScaffoldKey = GlobalKey<ScaffoldState>();

class AppDrawer extends StatelessWidget {
  final int currentIndex;
  final ValueChanged<int>? onSelectTab;

  const AppDrawer({
    super.key,
    this.currentIndex = 0,
    this.onSelectTab,
  });

  void _openSearch(BuildContext context, {String? city, String? category, String? type}) {
    Navigator.pop(context); // close drawer
    Navigator.of(context).push(
      MaterialPageRoute(
        builder: (_) => SearchScreen(
          initialCity: city,
          initialCategory: category,
          initialType: type,
        ),
      ),
    );
  }

  void _openChat(BuildContext context) {
    Navigator.pop(context);
    Navigator.of(context).push(
      MaterialPageRoute(builder: (_) => const CustomerChatScreen()),
    );
  }

  void _openCompare(BuildContext context) {
    Navigator.pop(context);
    Navigator.of(context).push(
      MaterialPageRoute(builder: (_) => const PropertyCompareScreen()),
    );
  }

  void _openWhatsApp() {
    launchUrl(
      Uri.parse(Site.whatsappLink()),
      mode: LaunchMode.externalApplication,
    );
  }

  void _openEmail() {
    launchUrl(Uri.parse(Site.emailLink()));
  }

  @override
  Widget build(BuildContext context) {
    final isDark = ThemeService.instance.isDarkMode;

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
                      height: 42,
                      fit: BoxFit.contain,
                    ),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                      decoration: BoxDecoration(
                        color: AppColors.gold.withValues(alpha: 0.2),
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(color: AppColors.gold.withValues(alpha: 0.4)),
                      ),
                      child: const Text(
                        'Customer',
                        style: TextStyle(
                          color: AppColors.goldBright,
                          fontSize: 10.5,
                          fontWeight: FontWeight.w700,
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
                  child: const Row(
                    children: [
                      Icon(Icons.stars_rounded, color: AppColors.gold, size: 16),
                      SizedBox(width: 6),
                      Text(
                        'Pakistan Premium Real Estate',
                        style: TextStyle(color: Color(0xFFCBD5E1), fontSize: 11.5),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),

          // ---- Body Options ----
          Expanded(
            child: ListView(
              padding: const EdgeInsets.symmetric(vertical: 8),
              children: [
                _DrawerItem(
                  iconWidget: const Icon(Icons.home_rounded, size: 22, color: AppColors.navy700),
                  label: 'Home',
                  isSelected: currentIndex == 0,
                  onTap: () {
                    Navigator.pop(context);
                    onSelectTab?.call(0);
                  },
                ),
                _DrawerItem(
                  iconWidget: const Icon(Icons.search_rounded, size: 22, color: AppColors.navy700),
                  label: 'Search Properties',
                  isSelected: currentIndex == 1,
                  onTap: () {
                    Navigator.pop(context);
                    onSelectTab?.call(1);
                  },
                ),
                _DrawerItem(
                  iconWidget: const Icon(Icons.favorite_rounded, size: 22, color: AppColors.navy700),
                  label: 'Saved Properties',
                  isSelected: currentIndex == 2,
                  onTap: () {
                    Navigator.pop(context);
                    onSelectTab?.call(2);
                  },
                ),
                _DrawerItem(
                  iconWidget: const Icon(Icons.compare_arrows_rounded, size: 22, color: AppColors.teal),
                  label: 'Compare Properties',
                  onTap: () => _openCompare(context),
                ),
                _DrawerItem(
                  iconWidget: const Icon(Icons.forum_rounded, size: 22, color: AppColors.goldDark),
                  label: 'In-App Direct Chat',
                  onTap: () => _openChat(context),
                ),
                _DrawerItem(
                  iconWidget: const Icon(Icons.support_agent_rounded, size: 22, color: AppColors.navy700),
                  label: 'Help & Support',
                  isSelected: currentIndex == 3,
                  onTap: () {
                    Navigator.pop(context);
                    onSelectTab?.call(3);
                  },
                ),

                const Divider(indent: 16, endIndent: 16, height: 24, color: AppColors.borderLight),

                const _HeaderLabel('PREFERENCES'),
                ListTile(
                  dense: true,
                  leading: Icon(
                    isDark ? Icons.dark_mode : Icons.light_mode,
                    color: AppColors.goldDark,
                    size: 22,
                  ),
                  title: Text(
                    isDark ? 'Midnight Luxury Dark Mode' : 'Light Mode',
                    style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13.5),
                  ),
                  trailing: Switch(
                    value: isDark,
                    activeTrackColor: AppColors.gold,
                    activeThumbColor: AppColors.navy900,
                    onChanged: (_) {
                      ThemeService.instance.toggleTheme();
                    },
                  ),
                ),

                const Divider(indent: 16, endIndent: 16, height: 24, color: AppColors.borderLight),

                const _HeaderLabel('BROWSE CATEGORIES'),
                _DrawerItem(
                  iconWidget: const Icon(Icons.home_outlined, size: 22, color: AppColors.navy700),
                  label: 'Houses',
                  onTap: () => _openSearch(context, category: 'House'),
                ),
                _DrawerItem(
                  iconWidget: const Icon(Icons.apartment_outlined, size: 22, color: AppColors.navy700),
                  label: 'Apartments',
                  onTap: () => _openSearch(context, category: 'Apartment'),
                ),
                _DrawerItem(
                  iconWidget: const Icon(Icons.sell_outlined, size: 22, color: AppColors.navy700),
                  label: 'For Sale',
                  onTap: () => _openSearch(context, type: 'SALE'),
                ),
                _DrawerItem(
                  iconWidget: const Icon(Icons.vpn_key_outlined, size: 22, color: AppColors.navy700),
                  label: 'For Rent',
                  onTap: () => _openSearch(context, type: 'RENT'),
                ),

                const Divider(indent: 16, endIndent: 16, height: 24, color: AppColors.borderLight),

                const _HeaderLabel('TOP CITIES'),
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
                  child: Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    children: Site.majorCities.take(6).map((city) {
                      return InkWell(
                        onTap: () => _openSearch(context, city: city),
                        borderRadius: BorderRadius.circular(12),
                        child: Container(
                          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                          decoration: BoxDecoration(
                            color: Colors.white,
                            borderRadius: BorderRadius.circular(12),
                            border: Border.all(color: const Color(0xFFE2E8F0)),
                          ),
                          child: Text(
                            city,
                            style: const TextStyle(
                              fontSize: 12,
                              fontWeight: FontWeight.w600,
                              color: AppColors.navy800,
                            ),
                          ),
                        ),
                      );
                    }).toList(),
                  ),
                ),

                const Divider(indent: 16, endIndent: 16, height: 24, color: AppColors.borderLight),

                const _HeaderLabel('CONTACT US'),
                _DrawerItem(
                  iconWidget: const WhatsAppIcon(size: 20, color: Color(0xFF25D366)),
                  label: 'WhatsApp Support',
                  onTap: _openWhatsApp,
                ),
                _DrawerItem(
                  iconWidget: const Icon(Icons.email_outlined, size: 22, color: AppColors.goldDark),
                  label: 'Email Us',
                  onTap: _openEmail,
                ),
              ],
            ),
          ),

          // ---- Footer ----
          Container(
            padding: const EdgeInsets.all(16),
            color: const Color(0xFFF1EFE8),
            child: Row(
              children: [
                const Icon(Icons.shield_outlined, size: 18, color: AppColors.goldDark),
                const SizedBox(width: 8),
                const Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'REALUXIA GOLD v1.0.0',
                        style: TextStyle(
                            fontSize: 11, fontWeight: FontWeight.w700, color: AppColors.navy800),
                      ),
                      Text(
                        'Elevating Every Address',
                        style: TextStyle(fontSize: 10, color: AppColors.textMuted),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _HeaderLabel extends StatelessWidget {
  final String label;
  const _HeaderLabel(this.label);

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 4, 16, 6),
      child: Text(
        label,
        style: const TextStyle(
          fontSize: 11,
          fontWeight: FontWeight.w800,
          color: AppColors.goldDark,
          letterSpacing: 0.8,
        ),
      ),
    );
  }
}

class _DrawerItem extends StatelessWidget {
  final Widget iconWidget;
  final String label;
  final bool isSelected;
  final VoidCallback onTap;

  const _DrawerItem({
    required this.iconWidget,
    required this.label,
    this.isSelected = false,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return ListTile(
      dense: true,
      horizontalTitleGap: 12,
      selected: isSelected,
      selectedTileColor: AppColors.gold.withValues(alpha: 0.12),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      leading: iconWidget,
      title: Text(
        label,
        style: TextStyle(
          fontWeight: isSelected ? FontWeight.w800 : FontWeight.w600,
          color: isSelected ? AppColors.goldDark : AppColors.text,
          fontSize: 13.5,
        ),
      ),
      onTap: onTap,
    );
  }
}
