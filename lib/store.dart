/// Single source of truth for app state.
/// Persisted as JSON in shared_preferences (data stays on the device).
/// shortcut: JSON blob, not a database; swap load/save for Drift (SQLite)
/// later — nothing else in the app touches storage.
library;

import 'dart:convert';
import 'dart:math';

import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'models.dart';

class AppStore extends ChangeNotifier {
  static const storageKey = 'networth_state_v1';

  Country country = Country.us;
  String currencyCode = 'USD';
  double yearlyExpenses = 0;
  bool premium = false;
  bool get configured => _configured;
  bool _configured = false;

  final List<Account> accounts = [];

  /// month 'YYYY-MM' -> accountId -> balance (positive numbers).
  final Map<String, Map<String, double>> snapshots = {};

  static const freeAccountLimit = 5;

  void setup({required Country country, double yearlyExpenses = 0}) {
    this.country = country;
    currencyCode = country == Country.us ? 'USD' : 'CAD';
    this.yearlyExpenses = yearlyExpenses;
    _configured = true;
    notifyListeners();
  }

  bool get canAddAccount => premium || accounts.length < freeAccountLimit;

  Account addAccount({required String name, required String type}) {
    final a = Account(id: _newId(), name: name, type: type);
    accounts.add(a);
    notifyListeners();
    return a;
  }

  void updateAccount(Account a, {required String name, required String type}) {
    a.name = name;
    a.type = type;
    notifyListeners();
  }

  void removeAccount(String id) {
    accounts.removeWhere((a) => a.id == id);
    for (final b in snapshots.values) {
      b.remove(id);
    }
    notifyListeners();
  }

  /// Balance the user last saved for [accountId], or 0.
  double lastBalance(String accountId) {
    final months = snapshots.keys.toList()..sort();
    for (final m in months.reversed) {
      final b = snapshots[m]![accountId];
      if (b != null) return b;
    }
    return 0;
  }

  /// Save a month's balances. Deletes the month if all values are unchanged
  /// is not handled — a month is always overwritten.
  void saveMonth(String month, Map<String, double> balances) {
    snapshots[month] = balances;
    notifyListeners();
  }

  /// Latest month, or null when no snapshot exists yet.
  String? get latestMonth => (snapshots.keys.toList()..sort()).lastOrNull;

  String sampleMonthsAgo(int months) {
    final now = DateTime.now();
    final d = DateTime(now.year, now.month - months);
    return '${d.year}-${d.month.toString().padLeft(2, '0')}';
  }

  void setPremium(bool value) {
    premium = value;
    notifyListeners();
  }

  final _rnd = Random();
  // 1 << 32 breaks on web (JS ints wrap), which crashed every "add".
  String _newId() => _rnd.nextInt(1 << 30).toRadixString(36) + _rnd.nextInt(1 << 30).toRadixString(36);

  /// Auto-persist after every state change.
  @override
  void notifyListeners() {
    super.notifyListeners();
    _saveFuture = _save();
  }

  Future<void>? _saveFuture;

  /// Awaits the last pending auto-save (used by tests).
  Future<void> flush() async => _saveFuture;

  Future<void> _save() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(storageKey, jsonEncode({
        'country': country.name,
        'expenses': yearlyExpenses,
        'premium': premium,
        'accounts': [for (final a in accounts) {'id': a.id, 'name': a.name, 'type': a.type}],
        'snapshots': snapshots,
      }));
    } catch (_) {
      // Persistence failing must never crash the app; worst case is the old
      // pre-database behaviour (data lost on restart).
    }
  }

  /// Restores a store from [json]; returns a fresh store when null/corrupt.
  static AppStore load(String? json) {
    final store = AppStore();
    if (json == null) return store;
    try {
      final data = jsonDecode(json) as Map<String, dynamic>;
      final loaded = Country.values.firstWhere(
        (c) => c.name == data['country'],
        orElse: () => Country.us,
      );
      store.country = loaded;
      store.currencyCode = loaded == Country.us ? 'USD' : 'CAD';
      store.yearlyExpenses = (data['expenses'] as num?)?.toDouble() ?? 0;
      store.premium = data['premium'] as bool? ?? false;
      store._configured = true;
      for (final a in (data['accounts'] as List? ?? [])) {
        store.accounts.add(Account(id: a['id'], name: a['name'], type: a['type']));
      }
      (data['snapshots'] as Map<String, dynamic>? ?? {}).forEach((month, balances) {
        store.snapshots[month] = (balances as Map<String, dynamic>).map(
          (k, v) => MapEntry(k, (v as num).toDouble()),
        );
      });
    } catch (_) {
      // Corrupt state: start fresh rather than crash.
      return AppStore();
    }
    return store;
  }
}

extension<T> on List<T> {
  T? get lastOrNull => isEmpty ? null : last;
}
