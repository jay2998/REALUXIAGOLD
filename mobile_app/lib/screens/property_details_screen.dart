// ignore: deprecated_member_use
import 'package:flutter/material.dart';
import 'package:cached_network_image/cached_network_image.dart';
import 'package:url_launcher/url_launcher.dart';
import 'package:video_player/video_player.dart';
import '../config.dart';
import '../models/property.dart';
import '../services/api.dart';
import '../services/compare_service.dart';
import '../theme.dart';
import '../widgets/mortgage_calculator.dart';
import '../widgets/whatsapp_logo.dart';
import 'customer_chat_screen.dart';

class PropertyDetailsScreen extends StatefulWidget {
  final Property property;
  const PropertyDetailsScreen({super.key, required this.property});

  @override
  State<PropertyDetailsScreen> createState() => _PropertyDetailsScreenState();
}

class _PropertyDetailsScreenState extends State<PropertyDetailsScreen> {
  late Property _property;
  int _imageIndex = 0;

  @override
  void initState() {
    super.initState();
    _property = widget.property;
    _refresh();
  }

  Future<void> _refresh() async {
    try {
      final full = await Api.getProperty(_property.id);
      if (mounted) setState(() => _property = full);
    } catch (_) {
      // keep the summary object we already have
    }
  }

  void _openWhatsApp() {
    final msg = Uri.encodeComponent(
      'Hi Realuxia Gold, I am interested in "${_property.title}" '
      '(${Site.formatPrice(_property.price)}) at ${_property.location}, ${_property.city}. '
      'Please share more details.',
    );
    launchUrl(
      Uri.parse('https://wa.me/${Site.whatsappNumber}?text=$msg'),
      mode: LaunchMode.externalApplication,
    );
  }

  void _openEmail() {
    final subject = Uri.encodeComponent('Enquiry: ${_property.title}');
    final body = Uri.encodeComponent(
      'Hi Realuxia Gold,\n\nI am interested in "${_property.title}" '
      '(${Site.formatPrice(_property.price)}) at ${_property.location}, ${_property.city}.\n\n'
      'Please share more details.\n\nRegards',
    );
    launchUrl(Uri.parse('mailto:${Site.email}?subject=$subject&body=$body'));
  }

  void _openSellerChat() {
    final inquiry =
        'Hi, I am interested in "${_property.title}" (${Site.formatPrice(_property.price)}) at ${_property.location}, ${_property.city}. Please share more details.';
    Navigator.of(context).push(MaterialPageRoute(
      builder: (_) => CustomerChatScreen(initialMessage: inquiry),
    ));
  }

  Future<void> _callSeller() async {
    final phone = _property.agent?.phone;
    if (phone == null || phone.trim().isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Seller phone number is not available.')),
      );
      return;
    }
    await launchUrl(Uri(scheme: 'tel', path: phone),
        mode: LaunchMode.externalApplication);
  }

  void _openGoogleMaps() {
    final query = Uri.encodeComponent(
        '${_property.location}, ${_property.city}, Pakistan');
    launchUrl(
      Uri.parse('https://www.google.com/maps/search/?api=1&query=$query'),
      mode: LaunchMode.externalApplication,
    );
  }

  void _shareBrochure() {
    final text = Uri.encodeComponent(
      '🏡 *REALUXIA GOLD PROPERTY BROCHURE*\n\n'
      '📌 *Title*: ${_property.title}\n'
      '💰 *Price*: ${Site.formatPrice(_property.price)}\n'
      '📍 *Location*: ${_property.location}, ${_property.city}\n'
      '📐 *Size*: ${_property.size ?? 'N/A'}\n'
      '🛏️ *Beds*: ${_property.beds} | 🛁 *Baths*: ${_property.baths}\n'
      '✨ *Type*: ${_property.isSale ? 'For Sale' : 'For Rent'}\n\n'
      '💬 *Contact Realuxia Gold*: https://wa.me/${Site.whatsappNumber}',
    );
    launchUrl(
      Uri.parse('https://wa.me/?text=$text'),
      mode: LaunchMode.externalApplication,
    );
  }

  void _openCalculator() {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (_) => MortgageCalculatorSheet(initialPrice: _property.price),
    );
  }

  @override
  Widget build(BuildContext context) {
    final photos = _property.photoUrls;
    final videos = _property.videoUrls;
    final gallery = photos.isNotEmpty ? photos : [_property.fallbackImage];
    final isComparing = CompareService.instance.isComparing(_property.id);

    return Scaffold(
      body: CustomScrollView(
        slivers: [
          // ---- Gallery ----
          SliverAppBar(
            expandedHeight: 280,
            pinned: true,
            backgroundColor: AppColors.navy800,
            actions: [
              IconButton(
                icon: Icon(
                  Icons.compare_arrows_rounded,
                  color: isComparing ? AppColors.goldBright : Colors.white,
                ),
                onPressed: () {
                  CompareService.instance.toggleCompare(_property);
                  setState(() {});
                },
                tooltip: 'Compare Property',
              ),
              IconButton(
                icon: const Icon(Icons.share_outlined, color: Colors.white),
                onPressed: _shareBrochure,
                tooltip: 'Share Brochure',
              ),
            ],
            flexibleSpace: FlexibleSpaceBar(
              background: Stack(
                fit: StackFit.expand,
                children: [
                  PageView.builder(
                    itemCount: gallery.length,
                    onPageChanged: (i) => setState(() => _imageIndex = i),
                    itemBuilder: (_, i) => CachedNetworkImage(
                      imageUrl: gallery[i],
                      fit: BoxFit.cover,
                      placeholder: (_, __) =>
                          Container(color: const Color(0xFFE8EAF2)),
                      errorWidget: (_, __, ___) => Container(
                        color: const Color(0xFFE8EAF2),
                        child: const Icon(Icons.home_work_outlined,
                            size: 64, color: AppColors.textMuted),
                      ),
                    ),
                  ),
                  if (gallery.length > 1)
                    Positioned(
                      bottom: 12,
                      right: 12,
                      child: Container(
                        padding: const EdgeInsets.symmetric(
                            horizontal: 10, vertical: 4),
                        decoration: BoxDecoration(
                          color: Colors.black54,
                          borderRadius: BorderRadius.circular(12),
                        ),
                        child: Text('${_imageIndex + 1} / ${gallery.length}',
                            style: const TextStyle(
                                color: Colors.white, fontSize: 12)),
                      ),
                    ),
                  Positioned(
                    bottom: 12,
                    left: 12,
                    child: Container(
                      padding: const EdgeInsets.symmetric(
                          horizontal: 10, vertical: 5),
                      decoration: BoxDecoration(
                        color:
                            _property.isSale ? AppColors.gold : AppColors.teal,
                        borderRadius: BorderRadius.circular(20),
                      ),
                      child: Text(
                        _property.isSale ? 'FOR SALE' : 'FOR RENT',
                        style: const TextStyle(
                            color: Colors.white,
                            fontSize: 11,
                            fontWeight: FontWeight.w800,
                            letterSpacing: 0.8),
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),

          SliverToBoxAdapter(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // ---- Header ----
                  Text(
                    Site.formatPrice(_property.price),
                    style: const TextStyle(
                      color: AppColors.goldDark,
                      fontSize: 26,
                      fontWeight: FontWeight.w800,
                    ),
                  ),
                  const SizedBox(height: 6),
                  Text(
                    _property.title,
                    style: const TextStyle(
                        fontSize: 20, fontWeight: FontWeight.w800, height: 1.3),
                  ),
                  const SizedBox(height: 6),
                  Row(
                    children: [
                      const Icon(Icons.location_on_outlined,
                          size: 16, color: AppColors.textMuted),
                      const SizedBox(width: 4),
                      Expanded(
                        child: Text(
                          '${_property.location}${_property.location.isNotEmpty ? ', ' : ''}${_property.city}',
                          style: const TextStyle(color: AppColors.textMuted),
                        ),
                      ),
                    ],
                  ),
                  if (_property.isFeatured) ...[
                    const SizedBox(height: 8),
                    const Row(
                      children: [
                        Icon(Icons.workspace_premium,
                            color: AppColors.gold, size: 16),
                        SizedBox(width: 4),
                        Text('Featured Listing',
                            style: TextStyle(
                                color: AppColors.goldDark,
                                fontWeight: FontWeight.w700,
                                fontSize: 12)),
                      ],
                    ),
                  ],
                  const SizedBox(height: 20),

                  // ---- Specs ----
                  _SpecsCard(property: _property),
                  const SizedBox(height: 16),

                  // ---- Interactive Map & Financial Calculator Action Cards ----
                  Row(
                    children: [
                      Expanded(
                        child: OutlinedButton.icon(
                          onPressed: _openGoogleMaps,
                          icon: const Icon(Icons.map_outlined, size: 18),
                          label: const Text('Open Map',
                              style: TextStyle(fontSize: 12.5)),
                          style: OutlinedButton.styleFrom(
                            foregroundColor: AppColors.navy800,
                            side:
                                const BorderSide(color: AppColors.borderLight),
                            padding: const EdgeInsets.symmetric(vertical: 12),
                          ),
                        ),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: ElevatedButton.icon(
                          onPressed: _openCalculator,
                          icon: const Icon(Icons.calculate_outlined, size: 18),
                          label: const Text('Installment Calc',
                              style: TextStyle(fontSize: 12.5)),
                          style: ElevatedButton.styleFrom(
                            backgroundColor: AppColors.navy800,
                            foregroundColor: AppColors.goldBright,
                            padding: const EdgeInsets.symmetric(vertical: 12),
                          ),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 16),

                  // ---- Videos ----
                  if (videos.isNotEmpty) ...[
                    _SectionTitle(
                        'Property Video${videos.length > 1 ? 's' : ''}'),
                    ...videos.map((v) => Padding(
                          padding: const EdgeInsets.only(bottom: 12),
                          child: _VideoPlayer(url: v),
                        )),
                    const SizedBox(height: 8),
                  ],

                  // ---- Description ----
                  if (_property.description != null &&
                      _property.description!.trim().isNotEmpty) ...[
                    const _SectionTitle('Description'),
                    Card(
                      child: Padding(
                        padding: const EdgeInsets.all(16),
                        child: Text(
                          _property.description!,
                          style: const TextStyle(
                              fontSize: 14,
                              height: 1.7,
                              color: Color(0xFF334155)),
                        ),
                      ),
                    ),
                    const SizedBox(height: 16),
                  ],

                  // ---- Amenities ----
                  if (_property.amenities.isNotEmpty) ...[
                    const _SectionTitle('Amenities'),
                    Card(
                      child: Padding(
                        padding: const EdgeInsets.all(16),
                        child: Wrap(
                          spacing: 8,
                          runSpacing: 8,
                          children: _property.amenities
                              .map((a) => Container(
                                    padding: const EdgeInsets.symmetric(
                                        horizontal: 12, vertical: 7),
                                    decoration: BoxDecoration(
                                      color: const Color(0xFFF1F5F9),
                                      borderRadius: BorderRadius.circular(20),
                                      border: Border.all(
                                          color: const Color(0xFFE2E8F0)),
                                    ),
                                    child: Text(a,
                                        style: const TextStyle(
                                            fontSize: 12.5,
                                            fontWeight: FontWeight.w600,
                                            color: AppColors.navy800)),
                                  ))
                              .toList(),
                        ),
                      ),
                    ),
                    const SizedBox(height: 16),
                  ],

                  // ---- Agent / Contact ----
                  const _SectionTitle('Contact'),
                  Card(
                    child: Padding(
                      padding: const EdgeInsets.all(16),
                      child: Column(
                        children: [
                          Row(
                            children: [
                              Container(
                                width: 48,
                                height: 48,
                                decoration: const BoxDecoration(
                                  shape: BoxShape.circle,
                                  color: AppColors.navy800,
                                ),
                                child: const Icon(Icons.support_agent,
                                    color: AppColors.gold, size: 26),
                              ),
                              const SizedBox(width: 12),
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      _property.agent?.name ??
                                          'Realuxia Gold Team',
                                      style: const TextStyle(
                                          fontWeight: FontWeight.w800,
                                          fontSize: 15),
                                    ),
                                    const Text('Verified Listing Partner',
                                        style: TextStyle(
                                            fontSize: 12,
                                            color: AppColors.textMuted)),
                                  ],
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 16),
                          Row(
                            children: [
                              Expanded(
                                child: ElevatedButton.icon(
                                  onPressed: _openWhatsApp,
                                  icon: const WhatsAppIcon(
                                      size: 18, color: Colors.white),
                                  label: const Text('WhatsApp'),
                                  style: ElevatedButton.styleFrom(
                                    backgroundColor: const Color(0xFF25D366),
                                    foregroundColor: Colors.white,
                                  ),
                                ),
                              ),
                              const SizedBox(width: 10),
                              Expanded(
                                child: OutlinedButton.icon(
                                  onPressed: _openEmail,
                                  icon: const Icon(Icons.email_outlined,
                                      size: 18),
                                  label: const Text('Email'),
                                  style: OutlinedButton.styleFrom(
                                    foregroundColor: AppColors.navy800,
                                    side: const BorderSide(
                                        color: AppColors.navy800),
                                  ),
                                ),
                              ),
                            ],
                          ),
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(height: 90),
                ],
              ),
            ),
          ),
        ],
      ),

      // ---- Sticky bottom CTA ----
      bottomNavigationBar: SafeArea(
        child: Container(
          padding: const EdgeInsets.fromLTRB(16, 10, 16, 10),
          decoration: const BoxDecoration(
            color: Colors.white,
            border: Border(top: BorderSide(color: Color(0xFFE8EAF2))),
          ),
          child: Row(
            children: [
              Expanded(
                child: ElevatedButton.icon(
                  onPressed: _openSellerChat,
                  icon: const Icon(Icons.chat_bubble_outline, size: 18),
                  label: const Text('Chat'),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: AppColors.navy800,
                    foregroundColor: Colors.white,
                  ),
                ),
              ),
              const SizedBox(width: 10),
              IconButton.filled(
                onPressed: _callSeller,
                icon: const Icon(Icons.call_outlined),
                style: IconButton.styleFrom(
                  backgroundColor: const Color(0xFF25D366),
                  foregroundColor: Colors.white,
                ),
              ),
              IconButton.filledTonal(
                onPressed: _openWhatsApp,
                icon: const WhatsAppIcon(size: 20, color: AppColors.navy800),
                tooltip: 'WhatsApp',
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _SectionTitle extends StatelessWidget {
  final String text;
  const _SectionTitle(this.text);

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 10),
      child: Text(text,
          style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w800)),
    );
  }
}

class _SpecsCard extends StatelessWidget {
  final Property property;
  const _SpecsCard({required this.property});

  @override
  Widget build(BuildContext context) {
    Widget spec(IconData icon, String label, String value) {
      return Expanded(
        child: Container(
          padding: const EdgeInsets.symmetric(vertical: 14, horizontal: 8),
          decoration: BoxDecoration(
            color: const Color(0xFFF8FAFC),
            borderRadius: BorderRadius.circular(14),
            border: Border.all(color: const Color(0xFFE8EAF2)),
          ),
          child: Column(
            children: [
              Icon(icon, color: AppColors.goldDark, size: 22),
              const SizedBox(height: 6),
              Text(value,
                  style: const TextStyle(
                      fontWeight: FontWeight.w800, fontSize: 14)),
              Text(label,
                  style: const TextStyle(
                      fontSize: 11, color: AppColors.textMuted)),
            ],
          ),
        ),
      );
    }

    return Card(
      child: Padding(
        padding: const EdgeInsets.all(12),
        child: Row(
          children: [
            spec(Icons.king_bed_outlined, 'Beds', '${property.beds}'),
            spec(Icons.bathtub_outlined, 'Baths', '${property.baths}'),
            spec(Icons.straighten, 'Area', property.size ?? '—'),
            spec(
              Icons.category_outlined,
              'Type',
              property.isHouse ? 'House' : 'Apartment',
            ),
          ],
        ),
      ),
    );
  }
}

class _VideoPlayer extends StatefulWidget {
  final String url;
  const _VideoPlayer({required this.url});

  @override
  State<_VideoPlayer> createState() => _VideoPlayerState();
}

class _VideoPlayerState extends State<_VideoPlayer> {
  VideoPlayerController? _controller;
  bool _failed = false;

  @override
  void initState() {
    super.initState();
    _controller = VideoPlayerController.networkUrl(Uri.parse(widget.url))
      ..initialize().then((_) {
        if (mounted) setState(() {});
      }).catchError((_) {
        if (mounted) setState(() => _failed = true);
      });
  }

  @override
  void dispose() {
    _controller?.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    if (_failed) {
      return Card(
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Row(
            children: [
              const Icon(Icons.videocam_off, color: AppColors.textMuted),
              const SizedBox(width: 8),
              const Expanded(
                child: Text('Video unavailable',
                    style: TextStyle(color: AppColors.textMuted)),
              ),
              TextButton(
                onPressed: () => launchUrl(Uri.parse(widget.url),
                    mode: LaunchMode.externalApplication),
                child: const Text('Open'),
              ),
            ],
          ),
        ),
      );
    }

    final c = _controller;
    if (c == null || !c.value.isInitialized) {
      return Card(
        child: AspectRatio(
          aspectRatio: 16 / 9,
          child: Container(
            color: Colors.black,
            child: const Center(
              child: CircularProgressIndicator(color: AppColors.gold),
            ),
          ),
        ),
      );
    }

    return Card(
      clipBehavior: Clip.antiAlias,
      child: AspectRatio(
        aspectRatio: c.value.aspectRatio,
        child: Stack(
          alignment: Alignment.center,
          children: [
            VideoPlayer(c),
            IconButton.filled(
              iconSize: 40,
              style: IconButton.styleFrom(
                backgroundColor: Colors.black54,
                foregroundColor: Colors.white,
              ),
              icon: Icon(c.value.isPlaying ? Icons.pause : Icons.play_arrow),
              onPressed: () => setState(() {
                c.value.isPlaying ? c.pause() : c.play();
              }),
            ),
            Positioned(
              bottom: 0,
              left: 0,
              right: 0,
              child: VideoProgressIndicator(c, allowScrubbing: true),
            ),
          ],
        ),
      ),
    );
  }
}
