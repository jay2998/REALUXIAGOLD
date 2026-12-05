// ignore: deprecated_member_use
import 'package:flutter/material.dart';
import 'services/api.dart';
import 'theme.dart';
import 'screens/admin_screen.dart';
import 'screens/splash_screen.dart';

final adminNavigatorKey = GlobalKey<NavigatorState>();

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  // Any 401 from the API clears the session and returns to the login screen.
  Api.onSessionExpired = () {
    adminNavigatorKey.currentState?.pushAndRemoveUntil(
      MaterialPageRoute(builder: (_) => const AdminScreen()),
      (_) => false,
    );
  };
  runApp(const RealuxiaAdminApp());
}

class RealuxiaAdminApp extends StatelessWidget {
  const RealuxiaAdminApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      navigatorKey: adminNavigatorKey,
      title: 'REALUXIA GOLD Admin',
      debugShowCheckedModeBanner: false,
      theme: buildAppTheme(),
      home: const SplashScreen(),
    );
  }
}
