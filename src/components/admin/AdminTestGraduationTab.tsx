import { useState } from 'react';
import {
  Search,
  GraduationCap,
  CheckCircle2,
  XCircle,
  RotateCcw,
  CalendarDays,
  Pencil,
  ClipboardCheck,
} from 'lucide-react';
import {
  ApplicantRecord,
  GraduationStatus,
  OfflineCbtStatus,
  SiteConfig,
} from '../../types/pmb';
import {
  getFileSelectionLabel,
  getGraduationLabel,
  getOfflineCbtLabel,
} from '../../utils/metrics';
import { useLanguage } from '../../i18n/LanguageContext';
import { translateProdi, translateTrack } from '../../i18n/domainLabels';
import { StatusLabel } from '../StatusLabel';
import {
  MotionCard,
  MotionSection,
  WordRevealHeading,
} from '../motion/MotionPrimitives';

interface AdminTestGraduationTabProps {
  applicants: ApplicantRecord[];
  siteConfig: SiteConfig;
  onSetOfflineCbt: (
    applicantId: string,
    status: OfflineCbtStatus,
    note?: string
  ) => void | Promise<void>;
  onSetGraduationStatus: (
    applicantId: string,
    status: GraduationStatus,
    note?: string
  ) => void | Promise<void>;
  onEditApplicant: (applicant: ApplicantRecord) => void;
}

type GraduationFilter = 'eligible' | 'waiting_test' | 'tested' | 'all';

export function AdminTestGraduationTab({
  applicants,
  siteConfig,
  onSetOfflineCbt,
  onSetGraduationStatus,
  onEditApplicant,
}: AdminTestGraduationTabProps) {
  const { lang, t } = useLanguage();
  const [filterMode, setFilterMode] = useState<GraduationFilter>('eligible');
  const [searchQuery, setSearchQuery] = useState('');
  const [prodiFilter, setProdiFilter] = useState('all');
  const [cbtNotes, setCbtNotes] = useState<Record<string, string>>({});
  const [finalNotes, setFinalNotes] = useState<Record<string, string>>({});
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const eligibleApplicants = applicants.filter(
    (a) => a.fileSelectionStatus === 'lulus_berkas'
  );
  const waitingTestCount = eligibleApplicants.filter(
    (a) => (a.offlineCbtStatus ?? 'belum_tes') === 'belum_tes'
  ).length;
  const passedCbtCount = eligibleApplicants.filter(
    (a) => a.offlineCbtStatus === 'lulus_tes'
  ).length;
  const finalDecidedCount = applicants.filter(
    (a) => a.graduationStatus !== 'dalam_proses'
  ).length;

  const filteredApplicants = applicants
    .filter((app) => {
      const cbtStatus = app.offlineCbtStatus ?? 'belum_tes';
      if (filterMode === 'eligible' && app.fileSelectionStatus !== 'lulus_berkas') {
        return false;
      }
      if (
        filterMode === 'waiting_test' &&
        (app.fileSelectionStatus !== 'lulus_berkas' || cbtStatus !== 'belum_tes')
      ) {
        return false;
      }
      if (
        filterMode === 'tested' &&
        (app.fileSelectionStatus !== 'lulus_berkas' || cbtStatus === 'belum_tes')
      ) {
        return false;
      }
      if (prodiFilter !== 'all' && app.student.prodi !== prodiFilter) {
        return false;
      }
      const q = searchQuery.trim().toLowerCase();
      if (q) {
        const matches =
          app.student.fullName.toLowerCase().includes(q) ||
          app.registrationNumber.toLowerCase().includes(q) ||
          app.student.email.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    })
    .sort((a, b) => {
      const aEligible = a.fileSelectionStatus === 'lulus_berkas' ? 0 : 1;
      const bEligible = b.fileSelectionStatus === 'lulus_berkas' ? 0 : 1;
      if (aEligible !== bEligible) return aEligible - bEligible;
      const aWaitingFinal = a.graduationStatus === 'dalam_proses' ? 0 : 1;
      const bWaitingFinal = b.graduationStatus === 'dalam_proses' ? 0 : 1;
      return aWaitingFinal - bWaitingFinal;
    });

  const handleCbtAction = async (
    applicantId: string,
    status: OfflineCbtStatus,
    note?: string
  ) => {
    setBusyKey(`cbt-${applicantId}`);
    try {
      await onSetOfflineCbt(applicantId, status, note?.trim() || undefined);
    } finally {
      setBusyKey(null);
    }
  };

  const handleFinalAction = async (
    applicantId: string,
    status: GraduationStatus,
    note?: string
  ) => {
    setBusyKey(`final-${applicantId}`);
    try {
      await onSetGraduationStatus(applicantId, status, note?.trim() || undefined);
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <MotionCard
        index={0}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-2"
      >
        <div className="flex items-center gap-2 text-xs font-medium text-teal-700 dark:text-teal-400">
          <GraduationCap className="w-4 h-4" aria-hidden="true" />
          <span>{t.adminGraduation.eyebrow}</span>
        </div>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <WordRevealHeading
              as="h2"
              text={t.adminGraduation.title}
              className="font-display text-xl font-bold text-slate-900 dark:text-white"
            />
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">
              {t.adminGraduation.subtitle}
            </p>
          </div>
          <div className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200 shrink-0">
            <CalendarDays className="w-4 h-4 text-teal-600 dark:text-teal-400" aria-hidden="true" />
            <span>{t.adminGraduation.testSchedulePrefix}:</span>
            <strong className="font-mono tabular-nums text-slate-900 dark:text-white">
              {siteConfig.examDate}
            </strong>
          </div>
        </div>
      </MotionCard>

      {/* KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MotionCard
          index={0}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5"
        >
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t.adminGraduation.kpiEligibleTitle}
          </div>
          <div className="font-display text-3xl font-bold text-slate-900 dark:text-white tabular-nums mt-1">
            {eligibleApplicants.length}
          </div>
        </MotionCard>

        <MotionCard
          index={1}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5"
        >
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t.adminGraduation.kpiPendingTestTitle}
          </div>
          <div className="font-display text-3xl font-bold text-amber-700 dark:text-amber-400 tabular-nums mt-1">
            {waitingTestCount}
          </div>
        </MotionCard>

        <MotionCard
          index={2}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5"
        >
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t.adminGraduation.kpiPassedTestTitle}
          </div>
          <div className="font-display text-3xl font-bold text-sky-700 dark:text-sky-400 tabular-nums mt-1">
            {passedCbtCount}
          </div>
        </MotionCard>

        <MotionCard
          index={3}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5"
        >
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t.adminGraduation.kpiFinalDecidedTitle}
          </div>
          <div className="font-display text-3xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums mt-1">
            {finalDecidedCount}
          </div>
        </MotionCard>
      </section>

      {/* Filter & Search Bar */}
      <MotionCard
        index={1}
        hoverLift={false}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
      >
        <div
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg"
          role="tablist"
        >
          {(
            [
              { id: 'eligible', label: t.adminGraduation.filterEligible },
              { id: 'waiting_test', label: t.adminGraduation.filterWaitingTest },
              { id: 'tested', label: t.adminGraduation.filterTested },
              { id: 'all', label: t.adminGraduation.filterAll },
            ] as { id: GraduationFilter; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={filterMode === tab.id}
              onClick={() => setFilterMode(tab.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                filterMode === tab.id
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full sm:w-64">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.adminGraduation.searchPlaceholder}
              className="w-full pl-9 pr-3 py-2 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-teal-600"
            />
          </div>

          <select
            value={prodiFilter}
            onChange={(e) => setProdiFilter(e.target.value)}
            className="px-3 py-2 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100 focus:outline-none focus:border-teal-600"
          >
            <option value="all">{t.adminGraduation.allProdiOption}</option>
            {siteConfig.prodiOptions.map((prodi) => (
              <option key={prodi} value={prodi}>
                {translateProdi(prodi, lang)}
              </option>
            ))}
          </select>
        </div>
      </MotionCard>

      {/* Applicant Decision Cards */}
      <div className="space-y-4">
        {filteredApplicants.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center text-xs text-slate-500 dark:text-slate-400">
            {t.adminGraduation.emptyMsg}
          </div>
        ) : (
          filteredApplicants.map((app, idx) => {
            const cbtStatus: OfflineCbtStatus = app.offlineCbtStatus ?? 'belum_tes';
            const cbtNoteVal = cbtNotes[app.id] ?? app.offlineCbtNote ?? '';
            const finalNoteVal = finalNotes[app.id] ?? app.adminNote ?? '';
            const isCbtBusy = busyKey === `cbt-${app.id}`;
            const isFinalBusy = busyKey === `final-${app.id}`;
            const isFilePassed = app.fileSelectionStatus === 'lulus_berkas';

            return (
              <MotionSection
                key={app.id}
                index={idx}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden"
              >
                {/* Card Header */}
                <div className="px-6 py-4 bg-slate-50/70 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                        {app.student.fullName || '-'}
                      </h3>
                      <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        ({app.registrationNumber})
                      </span>
                      <StatusLabel
                        kind={
                          isFilePassed
                            ? 'success'
                            : app.fileSelectionStatus === 'tidak_lulus_berkas'
                              ? 'danger'
                              : 'warning'
                        }
                        label={`${t.adminGraduation.fileSelectionPrefix}: ${getFileSelectionLabel(
                          app.fileSelectionStatus,
                          lang
                        )}`}
                      />
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-400 flex flex-wrap items-center gap-2">
                      <span>
                        {app.student.prodi
                          ? translateProdi(app.student.prodi, lang)
                          : t.common.notSelected}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {app.student.track
                          ? translateTrack(app.student.track, lang)
                          : '-'}
                      </span>
                      {app.student.email && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono">{app.student.email}</span>
                        </>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onEditApplicant(app)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 shrink-0 self-start sm:self-auto"
                  >
                    <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.adminApplicants.table.manageBtn}</span>
                  </button>
                </div>

                {/* Two-Column Controls: Offline CBT & Final Graduation */}
                <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Left: Offline CBT Outcome */}
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200">
                        <ClipboardCheck className="w-4 h-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                        <span>{t.adminGraduation.cbtStatusLabel}</span>
                      </div>
                      <StatusLabel
                        kind={
                          cbtStatus === 'lulus_tes'
                            ? 'success'
                            : cbtStatus === 'tidak_lulus_tes'
                              ? 'danger'
                              : 'warning'
                        }
                        label={getOfflineCbtLabel(cbtStatus, lang)}
                      />
                    </div>

                    {app.offlineCbtUpdatedAt && (
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {t.adminGraduation.updatedPrefix}: {app.offlineCbtUpdatedAt}
                      </div>
                    )}

                    <input
                      type="text"
                      value={cbtNoteVal}
                      onChange={(e) =>
                        setCbtNotes((prev) => ({ ...prev, [app.id]: e.target.value }))
                      }
                      placeholder={t.adminGraduation.cbtNotePlaceholder}
                      className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-teal-600"
                    />

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={isCbtBusy || cbtStatus === 'lulus_tes'}
                        onClick={() => handleCbtAction(app.id, 'lulus_tes', cbtNoteVal)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 disabled:opacity-45 text-white text-xs font-semibold transition-colors"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t.adminGraduation.btnSetPassedCbt}</span>
                      </button>

                      <button
                        type="button"
                        disabled={isCbtBusy || cbtStatus === 'tidak_lulus_tes'}
                        onClick={() =>
                          handleCbtAction(app.id, 'tidak_lulus_tes', cbtNoteVal)
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 dark:border-red-900/60 bg-white dark:bg-slate-900 hover:bg-red-50 dark:hover:bg-red-950/40 disabled:opacity-45 text-red-700 dark:text-red-400 text-xs font-semibold transition-colors"
                      >
                        <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t.adminGraduation.btnSetFailedCbt}</span>
                      </button>

                      {cbtStatus !== 'belum_tes' && (
                        <button
                          type="button"
                          disabled={isCbtBusy}
                          onClick={() =>
                            handleCbtAction(app.id, 'belum_tes', cbtNoteVal)
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-semibold"
                        >
                          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t.adminGraduation.btnResetCbt}</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Right: Final Admission Decision */}
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200">
                        <GraduationCap className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                        <span>{t.adminGraduation.finalStatusLabel}</span>
                      </div>
                      <StatusLabel
                        kind={
                          app.graduationStatus === 'lulus'
                            ? 'success'
                            : app.graduationStatus === 'tidak_lulus'
                              ? 'danger'
                              : 'info'
                        }
                        label={getGraduationLabel(app.graduationStatus, lang)}
                      />
                    </div>

                    {!isFilePassed && (
                      <div className="text-[11px] text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 rounded-md px-2.5 py-1.5">
                        {t.adminEditorModal.stage2LockedWarn}
                      </div>
                    )}

                    <input
                      type="text"
                      value={finalNoteVal}
                      onChange={(e) =>
                        setFinalNotes((prev) => ({
                          ...prev,
                          [app.id]: e.target.value,
                        }))
                      }
                      placeholder={t.adminGraduation.finalNotePlaceholder}
                      className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-teal-600"
                    />

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={
                          isFinalBusy ||
                          !isFilePassed ||
                          app.graduationStatus === 'lulus'
                        }
                        onClick={() =>
                          handleFinalAction(app.id, 'lulus', finalNoteVal)
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-45 text-white text-xs font-semibold transition-colors"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t.adminGraduation.btnSetLulus}</span>
                      </button>

                      <button
                        type="button"
                        disabled={
                          isFinalBusy || app.graduationStatus === 'tidak_lulus'
                        }
                        onClick={() =>
                          handleFinalAction(app.id, 'tidak_lulus', finalNoteVal)
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 disabled:opacity-45 text-white text-xs font-semibold transition-colors"
                      >
                        <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t.adminGraduation.btnSetTidakLulus}</span>
                      </button>

                      {app.graduationStatus !== 'dalam_proses' && (
                        <button
                          type="button"
                          disabled={isFinalBusy}
                          onClick={() =>
                            handleFinalAction(app.id, 'dalam_proses', finalNoteVal)
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-semibold"
                        >
                          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t.adminGraduation.btnResetFinal}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </MotionSection>
            );
          })
        )}
      </div>
    </div>
  );
}
