import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Check } from 'lucide-react';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Tabs from '../components/ui/Tabs.jsx';
import { Checkbox, Field, Input, Select, Segmented, Textarea } from '../components/ui/Fields.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { saveBusiness } from '../api/business.js';

const TYPES = [
  { value: 'café', label: 'Café' },
  { value: 'restaurant', label: 'Restaurant' },
  { value: 'retail', label: 'Retail shop' },
  { value: 'home-based', label: 'Home-based' },
  { value: 'salon', label: 'Salon' },
  { value: 'other', label: 'Other' },
];

const TONES = [
  { value: 'friendly', label: 'Friendly' },
  { value: 'professional', label: 'Professional' },
  { value: 'playful', label: 'Playful' },
  { value: 'premium', label: 'Premium' },
];

const PLATFORMS = [
  { value: 'instagram', label: 'Instagram', description: 'Posts and reels for discovery.' },
  { value: 'whatsapp', label: 'WhatsApp', description: 'Broadcasts and repeat customers.' },
  { value: 'facebook', label: 'Facebook', description: 'Local groups and family audiences.' },
  { value: 'x', label: 'X', description: 'Short text-first updates.' },
];

const LANGUAGES = [
  { value: 'en', label: 'English' },
  { value: 'hi', label: 'हिन्दी' },
  { value: 'kn', label: 'ಕನ್ನಡ' },
  { value: 'ur', label: 'اردو' },
  { value: 'hinglish', label: 'Hinglish' },
];

const COLOR_SWATCHES = ['#E54826', '#111113', '#15803D', '#2563EB', '#B45309', '#7C3AED'];

const PROFILE_TABS = [
  { value: 'basics', label: 'General' },
  { value: 'voice', label: 'Voice & channels' },
  { value: 'brand', label: 'Brand & WhatsApp' },
];

const EMPTY = {
  name: '',
  type: 'café',
  description: '',
  city: '',
  tone: 'friendly',
  targetAudience: '',
  platforms: ['instagram', 'whatsapp'],
  logoUrl: '',
  brandColor: '#E54826',
  whatsappNumber: '',
  monthlyBudget: 8000,
  language: 'en',
};

export default function BusinessForm({ mode = 'profile' }) {
  const { business, refreshBusiness } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [tab, setTab] = useState('basics');
  const [form, setForm] = useState(() => ({
    ...EMPTY,
    ...(business || {}),
    logoUrl: business?.logoUrl || '',
    whatsappNumber: business?.whatsappNumber || '',
  }));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));
  const togglePlatform = (platform) =>
    setForm((current) => ({
      ...current,
      platforms: current.platforms.includes(platform)
        ? current.platforms.filter((value) => value !== platform)
        : [...current.platforms, platform],
    }));

  const submit = async (event) => {
    event.preventDefault();
    if (!form.platforms.length) {
      setError('Pick at least one channel so MarketMate knows where to publish.');
      if (mode === 'profile') setTab('voice');
      return;
    }
    setError('');
    setSaving(true);
    try {
      await saveBusiness({
        ...form,
        monthlyBudget: Number(form.monthlyBudget) || 0,
        logoUrl: form.logoUrl || null,
        whatsappNumber: form.whatsappNumber || null,
      });
      await refreshBusiness();
      toast.success(mode === 'onboarding' ? 'Business ready. Here is your first move.' : 'Business settings saved.');
      if (mode === 'onboarding') navigate('/dashboard');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  const showBasics = mode === 'onboarding' || tab === 'basics';
  const showVoice = mode === 'onboarding' || tab === 'voice';
  const showBrand = mode === 'onboarding' || tab === 'brand';

  return (
    <form onSubmit={submit} className="space-y-4">
      {mode === 'profile' && <Tabs tabs={PROFILE_TABS} value={tab} onChange={setTab} className="mb-2" />}

      {showBasics && (
        <Card>
          <p className="font-mono text-micro uppercase tracking-wider text-ink-3">Profile</p>
          <h2 className="mt-0.5 text-h2 font-semibold text-ink">The basics</h2>
          <p className="mt-1 text-small text-ink-2">
            Every caption, campaign plan, and poster pulls from these details.
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label="Business name">
              {(id) => (
                <Input id={id} required value={form.name} onChange={set('name')} placeholder="Brew & Bite Café" />
              )}
            </Field>
            <Field label="Business type">
              {(id) => (
                <Select id={id} value={form.type} onChange={set('type')}>
                  {TYPES.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            <Field label="City">
              {(id) => <Input id={id} value={form.city} onChange={set('city')} placeholder="Bidar" />}
            </Field>
            <Field label="Monthly marketing budget (₹)">
              {(id) => (
                <Input
                  id={id}
                  type="number"
                  min="0"
                  step="100"
                  value={form.monthlyBudget}
                  onChange={set('monthlyBudget')}
                  placeholder="8000"
                />
              )}
            </Field>
            <Field
              label="What do you sell?"
              className="sm:col-span-2"
              helper="One or two plain sentences. No jargon needed."
            >
              {(id) => (
                <Textarea
                  id={id}
                  rows={3}
                  value={form.description}
                  onChange={set('description')}
                  placeholder="A small neighbourhood café serving cold coffee, chai and fresh sandwiches near the college gate."
                />
              )}
            </Field>
          </div>
        </Card>
      )}

      {showVoice && (
        <Card>
          <p className="font-mono text-micro uppercase tracking-wider text-ink-3">Messaging</p>
          <h2 className="mt-0.5 text-h2 font-semibold text-ink">Voice and audience</h2>
          <p className="mt-1 text-small text-ink-2">
            Keep AI copy sounding like your actual shop, on the channels you use.
          </p>
          <div className="mt-5 space-y-4">
            <div>
              <p className="mb-2 text-small font-medium text-ink-2">Brand tone</p>
              <Segmented
                options={TONES}
                value={form.tone}
                onChange={(value) => setForm((current) => ({ ...current, tone: value }))}
                ariaLabel="Brand tone"
              />
            </div>
            <Field label="Target audience">
              {(id) => (
                <Input
                  id={id}
                  value={form.targetAudience}
                  onChange={set('targetAudience')}
                  placeholder="College students and young professionals, 18-30"
                />
              )}
            </Field>
            <div>
              <p className="mb-2 text-small font-medium text-ink-2">Active channels</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {PLATFORMS.map((platform) => (
                  <Checkbox
                    key={platform.value}
                    label={platform.label}
                    description={platform.description}
                    checked={form.platforms.includes(platform.value)}
                    onChange={() => togglePlatform(platform.value)}
                  />
                ))}
              </div>
            </div>
          </div>
        </Card>
      )}

      {showBrand && (
        <Card>
          <p className="font-mono text-micro uppercase tracking-wider text-ink-3">Identity</p>
          <h2 className="mt-0.5 text-h2 font-semibold text-ink">Brand and WhatsApp</h2>
          <p className="mt-1 text-small text-ink-2">Used by Poster Studio exports and click-to-chat QR codes.</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label="Brand colour" helper="Choose a preset or enter a hex value for exported posters.">
              {(id) => (
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <input
                      id={id}
                      type="color"
                      value={form.brandColor}
                      onChange={set('brandColor')}
                      className="h-11 w-12 cursor-pointer rounded-sm border border-line bg-surface-2 p-1"
                      aria-label="Brand colour"
                    />
                    <Input
                      value={form.brandColor}
                      onChange={set('brandColor')}
                      className="font-mono uppercase"
                      maxLength={7}
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {COLOR_SWATCHES.map((swatch) => (
                      <button
                        key={swatch}
                        type="button"
                        onClick={() => setForm((current) => ({ ...current, brandColor: swatch }))}
                        aria-label={`Select colour ${swatch}`}
                        className="h-6 w-6 rounded-sm border border-line transition hover:scale-110"
                        style={{ backgroundColor: swatch }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </Field>
            <Field label="WhatsApp number" helper="Include country code, digits only (e.g. 919876543210).">
              {(id) => (
                <Input
                  id={id}
                  value={form.whatsappNumber}
                  onChange={set('whatsappNumber')}
                  placeholder="919876543210"
                  inputMode="tel"
                />
              )}
            </Field>
            <Field
              label="Logo URL"
              className="sm:col-span-2"
              helper="Optional image URL displayed on exported posters."
            >
              {(id) => (
                <Input id={id} type="url" value={form.logoUrl} onChange={set('logoUrl')} placeholder="https://…" />
              )}
            </Field>
            <Field label="Default content language">
              {(id) => (
                <Select id={id} value={form.language} onChange={set('language')}>
                  {LANGUAGES.map((language) => (
                    <option key={language.value} value={language.value}>
                      {language.label}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
          </div>
        </Card>
      )}

      {error && (
        <div
          className="flex items-start gap-2 rounded-sm border border-bad/30 bg-bad-soft px-3 py-2.5 text-small text-bad"
          role="alert"
        >
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
        {mode === 'profile' && (
          <Button
            type="button"
            variant="ghost"
            onClick={() =>
              setForm({
                ...EMPTY,
                ...(business || {}),
                logoUrl: business?.logoUrl || '',
                whatsappNumber: business?.whatsappNumber || '',
              })
            }
          >
            Reset
          </Button>
        )}
        <Button type="submit" size="lg" loading={saving}>
          <Check size={16} />
          {mode === 'onboarding' ? 'Save and open workspace' : 'Save changes'}
        </Button>
      </div>
    </form>
  );
}
