import 'package:flutter/material.dart';

import '../app.dart';
import '../calc.dart';

/// M2: update every balance on one screen — the habit that brings users back.
class UpdateScreen extends StatefulWidget {
  const UpdateScreen({super.key});

  @override
  State<UpdateScreen> createState() => _UpdateScreenState();
}

class _UpdateScreenState extends State<UpdateScreen> {
  final _controllers = <String, TextEditingController>{};

  @override
  void dispose() {
    for (final c in _controllers.values) {
      c.dispose();
    }
    super.dispose();
  }

  TextEditingController _controllerFor(String id, double initial) =>
      _controllers.putIfAbsent(id, () => TextEditingController(text: initial == 0 ? '' : initial.toStringAsFixed(2)));

  @override
  Widget build(BuildContext context) {
    final store = StoreScope.of(context);
    final scheme = Theme.of(context).colorScheme;
    return Scaffold(
      appBar: AppBar(title: Text('Update — ${store.sampleMonthsAgo(0)}')),
      body: store.accounts.isEmpty
          ? Center(child: Text('Add an account first', style: TextStyle(color: Colors.grey[500])))
          : ListView(
              padding: const EdgeInsets.all(16),
              children: [
                Text('Enter this month\'s balances', style: TextStyle(color: scheme.primary)),
                const SizedBox(height: 12),
                for (final a in store.accounts)
                  Padding(
                    padding: const EdgeInsets.only(bottom: 8),
                    child: Row(children: [
                      Expanded(
                        flex: 3,
                        child: Text('${a.name}\n${a.type}',
                            style: const TextStyle(fontSize: 13), maxLines: 2, overflow: TextOverflow.ellipsis),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        flex: 2,
                        child: TextField(
                          controller: _controllerFor(a.id, store.lastBalance(a.id)),
                          keyboardType: const TextInputType.numberWithOptions(decimal: true),
                          textAlign: TextAlign.right,
                          decoration: InputDecoration(
                            prefixText: store.currencyCode == 'CAD' ? 'CA\$ ' : '\$ ',
                            isDense: true,
                          ),
                        ),
                      ),
                    ]),
                  ),
                const SizedBox(height: 16),
                FilledButton.icon(
                  onPressed: () {
                    final balances = <String, double>{};
                    for (final a in store.accounts) {
                      // Debts are saved positive but subtracted in netWorth().
                      balances[a.id] = parseMoney(_controllers[a.id]?.text).abs();
                    }
                    store.saveMonth(store.sampleMonthsAgo(0), balances);
                    ScaffoldMessenger.of(context)
                      ..hideCurrentSnackBar()
                      ..showSnackBar(const SnackBar(content: Text('Saved. Nice work 👍')));
                    Navigator.pop(context);
                  },
                  icon: const Icon(Icons.check),
                  label: const Text('Save update'),
                ),
                const SizedBox(height: 32),
              ],
            ),
    );
  }
}
