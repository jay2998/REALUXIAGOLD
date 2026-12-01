class City {
  final String id;
  final String name;
  final int sortOrder;

  const City({required this.id, required this.name, this.sortOrder = 0});

  factory City.fromJson(Map<String, dynamic> json) => City(
        id: json['id']?.toString() ?? '',
        name: json['name']?.toString() ?? '',
        sortOrder: (json['sortOrder'] as num?)?.toInt() ?? 0,
      );
}
