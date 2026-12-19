import 'package:flutter/material.dart';

import '../app.dart';
import '../calc.dart';
import '../models.dart';

/// M1: one-time setup — country, currency, optional yearly expenses.
class SetupScreen extends StatefulWidget {
  const SetupScreen({super.key});

  @override
  State<SetupScreen> createState() => _SetupScreenState();
}

class _SetupScreenState extends State<SetupScreen> {
  Country? _country;
  final _expenses = TextEditingController();

  @override
  Widget build(BuildContext context) {
    final scheme = Theme.of(context).colorScheme;
    return Scaffold(
      body: SafeArea(
        child: ListView(
          padding: const EdgeInsets.all(24),
          children: [
            const SizedBox(height: 32),
            Icon(Icons.savings_outlined, size: 64, color: scheme.primary),
            const SizedBox(height: 16),
            Text('Welcome', textAlign: TextAlign.center,
                style: Theme.of(context).textTheme.headlineMedium?.copyWith(fontWeight: FontWeight.w600)),
            const SizedBox(height: 8),
            Text('Track your net worth in 2 minutes a month.\nYour data never leaves your phone.',
                textAlign: TextAlign.center, style: TextStyle(color: Colors.grey[600])),
            const SizedBox(height: 32),
            const Text('Where do you live?'),
            const SizedBox(height: 8),
            Row(children: [
              Expanded(child: _countryCard('🇺🇸', 'United States', 'USD', Country.us)),
              const SizedBox(width: 12),
              Expanded(child: _countryCard('🇨🇦', 'Canada', 'CAD', Country.ca)),
            ]),
            const SizedBox(height: 24),
            const Text('Yearly expenses (optional)'),
            const SizedBox(height: 8),
            TextField(
              controller: _expenses,
              keyboardType: TextInputType.number,
              decoration: const InputDecoration(hintText: 'e.g. 40000'),
            ),
            const SizedBox(height: 32),
            FilledButton(
              onPressed: _country == null ? null : _start,
              child: const Text('Get started'),
            ),
            const SizedBox(height: 32),
            Text(
              'For education only, not financial advice.',
              textAlign: TextAlign.center,
              style: TextStyle(fontSize: 12, color: Colors.grey[500]),
            ),
          ],
        ),
      ),
    );
  }

  Widget _countryCard(String flag, String name, String currency, Country country) {
    final selected = _country == country;
    final scheme = Theme.of(context).colorScheme;
    return ChoiceChip(
      selected: selected,
      onSelected: (_) => setState(() => _country = country),
      label: Padding(padding: const EdgeInsets.symmetric(vertical: 8), child: Column(children: [
        Text(flag, style: const TextStyle(fontSize: 28)),
        const SizedBox(height: 4),
        Text(name, style: const TextStyle(fontSize: 13)),
        Text(currency, style: TextStyle(fontSize: 12, color: Colors.grey[600])),
      ])),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      backgroundColor: Colors.white,
      selectedColor: const Color(0xFFD6EBFC),
      labelStyle: TextStyle(color: scheme.primary, fontWeight: FontWeight.w600),
      showCheckmark: false,
    );
  }

  void _start() {
    final expenses = parseMoney(_expenses.text);
    StoreScope.of(context).setup(country: _country!, yearlyExpenses: expenses);
  }
}
