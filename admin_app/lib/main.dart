// ignore: deprecated_member_use
import 'package:flutter/material.dart';
import 'services/api.dart';
import 'theme.dart';
import 'screens/admin_dashboard_screen.dart';
import 'screens/admin_screen.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Api.init();
  runApp(const RealuxiaAdminApp());
}

class RealuxiaAdminApp extends StatelessWidget {
  const RealuxiaAdminApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'REALUXIA GOLD Admin',
      debugShowCheckedModeBanner: false,
      theme: buildAppTheme(),
      home: Api.isAdmin ? const AdminDashboardScreen() : const AdminScreen(),
    );
  }
}
