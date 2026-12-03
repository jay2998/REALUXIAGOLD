class PropertyImage {
  final String url;
  const PropertyImage({required this.url});

  factory PropertyImage.fromJson(Map<String, dynamic> json) =>
      PropertyImage(url: json['url']?.toString() ?? '');
}

class PropertyAgent {
  final String id;
  final String name;
  final String? phone;
  final bool isVerified;

  const PropertyAgent({
    required this.id,
    required this.name,
    this.phone,
    this.isVerified = false,
  });

  factory PropertyAgent.fromJson(Map<String, dynamic> json) => PropertyAgent(
        id: json['id']?.toString() ?? '',
        name: json['name']?.toString() ?? 'Realuxia Team',
        phone: json['phone']?.toString(),
        isVerified: json['isVerified'] == true,
      );
}

class Property {
  final String id;
  final String title;
  final String type; // 'SALE' | 'RENT'
  final String category; // 'HOUSE' | 'APARTMENT'
  final double price;
  final String city;
  final String location;
  final String? address;
  final int beds;
  final int baths;
  final String? size;
  final String? description;
  final String status;
  final bool isFeatured;
  final List<String> amenities;
  final String? videoUrl;
  final List<PropertyImage> images;
  final PropertyAgent? agent;
  final String? createdAt;

  const Property({
    required this.id,
    required this.title,
    required this.type,
    required this.category,
    required this.price,
    required this.city,
    required this.location,
    this.address,
    this.beds = 0,
    this.baths = 0,
    this.size,
    this.description,
    this.status = 'AVAILABLE',
    this.isFeatured = false,
    this.amenities = const [],
    this.videoUrl,
    this.images = const [],
    this.agent,
    this.createdAt,
  });

  factory Property.fromJson(Map<String, dynamic> json) {
    final rawImages = json['images'];
    final images = rawImages is List
        ? rawImages
            .map((i) => PropertyImage.fromJson(Map<String, dynamic>.from(i as Map)))
            .where((i) => i.url.isNotEmpty)
            .toList()
        : <PropertyImage>[];

    final rawAmenities = json['amenities'];
    final amenities = rawAmenities is List
        ? rawAmenities.map((a) => a.toString()).toList()
        : <String>[];

    return Property(
      id: json['id']?.toString() ?? '',
      title: json['title']?.toString() ?? '',
      type: (json['type']?.toString() ?? 'SALE').toUpperCase(),
      category: (json['category']?.toString() ?? 'HOUSE').toUpperCase(),
      price: (json['price'] as num?)?.toDouble() ?? 0,
      city: json['city']?.toString() ?? '',
      location: json['location']?.toString() ?? '',
      address: json['address']?.toString(),
      beds: (json['beds'] as num?)?.toInt() ?? 0,
      baths: (json['baths'] as num?)?.toInt() ?? 0,
      size: json['size']?.toString(),
      description: json['description']?.toString(),
      status: json['status']?.toString() ?? 'AVAILABLE',
      isFeatured: json['isFeatured'] == true,
      amenities: amenities,
      videoUrl: json['videoUrl']?.toString(),
      images: images,
      agent: json['agent'] is Map
          ? PropertyAgent.fromJson(Map<String, dynamic>.from(json['agent'] as Map))
          : null,
      createdAt: json['createdAt']?.toString(),
    );
  }

  bool get isSale => type == 'SALE';
  bool get isHouse => category == 'HOUSE';

  String get categoryLabel => switch (category) {
        'HOUSE' => 'House',
        'APARTMENT' => 'Apartment',
        'PLOT' => 'Plot',
        'COMMERCIAL' => 'Commercial',
        _ => category,
      };

  static bool isVideoUrl(String? url) =>
      url != null && RegExp(r'\.(mp4|mov|webm|m4v)(\?|#|$)', caseSensitive: false).hasMatch(url);

  List<String> get photoUrls =>
      images.map((i) => i.url).where((u) => !isVideoUrl(u)).toList();

  List<String> get videoUrls => [
        if (videoUrl != null && videoUrl!.isNotEmpty) videoUrl!,
        ...images.map((i) => i.url).where(isVideoUrl),
      ];

  String get fallbackImage =>
      'https://res.cloudinary.com/dzzfzwqsb/image/upload/v1796110550/realuxia_properties/jw1cwgrtxo1vi9hwofn5.jpg';
}
