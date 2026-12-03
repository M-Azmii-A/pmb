import { useEffect, useState } from 'react';
import { Save, RotateCcw, AlertCircle, CheckCircle2 } from 'lucide-react';
import { AdmissionMetrics, SiteConfig, StudentData } from '../types/pmb';
import {
  getGraduationYearOptions,
  isValidIndonesianPhone,
  normalizeIndonesianPhone,
} from '../utils/metrics';
import { useLanguage } from '../i18n/LanguageContext';
import {
  translateGender,
  translateProdi,
  translateReligion,
  translateTrack,
} from '../i18n/domainLabels';

interface DataDiriViewProps {
  student: StudentData;
  siteConfig: SiteConfig;
  metrics: AdmissionMetrics;
  onSave: (updated: StudentData) => void;
  onDirtyChange?: (dirty: boolean) => void;
}

type FormErrors = Partial<Record<keyof StudentData, string>>;

const RELIGION_OPTIONS = [
  'Islam',
  'Kristen Protestan',
  'Katolik',
  'Hindu',
  'Buddha',
  'Konghucu',
];

export function DataDiriView({
  student,
  siteConfig,
  metrics,
  onSave,
  onDirtyChange,
}: DataDiriViewProps) {
  const { lang, t } = useLanguage();
  const [formData, setFormData] = useState<StudentData>(student);
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    setFormData(student);
    setErrors({});
  }, [student]);

  const isDirty = JSON.stringify(formData) !== JSON.stringify(student);

  useEffect(() => {
    onDirtyChange?.(isDirty);
    return () => onDirtyChange?.(false);
  }, [isDirty, onDirtyChange]);

  const handleChange = (field: keyof StudentData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};

    if (!formData.fullName.trim()) nextErrors.fullName = t.dataDiri.errors.fullName;
    if (!/^\d{16}$/.test(formData.nik.trim())) {
      nextErrors.nik = t.dataDiri.errors.nik;
    }
    if (!/^\d{10}$/.test(formData.nisn.trim())) {
      nextErrors.nisn = t.dataDiri.errors.nisn;
    }
    if (!formData.birthPlace.trim()) nextErrors.birthPlace = t.dataDiri.errors.birthPlace;
    if (!formData.birthDate.trim()) nextErrors.birthDate = t.dataDiri.errors.birthDate;
    if (!formData.gender) nextErrors.gender = t.dataDiri.errors.gender;
    if (!formData.religion) nextErrors.religion = t.dataDiri.errors.religion;

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      nextErrors.email = t.dataDiri.errors.email;
    }
    if (!isValidIndonesianPhone(formData.phone)) {
      nextErrors.phone = t.dataDiri.errors.phone;
    }
    if (!formData.city.trim()) nextErrors.city = t.dataDiri.errors.city;
    if (!formData.address.trim()) nextErrors.address = t.dataDiri.errors.address;

    if (!formData.schoolName.trim()) nextErrors.schoolName = t.dataDiri.errors.schoolName;
    if (!formData.gradYear.trim()) nextErrors.gradYear = t.dataDiri.errors.gradYear;
    if (!formData.track) nextErrors.track = t.dataDiri.errors.track;
    if (!formData.prodi) nextErrors.prodi = t.dataDiri.errors.prodi;

    if (!formData.parentName.trim()) {
      nextErrors.parentName = t.dataDiri.errors.parentName;
    }
    if (!isValidIndonesianPhone(formData.parentPhone)) {
      nextErrors.parentPhone = t.dataDiri.errors.parentPhone;
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const cleaned: StudentData = {
      ...formData,
      fullName: formData.fullName.trim(),
      nik: formData.nik.trim(),
      nisn: formData.nisn.trim(),
      birthPlace: formData.birthPlace.trim(),
      email: formData.email.trim(),
      phone: normalizeIndonesianPhone(formData.phone),
      city: formData.city.trim(),
      address: formData.address.trim(),
      schoolName: formData.schoolName.trim(),
      parentName: formData.parentName.trim(),
      parentJob: formData.parentJob.trim(),
      parentPhone: normalizeIndonesianPhone(formData.parentPhone),
    };

    onSave(cleaned);
  };

  const handleResetChanges = () => {
    setFormData(student);
    setErrors({});
  };

  const inputClass = (field: keyof StudentData) =>
    `w-full px-3.5 py-2.5 text-sm rounded-lg border bg-white text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
      errors[field]
        ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
        : 'border-slate-200 focus:border-teal-600 focus:ring-teal-100'
    }`;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-xl font-bold text-slate-900">
            {t.dataDiri.title(siteConfig.institutionShortName)}
          </h2>
          <p className="text-sm text-slate-600">
            {t.dataDiri.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-medium shrink-0">
          {metrics.isDataComplete ? (
            <span className="inline-flex items-center gap-1.5 text-emerald-700">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span className="tabular-nums">
                {t.dataDiri.completeBadge(metrics.filledFields, metrics.totalFields)}
              </span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-amber-700">
              <AlertCircle className="w-4 h-4" aria-hidden="true" />
              <span className="tabular-nums">
                {t.dataDiri.incompleteBadge(
                  metrics.dataPct,
                  metrics.filledFields,
                  metrics.totalFields
                )}
              </span>
            </span>
          )}
        </div>
      </div>

      {Object.keys(errors).length > 0 && (
        <div
          role="alert"
          className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3 text-xs text-red-800"
        >
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <div className="font-semibold">
              {t.dataDiri.validationAlertTitle}
            </div>
            <div className="mt-0.5 text-red-700">
              {t.dataDiri.validationAlertDesc}
            </div>
          </div>
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
        {/* Section 1 */}
        <section className="p-6 sm:p-8 space-y-5">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              {t.dataDiri.sec1Title}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {t.dataDiri.sec1Desc}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label htmlFor="fullName" className="block text-xs font-semibold text-slate-700">
                {t.dataDiri.fields.fullName} <span className="text-red-600">*</span>
              </label>
              <input
                id="fullName"
                type="text"
                value={formData.fullName}
                onChange={(e) => handleChange('fullName', e.target.value)}
                className={inputClass('fullName')}
                placeholder={t.dataDiri.fields.fullNamePlaceholder}
              />
              {errors.fullName && (
                <p className="text-xs text-red-600">{errors.fullName}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="nik" className="block text-xs font-semibold text-slate-700">
                {t.dataDiri.fields.nik} <span className="text-red-600">*</span>
              </label>
              <input
                id="nik"
                type="text"
                maxLength={16}
                value={formData.nik}
                onChange={(e) => handleChange('nik', e.target.value.replace(/\D/g, ''))}
                className={`${inputClass('nik')} font-mono tabular-nums`}
                placeholder={t.dataDiri.fields.nikPlaceholder}
              />
              {errors.nik && <p className="text-xs text-red-600">{errors.nik}</p>}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="birthPlace" className="block text-xs font-semibold text-slate-700">
                {t.dataDiri.fields.birthPlace} <span className="text-red-600">*</span>
              </label>
              <input
                id="birthPlace"
                type="text"
                value={formData.birthPlace}
                onChange={(e) => handleChange('birthPlace', e.target.value)}
                className={inputClass('birthPlace')}
              />
              {errors.birthPlace && (
                <p className="text-xs text-red-600">{errors.birthPlace}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="birthDate" className="block text-xs font-semibold text-slate-700">
                {t.dataDiri.fields.birthDate} <span className="text-red-600">*</span>
              </label>
              <input
                id="birthDate"
                type="date"
                value={formData.birthDate}
                onChange={(e) => handleChange('birthDate', e.target.value)}
                className={`${inputClass('birthDate')} tabular-nums`}
              />
              {errors.birthDate && (
                <p className="text-xs text-red-600">{errors.birthDate}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="gender" className="block text-xs font-semibold text-slate-700">
                {t.dataDiri.fields.gender} <span className="text-red-600">*</span>
              </label>
              <select
                id="gender"
                value={formData.gender}
                onChange={(e) => handleChange('gender', e.target.value)}
                className={inputClass('gender')}
              >
                <option value="">{t.dataDiri.fields.genderPlaceholder}</option>
                <option value="Laki-laki">{translateGender('Laki-laki', lang)}</option>
                <option value="Perempuan">{translateGender('Perempuan', lang)}</option>
              </select>
              {errors.gender && <p className="text-xs text-red-600">{errors.gender}</p>}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="religion" className="block text-xs font-semibold text-slate-700">
                {t.dataDiri.fields.religion} <span className="text-red-600">*</span>
              </label>
              <select
                id="religion"
                value={formData.religion}
                onChange={(e) => handleChange('religion', e.target.value)}
                className={inputClass('religion')}
              >
                <option value="">{t.dataDiri.fields.religionPlaceholder}</option>
                {RELIGION_OPTIONS.map((rel) => (
                  <option key={rel} value={rel}>
                    {translateReligion(rel, lang)}
                  </option>
                ))}
              </select>
              {errors.religion && (
                <p className="text-xs text-red-600">{errors.religion}</p>
              )}
            </div>
          </div>
        </section>

        {/* Section 2 */}
        <section className="p-6 sm:p-8 space-y-5">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              {t.dataDiri.sec2Title}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {t.dataDiri.sec2Desc(siteConfig.institutionShortName)}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label htmlFor="email" className="block text-xs font-semibold text-slate-700">
                {t.dataDiri.fields.email} <span className="text-red-600">*</span>
              </label>
              <input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleChange('email', e.target.value)}
                className={inputClass('email')}
                placeholder={t.dataDiri.fields.emailPlaceholder}
              />
              {errors.email && <p className="text-xs text-red-600">{errors.email}</p>}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="phone" className="block text-xs font-semibold text-slate-700">
                {t.dataDiri.fields.phone} <span className="text-red-600">*</span>
              </label>
              <input
                id="phone"
                type="tel"
                value={formData.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
                className={`${inputClass('phone')} tabular-nums`}
                placeholder={t.dataDiri.fields.phonePlaceholder}
              />
              {errors.phone && <p className="text-xs text-red-600">{errors.phone}</p>}
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <label htmlFor="city" className="block text-xs font-semibold text-slate-700">
                {t.dataDiri.fields.city} <span className="text-red-600">*</span>
              </label>
              <input
                id="city"
                type="text"
                value={formData.city}
                onChange={(e) => handleChange('city', e.target.value)}
                className={inputClass('city')}
              />
              {errors.city && <p className="text-xs text-red-600">{errors.city}</p>}
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <label htmlFor="address" className="block text-xs font-semibold text-slate-700">
                {t.dataDiri.fields.address} <span className="text-red-600">*</span>
              </label>
              <textarea
                id="address"
                rows={2}
                value={formData.address}
                onChange={(e) => handleChange('address', e.target.value)}
                className={inputClass('address')}
              />
              {errors.address && (
                <p className="text-xs text-red-600">{errors.address}</p>
              )}
            </div>
          </div>
        </section>

        {/* Section 3 - 1 Pilihan Program Studi */}
        <section className="p-6 sm:p-8 space-y-5">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              {t.dataDiri.sec3Title}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {t.dataDiri.sec3Desc(siteConfig.institutionShortName)}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label htmlFor="schoolName" className="block text-xs font-semibold text-slate-700">
                {t.dataDiri.fields.schoolName} <span className="text-red-600">*</span>
              </label>
              <input
                id="schoolName"
                type="text"
                value={formData.schoolName}
                onChange={(e) => handleChange('schoolName', e.target.value)}
                className={inputClass('schoolName')}
              />
              {errors.schoolName && (
                <p className="text-xs text-red-600">{errors.schoolName}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="nisn" className="block text-xs font-semibold text-slate-700">
                  {t.dataDiri.fields.nisn} <span className="text-red-600">*</span>
                </label>
                <input
                  id="nisn"
                  type="text"
                  maxLength={10}
                  value={formData.nisn}
                  onChange={(e) => handleChange('nisn', e.target.value.replace(/\D/g, ''))}
                  className={`${inputClass('nisn')} font-mono tabular-nums`}
                  placeholder={t.dataDiri.fields.nisnPlaceholder}
                />
                {errors.nisn && <p className="text-xs text-red-600">{errors.nisn}</p>}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="gradYear" className="block text-xs font-semibold text-slate-700">
                  {t.dataDiri.fields.gradYear} <span className="text-red-600">*</span>
                </label>
                <select
                  id="gradYear"
                  value={formData.gradYear}
                  onChange={(e) => handleChange('gradYear', e.target.value)}
                  className={`${inputClass('gradYear')} tabular-nums`}
                >
                  {getGraduationYearOptions(undefined, formData.gradYear).map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
                {errors.gradYear && (
                  <p className="text-xs text-red-600">{errors.gradYear}</p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="track" className="block text-xs font-semibold text-slate-700">
                {t.dataDiri.fields.track} <span className="text-red-600">*</span>
              </label>
              <select
                id="track"
                value={formData.track}
                onChange={(e) => handleChange('track', e.target.value)}
                className={inputClass('track')}
              >
                {siteConfig.trackOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {translateTrack(opt, lang)}
                  </option>
                ))}
              </select>
              {errors.track && <p className="text-xs text-red-600">{errors.track}</p>}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="prodi" className="block text-xs font-semibold text-slate-700">
                {t.dataDiri.fields.prodi} <span className="text-red-600">*</span>
              </label>
              <select
                id="prodi"
                value={formData.prodi}
                onChange={(e) => handleChange('prodi', e.target.value)}
                className={inputClass('prodi')}
              >
                <option value="">{t.dataDiri.fields.prodiPlaceholder}</option>
                {siteConfig.prodiOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {translateProdi(opt, lang)}
                  </option>
                ))}
              </select>
              {errors.prodi && <p className="text-xs text-red-600">{errors.prodi}</p>}
            </div>
          </div>
        </section>

        {/* Section 4 */}
        <section className="p-6 sm:p-8 space-y-5">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              {t.dataDiri.sec4Title}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {t.dataDiri.sec4Desc}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="space-y-1.5">
              <label htmlFor="parentName" className="block text-xs font-semibold text-slate-700">
                {t.dataDiri.fields.parentName} <span className="text-red-600">*</span>
              </label>
              <input
                id="parentName"
                type="text"
                value={formData.parentName}
                onChange={(e) => handleChange('parentName', e.target.value)}
                className={inputClass('parentName')}
                placeholder={t.dataDiri.fields.parentNamePlaceholder}
              />
              {errors.parentName && (
                <p className="text-xs text-red-600">{errors.parentName}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="parentJob" className="block text-xs font-semibold text-slate-700">
                {t.dataDiri.fields.parentJob}
              </label>
              <input
                id="parentJob"
                type="text"
                value={formData.parentJob}
                onChange={(e) => handleChange('parentJob', e.target.value)}
                className={inputClass('parentJob')}
                placeholder={t.dataDiri.fields.parentJobPlaceholder}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="parentPhone" className="block text-xs font-semibold text-slate-700">
                {t.dataDiri.fields.parentPhone} <span className="text-red-600">*</span>
              </label>
              <input
                id="parentPhone"
                type="tel"
                value={formData.parentPhone}
                onChange={(e) => handleChange('parentPhone', e.target.value)}
                className={`${inputClass('parentPhone')} tabular-nums`}
                placeholder={t.dataDiri.fields.phonePlaceholder}
              />
              {errors.parentPhone && (
                <p className="text-xs text-red-600">{errors.parentPhone}</p>
              )}
            </div>
          </div>
        </section>

        {/* Footer Actions */}
        <div className="px-6 sm:px-8 py-5 bg-slate-50/80 rounded-b-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-xs text-slate-500">
            {isDirty ? t.dataDiri.dirtyMsg : t.dataDiri.cleanMsg}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleResetChanges}
              disabled={!isDirty}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed text-slate-700 text-xs font-semibold whitespace-nowrap transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.dataDiri.discardBtn}</span>
            </button>

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
            >
              <Save className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.dataDiri.saveBtn}</span>
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
