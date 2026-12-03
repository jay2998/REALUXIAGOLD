class SupportMessage {
  final String id;
  final String? name;
  final String? contact;
  final String message;
  final String? adminReply;
  final String status; // OPEN | REPLIED | CLOSED
  final String? createdAt;

  const SupportMessage({
    required this.id,
    required this.message,
    this.name,
    this.contact,
    this.adminReply,
    this.status = 'OPEN',
    this.createdAt,
  });

  factory SupportMessage.fromJson(Map<String, dynamic> json) => SupportMessage(
        id: json['id']?.toString() ?? '',
        name: json['name']?.toString(),
        contact: json['contact']?.toString(),
        message: json['message']?.toString() ?? '',
        adminReply: json['adminReply']?.toString(),
        status: json['status']?.toString() ?? 'OPEN',
        createdAt: json['createdAt']?.toString(),
      );
}
