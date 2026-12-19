import 'package:flutter_test/flutter_test.dart';
import 'package:research/calc.dart';
import 'package:research/models.dart';

Account acct(String id, String type) => Account(id: id, name: id, type: type);

void main() {
  group('netWorth', () {
    test('assets minus debts', () {
      final accounts = [acct('a', 'Checking'), acct('m', 'Mortgage'), acct('r', 'TFSA')];
      final balances = {'a': 1000.0, 'm': 400.0, 'r': 9000.0};
      expect(netWorth(accounts, balances), 9600.0);
    });

    test('missing balance counts as zero', () {
      expect(netWorth([acct('a', 'Checking')], {}), 0);
    });
  });

  group('fireTarget (4% rule)', () {
    test('25x yearly expenses', () => expect(fireTarget(40000), 1000000));
    test('zero expenses', () => expect(fireTarget(0), 0));
  });

  group('fiProgress', () {
    test('halfway', () => expect(fiProgress(500000, 1000000), 0.5));
    test('clamped above 1 and below 0', () {
      expect(fiProgress(2000000, 1000000), 1);
      expect(fiProgress(-50, 100000), 0);
    });
    test('zero target never divides', () => expect(fiProgress(100, 0), 0));
  });

  group('netWorthSeries', () {
    test('ordered oldest to newest', () {
      final accounts = [acct('a', 'Checking')];
      final snapshots = {
        '2026-01': {'a': 100.0},
        '2025-12': {'a': 50.0},
        '2026-02': {'a': 200.0},
      };
      expect(netWorthSeries(accounts, snapshots), [50, 100, 200]);
    });

    test('debt subtracts', () {
      final accounts = [acct('m', 'Mortgage')];
      final snapshots = {'2026-01': {'m': 300.0}};
      expect(netWorthSeries(accounts, snapshots), [-300]);
    });
  });

  group('yearsToTarget', () {
    test('linear growth', () {
      // 12 months growing 1000/month: needs 13k more at the end -> ~1.08 years.
      expect(yearsToTarget(List.generate(13, (i) => i * 1000.0), 25000), closeTo(13 / 12, 0.001));
    });
    test('already reached -> null', () => expect(yearsToTarget([100, 200], 50), isNull));
    test('flat history -> null', () => expect(yearsToTarget([100, 100], 500), isNull));
    test('declining -> null', () => expect(yearsToTarget([200, 100], 500), isNull));
    test('one point -> null', () => expect(yearsToTarget([100], 500), isNull));
  });

  group('money', () {
    test('thousands separators', () => expect(money(1234567.89), r'$1,234,567.89'));
    test('negative', () => expect(money(-42.5), '-\$42.50'));
    test('currency suffix', () => expect(money(10, suffix: ' CAD'), r'$10.00 CAD'));
  });

  group('parseMoney', () {
    test('plain number', () => expect(parseMoney('40000'), 40000));
    test('commas and currency signs', () => expect(parseMoney('\$12,340.50'), 12340.5));
    test('blank or garbage gives 0', () {
      expect(parseMoney(''), 0);
      expect(parseMoney(null), 0);
      expect(parseMoney('abc'), 0);
    });
  });
}
