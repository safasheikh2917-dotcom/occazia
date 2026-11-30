import React, { useState } from 'react';
import { CheckCircle2, ChevronDown, Send } from 'lucide-react';
import { SERVICE_CATEGORIES } from '../data/categories';
import { usePageMeta } from '../hooks/usePageMeta';
import { useToast } from '../hooks/useToast';
import { submitPartnerApplication } from '../lib/api';
import { isValidPakistaniMobile } from '../lib/utils';
import { Partner, ServiceCategorySlug } from '../types';

const BENEFITS = [
  {
    title: 'Direct Booking Requests',
    description:
      'Receive structured booking requests with event date, guest count, occasion type, and preferred payment method.',
  },
  {
    title: 'Showcase Venues & Packages',
    description:
      'Present your farmhouses, resorts, dining suites, dawat menus, decor, or photography packages clearly.',
  },
  {
    title: 'Zero Upfront Listing Fees',
    description:
      'Join Occazia.pk with zero upfront listing fees while you start receiving customer event requests.',
  },
  {
    title: 'You Stay in Full Control',
    description:
      'Confirm availability, accept Cash, EasyPaisa, or JazzCash, and finalize arrangements directly with customers.',
  },
];

const PARTNER_FAQS = [
  {
    q: 'How much does it cost to list my business on Occazia.pk?',
    a: 'Creating a partner profile and receiving booking requests is free during our launch phase. We will share transparent options well in advance before any paid tier launches.',
  },
  {
    q: 'Do customers pay online through Occazia.pk?',
    a: 'No. Customers submit structured Booking Requests with their preferred date, time slot, guest count, and payment choice (Cash, EasyPaisa, or JazzCash). You confirm availability directly.',
  },
  {
    q: 'Can I list multiple venues or supporting services under one business?',
    a: 'Yes. Whether you operate a farmhouse, resort, or dining venue—or provide supporting services like catering, decor, photography, or rentals—our team helps organize your packages cleanly.',
  },
  {
    q: 'How long does onboarding take after submitting this form?',
    a: 'Our onboarding team reviews new applications within 48 hours and reaches out to verify your listing details and photos.',
  },
];

export function BecomePartnerPage() {
  usePageMeta({
    title: 'Become a Partner — List Your Venue or Service',
    description:
      'Partner with Occazia.pk to receive structured event venue and service booking requests.',
  });

  const { showToast } = useToast();
  const [businessName, setBusinessName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [serviceCategory, setServiceCategory] = useState<ServiceCategorySlug>('farmhouses-resorts');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedPartner, setSubmittedPartner] = useState<Partner | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const validate = () => {
    const next: Record<string, string> = {};
    if (!businessName.trim()) next.businessName = 'Business name is required.';
    if (!ownerName.trim()) next.ownerName = 'Owner or manager name is required.';
    if (!isValidPakistaniMobile(phone)) {
      next.phone = 'Enter a valid Pakistani mobile number (e.g. 03XX-XXXXXXX).';
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      next.email = 'Enter a valid email address.';
    }
    if (!description.trim() || description.trim().length < 15) {
      next.description = 'Please write a short description (at least 15 characters).';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const saved = await submitPartnerApplication({
        businessName: businessName.trim(),
        ownerName: ownerName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        serviceCategory,
        city: 'Pakistan',
        description: description.trim(),
      });
      setSubmittedPartner(saved);
      showToast('Partner Application Received', `Reference ${saved.referenceNumber}`);
    } catch {
      showToast('Could not submit application', 'Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FBF7F2] min-h-screen py-10 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Hero Banner */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-medium text-[#5B1E3F]">Occazia.pk Partner Network</p>
            <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#1E191B] leading-tight">
              Grow Your Venue or Event Business With Occazia.pk.
            </h1>
            <p className="text-base text-[#5D5358] leading-relaxed">
              List your venue or event service and receive organized booking requests directly from customers.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {BENEFITS.map((b) => (
                <div key={b.title} className="bg-white rounded-2xl border border-[#E6DDD3] p-5 space-y-1.5">
                  <h2 className="font-sans text-sm font-semibold text-[#1E191B]">{b.title}</h2>
                  <p className="text-xs text-[#5D5358] leading-relaxed">{b.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Registration Form */}
          <div className="lg:col-span-6 bg-white rounded-2xl border border-[#E6DDD3] p-6 sm:p-8 shadow-sm">
            {submittedPartner ? (
              <div className="py-8 text-center space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-[#2E6F40]/10 text-[#2E6F40] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h2 className="font-display text-2xl font-semibold text-[#1E191B]">
                  Partner Application Received
                </h2>
                <p className="text-sm text-[#5D5358]">
                  Application Reference:{' '}
                  <span className="font-semibold text-[#5B1E3F] tabular-nums">
                    {submittedPartner.referenceNumber}
                  </span>
                </p>
                <p className="text-sm text-[#5D5358] max-w-md mx-auto leading-relaxed">
                  Thank you, <strong className="text-[#1E191B]">{submittedPartner.ownerName}</strong>. We’ve recorded{' '}
                  <strong className="text-[#1E191B]">{submittedPartner.businessName}</strong> for onboarding review.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmittedPartner(null);
                    setBusinessName('');
                    setOwnerName('');
                    setPhone('');
                    setEmail('');
                    setDescription('');
                  }}
                  className="px-5 py-2.5 text-sm font-medium text-[#5B1E3F] bg-[#FBF7F2] hover:bg-[#F4EDE4] border border-[#E6DDD3] rounded-xl transition-colors"
                >
                  Register Another Business
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div className="border-b border-[#E6DDD3] pb-3">
                  <h2 className="font-display text-2xl font-semibold text-[#1E191B]">
                    Partner Registration
                  </h2>
                  <p className="text-xs text-[#5D5358] mt-1">
                    Fill out your business details below to apply for an Occazia.pk listing.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="prt-biz" className="block text-xs font-medium text-[#1E191B] mb-1">
                      Business Name *
                    </label>
                    <input
                      id="prt-biz"
                      type="text"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="e.g. Chinar Floral Atelier"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FBF7F2] border border-[#E6DDD3] rounded-xl"
                    />
                    {errors.businessName && <p className="text-xs text-[#B42318] mt-1">{errors.businessName}</p>}
                  </div>

                  <div>
                    <label htmlFor="prt-owner" className="block text-xs font-medium text-[#1E191B] mb-1">
                      Owner / Manager Name *
                    </label>
                    <input
                      id="prt-owner"
                      type="text"
                      value={ownerName}
                      onChange={(e) => setOwnerName(e.target.value)}
                      placeholder="e.g. Tariq Tareen"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FBF7F2] border border-[#E6DDD3] rounded-xl"
                    />
                    {errors.ownerName && <p className="text-xs text-[#B42318] mt-1">{errors.ownerName}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="prt-phone" className="block text-xs font-medium text-[#1E191B] mb-1">
                      Mobile Number *
                    </label>
                    <input
                      id="prt-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="03XX-XXXXXXX"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FBF7F2] border border-[#E6DDD3] rounded-xl tabular-nums"
                    />
                    {errors.phone && <p className="text-xs text-[#B42318] mt-1">{errors.phone}</p>}
                  </div>

                  <div>
                    <label htmlFor="prt-email" className="block text-xs font-medium text-[#1E191B] mb-1">
                      Email Address *
                    </label>
                    <input
                      id="prt-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="owner@business.pk"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FBF7F2] border border-[#E6DDD3] rounded-xl"
                    />
                    {errors.email && <p className="text-xs text-[#B42318] mt-1">{errors.email}</p>}
                  </div>
                </div>

                <div>
                  <label htmlFor="prt-cat" className="block text-xs font-medium text-[#1E191B] mb-1">
                    Venue or Service Category *
                  </label>
                  <select
                    id="prt-cat"
                    value={serviceCategory}
                    onChange={(e) => setServiceCategory(e.target.value as ServiceCategorySlug)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FBF7F2] border border-[#E6DDD3] rounded-xl"
                  >
                    {SERVICE_CATEGORIES.map((cat) => (
                      <option key={cat.slug} value={cat.slug}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="prt-desc" className="block text-xs font-medium text-[#1E191B] mb-1">
                    Short Description of Your Venue or Services *
                  </label>
                  <textarea
                    id="prt-desc"
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Share your venue capacity, packages, or services offered..."
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FBF7F2] border border-[#E6DDD3] rounded-xl"
                  />
                  {errors.description && <p className="text-xs text-[#B42318] mt-1">{errors.description}</p>}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#FBF7F2] bg-[#5B1E3F] hover:bg-[#43142E] disabled:opacity-60 rounded-xl transition-colors"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  {submitting ? 'Submitting Application...' : 'Submit Partner Application'}
                </button>
              </form>
            )}
          </div>
        </section>

        {/* How it Works for Partners + FAQ */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E6DDD3] p-6 sm:p-8 space-y-5">
            <h2 className="font-display text-2xl font-semibold text-[#1E191B]">
              How It Works for Partners
            </h2>
            <ol className="space-y-4 text-sm text-[#5D5358]">
              <li>
                <strong className="text-[#1E191B] block">01. Apply & Verify</strong>
                Submit your business details and our onboarding team sets up your verified listing with photos and packages.
              </li>
              <li>
                <strong className="text-[#1E191B] block">02. Receive Structured Requests</strong>
                Families send clear booking requests containing date, time slot, guest count, and selected package.
              </li>
              <li>
                <strong className="text-[#1E191B] block">03. Confirm Directly</strong>
                Contact the customer to confirm availability, finalize pricing, and close the booking on your terms.
              </li>
            </ol>
          </div>

          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E6DDD3] p-6 sm:p-8 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#1E191B]">
              Frequently Asked Questions
            </h2>
            <div className="divide-y divide-[#E6DDD3]">
              {PARTNER_FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q} className="py-3.5">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full flex items-center justify-between gap-4 text-left text-sm font-semibold text-[#1E191B] hover:text-[#5B1E3F]"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                      />
                    </button>
                    {isOpen && (
                      <p className="text-sm text-[#5D5358] mt-2 leading-relaxed">{item.a}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
