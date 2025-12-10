
import React, { useState, useRef } from 'react';
import { VendorProfile } from '../types';
import { User, Building2, MapPin, Phone, Mail, FileCheck, ShieldCheck, Edit2, Save, UploadCloud, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ProfileProps {
  initialData: VendorProfile | null;
  onSave: (profile: VendorProfile) => void;
  userEmail: string;
  embedded?: boolean;
}

export const Profile: React.FC<ProfileProps> = ({ initialData, onSave, userEmail, embedded = false }) => {
  const [isEditing, setIsEditing] = useState(!initialData); // Edit mode if no data
  const [formData, setFormData] = useState<VendorProfile>(
    initialData || {
      name: '',
      gstin: '',
      address: '',
      phone: '',
      email: userEmail,
      logoUrl: ''
    }
  );
  
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isSaved, setIsSaved] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Validation Patterns
  const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
  const PHONE_REGEX = /^\d{10}$/;

  const validate = () => {
    const newErrors: { [key: string]: string } = {};
    
    if (!formData.name.trim()) newErrors.name = "Business name is required";
    
    // GSTIN Mandatory Check
    if (!formData.gstin) {
        newErrors.gstin = "GSTIN is required";
    } else if (!GSTIN_REGEX.test(formData.gstin)) {
        newErrors.gstin = "Invalid GSTIN format (e.g., 29ABCDE1234F1Z5)";
    }
    
    if (formData.phone && !PHONE_REGEX.test(formData.phone)) {
        newErrors.phone = "Phone must be 10 digits";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (validate()) {
      onSave(formData);
      setIsEditing(false);
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 3000);
    }
  };

  const handleChange = (field: keyof VendorProfile, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleLogoButtonClick = () => {
    if (isEditing && fileInputRef.current) {
        fileInputRef.current.click();
    }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (reader.result) {
            handleChange('logoUrl', reader.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className={`h-full overflow-y-auto ${embedded ? '' : 'p-4 md:p-8 lg:p-12 max-w-5xl mx-auto'}`}>
      {!embedded && (
          <div className="mb-6 md:mb-8">
            <h2 className="text-2xl md:text-3xl font-bold text-text-light-primary dark:text-white flex items-center gap-3">
                <Building2 className="h-6 w-6 md:h-8 md:w-8 text-primary-500" />
                Business Profile
            </h2>
            <p className="text-sm md:text-base text-text-light-tertiary dark:text-text-dark-tertiary mt-2">
                Manage your business identity. These details will be auto-filled on all generated invoices.
            </p>
          </div>
      )}

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-surface-0 dark:bg-surface-800 rounded-3xl shadow-lg border border-surface-200 dark:border-surface-700 overflow-hidden relative"
      >
          {/* Header / Banner */}
          <div className="h-28 md:h-32 bg-gradient-to-r from-primary-600 to-secondary-500 relative">
             <div className="absolute -bottom-10 md:-bottom-12 left-6 md:left-12 flex items-end gap-4">
                 
                 {/* Logo Container (Display Only) */}
                 <div 
                    className="h-20 w-20 md:h-24 md:w-24 rounded-2xl bg-white dark:bg-surface-700 border-4 border-white dark:border-surface-800 shadow-lg flex items-center justify-center overflow-hidden relative"
                 >
                    {formData.logoUrl ? (
                        <img src={formData.logoUrl} alt="Logo" className="w-full h-full object-cover" />
                    ) : (
                        <Building2 className="h-8 w-8 md:h-10 md:w-10 text-primary-300" />
                    )}
                 </div>

                 {/* Upload Button (Button ONLY logic as requested) */}
                 {isEditing && (
                    <div className="mb-4">
                        <button 
                            type="button"
                            onClick={handleLogoButtonClick}
                            className="flex items-center gap-2 px-3 py-1.5 bg-black/20 hover:bg-black/40 text-white rounded-lg transition backdrop-blur-sm text-sm font-medium border border-white/20 shadow-sm"
                        >
                            <UploadCloud size={16}/> Upload Logo
                        </button>
                    </div>
                 )}
                 
                 {/* Hidden File Input */}
                 <input 
                    type="file" 
                    ref={fileInputRef}
                    onChange={handleLogoUpload}
                    className="hidden" 
                    accept="image/*"
                 />
             </div>
             
             {/* Edit Toggle */}
             <div className="absolute top-4 right-4 md:top-6 md:right-6">
                {!isEditing ? (
                    <button 
                        onClick={() => setIsEditing(true)}
                        className="flex items-center gap-2 px-3 py-1.5 md:px-4 md:py-2 bg-white/10 backdrop-blur-md hover:bg-white/20 text-white rounded-xl transition font-medium border border-white/20 text-sm md:text-base"
                    >
                        <Edit2 size={16} /> Edit Profile
                    </button>
                ) : (
                    <button 
                        onClick={handleSave}
                        className="flex items-center gap-2 px-4 py-1.5 md:px-6 md:py-2 bg-white text-primary-600 hover:bg-surface-50 rounded-xl transition font-bold shadow-lg text-sm md:text-base"
                    >
                        <Save size={16} /> Save Changes
                    </button>
                )}
             </div>
          </div>

          <div className="pt-14 pb-8 px-6 md:pt-16 md:pb-12 md:px-12">
              
              {/* Success Toast */}
              <AnimatePresence>
                  {isSaved && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mb-6 p-4 bg-success-50 dark:bg-success-500/10 border border-success-200 dark:border-success-500/20 text-success-700 dark:text-success-400 rounded-xl flex items-center gap-3"
                      >
                          <ShieldCheck size={20} />
                          Profile updated successfully!
                      </motion.div>
                  )}
              </AnimatePresence>

              {/* Form Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                  
                  {/* Name */}
                  <div className="space-y-2">
                      <label className="text-sm font-semibold text-text-light-secondary dark:text-text-dark-secondary">Business Name <span className="text-error-500">*</span></label>
                      <div className="relative">
                          <User className="absolute left-3 top-3.5 h-5 w-5 text-text-light-muted" />
                          <input 
                              type="text" 
                              disabled={!isEditing}
                              value={formData.name}
                              onChange={(e) => handleChange('name', e.target.value)}
                              className={`w-full pl-10 pr-4 py-3 bg-surface-50 dark:bg-surface-900 border ${errors.name ? 'border-error-500 ring-1 ring-error-500' : 'border-surface-200 dark:border-surface-600'} rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition disabled:opacity-60 disabled:cursor-not-allowed dark:text-white`}
                              placeholder="e.g. Acme Solutions Pvt Ltd"
                          />
                      </div>
                      {errors.name && <p className="text-xs text-error-500 flex items-center mt-1"><AlertCircle size={12} className="mr-1"/> {errors.name}</p>}
                  </div>

                  {/* GSTIN */}
                  <div className="space-y-2">
                      <label className="text-sm font-semibold text-text-light-secondary dark:text-text-dark-secondary">GSTIN <span className="text-error-500">*</span></label>
                      <div className="relative">
                          <FileCheck className="absolute left-3 top-3.5 h-5 w-5 text-text-light-muted" />
                          <input 
                              type="text" 
                              disabled={!isEditing}
                              value={formData.gstin}
                              onChange={(e) => handleChange('gstin', e.target.value.toUpperCase())}
                              className={`w-full pl-10 pr-4 py-3 bg-surface-50 dark:bg-surface-900 border ${errors.gstin ? 'border-error-500 ring-1 ring-error-500' : 'border-surface-200 dark:border-surface-600'} rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition disabled:opacity-60 disabled:cursor-not-allowed font-mono dark:text-white`}
                              placeholder="22AAAAA0000A1Z5"
                              maxLength={15}
                          />
                      </div>
                      {errors.gstin && <p className="text-xs text-error-500 flex items-center mt-1"><AlertCircle size={12} className="mr-1"/> {errors.gstin}</p>}
                  </div>

                  {/* Email */}
                  <div className="space-y-2">
                      <label className="text-sm font-semibold text-text-light-secondary dark:text-text-dark-secondary">Email Address</label>
                      <div className="relative">
                          <Mail className="absolute left-3 top-3.5 h-5 w-5 text-text-light-muted" />
                          <input 
                              type="email" 
                              disabled={true} // Read-only
                              value={formData.email}
                              className="w-full pl-10 pr-4 py-3 bg-surface-100 dark:bg-surface-800/50 border border-surface-200 dark:border-surface-600 rounded-xl text-text-light-muted dark:text-text-dark-muted cursor-not-allowed"
                          />
                      </div>
                      <p className="text-xs text-text-light-muted">Email is linked to your login account.</p>
                  </div>

                  {/* Phone */}
                  <div className="space-y-2">
                      <label className="text-sm font-semibold text-text-light-secondary dark:text-text-dark-secondary">Phone Number</label>
                      <div className="relative">
                          <Phone className="absolute left-3 top-3.5 h-5 w-5 text-text-light-muted" />
                          <input 
                              type="tel" 
                              disabled={!isEditing}
                              value={formData.phone}
                              onChange={(e) => handleChange('phone', e.target.value.replace(/\D/g,''))}
                              className={`w-full pl-10 pr-4 py-3 bg-surface-50 dark:bg-surface-900 border ${errors.phone ? 'border-error-500 ring-1 ring-error-500' : 'border-surface-200 dark:border-surface-600'} rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition disabled:opacity-60 disabled:cursor-not-allowed dark:text-white`}
                              placeholder="9876543210"
                              maxLength={10}
                          />
                      </div>
                      {errors.phone && <p className="text-xs text-error-500 flex items-center mt-1"><AlertCircle size={12} className="mr-1"/> {errors.phone}</p>}
                  </div>

                  {/* Address */}
                  <div className="space-y-2 md:col-span-2">
                      <label className="text-sm font-semibold text-text-light-secondary dark:text-text-dark-secondary">Registered Address</label>
                      <div className="relative">
                          <MapPin className="absolute left-3 top-3.5 h-5 w-5 text-text-light-muted" />
                          <textarea 
                              disabled={!isEditing}
                              value={formData.address}
                              onChange={(e) => handleChange('address', e.target.value)}
                              className="w-full pl-10 pr-4 py-3 bg-surface-50 dark:bg-surface-900 border border-surface-200 dark:border-surface-600 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition disabled:opacity-60 disabled:cursor-not-allowed min-h-[100px] resize-none dark:text-white"
                              placeholder="#123, Street Name, City, State - Pincode"
                          />
                      </div>
                  </div>
              </div>

              {isEditing && (
                  <div className="mt-8 pt-6 border-t border-surface-200 dark:border-surface-700 flex justify-end gap-3 md:gap-4">
                      {initialData && (
                          <button 
                            onClick={() => { setIsEditing(false); setFormData(initialData); setErrors({}); }}
                            className="px-4 py-2 md:px-6 md:py-2.5 rounded-xl border border-surface-300 dark:border-surface-600 text-text-light-secondary dark:text-text-dark-secondary hover:bg-surface-50 dark:hover:bg-surface-700 transition font-medium"
                          >
                              Cancel
                          </button>
                      )}
                      <button 
                        onClick={handleSave}
                        className="px-6 py-2 md:px-8 md:py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl shadow-lg shadow-primary-500/20 font-bold transition flex items-center gap-2"
                      >
                          <Save size={18} /> Save Profile
                      </button>
                  </div>
              )}
          </div>
      </motion.div>
    </div>
  );
};
