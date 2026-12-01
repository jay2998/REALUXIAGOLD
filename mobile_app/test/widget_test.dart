// ignore: deprecated_member_use
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:realuxia_gold/main.dart';

void main() {
  testWidgets('App builds smoke test', (WidgetTester tester) async {
    await tester.pumpWidget(const RealuxiaApp());
    await tester.pump();
    expect(find.byType(MaterialApp), findsOneWidget);
  });
}
