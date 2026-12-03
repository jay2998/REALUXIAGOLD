// ignore: deprecated_member_use
import 'package:flutter/material.dart';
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

  void _toast(String msg) {
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(msg)));
  }

  Future<void> _openMessage(SupportMessage m) async {
    final replyCtrl = TextEditingController(text: m.adminReply ?? '');
    String status = m.status;

    final saved = await showModalBottomSheet<bool>(
      context: context,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
      ),
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setSheet) => Padding(
          padding: EdgeInsets.fromLTRB(
            20,
            20,
            20,
            MediaQuery.of(ctx).viewInsets.bottom + 20,
          ),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Center(
                child: Container(
                  width: 40,
                  height: 4,
                  decoration: BoxDecoration(
                    color: Colors.grey.shade300,
                    borderRadius: BorderRadius.circular(2),
                  ),
                ),
              ),
              const SizedBox(height: 16),
              Text('Message from ${m.name?.isNotEmpty == true ? m.name : 'Anonymous'}',
                  style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w900)),
              if (m.contact?.isNotEmpty == true) ...[
                const SizedBox(height: 4),
                Text('Reply via: ${m.contact}',
                    style: const TextStyle(fontSize: 12.5, color: AppColors.textMuted)),
              ],
              const SizedBox(height: 12),
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(14),
                decoration: BoxDecoration(
                  color: AppColors.navy800.withValues(alpha: 0.05),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Text(m.message,
                    style: const TextStyle(fontSize: 13.5, height: 1.6)),
              ),
              const SizedBox(height: 16),
              TextField(
                controller: replyCtrl,
                maxLines: 3,
                maxLength: 2000,
                decoration: const InputDecoration(
                  labelText: 'Your reply (visible to the customer if they check)',
                  alignLabelWithHint: true,
                  border: OutlineInputBorder(),
                ),
              ),
              const SizedBox(height: 8),
              Row(
                children: [
                  const Text('Status:', style: TextStyle(fontWeight: FontWeight.w700)),
                  const SizedBox(width: 10),
                  DropdownButton<String>(
                    value: status,
                    items: const [
                      DropdownMenuItem(value: 'OPEN', child: Text('Open')),
                      DropdownMenuItem(value: 'REPLIED', child: Text('Replied')),
                      DropdownMenuItem(value: 'CLOSED', child: Text('Closed')),
                    ],
                    onChanged: (v) => setSheet(() => status = v ?? status),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              SizedBox(
                width: double.infinity,
                child: FilledButton(
                  style: FilledButton.styleFrom(
                    backgroundColor: AppColors.gold,
                    foregroundColor: AppColors.navy900,
                    padding: const EdgeInsets.symmetric(vertical: 14),
                  ),
                  onPressed: () async {
                    try {
                      await Api.replySupportMessage(
                        m.id,
                        adminReply: replyCtrl.text.trim(),
                        status: status,
                      );
                      if (ctx.mounted) Navigator.pop(ctx, true);
                    } catch (e) {
                      _toast(e.toString());
                    }
                  },
                  child: const Text('Save Reply',
                      style: TextStyle(fontWeight: FontWeight.w900)),
                ),
              ),
            ],
          ),
        ),
      ),
    );
    replyCtrl.dispose();
    if (saved == true) _load();
  }

  Color _statusColor(String s) => switch (s) {
        'REPLIED' => AppColors.teal,
        'CLOSED' => Colors.grey,
        _ => Colors.orange,
      };

  @override
  Widget build(BuildContext context) {
    final open = _messages.where((m) => m.status == 'OPEN').length;

    return Scaffold(
      appBar: AppBar(
        title: Text('Messages${open > 0 ? ' ($open new)' : ''}'),
        backgroundColor: AppColors.navy800,
        foregroundColor: Colors.white,
        actions: [
          IconButton(icon: const Icon(Icons.refresh), onPressed: _load),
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
                      TextButton(onPressed: _load, child: const Text('Retry')),
                    ],
                  ),
                )
              : _messages.isEmpty
                  ? const Center(
                      child: Text('No messages yet.',
                          style: TextStyle(color: AppColors.textMuted)),
                    )
                  : RefreshIndicator(
                      onRefresh: _load,
                      child: ListView.separated(
                        padding: const EdgeInsets.all(16),
                        itemCount: _messages.length,
                        separatorBuilder: (_, __) => const SizedBox(height: 10),
                        itemBuilder: (_, i) {
                          final m = _messages[i];
                          return Card(
                            margin: EdgeInsets.zero,
                            child: ListTile(
                              onTap: () => _openMessage(m),
                              leading: CircleAvatar(
                                backgroundColor:
                                    _statusColor(m.status).withValues(alpha: 0.15),
                                child: Icon(
                                  m.status == 'OPEN'
                                      ? Icons.mark_chat_unread_outlined
                                      : Icons.mark_chat_read_outlined,
                                  color: _statusColor(m.status),
                                  size: 20,
                                ),
                              ),
                              title: Text(
                                m.name?.isNotEmpty == true ? m.name! : 'Anonymous',
                                style: const TextStyle(fontWeight: FontWeight.w700),
                              ),
                              subtitle: Text(
                                m.message,
                                maxLines: 2,
                                overflow: TextOverflow.ellipsis,
                                style: const TextStyle(fontSize: 12.5),
                              ),
                              trailing: Column(
                                mainAxisAlignment: MainAxisAlignment.center,
                                crossAxisAlignment: CrossAxisAlignment.end,
                                children: [
                                  Container(
                                    padding: const EdgeInsets.symmetric(
                                        horizontal: 8, vertical: 3),
                                    decoration: BoxDecoration(
                                      color: _statusColor(m.status)
                                          .withValues(alpha: 0.12),
                                      borderRadius: BorderRadius.circular(10),
                                    ),
                                    child: Text(
                                      m.status,
                                      style: TextStyle(
                                        fontSize: 10,
                                        fontWeight: FontWeight.w800,
                                        color: _statusColor(m.status),
                                      ),
                                    ),
                                  ),
                                  if (m.contact?.isNotEmpty == true)
                                    const Padding(
                                      padding: EdgeInsets.only(top: 4),
                                      child: Icon(Icons.reply_outlined,
                                          size: 14, color: AppColors.textMuted),
                                    ),
                                ],
                              ),
                              isThreeLine: true,
                            ),
                          );
                        },
                      ),
                    ),
    );
  }
}
