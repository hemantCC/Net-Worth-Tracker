import 'package:flutter/material.dart';

import 'screens/accounts_screen.dart';
import 'screens/dashboard_screen.dart';
import 'screens/plan_screen.dart';
import 'screens/settings_screen.dart';
import 'screens/setup_screen.dart';
import 'store.dart';
import 'theme.dart';

/// Makes the store reachable anywhere without a dependency-injection package.
class StoreScope extends InheritedNotifier {
  const StoreScope({required this.store, required super.notifier, required super.child, super.key});

  final AppStore store;

  static AppStore of(BuildContext context) => context.getInheritedWidgetOfExactType<StoreScope>()!.store;
}

class NetWorthApp extends StatelessWidget {
  const NetWorthApp({super.key});

  @override
  Widget build(BuildContext context) {
    final store = StoreScope.of(context);
    // ListenableBuilder makes every store change rebuild the whole app:
    // simple and fine at this app's size.
    return ListenableBuilder(
      listenable: store,
      builder: (context, _) => MaterialApp(
        title: 'Net Worth Tracker',
        debugShowCheckedModeBanner: false,
        theme: buildTheme(),
        home: store.configured ? const HomeShell() : const SetupScreen(),
      ),
    );
  }
}

class HomeShell extends StatefulWidget {
  const HomeShell({super.key});

  @override
  State<HomeShell> createState() => _HomeShellState();
}

class _HomeShellState extends State<HomeShell> {
  int _tab = 0;

  @override
  Widget build(BuildContext context) {
    // ListenableBuilder: any store change (add account, save month...) rebuilds
    // the visible screen. shortcut: rebuild-all is fine at this app's size.
    return ListenableBuilder(
      listenable: StoreScope.of(context),
      builder: (context, _) {
        // No const here: reusing identical const instances lets Flutter skip
        // rebuilding these screens on store changes, which made updates appear to do nothing.
        final pages = [DashboardScreen(), AccountsScreen(), PlanScreen(), SettingsScreen()];
        return Scaffold(
          body: pages[_tab],
      bottomNavigationBar: NavigationBar(
        selectedIndex: _tab,
        onDestinationSelected: (i) => setState(() => _tab = i),
        backgroundColor: Colors.white,
        indicatorColor: const Color(0xFFD6EBFC),
        destinations: const [
          NavigationDestination(icon: Icon(Icons.home_outlined), selectedIcon: Icon(Icons.home), label: 'Home'),
          NavigationDestination(icon: Icon(Icons.account_balance_outlined), selectedIcon: Icon(Icons.account_balance), label: 'Accounts'),
          NavigationDestination(icon: Icon(Icons.flag_outlined), selectedIcon: Icon(Icons.flag), label: 'Plan'),
          NavigationDestination(icon: Icon(Icons.settings_outlined), selectedIcon: Icon(Icons.settings), label: 'Settings'),
        ],
      ),
        );
      },
    );
  }
}
