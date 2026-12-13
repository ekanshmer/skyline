import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, MapPin, Navigation, Phone, Mail, Clock } from 'lucide-react';
import type { ClientConfig, FlatType } from '../config/clientConfig';
import {
  validateEnquiryForm,
  type EnquiryFormValues,
} from '../utils/propertyLogic';

interface LocationAndEnquirySectionProps {
  config: ClientConfig;
  prefillFlatNumber?: string;
  prefillType?: FlatType | 'Undecided';
}

export function LocationAndEnquirySection({
  config,
  prefillFlatNumber,
  prefillType,
}: LocationAndEnquirySectionProps) {
  const landmarks = config.location.landmarks;
  const [selectedLandmarkId, setSelectedLandmarkId] = useState<string>(
    landmarks[0]?.id ?? '',
  );

  const selectedLandmark =
    landmarks.find((l) => l.id === selectedLandmarkId) ?? landmarks[0];

  const [formValues, setFormValues] = useState<EnquiryFormValues>({
    fullName: '',
    email: '',
    phone: '',
    preferredType: prefillType ?? '2BHK',
    preferredFlat: prefillFlatNumber ?? '',
    message: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof EnquiryFormValues, string>>>({});
  const [submittedRecord, setSubmittedRecord] = useState<EnquiryFormValues | null>(null);

  useEffect(() => {
    if (prefillType || prefillFlatNumber) {
      setFormValues((prev) => ({
        ...prev,
        preferredType: prefillType ?? prev.preferredType,
        preferredFlat: prefillFlatNumber ?? prev.preferredFlat,
      }));
      setSubmittedRecord(null);
    }
  }, [prefillFlatNumber, prefillType]);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validation = validateEnquiryForm(formValues);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});
    setSubmittedRecord({ ...formValues });
  };

  const handleResetForm = () => {
    setSubmittedRecord(null);
    setFormValues({
      fullName: '',
      email: '',
      phone: '',
      preferredType: '2BHK',
      preferredFlat: '',
      message: '',
    });
    setErrors({});
  };

  return (
    <section className="bg-[#FAF8F4]">
      {/* Location & Interactive Architectural Neighborhood Map */}
      <div id="location" className="scroll-mt-20 py-20 sm:py-28 border-b border-[#1C1B19]/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-medium text-[#946F2A] tracking-wide mb-2">
              Neighborhood &amp; Connectivity · {config.location.districtTitle}
            </p>
            <h2
              className="font-serif-display text-3xl sm:text-5xl font-medium text-[#1C1B19] leading-[1.1]"
              style={{ textWrap: 'balance' }}
            >
              Location Map
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#5E5A53] leading-relaxed">
              {config.location.overview}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Interactive Stylized Architectural Map Canvas */}
            <div className="lg:col-span-7 relative bg-[#EFECE5] border border-[#1C1B19]/12 min-h-[380px] sm:min-h-[460px] overflow-hidden">
              {/* Architectural site plan vector illustration */}
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="absolute inset-0 w-full h-full"
              >
                {/* Waterfront bay band on right/top */}
                <path
                  d="M 64 0 L 100 0 L 100 100 L 82 100 Q 74 72 80 46 Q 84 22 64 0 Z"
                  fill="#D6E0E4"
                />
                {/* Parkland green patches */}
                <ellipse cx="70" cy="24" rx="11" ry="8" fill="#D4DDD0" />
                <ellipse cx="26" cy="78" rx="10" ry="7" fill="#DCE3D8" />
                {/* Major architectural avenues */}
                <path
                  d="M 0 50 L 76 50"
                  stroke="#FAF8F4"
                  strokeWidth="1.8"
                />
                <path
                  d="M 48 0 L 48 100"
                  stroke="#FAF8F4"
                  strokeWidth="1.8"
                />
                <path
                  d="M 10 18 Q 36 36 50 50 T 82 86"
                  fill="none"
                  stroke="#FAF8F4"
                  strokeWidth="1.1"
                />
                <path
                  d="M 0 32 L 74 32 M 0 70 L 78 70 M 24 0 L 24 100 M 64 0 L 64 100"
                  stroke="#E3DDD2"
                  strokeWidth="0.6"
                />
                {/* Distance concentric rings centered on Skyline Residences (50, 50) */}
                <circle
                  cx="50"
                  cy="50"
                  r="16"
                  fill="none"
                  stroke="#B68D40"
                  strokeOpacity="0.35"
                  strokeWidth="0.35"
                  strokeDasharray="1.2 1.2"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="31"
                  fill="none"
                  stroke="#B68D40"
                  strokeOpacity="0.28"
                  strokeWidth="0.35"
                  strokeDasharray="1.2 1.2"
                />
                {/* Active line connecting tower to selected landmark */}
                {selectedLandmark && (
                  <line
                    x1="50"
                    y1="50"
                    x2={selectedLandmark.x}
                    y2={selectedLandmark.y}
                    stroke="#946F2A"
                    strokeWidth="0.7"
                    strokeDasharray="1.5 1"
                  />
                )}
              </svg>

              {/* Center Tower Anchor Marker */}
              <div
                className="absolute -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-none flex flex-col items-center"
                style={{ left: '50%', top: '50%' }}
              >
                <div className="w-9 h-9 bg-[#1C1B19] text-[#FAF8F4] border-2 border-[#B68D40] flex items-center justify-center font-serif-display text-sm font-semibold shadow-sm">
                  {config.brand.shortMonogram}
                </div>
                <span className="mt-1.5 px-2.5 py-0.5 bg-[#1C1B19] text-[#FAF8F4] text-[11px] font-medium whitespace-nowrap">
                  {config.brand.name}
                </span>
              </div>

              {/* Interactive Landmark Pins */}
              {landmarks.map((lm) => {
                const isActive = lm.id === selectedLandmark?.id;
                return (
                  <button
                    key={lm.id}
                    type="button"
                    onClick={() => setSelectedLandmarkId(lm.id)}
                    aria-label={`Inspect ${lm.name}, ${lm.distance}`}
                    aria-pressed={isActive}
                    style={{ left: `${lm.x}%`, top: `${lm.y}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 z-20 flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap border ${
                      isActive
                        ? 'bg-[#B68D40] text-[#FAF8F4] border-[#1C1B19]'
                        : 'bg-[#FAF8F4] text-[#1C1B19] border-[#1C1B19]/20 hover:border-[#B68D40]'
                    }`}
                  >
                    <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span className="hidden sm:inline">{lm.shortLabel}</span>
                  </button>
                );
              })}

              {/* Map Footer Caption */}
              <div className="absolute bottom-3 left-4 bg-[#FAF8F4]/92 border border-[#1C1B19]/12 px-3 py-1.5 text-xs text-[#5E5A53]">
                {config.location.centerCoordsLabel}
              </div>
            </div>

            {/* Right Column: Selected Landmark Detail + Landmarks List */}
            <div className="lg:col-span-5 bg-[#F2EFE9] border border-[#1C1B19]/12 p-6 sm:p-8 flex flex-col justify-between">
              <div>
                {selectedLandmark && (
                  <div className="pb-6 border-b border-[#1C1B19]/12">
                    <p className="text-xs text-[#946F2A] font-medium">
                      {selectedLandmark.category} · {selectedLandmark.distance} ·{' '}
                      {selectedLandmark.duration}
                    </p>
                    <h3 className="mt-1.5 font-serif-display text-3xl font-medium text-[#1C1B19]">
                      {selectedLandmark.name}
                    </h3>
                    <p className="mt-2.5 text-sm text-[#5E5A53] leading-relaxed">
                      {selectedLandmark.description}
                    </p>
                  </div>
                )}

                <div className="mt-5">
                  <p className="text-xs font-semibold text-[#1C1B19] mb-3">
                    Key Neighborhood Distances
                  </p>
                  <ul className="divide-y divide-[#1C1B19]/10">
                    {landmarks.map((lm) => {
                      const active = lm.id === selectedLandmark?.id;
                      return (
                        <li key={lm.id}>
                          <button
                            type="button"
                            onClick={() => setSelectedLandmarkId(lm.id)}
                            className={`w-full py-3 px-2 flex items-center justify-between gap-4 text-left transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#FAF8F4] text-[#1C1B19]'
                                : 'text-[#5E5A53] hover:text-[#1C1B19]'
                            }`}
                          >
                            <span className="flex items-center gap-2 text-sm font-medium min-w-0">
                              <Navigation
                                className={`w-3.5 h-3.5 shrink-0 ${
                                  active ? 'text-[#946F2A]' : 'text-[#5E5A53]/60'
                                }`}
                                aria-hidden="true"
                              />
                              <span className="truncate">{lm.name}</span>
                            </span>
                            <span className="text-xs font-medium tabular-nums whitespace-nowrap shrink-0 text-[#1C1B19]">
                              {lm.duration}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>

              <div className="mt-6 pt-5 border-t border-[#1C1B19]/12 text-xs text-[#5E5A53]">
                {config.brand.address}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Private Viewing & Demo Enquiry Form */}
      <div id="enquiry" className="scroll-mt-20 py-20 sm:py-28 bg-[#F2EFE9]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Left Column: Sales Gallery Details */}
            <div className="lg:col-span-5">
              <p className="text-xs font-medium text-[#946F2A] tracking-wide mb-2">
                Private Appointments · Demo Enquiry
              </p>
              <h2
                className="font-serif-display text-3xl sm:text-5xl font-medium text-[#1C1B19] leading-[1.1]"
                style={{ textWrap: 'balance' }}
              >
                Schedule a Private Viewing
              </h2>
              <p className="mt-4 text-sm sm:text-base text-[#5E5A53] leading-relaxed">
                Speak with our residences advisory team to receive detailed floor plans, payment schedules, or arrange a private tour of our waterfront gallery.
              </p>

              <dl className="mt-8 pt-8 border-t border-[#1C1B19]/12 space-y-5 text-sm">
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#946F2A] mt-0.5 shrink-0" aria-hidden="true" />
                  <div>
                    <dt className="text-xs text-[#5E5A53]">Advisory Desk</dt>
                    <dd className="mt-0.5 font-medium text-[#1C1B19] tabular-nums">
                      {config.contact.phoneDisplay}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#946F2A] mt-0.5 shrink-0" aria-hidden="true" />
                  <div>
                    <dt className="text-xs text-[#5E5A53]">Email</dt>
                    <dd className="mt-0.5 font-medium text-[#1C1B19]">{config.contact.email}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#946F2A] mt-0.5 shrink-0" aria-hidden="true" />
                  <div>
                    <dt className="text-xs text-[#5E5A53]">Sales Gallery Hours</dt>
                    <dd className="mt-0.5 font-medium text-[#1C1B19]">
                      {config.contact.salesHours}
                    </dd>
                  </div>
                </div>
              </dl>

              <p className="mt-8 text-xs text-[#5E5A53]">
                Note: This is an interactive demonstration enquiry form. No personal data is transmitted to an external server.
              </p>
            </div>

            {/* Right Column: Validated Demo Enquiry Form */}
            <div className="lg:col-span-7 bg-[#FAF8F4] border border-[#1C1B19]/12 p-6 sm:p-10">
              {submittedRecord ? (
                <div data-testid="enquiry-confirmation" className="py-6">
                  <div className="inline-flex items-center gap-2 text-[#1E7A4D] text-sm font-semibold mb-4">
                    <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                    <span>Enquiry Received (Demo Confirmation)</span>
                  </div>
                  <h3 className="font-serif-display text-3xl font-medium text-[#1C1B19]">
                    Thank you, {submittedRecord.fullName}.
                  </h3>
                  <p className="mt-3 text-sm sm:text-base text-[#5E5A53] leading-relaxed">
                    Our {config.brand.name} concierge has recorded your interest in a{' '}
                    <strong className="font-semibold text-[#1C1B19]">
                      {submittedRecord.preferredType}
                    </strong>
                    {submittedRecord.preferredFlat
                      ? ` (Flat ${submittedRecord.preferredFlat})`
                      : ''}{' '}
                    residence. A demonstration confirmation has been prepared for{' '}
                    <span className="text-[#1C1B19] font-medium">{submittedRecord.email}</span>.
                  </p>

                  <div className="mt-8 pt-6 border-t border-[#1C1B19]/10">
                    <button
                      type="button"
                      onClick={handleResetForm}
                      className="px-6 py-3 bg-[#1C1B19] hover:bg-[#946F2A] text-[#FAF8F4] text-sm font-semibold transition-colors cursor-pointer"
                    >
                      Submit Another Enquiry
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label
                        htmlFor="enquiry-name"
                        className="block text-xs font-semibold text-[#1C1B19] mb-2"
                      >
                        Full Name *
                      </label>
                      <input
                        id="enquiry-name"
                        name="fullName"
                        type="text"
                        autoComplete="name"
                        value={formValues.fullName}
                        onChange={(e) =>
                          setFormValues((v) => ({ ...v, fullName: e.target.value }))
                        }
                        placeholder="Elena Vance"
                        aria-invalid={Boolean(errors.fullName)}
                        className="w-full px-4 py-3 bg-[#FAF8F4] border border-[#1C1B19]/20 focus:border-[#B68D40] focus:outline-none text-sm text-[#1C1B19] placeholder:text-[#5E5A53]/55"
                      />
                      {errors.fullName && (
                        <p role="alert" className="mt-1.5 text-xs text-[#B83B3B]">
                          {errors.fullName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="enquiry-email"
                        className="block text-xs font-semibold text-[#1C1B19] mb-2"
                      >
                        Email Address *
                      </label>
                      <input
                        id="enquiry-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        value={formValues.email}
                        onChange={(e) =>
                          setFormValues((v) => ({ ...v, email: e.target.value }))
                        }
                        placeholder="elena@example.com"
                        aria-invalid={Boolean(errors.email)}
                        className="w-full px-4 py-3 bg-[#FAF8F4] border border-[#1C1B19]/20 focus:border-[#B68D40] focus:outline-none text-sm text-[#1C1B19] placeholder:text-[#5E5A53]/55"
                      />
                      {errors.email && (
                        <p role="alert" className="mt-1.5 text-xs text-[#B83B3B]">
                          {errors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label
                        htmlFor="enquiry-phone"
                        className="block text-xs font-semibold text-[#1C1B19] mb-2"
                      >
                        Phone / WhatsApp Number *
                      </label>
                      <input
                        id="enquiry-phone"
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        value={formValues.phone}
                        onChange={(e) =>
                          setFormValues((v) => ({ ...v, phone: e.target.value }))
                        }
                        placeholder="+1 (555) 234-5678"
                        aria-invalid={Boolean(errors.phone)}
                        className="w-full px-4 py-3 bg-[#FAF8F4] border border-[#1C1B19]/20 focus:border-[#B68D40] focus:outline-none text-sm text-[#1C1B19] placeholder:text-[#5E5A53]/55"
                      />
                      {errors.phone && (
                        <p role="alert" className="mt-1.5 text-xs text-[#B83B3B]">
                          {errors.phone}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="enquiry-type"
                        className="block text-xs font-semibold text-[#1C1B19] mb-2"
                      >
                        Preferred Residence
                      </label>
                      <select
                        id="enquiry-type"
                        name="preferredType"
                        value={formValues.preferredType}
                        onChange={(e) =>
                          setFormValues((v) => ({
                            ...v,
                            preferredType: e.target.value as FlatType | 'Undecided',
                          }))
                        }
                        className="w-full px-4 py-3 bg-[#FAF8F4] border border-[#1C1B19]/20 focus:border-[#B68D40] focus:outline-none text-sm text-[#1C1B19]"
                      >
                        <option value="2BHK">2BHK Residence</option>
                        <option value="3BHK">3BHK Residence</option>
                        <option value="Undecided">Exploring Both 2BHK &amp; 3BHK</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="enquiry-flat"
                      className="block text-xs font-semibold text-[#1C1B19] mb-2"
                    >
                      Specific Flat Number (Optional)
                    </label>
                    <input
                      id="enquiry-flat"
                      name="preferredFlat"
                      type="text"
                      value={formValues.preferredFlat ?? ''}
                      onChange={(e) =>
                        setFormValues((v) => ({ ...v, preferredFlat: e.target.value }))
                      }
                      placeholder="e.g. 801"
                      className="w-full px-4 py-3 bg-[#FAF8F4] border border-[#1C1B19]/20 focus:border-[#B68D40] focus:outline-none text-sm text-[#1C1B19] placeholder:text-[#5E5A53]/55 tabular-nums"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="enquiry-message"
                      className="block text-xs font-semibold text-[#1C1B19] mb-2"
                    >
                      Notes or Preferred Viewing Time
                    </label>
                    <textarea
                      id="enquiry-message"
                      name="message"
                      rows={3}
                      value={formValues.message}
                      onChange={(e) =>
                        setFormValues((v) => ({ ...v, message: e.target.value }))
                      }
                      placeholder="Tell us when you would like to tour the gallery or if you prefer a video walkthrough."
                      className="w-full px-4 py-3 bg-[#FAF8F4] border border-[#1C1B19]/20 focus:border-[#B68D40] focus:outline-none text-sm text-[#1C1B19] placeholder:text-[#5E5A53]/55 resize-none"
                    />
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <button
                      type="submit"
                      className="px-8 py-3.5 bg-[#1C1B19] hover:bg-[#946F2A] text-[#FAF8F4] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Request Private Viewing
                    </button>
                    <span className="text-xs text-[#5E5A53]">
                      Demo form · Instant confirmation
                    </span>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
