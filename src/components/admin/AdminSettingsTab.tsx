import { useEffect, useState } from 'react';
import { Sliders, Save, RotateCcw } from 'lucide-react';
import { SiteConfig } from '../../types/pmb';
import { useLanguage } from '../../i18n/LanguageContext';

interface AdminSettingsTabProps {
  siteConfig: SiteConfig;
  onSaveSettings: (partial: Partial<SiteConfig>) => void;
  onRequestReset?: () => void;
}

export function AdminSettingsTab({
  siteConfig,
  onSaveSettings,
  onRequestReset,
}: AdminSettingsTabProps) {
  const { t } = useLanguage();
  const [form, setForm] = useState({
    institutionShortName: siteConfig.institutionShortName,
    institutionFullName: siteConfig.institutionFullName,
    academicYear: siteConfig.academicYear,
    whatsappContact: siteConfig.whatsappContact,
    officeHours: siteConfig.officeHours,
    deadlineDate: siteConfig.deadlineDate,
    examDate: siteConfig.examDate,
    announcementDate: siteConfig.announcementDate,
    loginHeadline: siteConfig.loginHeadline,
    loginDescription: siteConfig.loginDescription,
    heroTagline: siteConfig.heroTagline,
    heroQuote: siteConfig.heroQuote,
  });

  useEffect(() => {
    setForm({
      institutionShortName: siteConfig.institutionShortName,
      institutionFullName: siteConfig.institutionFullName,
      academicYear: siteConfig.academicYear,
      whatsappContact: siteConfig.whatsappContact,
      officeHours: siteConfig.officeHours,
      deadlineDate: siteConfig.deadlineDate,
      examDate: siteConfig.examDate,
      announcementDate: siteConfig.announcementDate,
      loginHeadline: siteConfig.loginHeadline,
      loginDescription: siteConfig.loginDescription,
      heroTagline: siteConfig.heroTagline,
      heroQuote: siteConfig.heroQuote,
    });
  }, [siteConfig]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings({
      institutionShortName:
        form.institutionShortName.trim() || siteConfig.institutionShortName,
      institutionFullName:
        form.institutionFullName.trim() || siteConfig.institutionFullName,
      academicYear: form.academicYear.trim() || siteConfig.academicYear,
      whatsappContact: form.whatsappContact.trim() || siteConfig.whatsappContact,
      officeHours: form.officeHours.trim() || siteConfig.officeHours,
      deadlineDate: form.deadlineDate.trim() || siteConfig.deadlineDate,
      examDate: form.examDate.trim() || siteConfig.examDate,
      announcementDate: form.announcementDate.trim() || siteConfig.announcementDate,
      loginHeadline: form.loginHeadline.trim() || siteConfig.loginHeadline,
      loginDescription: form.loginDescription.trim() || siteConfig.loginDescription,
      heroTagline: form.heroTagline.trim() || siteConfig.heroTagline,
      heroQuote: form.heroQuote.trim() || siteConfig.heroQuote,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-1">
        <div className="flex items-center gap-2 text-xs font-medium text-blue-700">
          <Sliders className="w-4 h-4" aria-hidden="true" />
          <span>{t.adminSettings.eyebrow}</span>
        </div>
        <h2 className="font-display text-xl font-bold text-slate-900">
          {t.adminSettings.title}
        </h2>
        <p className="text-sm text-slate-600">{t.adminSettings.subtitle}</p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
        <section className="p-6 sm:p-8 space-y-4">
          <h3 className="font-display text-base font-bold text-slate-900">
            {t.adminSettings.sec1Title}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                {t.adminSettings.shortNameLabel}
              </label>
              <input
                type="text"
                value={form.institutionShortName}
                onChange={(e) =>
                  setForm((p) => ({ ...p, institutionShortName: e.target.value }))
                }
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                {t.adminSettings.fullNameLabel}
              </label>
              <input
                type="text"
                value={form.institutionFullName}
                onChange={(e) =>
                  setForm((p) => ({ ...p, institutionFullName: e.target.value }))
                }
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                {t.adminSettings.academicYearLabel}
              </label>
              <input
                type="text"
                value={form.academicYear}
                onChange={(e) =>
                  setForm((p) => ({ ...p, academicYear: e.target.value }))
                }
                className="w-full px-3.5 py-2 text-sm font-mono tabular-nums border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                {t.adminSettings.whatsappLabel}
              </label>
              <input
                type="text"
                value={form.whatsappContact}
                onChange={(e) =>
                  setForm((p) => ({ ...p, whatsappContact: e.target.value }))
                }
                className="w-full px-3.5 py-2 text-sm font-mono tabular-nums border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="md:col-span-2 space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                {t.adminSettings.officeHoursLabel}
              </label>
              <input
                type="text"
                value={form.officeHours}
                onChange={(e) =>
                  setForm((p) => ({ ...p, officeHours: e.target.value }))
                }
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>
        </section>

        <section className="p-6 sm:p-8 space-y-4">
          <h3 className="font-display text-base font-bold text-slate-900">
            {t.adminSettings.sec2Title}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                {t.adminSettings.deadlineLabel}
              </label>
              <input
                type="text"
                value={form.deadlineDate}
                onChange={(e) =>
                  setForm((p) => ({ ...p, deadlineDate: e.target.value }))
                }
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                {t.adminSettings.examDateLabel}
              </label>
              <input
                type="text"
                value={form.examDate}
                onChange={(e) =>
                  setForm((p) => ({ ...p, examDate: e.target.value }))
                }
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                {t.adminSettings.announcementDateLabel}
              </label>
              <input
                type="text"
                value={form.announcementDate}
                onChange={(e) =>
                  setForm((p) => ({ ...p, announcementDate: e.target.value }))
                }
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>
        </section>

        <section className="p-6 sm:p-8 space-y-4">
          <h3 className="font-display text-base font-bold text-slate-900">
            {t.adminSettings.sec3Title}
          </h3>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  {t.adminSettings.heroTaglineLabel}
                </label>
                <input
                  type="text"
                  value={form.heroTagline}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, heroTagline: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  {t.adminSettings.heroQuoteLabel}
                </label>
                <input
                  type="text"
                  value={form.heroQuote}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, heroQuote: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                {t.adminSettings.loginHeadlineLabel}
              </label>
              <input
                type="text"
                value={form.loginHeadline}
                onChange={(e) =>
                  setForm((p) => ({ ...p, loginHeadline: e.target.value }))
                }
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                {t.adminSettings.loginDescLabel}
              </label>
              <textarea
                rows={3}
                value={form.loginDescription}
                onChange={(e) =>
                  setForm((p) => ({ ...p, loginDescription: e.target.value }))
                }
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>
        </section>

        <div className="px-6 sm:px-8 py-4 bg-slate-50 rounded-b-xl flex flex-wrap items-center justify-between gap-3">
          {onRequestReset ? (
            <button
              type="button"
              onClick={onRequestReset}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-red-200 bg-white hover:bg-red-50 text-red-700 text-xs font-semibold transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.adminSettings.resetBtn}</span>
            </button>
          ) : (
            <div />
          )}

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
          >
            <Save className="w-4 h-4" aria-hidden="true" />
            <span>{t.adminSettings.saveBtn}</span>
          </button>
        </div>
      </div>
    </form>
  );
}
