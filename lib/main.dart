import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'app.dart';
import 'store.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final prefs = await SharedPreferences.getInstance();
  runApp(NetWorthAppRoot(AppStore.load(prefs.getString(AppStore.storageKey))));
}

/// Owns the store so it outlives screens but not the app.
class NetWorthAppRoot extends StatefulWidget {
  const NetWorthAppRoot(this.store, {super.key});

  final AppStore store;

  @override
  State<NetWorthAppRoot> createState() => _NetWorthAppRootState();
}

class _NetWorthAppRootState extends State<NetWorthAppRoot> {
  @override
  void dispose() {
    widget.store.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return StoreScope(
      store: widget.store,
      notifier: widget.store, // same instance: ListenableBuilder rebuilds screens on change
      child: const NetWorthApp(),
    );
  }
}
