// ignore: deprecated_member_use
import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import '../config.dart';
import '../theme.dart';
import '../widgets/whatsapp_logo.dart';

class AboutScreen extends StatelessWidget {
  const AboutScreen({super.key});

  void _openWhatsApp() {
    launchUrl(Uri.parse(Site.whatsappLink('Hi Realuxia Gold, I would like to know more about you.')),
        mode: LaunchMode.externalApplication);
  }

  void _openEmail() {
    launchUrl(Uri.parse(Site.emailLink('About Realuxia Gold')));
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF7F5EF),
      appBar: AppBar(
        title: const Text('About Us'),
        backgroundColor: AppColors.navy800,
        foregroundColor: Colors.white,
      ),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(16, 20, 16, 32),
        children: [
          // ---- Brand header ----
          Container(
            padding: const EdgeInsets.symmetric(vertical: 28, horizontal: 20),
            decoration: BoxDecoration(
              gradient: const LinearGradient(
                colors: [AppColors.navy900, AppColors.navy800, AppColors.navy700],
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
              ),
              borderRadius: BorderRadius.circular(20),
            ),
            child: Column(
              children: [
                Image.asset('assets/images/realuxia_logo.png', height: 72, fit: BoxFit.contain),
                const SizedBox(height: 12),
                const Text(
                  'Elevating every address.',
                  style: TextStyle(
                    color: AppColors.gold,
                    fontSize: 14,
                    fontWeight: FontWeight.w600,
                    letterSpacing: 0.6,
                  ),
                ),
                const SizedBox(height: 6),
                const Text(
                  'REALUXIA GOLD',
                  style: TextStyle(
                    color: Colors.white,
                    fontSize: 12,
                    fontWeight: FontWeight.w800,
                    letterSpacing: 3,
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 20),

          // ---- Story ----
          const _SectionTitle('Who we are'),
          const SizedBox(height: 8),
          const _Card(
            child: Text(
              'Realuxia Gold is a Pakistani real estate platform built to make property '
              'search simple, transparent, and premium. We showcase verified houses and '
              'apartments across Pakistan\'s major cities — from luxury DHA addresses to '
              'family homes — so buyers and renters can explore, compare, and connect '
              'directly with owners and dealers.',
              style: TextStyle(fontSize: 13.5, height: 1.6, color: AppColors.text),
            ),
          ),
          const SizedBox(height: 16),

          const _SectionTitle('What we offer'),
          const SizedBox(height: 8),
          const _Card(
            child: Column(
              children: [
                _FeatureRow(Icons.search_rounded, 'Curated listings',
                    'Houses and apartments across Pakistan\'s top cities'),
                Divider(height: 20, color: AppColors.borderLight),
                _FeatureRow(Icons.payments_outlined, 'Clear pricing',
                    'PKR pricing in Crore/Lac with area in Marla, Kanal and sq. ft.'),
                Divider(height: 20, color: AppColors.borderLight),
                _FeatureRow(Icons.videocam_outlined, 'Photos & video tours',
                    'Every listing includes high-quality images and video walkthroughs'),
                Divider(height: 20, color: AppColors.borderLight),
                _FeatureRow(Icons.chat_outlined, 'Direct contact',
                    'Reach owners and dealers instantly on WhatsApp or email'),
              ],
            ),
          ),
          const SizedBox(height: 16),

          const _SectionTitle('Coverage'),
          const SizedBox(height: 8),
          _Card(
            child: Wrap(
              spacing: 8,
              runSpacing: 8,
              children: Site.majorCities
                  .map((c) => Container(
                        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                        decoration: BoxDecoration(
                          color: AppColors.navy800.withValues(alpha: 0.06),
                          borderRadius: BorderRadius.circular(20),
                          border: Border.all(color: AppColors.borderLight),
                        ),
                        child: Text(c,
                            style: const TextStyle(
                                fontSize: 12,
                                fontWeight: FontWeight.w700,
                                color: AppColors.navy800)),
                      ))
                  .toList(),
            ),
          ),
          const SizedBox(height: 20),

          // ---- Contact ----
          Row(
            children: [
              Expanded(
                child: FilledButton.icon(
                  onPressed: _openWhatsApp,
                  style: FilledButton.styleFrom(
                    backgroundColor: const Color(0xFF25D366),
                    foregroundColor: Colors.white,
                    padding: const EdgeInsets.symmetric(vertical: 14),
                    shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(14)),
                  ),
                  icon: const WhatsAppIcon(size: 20, color: Colors.white),
                  label: const Text('WhatsApp Us',
                      style: TextStyle(fontWeight: FontWeight.w800)),
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: OutlinedButton.icon(
                  onPressed: _openEmail,
                  style: OutlinedButton.styleFrom(
                    foregroundColor: AppColors.navy800,
                    side: const BorderSide(color: AppColors.borderLight),
                    padding: const EdgeInsets.symmetric(vertical: 14),
                    shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(14)),
                  ),
                  icon: const Icon(Icons.email_outlined, size: 20),
                  label: const Text('Email Us',
                      style: TextStyle(fontWeight: FontWeight.w800)),
                ),
              ),
            ],
          ),
          const SizedBox(height: 24),
          const Center(
            child: Text(
              'REALUXIA GOLD v1.0.0\nElevating Every Address',
              textAlign: TextAlign.center,
              style: TextStyle(fontSize: 11, color: AppColors.textMuted, height: 1.5),
            ),
          ),
        ],
      ),
    );
  }
}

class _SectionTitle extends StatelessWidget {
  final String title;
  const _SectionTitle(this.title);

  @override
  Widget build(BuildContext context) {
    return Text(
      title.toUpperCase(),
      style: const TextStyle(
        fontSize: 12,
        fontWeight: FontWeight.w800,
        color: AppColors.goldDark,
        letterSpacing: 0.8,
      ),
    );
  }
}

class _Card extends StatelessWidget {
  final Widget child;
  const _Card({required this.child});

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: AppColors.borderLight),
      ),
      child: child,
    );
  }
}

class _FeatureRow extends StatelessWidget {
  final IconData icon;
  final String title;
  final String subtitle;
  const _FeatureRow(this.icon, this.title, this.subtitle);

  @override
  Widget build(BuildContext context) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Container(
          padding: const EdgeInsets.all(8),
          decoration: BoxDecoration(
            color: AppColors.gold.withValues(alpha: 0.15),
            borderRadius: BorderRadius.circular(10),
          ),
          child: Icon(icon, size: 20, color: AppColors.goldDark),
        ),
        const SizedBox(width: 12),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(title,
                  style: const TextStyle(
                      fontWeight: FontWeight.w800,
                      fontSize: 13.5,
                      color: AppColors.navy800)),
              const SizedBox(height: 2),
              Text(subtitle,
                  style: const TextStyle(fontSize: 12, color: AppColors.textMuted)),
            ],
          ),
        ),
      ],
    );
  }
}
