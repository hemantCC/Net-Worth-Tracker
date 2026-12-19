import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:research/app.dart';
import 'package:research/models.dart';
import 'package:research/store.dart';

/// Renders the real app around a store we control — no brittle coordinate taps.
Widget host(AppStore store) => StoreScope(store: store, notifier: store, child: const NetWorthApp());

void main() {
  setUp(() async {
    TestWidgetsFlutterBinding.ensureInitialized();
  });

  testWidgets('unconfigured app shows setup; configured app shows dashboard', (tester) async {
    final store = AppStore();
    await tester.pumpWidget(host(store));
    expect(find.text('Get started'), findsOneWidget);

    store.setup(country: store.country, yearlyExpenses: 40000);
    await tester.pumpAndSettle();
    expect(find.text('Net Worth'), findsOneWidget);
  });

  testWidgets('account add flow: form saves account to the list', (tester) async {
    final store = AppStore()..setup(country: Country.ca, yearlyExpenses: 40000);
    await tester.pumpWidget(host(store));

    // M1: UI-side flow — open Accounts, tap Add account.
    await tester.tap(find.text('Accounts'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Add account'));
    await tester.pumpAndSettle();

    await tester.enterText(find.byType(TextField).first, 'TFSA at Wealthsimple');
    await tester.pump();
    await tester.tap(find.text('Save'));
    await tester.pumpAndSettle();

    // M1: the account must appear in the list (regression: Save looked dead
    // because the screen didn't rebuild on store changes).
    expect(find.text('TFSA at Wealthsimple'), findsOneWidget);
    expect(store.accounts.single.name, 'TFSA at Wealthsimple');

    // Free limit: a 6th add shows the paywall.
    store.addAccount(name: 'a1', type: 'TFSA');
    store.addAccount(name: 'a2', type: 'TFSA');
    store.addAccount(name: 'a3', type: 'TFSA');
    store.addAccount(name: 'a4', type: 'TFSA');
    expect(store.canAddAccount, isFalse);
    store.setPremium(true);
    expect(store.canAddAccount, isTrue);
  });
}
