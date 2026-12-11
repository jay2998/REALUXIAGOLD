// ignore: deprecated_member_use
import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import '../models/support_message.dart';
import '../services/api.dart';
import '../theme.dart';

class AdminMessagesScreen extends StatefulWidget {
  const AdminMessagesScreen({super.key});

  @override
  State<AdminMessagesScreen> createState() => _AdminMessagesScreenState();
}

class _AdminMessagesScreenState extends State<AdminMessagesScreen> {
  List<SupportMessage> _messages = [];
  bool _loading = true;
  String? _error;
  String _filter = 'ALL'; // ALL | OPEN | REPLIED | CLOSED

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final list = await Api.listSupportMessages();
      if (!mounted) return;
      setState(() {
        _messages = list;
        _loading = false;
      });
    } catch (e) {
      if (!mounted) return;
      setState(() {
        _error = e.toString();
        _loading = false;
      });
    }
  }

  List<SupportMessage> get _filteredMessages {
    if (_filter == 'ALL') return _messages;
    return _messages.where((m) => m.status == _filter).toList();
  }

  void _openThread(SupportMessage msg) async {
    final updated = await Navigator.of(context).push<bool>(
      MaterialPageRoute(builder: (_) => AdminChatDetailScreen(message: msg)),
    );
    if (updated == true) _load();
  }

  @override
  Widget build(BuildContext context) {
    final openCount = _messages.where((m) => m.status == 'OPEN').length;
    final filtered = _filteredMessages;

    return Scaffold(
      appBar: AppBar(
        title: const Text('Customer Direct Messages'),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh),
            onPressed: _load,
            tooltip: 'Refresh Messages',
          ),
        ],
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator(color: AppColors.gold))
          : _error != null
              ? Center(
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Text(_error!, style: const TextStyle(color: AppColors.textMuted)),
                      const SizedBox(height: 12),
                      TextButton(onPressed: _load, child: const Text('Retry')),
                    ],
                  ),
                )
              : Column(
                  children: [
                    // ---- Filter Header ----
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                      color: Colors.white,
                      child: Row(
                        children: [
                          Expanded(
                            child: SingleChildScrollView(
                              scrollDirection: Axis.horizontal,
                              child: Row(
                                children: [
                                  FilterChip(
                                    label: Text('All (${_messages.length})'),
                                    selected: _filter == 'ALL',
                                    onSelected: (_) => setState(() => _filter = 'ALL'),
                                  ),
                                  const SizedBox(width: 8),
                                  FilterChip(
                                    label: Text('Open ($openCount)'),
                                    selected: _filter == 'OPEN',
                                    onSelected: (_) => setState(() => _filter = 'OPEN'),
                                    selectedColor: AppColors.gold.withValues(alpha: 0.25),
                                  ),
                                  const SizedBox(width: 8),
                                  FilterChip(
                                    label: const Text('Replied'),
                                    selected: _filter == 'REPLIED',
                                    onSelected: (_) => setState(() => _filter = 'REPLIED'),
                                    selectedColor: AppColors.teal.withValues(alpha: 0.25),
                                  ),
                                  const SizedBox(width: 8),
                                  FilterChip(
                                    label: const Text('Closed'),
                                    selected: _filter == 'CLOSED',
                                    onSelected: (_) => setState(() => _filter = 'CLOSED'),
                                  ),
                                ],
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),

                    const Divider(height: 1, color: AppColors.borderLight),

                    // ---- List ----
                    Expanded(
                      child: filtered.isEmpty
                          ? const Center(
                              child: Text(
                                'No messages match this filter',
                                style: TextStyle(color: AppColors.textMuted),
                              ),
                            )
                          : RefreshIndicator(
                              onRefresh: _load,
                              child: ListView.builder(
                                padding: const EdgeInsets.all(16),
                                itemCount: filtered.length,
                                itemBuilder: (_, i) {
                                  final m = filtered[i];
                                  return _CustomerMessageCard(
                                    message: m,
                                    onTap: () => _openThread(m),
                                  );
                                },
                              ),
                            ),
                    ),
                  ],
                ),
    );
  }
}

class _CustomerMessageCard extends StatelessWidget {
  final SupportMessage message;
  final VoidCallback onTap;

  const _CustomerMessageCard({required this.message, required this.onTap});

  Color _statusColor(String s) => switch (s) {
        'OPEN' => AppColors.goldDark,
        'REPLIED' => AppColors.teal,
        _ => AppColors.textMuted,
      };

  @override
  Widget build(BuildContext context) {
    final name = message.name != null && message.name!.isNotEmpty
        ? message.name!
        : 'Customer Enquiry';
    final preview = message.lastMessageText ?? message.message;

    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(20),
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  CircleAvatar(
                    backgroundColor: AppColors.navy800,
                    child: Text(
                      name[0].toUpperCase(),
                      style: const TextStyle(
                          color: AppColors.gold, fontWeight: FontWeight.w800),
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          name,
                          style: const TextStyle(
                              fontWeight: FontWeight.w800, fontSize: 14.5),
                        ),
                        if (message.contact != null && message.contact!.isNotEmpty)
                          Text(
                            message.contact!,
                            style: const TextStyle(
                                fontSize: 12, color: AppColors.textMuted),
                          ),
                      ],
                    ),
                  ),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                    decoration: BoxDecoration(
                      color: _statusColor(message.status).withValues(alpha: 0.12),
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(
                          color: _statusColor(message.status).withValues(alpha: 0.4)),
                    ),
                    child: Text(
                      message.status,
                      style: TextStyle(
                        fontSize: 10.5,
                        fontWeight: FontWeight.w800,
                        color: _statusColor(message.status),
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              Text(
                preview,
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
                style: const TextStyle(fontSize: 13, color: AppColors.text, height: 1.4),
              ),
              const SizedBox(height: 10),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text(
                    'Tap to view thread & reply',
                    style: TextStyle(
                        fontSize: 11.5,
                        color: AppColors.goldDark,
                        fontWeight: FontWeight.w700),
                  ),
                  const Icon(Icons.chevron_right, size: 18, color: AppColors.textMuted),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class AdminChatDetailScreen extends StatefulWidget {
  final SupportMessage message;
  const AdminChatDetailScreen({super.key, required this.message});

  @override
  State<AdminChatDetailScreen> createState() => _AdminChatDetailScreenState();
}

class _AdminChatDetailScreenState extends State<AdminChatDetailScreen> {
  final _replyCtrl = TextEditingController();
  final _scrollCtrl = ScrollController();

  late String _status;
  List<Map<String, dynamic>> _thread = [];
  bool _sending = false;

  @override
  void initState() {
    super.initState();
    _status = widget.message.status;
    _thread = List<Map<String, dynamic>>.from(widget.message.thread);
    if (_thread.isEmpty && widget.message.message.isNotEmpty) {
      _thread.add({
        'id': '1',
        'sender': 'CUSTOMER',
        'text': widget.message.message,
        'createdAt': widget.message.createdAt,
      });
      if (widget.message.adminReply != null) {
        _thread.add({
          'id': '2',
          'sender': 'ADMIN',
          'text': widget.message.adminReply,
          'createdAt': widget.message.updatedAt ?? widget.message.createdAt,
        });
      }
    }
  }

  @override
  void dispose() {
    _replyCtrl.dispose();
    _scrollCtrl.dispose();
    super.dispose();
  }

  Future<void> _sendReply({String? overrideStatus}) async {
    final text = _replyCtrl.text.trim();
    if (text.isEmpty && overrideStatus == null) return;

    setState(() => _sending = true);
    try {
      final newStatus = overrideStatus ?? 'REPLIED';
      await Api.replySupportMessage(
        widget.message.id,
        adminReply: text.isNotEmpty ? text : null,
        status: newStatus,
      );

      if (text.isNotEmpty) {
        setState(() {
          _thread.add({
            'id': 'admin-${DateTime.now().millisecondsSinceEpoch}',
            'sender': 'ADMIN',
            'text': text,
            'createdAt': DateTime.now().toIso8601String(),
          });
          _status = newStatus;
        });
        _replyCtrl.clear();
      } else {
        setState(() => _status = newStatus);
      }

      if (mounted) Navigator.pop(context, true);
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Error: $e')));
      }
    } finally {
      if (mounted) setState(() => _sending = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final name = widget.message.name ?? 'Customer';
    final contact = widget.message.contact;

    return Scaffold(
      appBar: AppBar(
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(name, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w800)),
            if (contact != null)
              Text(contact, style: const TextStyle(fontSize: 11, color: AppColors.goldBright)),
          ],
        ),
        actions: [
          PopupMenuButton<String>(
            onSelected: (val) => _sendReply(overrideStatus: val),
            itemBuilder: (_) => const [
              PopupMenuItem(value: 'OPEN', child: Text('Mark as Open')),
              PopupMenuItem(value: 'REPLIED', child: Text('Mark as Replied')),
              PopupMenuItem(value: 'CLOSED', child: Text('Mark as Closed')),
            ],
          ),
        ],
      ),
      body: Column(
        children: [
          // Customer Details banner
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
            color: AppColors.navy900,
            child: Row(
              children: [
                const Icon(Icons.person, color: AppColors.gold, size: 18),
                const SizedBox(width: 8),
                Expanded(
                  child: Text(
                    'Direct 1-to-1 Thread • Status: $_status',
                    style: const TextStyle(color: Colors.white, fontSize: 12),
                  ),
                ),
                if (contact != null && contact.contains(RegExp(r'\d{7,15}'))) ...[
                  IconButton(
                    icon: const Icon(Icons.chat, color: Color(0xFF25D366), size: 18),
                    tooltip: 'Contact on WhatsApp',
                    onPressed: () {
                      final clean = contact.replaceAll(RegExp(r'\D'), '');
                      launchUrl(
                        Uri.parse('https://wa.me/$clean'),
                        mode: LaunchMode.externalApplication,
                      );
                    },
                  ),
                ],
              ],
            ),
          ),

          // Message Thread
          Expanded(
            child: ListView.builder(
              controller: _scrollCtrl,
              padding: const EdgeInsets.all(16),
              itemCount: _thread.length,
              itemBuilder: (_, i) {
                final msg = _thread[i];
                final isAdmin = (msg['sender']?.toString().toUpperCase() ?? '') == 'ADMIN';
                final text = msg['text']?.toString() ?? '';

                return Align(
                  alignment: isAdmin ? Alignment.centerRight : Alignment.centerLeft,
                  child: Container(
                    margin: const EdgeInsets.only(bottom: 12),
                    padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                    constraints: BoxConstraints(
                      maxWidth: MediaQuery.of(context).size.width * 0.78,
                    ),
                    decoration: BoxDecoration(
                      color: isAdmin ? AppColors.navy800 : Colors.white,
                      borderRadius: BorderRadius.circular(16),
                      border: Border.all(
                        color: isAdmin ? AppColors.gold.withValues(alpha: 0.3) : AppColors.borderLight,
                      ),
                    ),
                    child: Column(
                      crossAxisAlignment:
                          isAdmin ? CrossAxisAlignment.end : CrossAxisAlignment.start,
                      children: [
                        Text(
                          isAdmin ? 'Admin Team' : name,
                          style: TextStyle(
                            fontSize: 10.5,
                            fontWeight: FontWeight.w800,
                            color: isAdmin ? AppColors.goldBright : AppColors.teal,
                          ),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          text,
                          style: TextStyle(
                            fontSize: 13.5,
                            height: 1.4,
                            color: isAdmin ? Colors.white : AppColors.text,
                          ),
                        ),
                      ],
                    ),
                  ),
                );
              },
            ),
          ),

          // Admin Reply Bar
          Container(
            padding: const EdgeInsets.fromLTRB(16, 8, 16, 16),
            decoration: const BoxDecoration(
              color: Colors.white,
              border: Border(top: BorderSide(color: AppColors.borderLight)),
            ),
            child: Row(
              children: [
                Expanded(
                  child: TextField(
                    controller: _replyCtrl,
                    decoration: const InputDecoration(
                      hintText: 'Type Admin response to customer…',
                      contentPadding: EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                    ),
                    onSubmitted: (_) => _sendReply(),
                  ),
                ),
                const SizedBox(width: 8),
                IconButton.filled(
                  onPressed: _sending ? null : () => _sendReply(),
                  icon: _sending
                      ? const SizedBox(
                          width: 18,
                          height: 18,
                          child: CircularProgressIndicator(strokeWidth: 2, color: AppColors.navy900),
                        )
                      : const Icon(Icons.send_rounded, size: 20),
                  style: IconButton.styleFrom(
                    backgroundColor: AppColors.gold,
                    foregroundColor: AppColors.navy900,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
