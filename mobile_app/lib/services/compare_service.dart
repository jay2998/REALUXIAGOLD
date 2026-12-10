import 'package:flutter/foundation.dart';
import '../models/property.dart';

class CompareService extends ChangeNotifier {
  static final CompareService instance = CompareService._();
  CompareService._();

  final List<Property> _compareList = [];

  List<Property> get compareList => List.unmodifiable(_compareList);
  bool get canAddMore => _compareList.length < 3;

  bool isComparing(String propertyId) {
    return _compareList.any((p) => p.id == propertyId);
  }

  bool toggleCompare(Property property) {
    final idx = _compareList.indexWhere((p) => p.id == property.id);
    if (idx >= 0) {
      _compareList.removeAt(idx);
      notifyListeners();
      return false;
    } else {
      if (_compareList.length >= 3) {
        return false; // Max limit reached
      }
      _compareList.add(property);
      notifyListeners();
      return true;
    }
  }

  void remove(String propertyId) {
    _compareList.removeWhere((p) => p.id == propertyId);
    notifyListeners();
  }

  void clear() {
    _compareList.clear();
    notifyListeners();
  }
}
