class SupportMessage {
  final String id;
  final String? name;
  final String? contact;
  final String message;
  final String? lastMessageText;
  final String? adminReply;
  final String status; // OPEN | REPLIED | CLOSED
  final String? createdAt;
  final String? updatedAt;
  final List<Map<String, dynamic>> thread;

  const SupportMessage({
    required this.id,
    required this.message,
    this.name,
    this.contact,
    this.lastMessageText,
    this.adminReply,
    this.status = 'OPEN',
    this.createdAt,
    this.updatedAt,
    this.thread = const [],
  });

  factory SupportMessage.fromJson(Map<String, dynamic> json) {
    final rawThread = json['thread'] as List? ?? [];
    final threadList = rawThread
        .map((e) => Map<String, dynamic>.from(e as Map))
        .toList();

    return SupportMessage(
      id: json['id']?.toString() ?? '',
      name: json['name']?.toString(),
      contact: json['contact']?.toString(),
      message: json['message']?.toString() ?? '',
      lastMessageText: json['lastMessageText']?.toString() ?? json['message']?.toString() ?? '',
      adminReply: json['adminReply']?.toString(),
      status: json['status']?.toString() ?? 'OPEN',
      createdAt: json['createdAt']?.toString(),
      updatedAt: json['updatedAt']?.toString(),
      thread: threadList,
    );
  }
}
