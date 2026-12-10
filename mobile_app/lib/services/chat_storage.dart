import 'package:shared_preferences/shared_preferences.dart';

/// Manages active chat thread persistence on the customer device.
class ChatStorage {
  static const _threadIdKey = 'realuxia_chat_thread_id';
  static const _nameKey = 'realuxia_chat_name';
  static const _contactKey = 'realuxia_chat_contact';

  static Future<String?> getActiveThreadId() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString(_threadIdKey);
  }

  static Future<String?> getName() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString(_nameKey);
  }

  static Future<String?> getContact() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString(_contactKey);
  }

  static Future<void> saveActiveThread({
    required String threadId,
    String? name,
    String? contact,
  }) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_threadIdKey, threadId);
    if (name != null) await prefs.setString(_nameKey, name);
    if (contact != null) await prefs.setString(_contactKey, contact);
  }

  static Future<void> clearThread() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_threadIdKey);
  }
}
