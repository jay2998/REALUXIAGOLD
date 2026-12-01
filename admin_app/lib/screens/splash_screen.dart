// ignore: deprecated_member_use
import 'package:flutter/material.dart';
import '../services/api.dart';
import '../theme.dart';
import 'admin_dashboard_screen.dart';
import 'admin_screen.dart';

/// Branded splash shown while the saved session is restored,
/// then routes to the dashboard (logged in) or login screen.
class SplashScreen extends StatefulWidget {
  const SplashScreen({super.key});

  @override
  State<SplashScreen> createState() => _SplashScreenState();
}

class _SplashScreenState extends State<SplashScreen> {
  @override
  void initState() {
    super.initState();
    _bootstrap();
  }

  Future<void> _bootstrap() async {
    await Api.init();
    // Brief branded pause so the splash is actually visible.
    await Future.delayed(const Duration(milliseconds: 900));
    if (!mounted) return;
    Navigator.of(context).pushReplacement(
      MaterialPageRoute(
        builder: (_) => Api.isAdmin
            ? const AdminDashboardScreen()
            : const AdminScreen(),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.navy900,
      body: Center(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Image.asset('assets/images/realuxia_logo.png',
                height: 110, fit: BoxFit.contain),
            const SizedBox(height: 14),
            const Text(
              'Elevating every address.',
              style: TextStyle(
                color: AppColors.gold,
                fontSize: 13,
                fontWeight: FontWeight.w600,
                letterSpacing: 0.5,
              ),
            ),
            const SizedBox(height: 28),
            const SizedBox(
              height: 22,
              width: 22,
              child: CircularProgressIndicator(
                  strokeWidth: 2, color: AppColors.gold),
            ),
          ],
        ),
      ),
    );
  }
}
