import { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../context/AuthContext';
import { usersApi } from '../api/services';
import { InputField, SelectField, TextareaField } from '../components/ui/Spinner';
import { getInitials, avatarColor } from '../utils/helpers';
import { User, MapPin, Briefcase, Plus, X, Save, Lock, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';

const profileSchema = z.object({
  firstName: z.string().min(2, 'Required'),
  lastName: z.string().min(2, 'Required'),
  email: z.string().email('Invalid email'),
  title: z.string().optional(),
  location: z.string().optional(),
  bio: z.string().max(500, 'Max 500 characters').optional(),
  experienceLevel: z.string().optional(),
  preferredJobType: z.string().optional(),
  preferredLocation: z.string().optional(),
  linkedinUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  githubUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  portfolioUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')),
});

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Required'),
    newPassword: z
      .string()
      .min(8, 'At least 8 characters')
      .regex(/[A-Z]/, 'Needs an uppercase letter')
      .regex(/[0-9]/, 'Needs a number'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

const EXP_LEVELS = ['entry', 'junior', 'mid', 'senior', 'lead', 'executive'];
const JOB_TYPES = ['full-time', 'part-time', 'contract', 'freelance', 'internship', 'remote'];
const TABS = ['Profile', 'Skills & Preferences', 'Security'];

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState(0);
  const [skills, setSkills] = useState(user?.skills || []);
  const [skillInput, setSkillInput] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);

  const profileForm = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      email: user?.email || '',
      title: user?.title || '',
      location: user?.location || '',
      bio: user?.bio || '',
      experienceLevel: user?.experienceLevel || '',
      preferredJobType: user?.preferredJobType || '',
      preferredLocation: user?.preferredLocation || '',
      linkedinUrl: user?.linkedinUrl || '',
      githubUrl: user?.githubUrl || '',
      portfolioUrl: user?.portfolioUrl || '',
    },
  });

  const passwordForm = useForm({ resolver: zodResolver(passwordSchema) });

  const addSkill = (e) => {
    e.preventDefault();
    const s = skillInput.trim();
    if (s && !skills.includes(s)) {
      setSkills([...skills, s]);
    }
    setSkillInput('');
  };

  const removeSkill = (s) => setSkills(skills.filter((k) => k !== s));

  const onSaveProfile = async (data) => {
    setSavingProfile(true);
    try {
      const payload = { ...data, skills };
      const res = await usersApi.updateProfile(payload);
      updateUser(res.data.user);
      toast.success('Profile updated successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const onChangePassword = async (data) => {
    setSavingPassword(true);
    try {
      await usersApi.updatePassword({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
      toast.success('Password changed successfully!');
      passwordForm.reset();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally {
      setSavingPassword(false);
    }
  };

  const initials = getInitials(`${user?.firstName} ${user?.lastName}`);
  const avatarBg = avatarColor(user?.email || '');
  const bioLen = profileForm.watch('bio')?.length || 0;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-20 pb-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header card */}
        <div className="card mb-6">
          <div className="flex items-center gap-5">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-white text-2xl font-bold flex-shrink-0"
              style={{ backgroundColor: avatarBg }}
            >
              {initials}
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                {user?.firstName} {user?.lastName}
              </h1>
              <p className="text-gray-500 dark:text-gray-400 text-sm">{user?.email}</p>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-brand-100 dark:bg-brand-900/40 text-brand-700 dark:text-brand-300 mt-1 capitalize">
                {user?.role}
              </span>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 p-1 bg-gray-100 dark:bg-gray-800 rounded-xl mb-6 w-fit">
          {TABS.map((tab, i) => (
            <button
              key={tab}
              onClick={() => setActiveTab(i)}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${
                activeTab === i
                  ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Tab 0 – Profile */}
        {activeTab === 0 && (
          <form onSubmit={profileForm.handleSubmit(onSaveProfile)} className="space-y-6">
            <div className="card space-y-5">
              <h2 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <User className="w-4 h-4 text-brand-500" /> Personal Info
              </h2>
              <div className="grid grid-cols-2 gap-4">
                <InputField
                  label="First Name"
                  {...profileForm.register('firstName')}
                  error={profileForm.formState.errors.firstName?.message}
                />
                <InputField
                  label="Last Name"
                  {...profileForm.register('lastName')}
                  error={profileForm.formState.errors.lastName?.message}
                />
              </div>
              <InputField
                label="Email"
                type="email"
                {...profileForm.register('email')}
                error={profileForm.formState.errors.email?.message}
              />
              <InputField
                label="Professional Title"
                placeholder="e.g. Senior Frontend Developer"
                {...profileForm.register('title')}
              />
              <InputField
                label="Location"
                placeholder="e.g. Kigali, Rwanda"
                {...profileForm.register('location')}
              />
              <div>
                <TextareaField
                  label="Bio"
                  placeholder="Tell recruiters about yourself..."
                  rows={4}
                  {...profileForm.register('bio')}
                  error={profileForm.formState.errors.bio?.message}
                />
                <p className="text-right text-xs text-gray-400 mt-1">{bioLen}/500</p>
              </div>
            </div>

            <div className="card space-y-5">
              <h2 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-brand-500" /> Social Links
              </h2>
              <InputField
                label="LinkedIn URL"
                placeholder="https://linkedin.com/in/..."
                {...profileForm.register('linkedinUrl')}
                error={profileForm.formState.errors.linkedinUrl?.message}
              />
              <InputField
                label="GitHub URL"
                placeholder="https://github.com/..."
                {...profileForm.register('githubUrl')}
                error={profileForm.formState.errors.githubUrl?.message}
              />
              <InputField
                label="Portfolio / Website"
                placeholder="https://..."
                {...profileForm.register('portfolioUrl')}
                error={profileForm.formState.errors.portfolioUrl?.message}
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={savingProfile}
                className="btn-primary flex items-center gap-2"
              >
                {savingProfile ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                Save Profile
              </button>
            </div>
          </form>
        )}

        {/* Tab 1 – Skills & Preferences */}
        {activeTab === 1 && (
          <div className="space-y-6">
            <div className="card space-y-5">
              <h2 className="font-semibold text-gray-900 dark:text-white">Skills</h2>
              <form onSubmit={addSkill} className="flex gap-2">
                <input
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  placeholder="Add a skill (e.g. React, Python)"
                  className="input-field flex-1"
                />
                <button type="submit" className="btn-primary px-4 flex items-center gap-1">
                  <Plus className="w-4 h-4" />
                  Add
                </button>
              </form>
              {skills.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {skills.map((s) => (
                    <span
                      key={s}
                      className="inline-flex items-center gap-1 px-3 py-1 bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 rounded-full text-sm font-medium"
                    >
                      {s}
                      <button onClick={() => removeSkill(s)} className="hover:text-red-500">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-400 dark:text-gray-500">
                  No skills added yet. Add skills to improve job recommendations.
                </p>
              )}
            </div>

            <div className="card space-y-5">
              <h2 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <MapPin className="w-4 h-4 text-brand-500" /> Job Preferences
              </h2>
              <SelectField
                label="Experience Level"
                {...profileForm.register('experienceLevel')}
              >
                <option value="">Select level</option>
                {EXP_LEVELS.map((l) => (
                  <option key={l} value={l} className="capitalize">
                    {l.charAt(0).toUpperCase() + l.slice(1)}
                  </option>
                ))}
              </SelectField>
              <SelectField
                label="Preferred Job Type"
                {...profileForm.register('preferredJobType')}
              >
                <option value="">Any type</option>
                {JOB_TYPES.map((t) => (
                  <option key={t} value={t} className="capitalize">
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </option>
                ))}
              </SelectField>
              <InputField
                label="Preferred Location"
                placeholder="e.g. Remote, New York, London"
                {...profileForm.register('preferredLocation')}
              />
            </div>

            <div className="flex justify-end">
              <button
                onClick={profileForm.handleSubmit(onSaveProfile)}
                disabled={savingProfile}
                className="btn-primary flex items-center gap-2"
              >
                {savingProfile ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                Save Preferences
              </button>
            </div>
          </div>
        )}

        {/* Tab 2 – Security */}
        {activeTab === 2 && (
          <form onSubmit={passwordForm.handleSubmit(onChangePassword)} className="space-y-6">
            <div className="card space-y-5">
              <h2 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <Lock className="w-4 h-4 text-brand-500" /> Change Password
              </h2>

              <div className="relative">
                <InputField
                  label="Current Password"
                  type={showCurrent ? 'text' : 'password'}
                  {...passwordForm.register('currentPassword')}
                  error={passwordForm.formState.errors.currentPassword?.message}
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent(!showCurrent)}
                  className="absolute right-3 top-9 text-gray-400 hover:text-gray-600"
                >
                  {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <div className="relative">
                <InputField
                  label="New Password"
                  type={showNew ? 'text' : 'password'}
                  {...passwordForm.register('newPassword')}
                  error={passwordForm.formState.errors.newPassword?.message}
                />
                <button
                  type="button"
                  onClick={() => setShowNew(!showNew)}
                  className="absolute right-3 top-9 text-gray-400 hover:text-gray-600"
                >
                  {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <InputField
                label="Confirm New Password"
                type="password"
                {...passwordForm.register('confirmPassword')}
                error={passwordForm.formState.errors.confirmPassword?.message}
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={savingPassword}
                className="btn-primary flex items-center gap-2"
              >
                {savingPassword ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Lock className="w-4 h-4" />
                )}
                Change Password
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
