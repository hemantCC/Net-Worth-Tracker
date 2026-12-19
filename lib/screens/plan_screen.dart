import 'package:flutter/material.dart';

import '../app.dart';
import '../calc.dart';

/// M3: retirement calculator — 4% rule target and years to get there.
class PlanScreen extends StatelessWidget {
  const PlanScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final store = StoreScope.of(context);
    final scheme = Theme.of(context).colorScheme;
    final suffix = store.currencyCode == 'CAD' ? ' CAD' : '';
    final target = fireTarget(store.yearlyExpenses);
    final worth = netWorth(store.accounts, store.snapshots[store.latestMonth] ?? {});
    final series = netWorthSeries(store.accounts, store.snapshots);
    final years = yearsToTarget(series, target);
    final progress = fiProgress(worth, target);

    return Scaffold(
      appBar: AppBar(title: const Text('Retirement Plan')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Card(
            child: Padding(
              padding: const EdgeInsets.all(20),
              child: Column(children: [
                Text('To retire you need', style: TextStyle(color: scheme.primary)),
                const SizedBox(height: 8),
                Text(target == 0 ? '—' : money(target, suffix: suffix),
                    style: const TextStyle(fontSize: 32, fontWeight: FontWeight.bold)),
                const SizedBox(height: 8),
                Text(target == 0
                    ? 'Set your yearly expenses first (Settings)'
                    : '25 × yearly expenses (the 4% rule)',
                    style: TextStyle(fontSize: 13, color: Colors.grey[600])),
              ]),
            ),
          ),
          const SizedBox(height: 12),
          Card(
            child: Padding(
              padding: const EdgeInsets.all(20),
              child: Column(children: [
                Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [
                  Text('You\'re ${target == 0 ? '—' : '${(progress * 100).toStringAsFixed(0)}%'} there'),
                ]),
                const SizedBox(height: 12),
                ClipRRect(
                  borderRadius: BorderRadius.circular(8),
                  child: LinearProgressIndicator(
                      value: target == 0 ? 0 : progress, minHeight: 10, backgroundColor: Colors.white),
                ),
                const SizedBox(height: 12),
                Text(
                  years == null
                      ? 'Record a few monthly updates and your pace will appear here.'
                      : 'At your current pace, you could retire in about ${years.toStringAsFixed(1)} years.',
                  style: TextStyle(fontSize: 13, color: Colors.grey[600])),
              ]),
            ),
          ),
          const SizedBox(height: 12),
          Center(
            child: Text(
              'For education only, not financial advice.',
              style: TextStyle(fontSize: 12, color: Colors.grey[500]),
            ),
          ),
        ],
      ),
    );
  }
}
