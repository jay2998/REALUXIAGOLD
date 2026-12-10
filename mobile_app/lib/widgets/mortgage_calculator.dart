import 'dart:math' as math;
import 'package:flutter/material.dart';
import '../config.dart';
import '../theme.dart';

class MortgageCalculatorSheet extends StatefulWidget {
  final double? initialPrice;
  const MortgageCalculatorSheet({super.key, this.initialPrice});

  @override
  State<MortgageCalculatorSheet> createState() => _MortgageCalculatorSheetState();
}

class _MortgageCalculatorSheetState extends State<MortgageCalculatorSheet>
    with SingleTickerProviderStateMixin {
  late TabController _tabCtrl;

  // Mortgage state
  late double _price;
  double _downPaymentPercent = 20.0;
  double _tenureYears = 10.0;
  double _interestRate = 12.0;

  // Area converter state
  final _areaCtrl = TextEditingController(text: '1');
  String _fromUnit = 'Marla';

  @override
  void initState() {
    super.initState();
    _tabCtrl = TabController(length: 2, vsync: this);
    _price = widget.initialPrice ?? 25000000;
  }

  @override
  void dispose() {
    _tabCtrl.dispose();
    _areaCtrl.dispose();
    super.dispose();
  }

  // Mortgage calculations
  double get _downPaymentAmount => _price * (_downPaymentPercent / 100);
  double get _loanAmount => _price - _downPaymentAmount;

  double get _monthlyPayment {
    if (_loanAmount <= 0) return 0;
    final r = (_interestRate / 100) / 12; // monthly interest rate
    final n = _tenureYears * 12; // total payments
    if (r == 0) return _loanAmount / n;
    final monthly = _loanAmount * (r * math.pow(1 + r, n)) / (math.pow(1 + r, n) - 1);
    return monthly.isFinite ? monthly : 0;
  }

  // Area conversions (Standard Pakistani Real Estate: 1 Marla = 225 Sq. Ft., 1 Kanal = 20 Marla = 4500 Sq. Ft., 1 Sq. Yard = 9 Sq. Ft.)
  Map<String, String> get _areaConversions {
    final input = double.tryParse(_areaCtrl.text.trim()) ?? 0;
    double sqft = 0;
    switch (_fromUnit) {
      case 'Kanal':
        sqft = input * 4500;
        break;
      case 'Marla':
        sqft = input * 225;
        break;
      case 'Sq. Ft.':
        sqft = input;
        break;
      case 'Sq. Yards':
        sqft = input * 9;
        break;
    }

    final marla = sqft / 225;
    final kanal = sqft / 4500;
    final sqYards = sqft / 9;

    return {
      'Marla': marla.toStringAsFixed(2),
      'Kanal': kanal.toStringAsFixed(2),
      'Sq. Ft.': sqft.toStringAsFixed(0),
      'Sq. Yards': sqYards.toStringAsFixed(1),
    };
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      height: MediaQuery.of(context).size.height * 0.82,
      decoration: const BoxDecoration(
        color: AppColors.background,
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      child: Column(
        children: [
          // Drag handle
          const SizedBox(height: 10),
          Container(
            width: 40,
            height: 4,
            decoration: BoxDecoration(
              color: Colors.grey[300],
              borderRadius: BorderRadius.circular(2),
            ),
          ),
          const SizedBox(height: 12),

          // Header & Tabs
          TabBar(
            controller: _tabCtrl,
            labelColor: AppColors.goldDark,
            unselectedLabelColor: AppColors.textMuted,
            indicatorColor: AppColors.gold,
            labelStyle: const TextStyle(fontWeight: FontWeight.w800, fontSize: 14),
            tabs: const [
              Tab(text: 'Mortgage Calculator', icon: Icon(Icons.calculate_outlined)),
              Tab(text: 'Area Unit Converter', icon: Icon(Icons.straighten_outlined)),
            ],
          ),

          Expanded(
            child: TabBarView(
              controller: _tabCtrl,
              children: [
                _buildMortgageTab(),
                _buildAreaTab(),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildMortgageTab() {
    return ListView(
      padding: const EdgeInsets.all(20),
      children: [
        // Monthly payment summary card
        Container(
          padding: const EdgeInsets.all(20),
          decoration: BoxDecoration(
            gradient: const LinearGradient(
              colors: [AppColors.navy900, AppColors.navy800],
            ),
            borderRadius: BorderRadius.circular(20),
            boxShadow: [
              BoxShadow(
                color: AppColors.navy900.withValues(alpha: 0.2),
                blurRadius: 12,
                offset: const Offset(0, 4),
              ),
            ],
          ),
          child: Column(
            children: [
              const Text(
                'ESTIMATED MONTHLY INSTALLMENT',
                style: TextStyle(
                    color: AppColors.goldBright,
                    fontSize: 11,
                    fontWeight: FontWeight.w800,
                    letterSpacing: 0.8),
              ),
              const SizedBox(height: 8),
              Text(
                Site.formatPrice(_monthlyPayment),
                style: const TextStyle(
                  color: Colors.white,
                  fontSize: 26,
                  fontWeight: FontWeight.w900,
                ),
              ),
              const Text('/ month', style: TextStyle(color: Color(0xFFCBD5E1), fontSize: 12)),
              const SizedBox(height: 12),
              const Divider(color: Colors.white24),
              const SizedBox(height: 8),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  _summaryText('Down Payment', Site.formatPrice(_downPaymentAmount)),
                  _summaryText('Loan Amount', Site.formatPrice(_loanAmount)),
                ],
              ),
            ],
          ),
        ),
        const SizedBox(height: 24),

        // Controls
        _sliderLabel('Property Price', Site.formatPrice(_price)),
        Slider(
          value: _price.clamp(5000000, 200000000),
          min: 5000000,
          max: 200000000,
          divisions: 39,
          activeColor: AppColors.gold,
          inactiveColor: AppColors.borderLight,
          onChanged: (v) => setState(() => _price = v),
        ),

        const SizedBox(height: 14),
        _sliderLabel('Down Payment (${_downPaymentPercent.toInt()}%)', Site.formatPrice(_downPaymentAmount)),
        Slider(
          value: _downPaymentPercent,
          min: 10,
          max: 50,
          divisions: 8,
          activeColor: AppColors.gold,
          inactiveColor: AppColors.borderLight,
          onChanged: (v) => setState(() => _downPaymentPercent = v),
        ),

        const SizedBox(height: 14),
        _sliderLabel('Loan Tenure', '${_tenureYears.toInt()} Years'),
        Slider(
          value: _tenureYears,
          min: 1,
          max: 20,
          divisions: 19,
          activeColor: AppColors.navy800,
          inactiveColor: AppColors.borderLight,
          onChanged: (v) => setState(() => _tenureYears = v),
        ),

        const SizedBox(height: 14),
        _sliderLabel('Bank Markup Rate', '${_interestRate.toStringAsFixed(1)}% / year'),
        Slider(
          value: _interestRate,
          min: 5,
          max: 24,
          divisions: 38,
          activeColor: AppColors.teal,
          inactiveColor: AppColors.borderLight,
          onChanged: (v) => setState(() => _interestRate = v),
        ),
      ],
    );
  }

  Widget _buildAreaTab() {
    final conversions = _areaConversions;

    return ListView(
      padding: const EdgeInsets.all(20),
      children: [
        Card(
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Row(
              children: [
                Expanded(
                  child: TextField(
                    controller: _areaCtrl,
                    keyboardType: TextInputType.number,
                    decoration: const InputDecoration(
                      labelText: 'Area Size',
                      hintText: 'e.g. 5 or 10',
                    ),
                    onChanged: (_) => setState(() {}),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: DropdownButtonFormField<String>(
                    initialValue: _fromUnit,
                    decoration: const InputDecoration(labelText: 'From Unit'),
                    items: const [
                      DropdownMenuItem(value: 'Marla', child: Text('Marla')),
                      DropdownMenuItem(value: 'Kanal', child: Text('Kanal')),
                      DropdownMenuItem(value: 'Sq. Ft.', child: Text('Sq. Ft.')),
                      DropdownMenuItem(value: 'Sq. Yards', child: Text('Sq. Yards')),
                    ],
                    onChanged: (v) => setState(() => _fromUnit = v ?? 'Marla'),
                  ),
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 20),

        const Text(
          'Converted Pakistani Land Units:',
          style: TextStyle(fontWeight: FontWeight.w800, fontSize: 15),
        ),
        const SizedBox(height: 12),

        ...conversions.entries.map((e) => Card(
              margin: const EdgeInsets.only(bottom: 10),
              child: ListTile(
                leading: CircleAvatar(
                  backgroundColor: AppColors.navy800,
                  child: Icon(
                    e.key == 'Kanal'
                        ? Icons.landscape_outlined
                        : e.key == 'Marla'
                            ? Icons.home_work_outlined
                            : Icons.straighten,
                    color: AppColors.gold,
                    size: 20,
                  ),
                ),
                title: Text(e.value, style: const TextStyle(fontWeight: FontWeight.w900, fontSize: 18)),
                trailing: Text(e.key, style: const TextStyle(fontWeight: FontWeight.w700, color: AppColors.goldDark)),
              ),
            )),
      ],
    );
  }

  Widget _sliderLabel(String title, String value) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Text(title, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 13)),
        Text(value, style: const TextStyle(fontWeight: FontWeight.w900, color: AppColors.goldDark, fontSize: 13.5)),
      ],
    );
  }

  Widget _summaryText(String label, String value) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(label, style: const TextStyle(color: Color(0xFFCBD5E1), fontSize: 11)),
        const SizedBox(height: 2),
        Text(value, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w800, fontSize: 14)),
      ],
    );
  }
}
