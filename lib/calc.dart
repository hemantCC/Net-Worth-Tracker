/// All finance calculations. Pure functions so they are trivially testable.
/// Wrong numbers destroy trust in a finance app — every function has tests.
library;

import 'models.dart';

/// Net worth = assets minus debts. Balance values are always positive numbers.
double netWorth(Iterable<Account> accounts, Map<String, double> balances) =>
    accounts.fold(0.0, (sum, a) => sum + (balances[a.id] ?? 0) * (a.isDebt ? -1 : 1));

/// FIRE target: yearly expenses / 4% rule = 25x expenses.
double fireTarget(double yearlyExpenses) => yearlyExpenses * 25;

/// Progress toward financial independence, 0..1 (clamped).
double fiProgress(double netWorthValue, double target) =>
    target <= 0 ? 0 : (netWorthValue / target).clamp(0.0, 1.0);

/// Net worth series, ordered oldest -> newest month ('YYYY-MM' keys).
List<double> netWorthSeries(Iterable<Account> accounts, Map<String, Map<String, double>> snapshots) {
  final months = snapshots.keys.toList()..sort();
  return [for (final m in months) netWorth(accounts, snapshots[m]!)];
}

/// Years to reach [target], assuming growth continues at the average
/// monthly change seen in [series]. Returns null when it can't be computed
/// (no history, flat history, or moving away from the target).
double? yearsToTarget(List<double> series, double target) {
  if (series.length < 2) return null;
  final monthlyGrowth = (series.last - series.first) / (series.length - 1);
  final remaining = target - series.last;
  if (monthlyGrowth <= 0 || remaining <= 0) return null;
  return remaining / monthlyGrowth / 12;
}

/// shortcut: no currency formatting package; manual thousands separator is enough for now.
String money(double v, {String suffix = ''}) {
  final neg = v < 0;
  final s = v.abs().toStringAsFixed(2);
  final whole = s.split('.')[0];
  final grouped = StringBuffer();
  for (var i = 0; i < whole.length; i++) {
    final posFromEnd = whole.length - i;
    grouped.write(whole[i]);
    if (posFromEnd > 1 && (posFromEnd - 1) % 3 == 0) grouped.write(',');
  }
  return '${neg ? '-' : ''}\$$grouped.${s.split('.')[1]}$suffix';
}

/// Parses user money input: ignores commas and stray '$', treats blank as 0.
/// Without this, "12,000" would parse as null and silently save as 0.
double parseMoney(String? text) {
  final cleaned = (text ?? '').replaceAll(RegExp(r'[,$\s]'), '');
  return double.tryParse(cleaned) ?? 0;
}
