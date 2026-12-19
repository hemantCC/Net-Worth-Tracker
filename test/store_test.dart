import 'package:flutter_test/flutter_test.dart';
import 'package:research/models.dart';
import 'package:research/store.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  setUp(() async {
    TestWidgetsFlutterBinding.ensureInitialized();
    SharedPreferences.setMockInitialValues({});
  });

  test('state survives save -> load round-trip', () async {
    final store = AppStore()..setup(country: Country.ca, yearlyExpenses: 40000);
    final a = store.addAccount(name: 'TFSA', type: 'TFSA');
    store.saveMonth('2026-11', {a.id: 1234.5});
    store.setPremium(true);
    await store.flush();

    final prefs = await SharedPreferences.getInstance();
    final restored = AppStore.load(prefs.getString(AppStore.storageKey));

    expect(restored.configured, isTrue);
    expect(restored.country, Country.ca);
    expect(restored.currencyCode, 'CAD');
    expect(restored.yearlyExpenses, 40000);
    expect(restored.premium, isTrue);
    expect(restored.accounts.single.name, 'TFSA');
    expect(restored.snapshots['2026-11']![restored.accounts.single.id], 1234.5);
  });

  test('corrupt saved state starts fresh instead of crashing', () {
    final store = AppStore.load('not json at all');
    expect(store.configured, isFalse);
    expect(store.accounts, isEmpty);
  });

  test('missing saved state starts fresh', () {
    final store = AppStore.load(null);
    expect(store.configured, isFalse);
  });
}
