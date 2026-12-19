/// Data models. Kept plain so any storage backend (Drift later) can map them.
library;

enum Country { us, ca }

class Account {
  Account({required this.id, required this.name, required this.type});

  final String id;
  String name;
  String type; // one of AccountTypes.namesFor(country)

  bool get isDebt => AccountTypes.debts.contains(type);
}

/// Ready-made account types per country. Debts are shared by both.
class AccountTypes {
  static const usAssets = [
    'Checking', 'Savings', 'Brokerage', '401(k)', 'IRA', 'Roth IRA', 'HSA', 'Home', 'Vehicle', 'Other asset',
  ];
  static const caAssets = [
    'Checking', 'Savings', 'GIC', 'RRSP', 'TFSA', 'FHSA', 'Home', 'Vehicle', 'Other asset',
  ];
  static const debts = [
    'Credit card', 'Mortgage', 'Student loan', 'Car loan', 'Line of credit', 'Other debt',
  ];

  static List<String> namesFor(Country c) => [...(c == Country.us ? usAssets : caAssets), ...debts];
}
