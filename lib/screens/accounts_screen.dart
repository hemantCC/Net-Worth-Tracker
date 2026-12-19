import 'package:flutter/material.dart';

import '../app.dart';
import '../calc.dart';
import '../models.dart';
/// M1: Accounts list, add/edit with ready-made US/CA types, free limit of 5.
class AccountsScreen extends StatelessWidget {
  const AccountsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final store = StoreScope.of(context);
    return Scaffold(
      appBar: AppBar(title: const Text('Accounts')),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => _edit(context, null),
        icon: const Icon(Icons.add),
        label: const Text('Add account'),
      ),
      body: store.accounts.isEmpty
          ? Center(
              child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
                Icon(Icons.account_balance_outlined, size: 56, color: Colors.grey[300]),
                const SizedBox(height: 12),
                Text('No accounts yet', style: TextStyle(color: Colors.grey[500])),
              ]),
            )
          : ListView.builder(
              padding: const EdgeInsets.all(16),
              itemCount: store.accounts.length,
              itemBuilder: (_, i) {
                final a = store.accounts[i];
                final balance = store.lastBalance(a.id);
                return Card(
                  child: ListTile(
                    leading: Icon(
                      a.isDebt ? Icons.trending_down : Icons.trending_up,
                      color: a.isDebt ? Colors.red : Colors.green,
                    ),
                    title: Text(a.name),
                    subtitle: Text(a.type),
                    trailing: Text(
                      money(balance, suffix: store.currencyCode == 'CAD' ? ' CAD' : ''),
                      style: const TextStyle(fontWeight: FontWeight.w600),
                    ),
                    onTap: () => _edit(context, a),
                  ),
                );
              },
            ),
    );
  }

  Future<void> _edit(BuildContext context, Account? existing) async {
    final store = StoreScope.of(context);
    if (existing == null && !store.canAddAccount) {
      final upgrade = await showDialog<bool>(
        context: context,
        builder: (_) => AlertDialog(
          title: const Text('Free limit reached'),
          content: const Text('The free plan includes 5 accounts. Upgrade to Premium for unlimited accounts.'),
          actions: [
            TextButton(onPressed: () => Navigator.pop(context, false), child: const Text('Not now')),
            FilledButton(onPressed: () => Navigator.pop(context, true), child: const Text('Upgrade')),
          ],
        ),
      );
      if (upgrade ?? false) {
        store.setPremium(true);
        // shortcut: demo unlock only; replace with RevenueCat when billing ships.
      } else {
        return;
      }
    }
    if (!context.mounted) return;
    await showDialog<void>(
      context: context,
      builder: (_) => _AccountDialog(existing: existing),
    );
  }
}

class _AccountDialog extends StatefulWidget {
  const _AccountDialog({this.existing});

  final Account? existing;

  @override
  State<_AccountDialog> createState() => _AccountDialogState();
}

class _AccountDialogState extends State<_AccountDialog> {
  late final _name = TextEditingController(text: widget.existing?.name ?? '');
  String? _type;

  @override
  Widget build(BuildContext context) {
    final store = StoreScope.of(context);
    final types = AccountTypes.namesFor(store.country);
    // After a country switch an existing account's type may not be in the list;
    // include it so the dropdown doesn't assert.
    _type ??= widget.existing?.type ?? types.first;
    if (!types.contains(_type)) types.add(_type!);
    return AlertDialog(
      title: Text(widget.existing == null ? 'Add account' : 'Edit account'),
      content: Column(mainAxisSize: MainAxisSize.min, children: [
        TextField(
          controller: _name,
          autofocus: true,
          onChanged: (_) => setState(() {}),
          decoration: const InputDecoration(labelText: 'Name'),
        ),
        const SizedBox(height: 16),
        DropdownButtonFormField<String>(
          initialValue: _type,
          items: [for (final t in types) DropdownMenuItem(value: t, child: Text(t))],
          onChanged: (v) => setState(() => _type = v),
          decoration: const InputDecoration(labelText: 'Type'),
        ),
      ]),
      actions: [
        if (widget.existing != null)
          TextButton(
            onPressed: () {
              StoreScope.of(context).removeAccount(widget.existing!.id);
              Navigator.pop(context);
            },
            child: const Text('Delete', style: TextStyle(color: Colors.red)),
          ),
        TextButton(onPressed: () => Navigator.pop(context), child: const Text('Cancel')),
        FilledButton(
          onPressed: _name.text.trim().isEmpty
              ? null
              : () {
                  final store = StoreScope.of(context);
                  if (widget.existing == null) {
                    store.addAccount(name: _name.text.trim(), type: _type!);
                  } else {
                    store.updateAccount(widget.existing!, name: _name.text.trim(), type: _type!);
                  }
                  Navigator.pop(context);
                },
          child: const Text('Save'),
        ),
      ],
    );
  }
}
