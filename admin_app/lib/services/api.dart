import 'dart:convert';
import 'dart:io';
import 'package:http/http.dart' as http;
import 'package:http_parser/http_parser.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../models/city.dart';
import '../models/property.dart';
import '../models/support_message.dart';

/// Thin wrapper around the REALUXIA GOLD REST API.
///
/// Point it at your backend with:
///   flutter run --dart-define=API_BASE_URL=http://192.168.1.10:5002/api  # optional override; defaults to the live Render API
class Api {
  static const String baseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'https://realuxiagold.onrender.com/api',
  );

  static String? _token;
  static Map<String, dynamic>? _user;

  /// Called when the API rejects the session (401). main.dart wires this
  /// to navigate back to the login screen.
  static void Function()? onSessionExpired;

  static String? get token => _token;
  static Map<String, dynamic>? get user => _user;
  static bool get isLoggedIn => _token != null;
  static bool get isAdmin => (_user?['role']?.toString().toUpperCase() ?? '') == 'ADMIN';
  static String? get adminEmail => _user?['email']?.toString();

  /// Access tokens expire after 24h; decode the JWT exp claim so a stale
  /// token is dropped on startup instead of causing 401s everywhere.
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

  /// Returns true when the response was a 401 and the session was cleared.
  static bool _handleUnauthorized(http.Response res) {
    if (res.statusCode == 401 && _token != null) {
      clearSession();
      onSessionExpired?.call();
      return true;
    }
    return false;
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

  /// Retries transient failures: Render free-tier cold starts and redeploys
  /// surface as 502/503/504 or hung connections. [mutating] requests still
  /// retry proxy errors but not 500s (the request may have reached the server).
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

    final res = await _request(
        () => http.get(_uri('/properties', query), headers: _headers));
    if (_handleUnauthorized(res)) {
      throw ApiException('Session expired. Please log in again.');
    }
    if (res.statusCode != 200) {
      throw ApiException('Failed to load properties (${res.statusCode})');
    }
    final data = jsonDecode(res.body);
    final list = data is List ? data : (data['properties'] ?? data['data'] ?? []);
    return (list as List)
        .map((e) => Property.fromJson(Map<String, dynamic>.from(e as Map)))
        .toList();
  }

  static Future<Property> getProperty(String id) async {
    final res = await _request(
        () => http.get(_uri('/properties/$id'), headers: _headers));
    if (_handleUnauthorized(res)) {
      throw ApiException('Session expired. Please log in again.');
    }
    if (res.statusCode != 200) {
      throw ApiException('Property not found (${res.statusCode})');
    }
    return Property.fromJson(Map<String, dynamic>.from(jsonDecode(res.body) as Map));
  }

  // ---------------- Support messages ----------------

  static Future<List<SupportMessage>> listSupportMessages() async {
    final res = await _request(
        () => http.get(_uri('/support'), headers: _headers));
    if (_handleUnauthorized(res)) {
      throw ApiException('Session expired. Please log in again.');
    }
    if (res.statusCode != 200) {
      throw ApiException('Failed to load messages (${res.statusCode})');
    }
    final list = jsonDecode(res.body) as List;
    return list
        .map((e) => SupportMessage.fromJson(Map<String, dynamic>.from(e as Map)))
        .toList();
  }

  static Future<void> replySupportMessage(
    String id, {
    String? adminReply,
    String? status,
  }) async {
    final res = await _request(
      () => http.patch(
        _uri('/support/$id'),
        headers: _headers,
        body: jsonEncode({
          if (adminReply != null) 'adminReply': adminReply,
          if (status != null) 'status': status,
        }),
      ),
      mutating: true,
    );
    if (_handleUnauthorized(res)) {
      throw ApiException('Session expired. Please log in again.');
    }
    if (res.statusCode != 200) {
      final data = jsonDecode(res.body);
      throw ApiException(data['message']?.toString() ?? 'Reply failed (${res.statusCode})');
    }
  }

  // ---------------- Cities ----------------

  /// Returns city names. Falls back to [fallback] when the API is unreachable.
  static Future<List<String>> getCities({List<String>? fallback}) async {
    try {
      final res = await _request(() => http.get(_uri('/cities'), headers: _headers));
      if (res.statusCode != 200) throw ApiException('cities ${res.statusCode}');
      final list = jsonDecode(res.body) as List;
      final names = list
          .map((e) => (e as Map)['name']?.toString() ?? '')
          .where((n) => n.isNotEmpty)
          .toList();
      if (names.isNotEmpty) return names;
    } catch (_) {}
    return fallback ?? const [];
  }

  static Future<void> addCity(String name) async {
    final res = await _request(
      () => http.post(
        _uri('/cities'),
        headers: _headers,
        body: jsonEncode({'name': name}),
      ),
      mutating: true,
    );
    if (_handleUnauthorized(res)) {
      throw ApiException('Session expired. Please log in again.');
    }
    if (res.statusCode != 201) {
      final data = jsonDecode(res.body);
      throw ApiException(data['message']?.toString() ?? 'Add city failed (${res.statusCode})');
    }
  }

  /// Persist a new city order. [ids] must contain every city id in order.
  static Future<void> reorderCities(List<String> ids) async {
    final res = await _request(
      () => http.patch(
        _uri('/cities/reorder'),
        headers: _headers,
        body: jsonEncode({'ids': ids}),
      ),
      mutating: true,
    );
    if (_handleUnauthorized(res)) {
      throw ApiException('Session expired. Please log in again.');
    }
    if (res.statusCode != 200) {
      final data = jsonDecode(res.body);
      throw ApiException(data['message']?.toString() ?? 'Reorder failed (${res.statusCode})');
    }
  }

  static Future<void> deleteCity(String id) async {
    final res = await _request(
        () => http.delete(_uri('/cities/$id'), headers: _headers),
        mutating: true);
    if (_handleUnauthorized(res)) {
      throw ApiException('Session expired. Please log in again.');
    }
    if (res.statusCode != 200) {
      final data = jsonDecode(res.body);
      throw ApiException(data['message']?.toString() ?? 'Delete city failed (${res.statusCode})');
    }
  }

  static Future<List<City>> listCities() async {
    final res = await _request(
        () => http.get(_uri('/cities'), headers: _headers));
    if (res.statusCode != 200) throw ApiException('Failed to load cities (${res.statusCode})');
    final list = jsonDecode(res.body) as List;
    return list
        .map((e) => City.fromJson(Map<String, dynamic>.from(e as Map)))
        .toList();
  }

  // ---------------- Auth ----------------

  static Future<Map<String, dynamic>> login(String email, String password) async {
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
      throw ApiException(data['message']?.toString() ?? 'Login failed (${res.statusCode})');
    }
    await saveSession(Map<String, dynamic>.from(data));
    return Map<String, dynamic>.from(data);
  }

  // ---------------- Admin: properties ----------------

  static Future<List<Property>> adminListProperties() async {
    final res = await _request(
        () => http.get(_uri('/properties?limit=200'), headers: _headers));
    if (_handleUnauthorized(res)) {
      throw ApiException('Session expired. Please log in again.');
    }
    if (res.statusCode != 200) throw ApiException('Failed to load (${res.statusCode})');
    final data = jsonDecode(res.body);
    final list = data is List ? data : (data['properties'] ?? data['data'] ?? []);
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
      request.files.add(await _imageFile(img));
    }
    if (video != null) {
      final ext = video.path.split('.').last.toLowerCase();
      request.files.add(await http.MultipartFile.fromPath(
        'video',
        video.path,
        contentType: MediaType('video', _videoSubtype(ext)),
      ));
    }
    final streamed = await request.send().timeout(const Duration(minutes: 3));
    final res = await http.Response.fromStream(streamed);
    if (_handleUnauthorized(res)) {
      throw ApiException('Session expired. Please log in again.');
    }
    final data = jsonDecode(res.body);
    if (res.statusCode != 201 && res.statusCode != 200) {
      throw ApiException(data['message']?.toString() ?? data['error']?.toString() ?? 'Create failed (${res.statusCode})');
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
      request.files.add(await _imageFile(img));
    }
    if (video != null) {
      final ext = video.path.split('.').last.toLowerCase();
      request.files.add(await http.MultipartFile.fromPath(
        'video',
        video.path,
        contentType: MediaType('video', _videoSubtype(ext)),
      ));
    }
    final streamed = await request.send().timeout(const Duration(minutes: 3));
    final res = await http.Response.fromStream(streamed);
    if (_handleUnauthorized(res)) {
      throw ApiException('Session expired. Please log in again.');
    }
    final data = jsonDecode(res.body);
    if (res.statusCode != 200) {
      throw ApiException(data['message']?.toString() ?? data['error']?.toString() ?? 'Update failed (${res.statusCode})');
    }
    return Property.fromJson(Map<String, dynamic>.from(data as Map));
  }

  // Image picker output often lacks a usable extension; pin the MIME type
  // so multer's fileFilter doesn't reject it as application/octet-stream.
  static Future<http.MultipartFile> _imageFile(File f) async {
    final ext = f.path.split('.').last.toLowerCase();
    const known = {'jpg', 'jpeg', 'png', 'webp', 'heic', 'heif', 'gif', 'bmp'};
    final subtype = known.contains(ext) ? (ext == 'jpg' ? 'jpeg' : ext) : 'jpeg';
    return http.MultipartFile.fromPath(
      'images',
      f.path,
      contentType: MediaType('image', subtype),
    );
  }

  static String _videoSubtype(String ext) => switch (ext) {
        'mov' => 'quicktime',
        'webm' => 'webm',
        '3gp' => '3gpp',
        'mkv' => 'x-matroska',
        'm4v' => 'mp4',
        _ => 'mp4',
      };

  static Future<void> deleteProperty(String id) async {
    final res = await _request(
        () => http.delete(_uri('/properties/$id'), headers: _headers),
        mutating: true);
    if (_handleUnauthorized(res)) {
      throw ApiException('Session expired. Please log in again.');
    }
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
    if (_handleUnauthorized(res)) {
      throw ApiException('Session expired. Please log in again.');
    }
    if (res.statusCode != 200) throw ApiException('Toggle failed (${res.statusCode})');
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
    if (_handleUnauthorized(res)) {
      throw ApiException('Session expired. Please log in again.');
    }
    if (res.statusCode != 200) throw ApiException('Status update failed (${res.statusCode})');
  }
}

class ApiException implements Exception {
  final String message;
  ApiException(this.message);
  @override
  String toString() => message;
}
