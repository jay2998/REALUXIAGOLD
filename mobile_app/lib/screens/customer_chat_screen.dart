import 'dart:async';
import 'package:flutter/material.dart';
import '../services/api.dart';
import '../services/chat_storage.dart';
import '../theme.dart';

class CustomerChatScreen extends StatefulWidget {
  final String? initialMessage;
  const CustomerChatScreen({super.key, this.initialMessage});

  @override
  State<CustomerChatScreen> createState() => _CustomerChatScreenState();
}

class _CustomerChatScreenState extends State<CustomerChatScreen> {
  final _nameCtrl = TextEditingController();
  final _contactCtrl = TextEditingController();
  final _initMsgCtrl = TextEditingController();
  final _replyCtrl = TextEditingController();
  final _scrollCtrl = ScrollController();

  String? _threadId;
  List<Map<String, dynamic>> _messages = [];
  String _status = 'OPEN';
  bool _loading = true;
  bool _sending = false;
  String? _error;
  Timer? _pollTimer;

  @override
  void initState() {
    super.initState();
    _initMsgCtrl.text = widget.initialMessage ?? '';
    _checkActiveThread();
  }

  @override
  void dispose() {
    _pollTimer?.cancel();
    _nameCtrl.dispose();
    _contactCtrl.dispose();
    _initMsgCtrl.dispose();
    _replyCtrl.dispose();
    _scrollCtrl.dispose();
    super.dispose();
  }

  Future<void> _checkActiveThread() async {
    final activeId = await ChatStorage.getActiveThreadId();
    final savedName = await ChatStorage.getName();
    final savedContact = await ChatStorage.getContact();

    if (savedName != null) _nameCtrl.text = savedName;
    if (savedContact != null) _contactCtrl.text = savedContact;

    if (activeId != null && activeId.isNotEmpty) {
      _threadId = activeId;
      await _fetchThread();
      _startPolling();
    } else {
      if (mounted) setState(() => _loading = false);
    }
  }

  void _startPolling() {
    _pollTimer?.cancel();
    _pollTimer = Timer.periodic(const Duration(seconds: 4), (_) {
      if (_threadId != null && mounted) {
        _fetchThread(silent: true);
      }
    });
  }

  Future<void> _fetchThread({bool silent = false}) async {
    if (_threadId == null) return;
    if (!silent) setState(() => _loading = true);
    try {
      final data = await Api.getSupportThread(_threadId!);
      if (!mounted) return;

      final rawThread = data['thread'] as List? ?? [];
      final list =
          rawThread.map((e) => Map<String, dynamic>.from(e as Map)).toList();

      setState(() {
        _messages = list;
        _status = data['status']?.toString() ?? 'OPEN';
        _loading = false;
      });

      _scrollToBottom();
    } catch (e) {
      if (!mounted) return;
      if (!silent) {
        setState(() {
          _error = e.toString();
          _loading = false;
        });
      }
    }
  }

  void _scrollToBottom() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (_scrollCtrl.hasClients) {
        _scrollCtrl.animateTo(
          _scrollCtrl.position.maxScrollExtent,
          duration: const Duration(milliseconds: 250),
          curve: Curves.easeOut,
        );
      }
    });
  }

  Future<void> _startNewChat() async {
    final msgText = _initMsgCtrl.text.trim();
    if (msgText.length < 2) {
      _toast('Please type a message before sending');
      return;
    }

    setState(() {
      _sending = true;
      _error = null;
    });

    try {
      final name = _nameCtrl.text.trim();
      final contact = _contactCtrl.text.trim();

      final res = await Api.sendSupportMessage(
        name: name.isNotEmpty ? name : null,
        contact: contact.isNotEmpty ? contact : null,
        message: msgText,
      );

      final newId = res['id']?.toString();
      if (newId != null && newId.isNotEmpty) {
        await ChatStorage.saveActiveThread(
          threadId: newId,
          name: name,
          contact: contact,
        );

        _threadId = newId;
        _initMsgCtrl.clear();
        await _fetchThread();
        _startPolling();
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _error = e.toString();
        });
      }
    } finally {
      if (mounted) setState(() => _sending = false);
    }
  }

  Future<void> _sendReply() async {
    final text = _replyCtrl.text.trim();
    if (text.isEmpty || _threadId == null) return;

    _replyCtrl.clear();
    setState(() {
      _messages.add({
        'id': 'temp-${DateTime.now().millisecondsSinceEpoch}',
        'sender': 'CUSTOMER',
        'text': text,
        'createdAt': DateTime.now().toIso8601String(),
      });
    });
    _scrollToBottom();

    try {
      await Api.sendSupportReply(_threadId!, text);
      await _fetchThread(silent: true);
    } catch (e) {
      _toast('Failed to send: $e');
    }
  }

  void _toast(String msg) {
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(msg)));
  }

  Future<void> _clearThread() async {
    await ChatStorage.clearThread();
    _pollTimer?.cancel();
    setState(() {
      _threadId = null;
      _messages = [];
      _initMsgCtrl.clear();
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(6),
              decoration: BoxDecoration(
                color: AppColors.gold.withValues(alpha: 0.2),
                shape: BoxShape.circle,
              ),
              child: const Icon(Icons.support_agent,
                  color: AppColors.gold, size: 20),
            ),
            const SizedBox(width: 10),
            const Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('Admin Direct Chat',
                    style:
                        TextStyle(fontSize: 16, fontWeight: FontWeight.w800)),
                Text('REALUXIA Support Team • Online',
                    style:
                        TextStyle(fontSize: 11, color: AppColors.goldBright)),
              ],
            ),
          ],
        ),
        actions: [
          if (_threadId != null)
            IconButton(
              icon: const Icon(Icons.refresh),
              onPressed: () => _fetchThread(),
              tooltip: 'Refresh Chat',
            ),
        ],
      ),
      body: _loading
          ? const Center(
              child: CircularProgressIndicator(color: AppColors.gold))
          : _threadId == null
              ? _buildNewChatForm()
              : _buildLiveChatView(),
    );
  }

  Widget _buildNewChatForm() {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              gradient: const LinearGradient(
                colors: [AppColors.navy900, AppColors.navy800],
              ),
              borderRadius: BorderRadius.circular(16),
            ),
            child: const Row(
              children: [
                Icon(Icons.chat_bubble_outline_rounded,
                    color: AppColors.gold, size: 28),
                SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Direct 1-to-1 Support',
                        style: TextStyle(
                            color: Colors.white,
                            fontSize: 16,
                            fontWeight: FontWeight.w800),
                      ),
                      SizedBox(height: 2),
                      Text(
                        'Send a message directly to our admin team and receive real-time answers in the app.',
                        style:
                            TextStyle(color: Color(0xFFCBD5E1), fontSize: 12),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 20),
          TextField(
            controller: _nameCtrl,
            decoration: const InputDecoration(
              labelText: 'Your Name (Optional)',
              prefixIcon: Icon(Icons.person_outline),
            ),
          ),
          const SizedBox(height: 12),
          TextField(
            controller: _contactCtrl,
            decoration: const InputDecoration(
              labelText: 'Phone / WhatsApp / Email (Optional)',
              prefixIcon: Icon(Icons.contact_phone_outlined),
              hintText: 'So we can follow up if needed',
            ),
          ),
          const SizedBox(height: 12),
          TextField(
            controller: _initMsgCtrl,
            maxLines: 4,
            decoration: const InputDecoration(
              labelText: 'How can we help you? *',
              hintText:
                  'Ask about a property listing, pricing, or custom requirement…',
              alignLabelWithHint: true,
            ),
          ),
          if (_error != null) ...[
            const SizedBox(height: 12),
            Text(_error!,
                style: const TextStyle(color: Colors.red, fontSize: 13)),
          ],
          const SizedBox(height: 20),
          SizedBox(
            width: double.infinity,
            child: ElevatedButton.icon(
              onPressed: _sending ? null : _startNewChat,
              icon: _sending
                  ? const SizedBox(
                      width: 18,
                      height: 18,
                      child: CircularProgressIndicator(
                          strokeWidth: 2, color: AppColors.navy900),
                    )
                  : const Icon(Icons.send_rounded, size: 18),
              label: Text(_sending ? 'Connecting…' : 'Start Direct Chat'),
              style: ElevatedButton.styleFrom(
                backgroundColor: AppColors.gold,
                foregroundColor: AppColors.navy900,
                padding: const EdgeInsets.symmetric(vertical: 16),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildLiveChatView() {
    return Column(
      children: [
        // Top chat status bar
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
          color: AppColors.navy900,
          child: Row(
            children: [
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                decoration: BoxDecoration(
                  color: _status == 'REPLIED' ? AppColors.teal : AppColors.gold,
                  borderRadius: BorderRadius.circular(10),
                ),
                child: Text(
                  _status,
                  style: const TextStyle(
                    color: Colors.white,
                    fontSize: 10,
                    fontWeight: FontWeight.w800,
                  ),
                ),
              ),
              const SizedBox(width: 8),
              const Expanded(
                child: Text(
                  'Connected to REALUXIA GOLD Admin',
                  style: TextStyle(color: Color(0xFFCBD5E1), fontSize: 11.5),
                ),
              ),
              TextButton(
                onPressed: _clearThread,
                child: const Text('New Topic',
                    style:
                        TextStyle(color: AppColors.goldBright, fontSize: 11)),
              ),
            ],
          ),
        ),

        // Message List
        Expanded(
          child: ListView.builder(
            controller: _scrollCtrl,
            padding: const EdgeInsets.all(16),
            itemCount: _messages.length,
            itemBuilder: (_, i) {
              final msg = _messages[i];
              final isCustomer =
                  (msg['sender']?.toString().toUpperCase() ?? '') == 'CUSTOMER';
              final text = msg['text']?.toString() ?? '';

              return Align(
                alignment:
                    isCustomer ? Alignment.centerRight : Alignment.centerLeft,
                child: Container(
                  margin: const EdgeInsets.only(bottom: 12),
                  padding:
                      const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                  constraints: BoxConstraints(
                    maxWidth: MediaQuery.of(context).size.width * 0.78,
                  ),
                  decoration: BoxDecoration(
                    color: isCustomer ? AppColors.navy800 : Colors.white,
                    borderRadius: BorderRadius.only(
                      topLeft: const Radius.circular(16),
                      topRight: const Radius.circular(16),
                      bottomLeft: Radius.circular(isCustomer ? 16 : 2),
                      bottomRight: Radius.circular(isCustomer ? 2 : 16),
                    ),
                    border: Border.all(
                      color: isCustomer
                          ? AppColors.gold.withValues(alpha: 0.3)
                          : AppColors.borderLight,
                    ),
                    boxShadow: [
                      BoxShadow(
                        color: Colors.black.withValues(alpha: 0.04),
                        blurRadius: 6,
                        offset: const Offset(0, 2),
                      ),
                    ],
                  ),
                  child: Column(
                    crossAxisAlignment: isCustomer
                        ? CrossAxisAlignment.end
                        : CrossAxisAlignment.start,
                    children: [
                      Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Icon(
                            isCustomer ? Icons.person : Icons.support_agent,
                            size: 13,
                            color: isCustomer
                                ? AppColors.goldBright
                                : AppColors.teal,
                          ),
                          const SizedBox(width: 4),
                          Text(
                            isCustomer ? 'You' : 'REALUXIA Support',
                            style: TextStyle(
                              fontSize: 10.5,
                              fontWeight: FontWeight.w800,
                              color: isCustomer
                                  ? AppColors.goldBright
                                  : AppColors.teal,
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 4),
                      Text(
                        text,
                        style: TextStyle(
                          fontSize: 13.5,
                          height: 1.4,
                          color: isCustomer ? Colors.white : AppColors.text,
                        ),
                      ),
                    ],
                  ),
                ),
              );
            },
          ),
        ),

        // Bottom Reply Input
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
                    hintText: 'Type your message to Admin…',
                    contentPadding:
                        EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                  ),
                  onSubmitted: (_) => _sendReply(),
                ),
              ),
              const SizedBox(width: 8),
              IconButton.filled(
                onPressed: _sendReply,
                icon: const Icon(Icons.send_rounded, size: 20),
                style: IconButton.styleFrom(
                  backgroundColor: AppColors.gold,
                  foregroundColor: AppColors.navy900,
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }
}
