// ignore: deprecated_member_use
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:realuxia_admin/main.dart';

void main() {
  testWidgets('Admin app builds smoke test', (WidgetTester tester) async {
    await tester.pumpWidget(const RealuxiaAdminApp());
    await tester.pump();
    expect(find.byType(MaterialApp), findsOneWidget);
  });
}
