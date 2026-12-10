// ignore: deprecated_member_use
import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import 'config.dart';
import 'services/api.dart';
import 'services/favorites_service.dart';
import 'services/theme_service.dart';
import 'theme.dart';
import 'screens/home_screen.dart';
import 'screens/search_screen.dart';
import 'screens/favorites_screen.dart';
import 'screens/help_screen.dart';
import 'widgets/app_drawer.dart';
import 'widgets/whatsapp_logo.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Api.init();
  await FavoritesService.instance.init();
  await ThemeService.instance.init();
  runApp(const RealuxiaApp());
}

class RealuxiaApp extends StatefulWidget {
  const RealuxiaApp({super.key});

  @override
  State<RealuxiaApp> createState() => _RealuxiaAppState();
}

class _RealuxiaAppState extends State<RealuxiaApp> {
  @override
  void initState() {
    super.initState();
    ThemeService.instance.addListener(_onThemeChanged);
  }

  @override
  void dispose() {
    ThemeService.instance.removeListener(_onThemeChanged);
    super.dispose();
  }

  void _onThemeChanged() {
    if (mounted) setState(() {});
  }

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'REALUXIA GOLD',
      debugShowCheckedModeBanner: false,
      theme: buildAppTheme(),
      darkTheme: buildDarkAppTheme(),
      themeMode: ThemeService.instance.themeMode,
      home: const MainShell(),
    );
  }
}

class MainShell extends StatefulWidget {
  const MainShell({super.key});

  @override
  State<MainShell> createState() => _MainShellState();
}

class _MainShellState extends State<MainShell> {
  int _index = 0;

  static const _tabs = [
    HomeScreen(),
    SearchScreen(),
    FavoritesScreen(),
    HelpScreen(),
  ];

  void _openWhatsApp() {
    launchUrl(
      Uri.parse(Site.whatsappLink()),
      mode: LaunchMode.externalApplication,
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      key: appScaffoldKey,
      extendBody: true,
      drawer: AppDrawer(
        currentIndex: _index,
        onSelectTab: (i) => setState(() => _index = i),
      ),
      body: IndexedStack(index: _index, children: _tabs),

      // ---- Notched Bottom Navbar with docked WhatsApp FAB ----
      floatingActionButton: FloatingActionButton(
        onPressed: _openWhatsApp,
        backgroundColor: const Color(0xFF25D366),
        foregroundColor: Colors.white,
        elevation: 6,
        shape: const CircleBorder(),
        child: const WhatsAppIcon(size: 26, color: Colors.white),
      ),
      floatingActionButtonLocation: FloatingActionButtonLocation.centerDocked,
      bottomNavigationBar: BottomAppBar(
        color: AppColors.navy800,
        elevation: 0,
        shape: const CircularNotchedRectangle(),
        notchMargin: 8,
        child: SizedBox(
          height: 60,
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceAround,
            children: [
              _NavItem(
                index: 0,
                icon: Icons.home_outlined,
                activeIcon: Icons.home_rounded,
                label: 'Home',
                selected: _index == 0,
                onTap: () => setState(() => _index = 0),
              ),
              _NavItem(
                index: 1,
                icon: Icons.search_outlined,
                activeIcon: Icons.search_rounded,
                label: 'Search',
                selected: _index == 1,
                onTap: () => setState(() => _index = 1),
              ),
              const SizedBox(width: 64), // space for the docked FAB notch
              _NavItem(
                index: 2,
                icon: Icons.favorite_outline,
                activeIcon: Icons.favorite_rounded,
                label: 'Saved',
                selected: _index == 2,
                onTap: () => setState(() => _index = 2),
              ),
              _NavItem(
                index: 3,
                icon: Icons.support_agent_outlined,
                activeIcon: Icons.support_agent_rounded,
                label: 'Help',
                selected: _index == 3,
                onTap: () => setState(() => _index = 3),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _NavItem extends StatefulWidget {
  final int index;
  final IconData icon;
  final IconData activeIcon;
  final String label;
  final bool selected;
  final VoidCallback onTap;

  const _NavItem({
    required this.index,
    required this.icon,
    required this.activeIcon,
    required this.label,
    required this.selected,
    required this.onTap,
  });

  @override
  State<_NavItem> createState() => _NavItemState();
}

class _NavItemState extends State<_NavItem>
    with SingleTickerProviderStateMixin {
  late final AnimationController _dip = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 260),
  );
  late final Animation<double> _offset =
      Tween<double>(begin: 0, end: 5).animate(CurvedAnimation(
    parent: _dip,
    curve: const Interval(0, 0.45, curve: Curves.easeIn),
  ));
  late final Animation<double> _offsetBack =
      Tween<double>(begin: 5, end: 0).animate(CurvedAnimation(
    parent: _dip,
    curve: const Interval(0.45, 1, curve: Curves.easeOutBack),
  ));

  @override
  void dispose() {
    _dip.dispose();
    super.dispose();
  }

  void _handleTap() {
    _dip.forward(from: 0);
    widget.onTap();
  }

  @override
  Widget build(BuildContext context) {
    final selected = widget.selected;
    return InkWell(
      onTap: _handleTap,
      borderRadius: BorderRadius.circular(24),
      child: AnimatedBuilder(
        animation: _dip,
        builder: (context, child) {
          final dy = _dip.value < 0.45 ? _offset.value : _offsetBack.value;
          return Transform.translate(
            offset: Offset(0, dy),
            child: child,
          );
        },
        child: AnimatedContainer(
          duration: const Duration(milliseconds: 250),
          curve: Curves.easeOutCubic,
          padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 7),
          decoration: BoxDecoration(
            color: selected ? AppColors.gold : Colors.transparent,
            borderRadius: BorderRadius.circular(22),
            boxShadow: selected
                ? [
                    BoxShadow(
                      color: AppColors.gold.withValues(alpha: 0.4),
                      blurRadius: 10,
                      offset: const Offset(0, 3),
                    ),
                  ]
                : null,
          ),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(
                selected ? widget.activeIcon : widget.icon,
                color: selected ? AppColors.navy900 : Colors.white70,
                size: 21,
              ),
              if (selected) ...[
                const SizedBox(width: 5),
                AnimatedDefaultTextStyle(
                  duration: const Duration(milliseconds: 200),
                  style: const TextStyle(
                    color: AppColors.navy900,
                    fontWeight: FontWeight.w900,
                    fontSize: 11,
                    letterSpacing: 0.2,
                  ),
                  child: Text(widget.label),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }
}
