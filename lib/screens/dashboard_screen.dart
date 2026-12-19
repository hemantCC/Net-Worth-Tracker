import 'package:flutter/material.dart';

import '../app.dart';
import '../calc.dart';
import 'update_screen.dart';
import 'line_chart.dart';

/// M2: Dashboard — net worth, month change, FI progress, history chart.
class DashboardScreen extends StatelessWidget {
  const DashboardScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final store = StoreScope.of(context);
    final scheme = Theme.of(context).colorScheme;
    final latest = store.latestMonth;
    final balances = latest == null ? <String, double>{} : store.snapshots[latest]!;
    final worth = netWorth(store.accounts, balances);
    final target = fireTarget(store.yearlyExpenses);
    final progress = fiProgress(worth, target);
    final series = netWorthSeries(store.accounts, store.snapshots);
    final change = series.length >= 2 ? series.last - series[series.length - 2] : null;
    final years = target > 0 ? yearsToTarget(series, target) : null;
    final suffix = store.currencyCode == 'CAD' ? ' CAD' : '';

    return Scaffold(
      appBar: AppBar(title: const Text('Net Worth')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Card(
            child: Padding(
              padding: const EdgeInsets.all(20),
              child: Column(children: [
                Text('Your net worth', style: TextStyle(color: scheme.primary)),
                const SizedBox(height: 8),
                Text(money(worth, suffix: suffix),
                    style: const TextStyle(fontSize: 36, fontWeight: FontWeight.bold)),
                if (change != null) ...[
                  const SizedBox(height: 8),
                  Row(mainAxisAlignment: MainAxisAlignment.center, children: [
                    Icon(change >= 0 ? Icons.trending_up : Icons.trending_down,
                        size: 18, color: change >= 0 ? Colors.green : Colors.red),
                    const SizedBox(width: 4),
                    Text('${change >= 0 ? '+' : ''}${money(change, suffix: suffix)} vs last month',
                        style: TextStyle(color: change >= 0 ? Colors.green : Colors.red)),
                  ]),
                ],
                if (worth == 0 && store.accounts.isEmpty)
                  const Padding(padding: EdgeInsets.only(top: 8),
                      child: Text('Add your accounts to begin', style: TextStyle(color: Colors.grey))),
              ]),
            ),
          ),
          const SizedBox(height: 12),
          if (target > 0)
            Card(
              child: Padding(
                padding: const EdgeInsets.all(20),
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [
                    Text('Financial independence', style: TextStyle(color: scheme.primary)),
                    Text('${(progress * 100).toStringAsFixed(0)}%',
                        style: const TextStyle(fontWeight: FontWeight.bold)),
                  ]),
                  const SizedBox(height: 12),
                  ClipRRect(
                    borderRadius: BorderRadius.circular(8),
                    child: LinearProgressIndicator(
                        value: progress, minHeight: 10, backgroundColor: Colors.white),
                  ),
                  const SizedBox(height: 12),
                  Text(
                    years == null
                        ? 'Target: ${money(target, suffix: suffix)} (25x yearly expenses)'
                        : 'At your current pace, about ${years.toStringAsFixed(1)} years to go 🎉',
                    style: TextStyle(color: Colors.grey[600], fontSize: 13),
                  ),
                ]),
              ),
            ),
          const SizedBox(height: 12),
          if (series.length >= 2) ...[
            Text('History', style: TextStyle(color: scheme.primary)),
            const SizedBox(height: 8),
            Card(
              child: Padding(
                  padding: const EdgeInsets.all(16), child: SizedBox(height: 160, child: NetWorthChart(series))),
            ),
          ],
        ],
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => Navigator.of(context).push(
            MaterialPageRoute(builder: (_) => const UpdateScreen())),
        icon: const Icon(Icons.edit_calendar_outlined),
        label: const Text('Monthly update'),
      ),
    );
  }
}
