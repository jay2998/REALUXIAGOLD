// ignore: deprecated_member_use
import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import '../config.dart';
import '../theme.dart';
import '../widgets/whatsapp_logo.dart';
import 'customer_chat_screen.dart';

class HelpScreen extends StatelessWidget {
  const HelpScreen({super.key});

  static const _faqs = [
    (
      'How do I enquire about a property?',
      'Open any property listing and tap "Enquire on WhatsApp" or "Enquire via Email", or use our In-App Direct Chat to talk with our team.'
    ),
    (
      'What kinds of properties do you list?',
      'We list apartments and houses for sale (purchase) and for rent across major '
          'Pakistani cities — Lahore, Islamabad, Karachi, Rawalpindi, Gujranwala, '
          'Faisalabad, Multan, Peshawar, Sialkot and Quetta.'
    ),
    (
      'How are property sizes measured?',
      'We use local Pakistani units — Kanal and Marla for plot and land area '
          '(1 Kanal = 20 Marla), and sq ft where applicable.'
    ),
    (
      'Are the listings verified?',
      'Yes. Every property is verified by our team to ensure authentic details, '
          'real photos and accurate pricing before it goes live.'
    ),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Help & Support')),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(16, 16, 16, 100),
        children: [
          // ---- In-App Direct Chat Banner ----
          Card(
            color: AppColors.navy800,
            child: InkWell(
              onTap: () {
                Navigator.of(context).push(
                  MaterialPageRoute(builder: (_) => const CustomerChatScreen()),
                );
              },
              borderRadius: BorderRadius.circular(20),
              child: Padding(
                padding: const EdgeInsets.all(20),
                child: Row(
                  children: [
                    Container(
                      padding: const EdgeInsets.all(12),
                      decoration: const BoxDecoration(
                        color: AppColors.gold,
                        shape: BoxShape.circle,
                      ),
                      child: const Icon(Icons.forum_rounded,
                          color: AppColors.navy900, size: 26),
                    ),
                    const SizedBox(width: 14),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            children: [
                              const Text(
                                'In-App Direct Chat',
                                style: TextStyle(
                                  color: Colors.white,
                                  fontSize: 16,
                                  fontWeight: FontWeight.w800,
                                ),
                              ),
                              const SizedBox(width: 6),
                              Container(
                                padding: const EdgeInsets.symmetric(
                                    horizontal: 6, vertical: 2),
                                decoration: const BoxDecoration(
                                  color: Color(0xFF25D366),
                                  borderRadius: BorderRadius.all(Radius.circular(8)),
                                ),
                                child: const Text(
                                  'LIVE',
                                  style: TextStyle(
                                      color: Colors.white,
                                      fontSize: 9,
                                      fontWeight: FontWeight.w900),
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 4),
                          const Text(
                            'Chat 1-to-1 directly with our Admin team inside the app for instant responses.',
                            style: TextStyle(
                                color: Color(0xFFCBD5E1), fontSize: 12.5),
                          ),
                        ],
                      ),
                    ),
                    const Icon(Icons.chevron_right, color: AppColors.gold),
                  ],
                ),
              ),
            ),
          ),
          const SizedBox(height: 16),

          // ---- Contact cards ----
          _ContactCard(
            customIcon: const WhatsAppIcon(size: 22, color: Color(0xFF25D366)),
            title: 'WhatsApp Support',
            subtitle: Site.whatsappDisplay,
            color: const Color(0xFF25D366),
            onTap: () => launchUrl(Uri.parse(Site.whatsappLink()),
                mode: LaunchMode.externalApplication),
          ),
          _ContactCard(
            icon: Icons.email_outlined,
            title: 'Email Us',
            subtitle: Site.email,
            color: AppColors.goldDark,
            onTap: () => launchUrl(Uri.parse(Site.emailLink())),
          ),
          _ContactCard(
            icon: Icons.call_outlined,
            title: 'Call Us',
            subtitle: Site.whatsappDisplay,
            color: AppColors.teal,
            onTap: () => launchUrl(Uri.parse('tel:+${Site.whatsappNumber}')),
          ),

          const SizedBox(height: 24),

          // ---- Dealers / owners CTA ----
          Card(
            color: AppColors.navy800,
            child: Padding(
              padding: const EdgeInsets.all(20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Row(
                    children: [
                      Icon(Icons.handshake_outlined, color: AppColors.gold, size: 22),
                      SizedBox(width: 8),
                      Text('For Property Dealers & Owners',
                          style: TextStyle(
                              color: Colors.white,
                              fontSize: 16,
                              fontWeight: FontWeight.w800)),
                    ],
                  ),
                  const SizedBox(height: 10),
                  const Text(
                    'Interested in a property? Want to advertise with us or sell your property? '
                    'Property dealers and owners are welcome — contact us and we\'ll list it for you.',
                    style: TextStyle(color: Color(0xFFCBD5E1), fontSize: 13, height: 1.6),
                  ),
                  const SizedBox(height: 14),
                  SizedBox(
                    width: double.infinity,
                    child: ElevatedButton.icon(
                      onPressed: () => launchUrl(
                        Uri.parse(Site.whatsappLink(
                            'Hi Realuxia Gold, I am interested in advertising / listing my property.')),
                        mode: LaunchMode.externalApplication,
                      ),
                      icon: const WhatsAppIcon(size: 18, color: Colors.white),
                      label: const Text('Contact Us on WhatsApp'),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: const Color(0xFF25D366),
                        foregroundColor: Colors.white,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 24),

          const Text('Frequently Asked Questions',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800)),
          const SizedBox(height: 12),
          ..._faqs.map(
            (faq) => Card(
              margin: const EdgeInsets.only(bottom: 10),
              child: ExpansionTile(
                tilePadding: const EdgeInsets.symmetric(horizontal: 16),
                childrenPadding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
                title: Text(faq.$1,
                    style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14)),
                iconColor: AppColors.goldDark,
                collapsedIconColor: AppColors.textMuted,
                children: [
                  Align(
                    alignment: Alignment.centerLeft,
                    child: Text(faq.$2,
                        style: const TextStyle(
                            fontSize: 13.5, height: 1.6, color: AppColors.textMuted)),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _ContactCard extends StatelessWidget {
  final IconData? icon;
  final Widget? customIcon;
  final String title;
  final String subtitle;
  final Color color;
  final VoidCallback onTap;

  const _ContactCard({
    this.icon,
    this.customIcon,
    required this.title,
    required this.subtitle,
    required this.color,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      child: ListTile(
        onTap: onTap,
        leading: CircleAvatar(
          backgroundColor: color.withValues(alpha: 0.12),
          child: customIcon ?? Icon(icon, color: color),
        ),
        title: Text(title, style: const TextStyle(fontWeight: FontWeight.w800)),
        subtitle: Text(subtitle,
            style: const TextStyle(fontSize: 12.5, color: AppColors.textMuted)),
        trailing: const Icon(Icons.open_in_new, size: 18, color: AppColors.textMuted),
      ),
    );
  }
}
