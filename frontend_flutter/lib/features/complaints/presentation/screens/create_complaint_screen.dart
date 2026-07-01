import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:image_picker/image_picker.dart';

import '../../../../core/widgets/custom_button.dart';
import '../../../../core/widgets/custom_text_field.dart';
import '../../../../core/widgets/glass_card.dart';
import '../../data/models/department_model.dart';
import '../../providers/complaint_provider.dart';

class CreateComplaintScreen extends ConsumerStatefulWidget {
  const CreateComplaintScreen({super.key});

  @override
  ConsumerState<CreateComplaintScreen> createState() => _CreateComplaintScreenState();
}

class _CreateComplaintScreenState extends ConsumerState<CreateComplaintScreen> {
  final _formKey = GlobalKey<FormState>();
  final _titleController = TextEditingController();
  final _descriptionController = TextEditingController();
  final _locationController = TextEditingController();
  final _categoryController = TextEditingController();
  final ImagePicker _picker = ImagePicker();

  XFile? _pickedImage;
  DepartmentModel? _selectedDepartment;

  @override
  void dispose() {
    _titleController.dispose();
    _descriptionController.dispose();
    _locationController.dispose();
    _categoryController.dispose();
    super.dispose();
  }

  Future<void> _pickImage() async {
    final file = await _picker.pickImage(source: ImageSource.gallery, imageQuality: 70);
    if (file != null) {
      setState(() => _pickedImage = file);
    }
  }

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;

        final success = await ref.read(complaintActionProvider.notifier).createComplaint(
          title: _titleController.text.trim(),
          description: _descriptionController.text.trim(),
          location: _locationController.text.trim(),
          category: _categoryController.text.trim().isEmpty ? null : _categoryController.text.trim(),
          departmentId: _selectedDepartment?.id,
          imagePath: _pickedImage?.path,
        );

    if (!mounted) return;
    if (success) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Complaint submitted successfully.')),
      );
      if (context.canPop()) {
        context.pop();
      } else {
        context.go('/dashboard');
      }
    } else {
      final error = ref.read(complaintActionProvider).error.toString();
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(error)));
    }
  }

  @override
  Widget build(BuildContext context) {
    final actionState = ref.watch(complaintActionProvider);
    final departmentsAsync = ref.watch(departmentListProvider);

    return Scaffold(
      appBar: AppBar(title: const Text('Create Complaint')),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: GlassCard(
          child: Form(
            key: _formKey,
            child: Column(
              children: [
                CustomTextField(
                  controller: _titleController,
                  label: 'Complaint Title',
                  validator: (value) => (value == null || value.isEmpty) ? 'Title is required' : null,
                ),
                const SizedBox(height: 16),
                CustomTextField(
                  controller: _descriptionController,
                  label: 'Description',
                  maxLines: 5,
                  validator: (value) =>
                      (value == null || value.isEmpty) ? 'Description is required' : null,
                ),
                const SizedBox(height: 16),
                CustomTextField(
                  controller: _locationController,
                  label: 'Location',
                  validator: (value) =>
                      (value == null || value.isEmpty) ? 'Location is required' : null,
                ),
                const SizedBox(height: 16),
                CustomTextField(
                  controller: _categoryController,
                  label: 'Manual Category (Optional)',
                ),
                const SizedBox(height: 16),
                departmentsAsync.when(
                  data: (departments) => DropdownButtonFormField<DepartmentModel>(
                    value: _selectedDepartment,
                    decoration: const InputDecoration(
                      labelText: 'Department (Optional Override)',
                    ),
                    items: [
                      const DropdownMenuItem<DepartmentModel>(
                        value: null,
                        child: Text('Auto-detect Department'),
                      ),
                      ...departments.map(
                        (department) => DropdownMenuItem<DepartmentModel>(
                          value: department,
                          child: Text(department.name),
                        ),
                      ),
                    ],
                    onChanged: (value) => setState(() => _selectedDepartment = value),
                  ),
                  loading: () => const Padding(
                    padding: EdgeInsets.symmetric(vertical: 8),
                    child: LinearProgressIndicator(),
                  ),
                  error: (_, __) => const Text('Departments failed to load'),
                ),
                const SizedBox(height: 16),
                OutlinedButton.icon(
                  onPressed: _pickImage,
                  icon: const Icon(Icons.image_outlined),
                  label: Text(_pickedImage == null ? 'Attach Image' : _pickedImage!.name),
                ),
                const SizedBox(height: 24),
                CustomButton(
                  label: 'Submit Complaint',
                  onPressed: _submit,
                  isLoading: actionState.isLoading,
                  icon: Icons.send_rounded,
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
