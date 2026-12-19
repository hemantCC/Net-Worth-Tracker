import 'package:flutter/material.dart';

import '../app.dart';
import '../calc.dart';
import '../models.dart';

/// M3: Settings — country switch, expenses, premium, trust info.
class SettingsScreen extends StatelessWidget {
  const SettingsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final store = StoreScope.of(context);
    final scheme = Theme.of(context).colorScheme;
    return Scaffold(
      appBar: AppBar(title: const Text('Settings')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Card(
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 8),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  SwitchListTile(
                    contentPadding: EdgeInsets.zero,
                    title: const Text('Premium'),
                    subtitle: Text(store.premium ? 'Unlimited accounts' : 'Free — 5 accounts'),
                    value: store.premium,
                    onChanged: (v) => store.setPremium(v), // shortcut: demo toggle; RevenueCat comes later
                    activeThumbColor: scheme.primary,
                  ),
                  const Divider(height: 1),
                  ListTile(
                    contentPadding: EdgeInsets.zero,
                    title: const Text('Country'),
                    subtitle: Text(store.country == Country.us ? 'United States (USD)' : 'Canada (CAD)'),
                    trailing: TextButton(
                      onPressed: () => store.setup(
                        country: store.country == Country.us ? Country.ca : Country.us,
                        yearlyExpenses: store.yearlyExpenses,
                      ),
                      child: const Text('Switch'),
                    ),
                  ),
                  const Divider(height: 1),
                  ListTile(
                    contentPadding: EdgeInsets.zero,
                    title: const Text('Yearly expenses'),
                    subtitle: Text(store.yearlyExpenses == 0
                        ? 'Not set'
                        : '\$${store.yearlyExpenses.toStringAsFixed(0)}'),
                    trailing: IconButton(
                      icon: const Icon(Icons.edit_outlined),
                      onPressed: () => _editExpenses(context),
                    ),
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 12),
          Card(
            child: Padding(
              padding: const EdgeInsets.all(20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(children: [
                    Icon(Icons.lock_outline, size: 18, color: scheme.primary),
                    const SizedBox(width: 8),
                    Text('Your financial data never leaves your phone.',
                        style: TextStyle(fontWeight: FontWeight.w600)),
                  ]),
                  const SizedBox(height: 8),
                  Text('There is no account, no login and no bank sync. All balances live on this device only.',
                      style: TextStyle(fontSize: 13, color: Colors.grey[600])),
                  const SizedBox(height: 16),
                  Text('This app is for education only, not financial advice.',
                      style: TextStyle(fontSize: 13, color: Colors.grey[600])),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  void _editExpenses(BuildContext context) {
    final store = StoreScope.of(context);
    final controller =
        TextEditingController(text: store.yearlyExpenses == 0 ? '' : store.yearlyExpenses.toStringAsFixed(0));
    showDialog<void>(
      context: context,
      builder: (_) => AlertDialog(
        title: const Text('Yearly expenses'),
        content: TextField(controller: controller, keyboardType: TextInputType.number),
        actions: [
          TextButton(onPressed: () => Navigator.pop(context), child: const Text('Cancel')),
          FilledButton(
            onPressed: () {
              store.setup(
                country: store.country,
                yearlyExpenses: parseMoney(controller.text),
              );
              Navigator.pop(context);
            },
            child: const Text('Save'),
          ),
        ],
      ),
    );
  }
}
