import 'dart:convert';
import 'dart:io';
// ignore: deprecated_member_use
import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import '../config.dart';
import '../models/property.dart';
import '../services/api.dart';
import '../theme.dart';

/// Create/edit property form for admins. Supports up to 6 photos + 1 video.
class AdminPropertyFormScreen extends StatefulWidget {
  final Property? property;
  const AdminPropertyFormScreen({super.key, this.property});

  @override
  State<AdminPropertyFormScreen> createState() => _AdminPropertyFormScreenState();
}

class _AdminPropertyFormScreenState extends State<AdminPropertyFormScreen> {
  final _formKey = GlobalKey<FormState>();
  final _picker = ImagePicker();

  late final TextEditingController _title;
  late final TextEditingController _price;
  late final TextEditingController _location;
  late final TextEditingController _address;
  late final TextEditingController _beds;
  late final TextEditingController _baths;
  late final TextEditingController _sizeValue;
  late final TextEditingController _description;

  String _type = 'SALE';
  String _category = 'HOUSE';
  String _city = 'Lahore';
  String _sizeUnit = 'Marla';
  String _status = 'AVAILABLE';
  bool _isFeatured = false;
  final Set<String> _amenities = {};
  List<String> _cities = Site.majorCities;

  final List<File> _newImages = [];
  File? _newVideo;
  bool _removeVideo = false;
  bool _saving = false;
  String? _error;

  static const _amenityOptions = [
    'Parking', 'Garden', 'Security', 'Lift', 'Mosque',
    'Park Nearby', 'Commercial Area Nearby', 'Corner Plot', 'Lawn',
  ];

  bool get _isEdit => widget.property != null;

  @override
  void initState() {
    super.initState();
    final p = widget.property;
    _title = TextEditingController(text: p?.title ?? '');
    _price = TextEditingController(text: p != null ? p.price.toStringAsFixed(0) : '');
    _location = TextEditingController(text: p?.location ?? '');
    _address = TextEditingController(text: p?.address ?? '');
    _beds = TextEditingController(text: p != null && p.beds > 0 ? '${p.beds}' : '');
    _baths = TextEditingController(text: p != null && p.baths > 0 ? '${p.baths}' : '');
    _description = TextEditingController(text: p?.description ?? '');
    _sizeValue = TextEditingController();

    if (p != null) {
      _type = p.type;
      _category = p.category;
      _city = p.city;
      _status = p.status;
      _isFeatured = p.isFeatured;
      _amenities.addAll(p.amenities);
      if (p.size != null) {
        final parts = p.size!.trim().split(RegExp(r'\s+'));
        _sizeValue.text = parts.first;
        if (parts.length > 1) _sizeUnit = parts.sublist(1).join(' ');
      }
    }

    Api.getCities(fallback: Site.majorCities).then((cities) {
      if (!mounted) return;
      setState(() {
        _cities = cities;
        // Keep the current selection valid even if its city was removed.
        if (!_cities.contains(_city)) _cities = [_city, ..._cities];
      });
    });
  }

  @override
  void dispose() {
    for (final c in [_title, _price, _location, _address, _beds, _baths, _sizeValue, _description]) {
      c.dispose();
    }
    super.dispose();
  }

  Future<void> _pickImages() async {
    final picked = await _picker.pickMultiImage(imageQuality: 85);
    if (picked.isEmpty) return;
    final existingCount = (_isEdit ? widget.property!.photoUrls.length : 0) + _newImages.length;
    final room = 6 - existingCount;
    if (room <= 0) {
      _toast('Maximum 6 images allowed');
      return;
    }
    setState(() {
      _newImages.addAll(picked.take(room).map((x) => File(x.path)));
    });
  }

  Future<void> _pickVideo() async {
    final picked = await _picker.pickVideo(source: ImageSource.gallery);
    if (picked != null) {
      setState(() {
        _newVideo = File(picked.path);
        _removeVideo = false;
      });
    }
  }

  void _toast(String msg) {
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(msg)));
  }

  Future<void> _submit() async {
    if (!(_formKey.currentState?.validate() ?? false)) return;
    if (_sizeValue.text.trim().isEmpty) {
      _toast('Area size is required (e.g. 5 Marla or 1 Kanal)');
      return;
    }

    setState(() {
      _saving = true;
      _error = null;
    });

    try {
      final fields = <String, String>{
        'title': _title.text.trim(),
        'price': _price.text.trim(),
        'type': _type,
        'category': _category,
        'city': _city,
        'location': _location.text.trim(),
        'address': _address.text.trim(),
        'beds': _beds.text.trim().isEmpty ? '0' : _beds.text.trim(),
        'baths': _baths.text.trim().isEmpty ? '0' : _baths.text.trim(),
        'size': '${_sizeValue.text.trim()} $_sizeUnit'.trim(),
        'description': _description.text.trim(),
        'status': _status,
        'isFeatured': '$_isFeatured',
        'amenities': jsonEncode(_amenities.toList()),
      };

      if (_isEdit) {
        // Preserve existing photos; new uploads are appended.
        final keep = widget.property!.photoUrls;
        fields['keepImages'] = keep.isEmpty ? '[]' : '[${keep.map((u) => '"$u"').join(',')}]';
        await Api.updateProperty(
          widget.property!.id,
          fields: fields,
          images: _newImages,
          video: _newVideo,
          removeVideo: _removeVideo && _newVideo == null,
        );
      } else {
        if (_newImages.isEmpty) {
          setState(() {
            _saving = false;
            _error = 'At least one image is required';
          });
          return;
        }
        await Api.createProperty(fields: fields, images: _newImages, video: _newVideo);
      }

      if (mounted) Navigator.of(context).pop(true);
    } catch (e) {
      if (mounted) {
        setState(() {
          _saving = false;
          _error = e.toString();
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text(_isEdit ? 'Edit Property' : 'Add Property')),
      body: Form(
        key: _formKey,
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            _field(_title, 'Title *', 'e.g. 5 Marla House for Sale in DHA Phase 6'),
            const SizedBox(height: 12),
            Row(
              children: [
                Expanded(
                  child: _field(_price, 'Price (PKR) *', 'e.g. 25000000',
                      keyboard: TextInputType.number),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: DropdownButtonFormField<String>(
                    initialValue: _type,
                    decoration: const InputDecoration(labelText: 'Type *'),
                    items: const [
                      DropdownMenuItem(value: 'SALE', child: Text('For Sale')),
                      DropdownMenuItem(value: 'RENT', child: Text('For Rent')),
                    ],
                    onChanged: (v) => setState(() => _type = v ?? 'SALE'),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 12),
            Row(
              children: [
                Expanded(
                  child: DropdownButtonFormField<String>(
                    initialValue: _category,
                    decoration: const InputDecoration(labelText: 'Category *'),
                    items: const [
                      DropdownMenuItem(value: 'HOUSE', child: Text('House')),
                      DropdownMenuItem(value: 'APARTMENT', child: Text('Apartment')),
                      DropdownMenuItem(value: 'PLOT', child: Text('Plot')),
                      DropdownMenuItem(value: 'COMMERCIAL', child: Text('Commercial Building')),
                    ],
                    onChanged: (v) => setState(() => _category = v ?? 'HOUSE'),
                  ),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: DropdownButtonFormField<String>(
                    initialValue: _city,
                    decoration: const InputDecoration(labelText: 'City *'),
                    items: _cities
                        .map((c) => DropdownMenuItem(value: c, child: Text(c)))
                        .toList(),
                    onChanged: (v) => setState(() => _city = v ?? 'Lahore'),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 12),
            _field(_location, 'Location / Society *', 'e.g. G Block DHA, Gujranwala'),
            const SizedBox(height: 12),
            _field(_address, 'Address', 'Full address (optional)', required: false),
            const SizedBox(height: 12),
            Row(
              children: [
                Expanded(child: _field(_beds, 'Beds', '0', keyboard: TextInputType.number, required: false)),
                const SizedBox(width: 10),
                Expanded(child: _field(_baths, 'Baths', '0', keyboard: TextInputType.number, required: false)),
                const SizedBox(width: 10),
                Expanded(
                  flex: 2,
                  child: Row(
                    children: [
                      Expanded(
                        flex: 2,
                        child: _field(_sizeValue, 'Area *', 'e.g. 5', required: false),
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        child: DropdownButtonFormField<String>(
                          initialValue: _sizeUnit,
                          decoration: const InputDecoration(labelText: 'Unit'),
                          items: const [
                            DropdownMenuItem(value: 'Marla', child: Text('Marla')),
                            DropdownMenuItem(value: 'Kanal', child: Text('Kanal')),
                            DropdownMenuItem(value: 'Sq. Ft.', child: Text('Sq. Ft.')),
                          ],
                          onChanged: (v) => setState(() => _sizeUnit = v ?? 'Marla'),
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
            const SizedBox(height: 12),
            TextFormField(
              controller: _description,
              maxLines: 6,
              decoration: const InputDecoration(
                labelText: 'Description',
                alignLabelWithHint: true,
              ),
            ),
            const SizedBox(height: 16),

            // ---- Photos ----
            _sectionLabel('Photos (max 6)'),
            Wrap(
              spacing: 10,
              runSpacing: 10,
              children: [
                ...(_isEdit
                    ? widget.property!.photoUrls.take(6).map(
                          (u) => _Thumb(url: u, onRemove: null),
                        )
                    : const <Widget>[]),
                ..._newImages.asMap().entries.map(
                      (e) => _Thumb(
                        file: e.value,
                        onRemove: () => setState(() => _newImages.removeAt(e.key)),
                      ),
                    ),
                if (((_isEdit ? widget.property!.photoUrls.length : 0) +
                        _newImages.length) <
                    6)
                  InkWell(
                    onTap: _pickImages,
                    borderRadius: BorderRadius.circular(12),
                    child: Container(
                      width: 84,
                      height: 84,
                      decoration: BoxDecoration(
                        border: Border.all(color: const Color(0xFFE2E8F0)),
                        borderRadius: BorderRadius.circular(12),
                        color: Colors.white,
                      ),
                      child: const Icon(Icons.add_photo_alternate_outlined,
                          color: AppColors.textMuted),
                    ),
                  ),
              ],
            ),
            const SizedBox(height: 16),

            // ---- Video ----
            _sectionLabel('Video (optional, MP4)'),
            if (_isEdit && widget.property!.videoUrl != null && !_removeVideo && _newVideo == null)
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text('Current video attached',
                      style: TextStyle(fontSize: 12, color: AppColors.textMuted)),
                  CheckboxListTile(
                    contentPadding: EdgeInsets.zero,
                    title: const Text('Remove current video', style: TextStyle(fontSize: 13)),
                    value: _removeVideo,
                    onChanged: (v) => setState(() => _removeVideo = v ?? false),
                    controlAffinity: ListTileControlAffinity.leading,
                    dense: true,
                  ),
                ],
              ),
            if (_newVideo != null)
              Container(
                padding: const EdgeInsets.all(10),
                decoration: BoxDecoration(
                  color: const Color(0xFFF1F5F9),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Row(
                  children: [
                    const Icon(Icons.videocam, color: AppColors.goldDark),
                    const SizedBox(width: 8),
                    Expanded(
                      child: Text(_newVideo!.path.split('/').last,
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(fontSize: 12)),
                    ),
                    IconButton(
                      icon: const Icon(Icons.close, size: 18),
                      onPressed: () => setState(() => _newVideo = null),
                    ),
                  ],
                ),
              )
            else
              OutlinedButton.icon(
                onPressed: _pickVideo,
                icon: const Icon(Icons.video_library_outlined),
                label: Text(_isEdit && widget.property!.videoUrl != null
                    ? 'Replace Video'
                    : 'Upload Video'),
              ),
            const SizedBox(height: 16),

            // ---- Status / Featured ----
            Row(
              children: [
                Expanded(
                  child: DropdownButtonFormField<String>(
                    initialValue: _status,
                    decoration: const InputDecoration(labelText: 'Status'),
                    items: const [
                      DropdownMenuItem(value: 'AVAILABLE', child: Text('Available')),
                      DropdownMenuItem(value: 'SOLD', child: Text('Sold')),
                      DropdownMenuItem(value: 'RENTED', child: Text('Rented')),
                    ],
                    onChanged: (v) => setState(() => _status = v ?? 'AVAILABLE'),
                  ),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: CheckboxListTile(
                    title: const Text('Featured', style: TextStyle(fontSize: 13)),
                    value: _isFeatured,
                    onChanged: (v) => setState(() => _isFeatured = v ?? false),
                    controlAffinity: ListTileControlAffinity.leading,
                    contentPadding: EdgeInsets.zero,
                    dense: true,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 12),

            // ---- Amenities ----
            _sectionLabel('Amenities'),
            Wrap(
              spacing: 8,
              runSpacing: 4,
              children: _amenityOptions.map((a) {
                final sel = _amenities.contains(a);
                return FilterChip(
                  label: Text(a, style: const TextStyle(fontSize: 12)),
                  selected: sel,
                  onSelected: (v) => setState(
                    () => v ? _amenities.add(a) : _amenities.remove(a),
                  ),
                  selectedColor: AppColors.gold.withValues(alpha: 0.25),
                  checkmarkColor: AppColors.goldDark,
                );
              }).toList(),
            ),

            if (_error != null) ...[
              const SizedBox(height: 16),
              Text(_error!,
                  textAlign: TextAlign.center,
                  style: const TextStyle(color: Colors.red, fontSize: 13)),
            ],
            const SizedBox(height: 20),

            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                onPressed: _saving ? null : _submit,
                child: _saving
                    ? const SizedBox(
                        height: 20,
                        width: 20,
                        child: CircularProgressIndicator(
                            strokeWidth: 2, color: AppColors.navy900),
                      )
                    : Text(_isEdit ? 'Update Listing' : 'Publish Listing'),
              ),
            ),
            const SizedBox(height: 30),
          ],
        ),
      ),
    );
  }

  Widget _field(TextEditingController c, String label, String hint,
      {TextInputType? keyboard, bool required = true}) {
    return TextFormField(
      controller: c,
      keyboardType: keyboard,
      decoration: InputDecoration(labelText: label, hintText: hint),
      validator: required
          ? (v) => (v == null || v.trim().isEmpty) ? 'Required' : null
          : null,
    );
  }

  Widget _sectionLabel(String text) => Padding(
        padding: const EdgeInsets.only(bottom: 8),
        child: Text(text,
            style: const TextStyle(
                fontSize: 13,
                fontWeight: FontWeight.w800,
                color: AppColors.textMuted,
                letterSpacing: 0.5)),
      );
}

class _Thumb extends StatelessWidget {
  final String? url;
  final File? file;
  final VoidCallback? onRemove;

  const _Thumb({this.url, this.file, this.onRemove});

  @override
  Widget build(BuildContext context) {
    return Stack(
      children: [
        ClipRRect(
          borderRadius: BorderRadius.circular(12),
          child: url != null
              ? Image.network(url!,
                  width: 84, height: 84, fit: BoxFit.cover,
                  errorBuilder: (_, __, ___) => _placeholder())
              : Image.file(file!,
                  width: 84, height: 84, fit: BoxFit.cover),
        ),
        if (onRemove != null)
          Positioned(
            top: 4,
            right: 4,
            child: GestureDetector(
              onTap: onRemove,
              child: Container(
                padding: const EdgeInsets.all(3),
                decoration: const BoxDecoration(
                  color: Colors.black54,
                  shape: BoxShape.circle,
                ),
                child: const Icon(Icons.close, size: 14, color: Colors.white),
              ),
            ),
          ),
      ],
    );
  }

  Widget _placeholder() => Container(
        width: 84,
        height: 84,
        color: const Color(0xFFE8EAF2),
        child: const Icon(Icons.image_not_supported_outlined,
            color: AppColors.textMuted),
      );
}
