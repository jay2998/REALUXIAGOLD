import 'dart:convert';
import 'dart:io';
import 'package:http/http.dart' as http;
import 'package:http_parser/http_parser.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../models/property.dart';

/// Thin wrapper around the REALUXIA GOLD REST API.
class Api {
  static const String baseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'https://realuxiagold.onrender.com/api',
  );

  static String? _token;
  static Map<String, dynamic>? _user;

  static String? get token => _token;
  static Map<String, dynamic>? get user => _user;
  static bool get isLoggedIn => _token != null;
  static bool get isAdmin =>
      (_user?['role']?.toString().toUpperCase() ?? '') == 'ADMIN';

  static bool _tokenExpired(String token) {
    try {
      final parts = token.split('.');
      if (parts.length != 3) return false;
      final payload = jsonDecode(
          utf8.decode(base64Url.decode(base64Url.normalize(parts[1]))));
      final exp = payload is Map ? payload['exp'] : null;
      if (exp is! num) return false;
      return DateTime.now().millisecondsSinceEpoch >= exp * 1000;
    } catch (_) {
      return false;
    }
  }

  static Future<void> init() async {
    final prefs = await SharedPreferences.getInstance();
    _token = prefs.getString('auth_token');
    if (_token != null && _tokenExpired(_token!)) {
      await clearSession();
      return;
    }
    final raw = prefs.getString('auth_user');
    if (raw != null) {
      try {
        _user = jsonDecode(raw) as Map<String, dynamic>;
      } catch (_) {}
    }
  }

  static Future<void> saveSession(Map<String, dynamic> data) async {
    _token = data['accessToken']?.toString();
    _user = data['user'] is Map
        ? Map<String, dynamic>.from(data['user'] as Map)
        : null;
    final prefs = await SharedPreferences.getInstance();
    if (_token != null) await prefs.setString('auth_token', _token!);
    if (_user != null) await prefs.setString('auth_user', jsonEncode(_user));
  }

  static Future<void> clearSession() async {
    _token = null;
    _user = null;
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove('auth_token');
    await prefs.remove('auth_user');
  }

  static Map<String, String> get _headers => {
        'Content-Type': 'application/json',
        if (_token != null) 'Authorization': 'Bearer $_token',
      };

  static Uri _uri(String path, [Map<String, String>? query]) =>
      Uri.parse('$baseUrl$path').replace(queryParameters: query);

  static Future<http.Response> _request(
    Future<http.Response> Function() send, {
    bool mutating = false,
  }) async {
    const attempts = 3;
    for (var i = 0; i < attempts; i++) {
      try {
        final res = await send().timeout(const Duration(seconds: 60));
        final retryable = res.statusCode >= 500 && res.statusCode <= 504;
        final skip = mutating && res.statusCode == 500;
        if (!retryable || skip || i == attempts - 1) return res;
      } catch (_) {
        if (i == attempts - 1) rethrow;
      }
      await Future<void>.delayed(Duration(seconds: 2 + i * 3));
    }
    throw ApiException('Server unreachable. Please try again.');
  }

  static Future<List<Property>> searchProperties({
    String? city,
    String? category,
    String? type,
    String? q,
    int? minPrice,
    int? maxPrice,
    int? beds,
    int? baths,
    int limit = 50,
  }) async {
    final query = <String, String>{'limit': '$limit'};
    if (city != null && city.isNotEmpty) query['city'] = city;
    if (category != null && category.isNotEmpty) query['category'] = category;
    if (type != null && type.isNotEmpty && type != 'all') query['type'] = type;
    if (q != null && q.isNotEmpty) query['q'] = q;
    if (minPrice != null) query['minPrice'] = '$minPrice';
    if (maxPrice != null) query['maxPrice'] = '$maxPrice';
    if (beds != null && beds > 0) query['beds'] = '$beds';
    if (baths != null && baths > 0) query['baths'] = '$baths';

    final res = await _request(
        () => http.get(_uri('/properties', query), headers: _headers));
    if (res.statusCode != 200) {
      throw ApiException('Failed to load properties (${res.statusCode})');
    }
    final data = jsonDecode(res.body);
    final list =
        data is List ? data : (data['properties'] ?? data['data'] ?? []);
    return (list as List)
        .map((e) => Property.fromJson(Map<String, dynamic>.from(e as Map)))
        .toList();
  }

  static Future<Property> getProperty(String id) async {
    final res = await _request(
        () => http.get(_uri('/properties/$id'), headers: _headers));
    if (res.statusCode != 200) {
      throw ApiException('Property not found (${res.statusCode})');
    }
    return Property.fromJson(
        Map<String, dynamic>.from(jsonDecode(res.body) as Map));
  }

  // ---------------- Support & Direct Chat ----------------

  /// Create a new 1-to-1 support chat thread with the admin team.
  static Future<Map<String, dynamic>> sendSupportMessage({
    String? name,
    String? contact,
    required String message,
  }) async {
    final res = await _request(
      () => http.post(
        _uri('/support'),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({
          if (name != null && name.isNotEmpty) 'name': name,
          if (contact != null && contact.isNotEmpty) 'contact': contact,
          'message': message,
        }),
      ),
      mutating: true,
    );
    final data = jsonDecode(res.body);
    if (res.statusCode != 201) {
      throw ApiException(
          data['message']?.toString() ?? 'Failed to send (${res.statusCode})');
    }
    return Map<String, dynamic>.from(data as Map);
  }

  /// Get the full 1-to-1 conversation history for a support thread.
  static Future<Map<String, dynamic>> getSupportThread(String threadId) async {
    final res = await _request(
        () => http.get(_uri('/support/$threadId'), headers: _headers));
    if (res.statusCode != 200) {
      throw ApiException('Failed to load chat (${res.statusCode})');
    }
    return Map<String, dynamic>.from(jsonDecode(res.body) as Map);
  }

  /// Send a follow-up reply in an active chat thread.
  static Future<Map<String, dynamic>> sendSupportReply(
      String threadId, String text) async {
    final res = await _request(
      () => http.post(
        _uri('/support/$threadId/reply'),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({'text': text}),
      ),
      mutating: true,
    );
    final data = jsonDecode(res.body);
    if (res.statusCode != 200) {
      throw ApiException(data['message']?.toString() ??
          'Failed to send reply (${res.statusCode})');
    }
    return Map<String, dynamic>.from(data as Map);
  }

  // ---------------- Cities ----------------

  static List<String>? _cachedCities;

  static Future<List<String>> getCities({List<String>? fallback}) async {
    if (_cachedCities != null) return _cachedCities!;
    try {
      final res =
          await _request(() => http.get(_uri('/cities'), headers: _headers));
      if (res.statusCode == 200) {
        final list = jsonDecode(res.body) as List;
        final names = list
            .map((e) => (e as Map)['name']?.toString() ?? '')
            .where((n) => n.isNotEmpty)
            .toList();
        if (names.isNotEmpty) {
          _cachedCities = names;
          return names;
        }
      }
    } catch (_) {}
    return fallback ?? const [];
  }

  // ---------------- Auth ----------------

  static Future<Map<String, dynamic>> login(
      String email, String password) async {
    final res = await _request(
      () => http.post(
        _uri('/auth/login'),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({'email': email, 'password': password}),
      ),
      mutating: true,
    );
    final data = jsonDecode(res.body);
    if (res.statusCode != 200) {
      throw ApiException(
          data['message']?.toString() ?? 'Login failed (${res.statusCode})');
    }
    await saveSession(Map<String, dynamic>.from(data));
    return Map<String, dynamic>.from(data);
  }

  // ---------------- Admin: properties ----------------

  static Future<List<Property>> adminListProperties() async {
    final res = await _request(
        () => http.get(_uri('/properties?limit=200'), headers: _headers));
    if (res.statusCode != 200)
      throw ApiException('Failed to load (${res.statusCode})');
    final data = jsonDecode(res.body);
    final list =
        data is List ? data : (data['properties'] ?? data['data'] ?? []);
    return (list as List)
        .map((e) => Property.fromJson(Map<String, dynamic>.from(e as Map)))
        .toList();
  }

  static Future<Property> createProperty({
    required Map<String, String> fields,
    required List<File> images,
    File? video,
  }) async {
    final request = http.MultipartRequest('POST', _uri('/properties'));
    if (_token != null) request.headers['Authorization'] = 'Bearer $_token';
    fields.forEach((k, v) => request.fields[k] = v);
    for (final img in images) {
      request.files.add(await http.MultipartFile.fromPath('images', img.path));
    }
    if (video != null) {
      final ext = video.path.split('.').last.toLowerCase();
      request.files.add(await http.MultipartFile.fromPath(
        'video',
        video.path,
        contentType: MediaType('video', ext == 'mov' ? 'quicktime' : ext),
      ));
    }
    final streamed = await request.send().timeout(const Duration(minutes: 3));
    final res = await http.Response.fromStream(streamed);
    final data = jsonDecode(res.body);
    if (res.statusCode != 201 && res.statusCode != 200) {
      throw ApiException(
          data['message']?.toString() ?? 'Create failed (${res.statusCode})');
    }
    return Property.fromJson(Map<String, dynamic>.from(data as Map));
  }

  static Future<Property> updateProperty(
    String id, {
    required Map<String, String> fields,
    required List<File> images,
    File? video,
    bool removeVideo = false,
  }) async {
    final request = http.MultipartRequest('PUT', _uri('/properties/$id'));
    if (_token != null) request.headers['Authorization'] = 'Bearer $_token';
    fields.forEach((k, v) => request.fields[k] = v);
    if (removeVideo) request.fields['videoUrl'] = '';
    for (final img in images) {
      request.files.add(await http.MultipartFile.fromPath('images', img.path));
    }
    if (video != null) {
      final ext = video.path.split('.').last.toLowerCase();
      request.files.add(await http.MultipartFile.fromPath(
        'video',
        video.path,
        contentType: MediaType('video', ext == 'mov' ? 'quicktime' : ext),
      ));
    }
    final streamed = await request.send().timeout(const Duration(minutes: 3));
    final res = await http.Response.fromStream(streamed);
    final data = jsonDecode(res.body);
    if (res.statusCode != 200) {
      throw ApiException(
          data['message']?.toString() ?? 'Update failed (${res.statusCode})');
    }
    return Property.fromJson(Map<String, dynamic>.from(data as Map));
  }

  static Future<void> deleteProperty(String id) async {
    final res = await _request(
        () => http.delete(_uri('/properties/$id'), headers: _headers),
        mutating: true);
    if (res.statusCode != 200) {
      throw ApiException('Delete failed (${res.statusCode})');
    }
  }

  static Future<void> toggleFeatured(String id, bool featured) async {
    final res = await _request(
      () => http.patch(
        _uri('/properties/$id/featured'),
        headers: _headers,
        body: jsonEncode({'isFeatured': featured}),
      ),
      mutating: true,
    );
    if (res.statusCode != 200)
      throw ApiException('Toggle failed (${res.statusCode})');
  }

  static Future<void> setStatus(String id, String status) async {
    final res = await _request(
      () => http.patch(
        _uri('/properties/$id/status'),
        headers: _headers,
        body: jsonEncode({'status': status}),
      ),
      mutating: true,
    );
    if (res.statusCode != 200)
      throw ApiException('Status update failed (${res.statusCode})');
  }
}

class ApiException implements Exception {
  final String message;
  ApiException(this.message);
  @override
  String toString() => message;
}
