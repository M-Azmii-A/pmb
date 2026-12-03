import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock3,
  FileDown,
  XCircle,
} from 'lucide-react';
import {
  AdmissionMetrics,
  AnnouncementItem,
  ApplicantRecord,
  SiteConfig,
  TabId,
} from '../types/pmb';
import {
  formatRupiah,
  getFileSelectionLabel,
  getGraduationLabel,
} from '../utils/metrics';
import { StatusLabel } from './StatusLabel';
import { useLanguage } from '../i18n/LanguageContext';
import {
  translateAnnouncement,
  translateAnnouncementCategory,
  translateProdi,
} from '../i18n/domainLabels';

interface DashboardViewProps {
  applicant: ApplicantRecord;
  siteConfig: SiteConfig;
  metrics: AdmissionMetrics;
  onNavigate: (tab: TabId) => void;
  onOpenCardModal: () => void;
  onDownloadCardPdf: () => void;
  onOpenAnnouncementDetail: (item: AnnouncementItem) => void;
}

export function DashboardView({
  applicant,
  siteConfig,
  metrics,
  onNavigate,
  onOpenCardModal,
  onDownloadCardPdf,
  onOpenAnnouncementDetail,
}: DashboardViewProps) {
  const { lang, t } = useLanguage();
  const {
    student,
    registrationNumber,
    fileSelectionStatus,
    fileSelectionNote,
    graduationStatus,
  } = applicant;

  const displayProdi = student.prodi ? translateProdi(student.prodi, lang) : '';

  let nextActionLabel = t.studentDashboard.actions.viewCard;
  let onPrimaryAction = onOpenCardModal;
  let heroDescription = t.studentDashboard.heroDesc.allComplete;

  if (!metrics.isDataComplete) {
    nextActionLabel = t.studentDashboard.actions.completeData;
    onPrimaryAction = () => onNavigate('datadiri');
    heroDescription = t.studentDashboard.heroDesc.missingData(
      metrics.totalFields - metrics.filledFields,
      siteConfig.deadlineDate
    );
  } else if (!metrics.isDocsUploaded) {
    nextActionLabel = t.studentDashboard.actions.uploadDocs;
    onPrimaryAction = () => onNavigate('dokumen');
    heroDescription = t.studentDashboard.heroDesc.missingDocs(
      metrics.totalDocs - metrics.uploadedDocs,
      siteConfig.institutionShortName
    );
  } else if (!metrics.isFinanceCleared) {
    nextActionLabel = t.studentDashboard.actions.completePayment;
    onPrimaryAction = () => onNavigate('keuangan');
    heroDescription = t.studentDashboard.heroDesc.missingFinance(
      formatRupiah(metrics.totalRequiredAmount - metrics.paidRequiredAmount)
    );
  } else if (!metrics.isDocsVerified) {
    nextActionLabel = t.studentDashboard.actions.monitorVerification;
    onPrimaryAction = () => onNavigate('progres');
    heroDescription = t.studentDashboard.heroDesc.awaitingDocVerify(
      siteConfig.institutionShortName
    );
  } else if (fileSelectionStatus === 'tidak_lulus_berkas') {
    nextActionLabel = t.studentDashboard.actions.viewFileResult;
    onPrimaryAction = () => onNavigate('pengumuman');
    heroDescription =
      t.studentDashboard.heroDesc.fileSelectionFailed(fileSelectionNote);
  } else if (fileSelectionStatus !== 'lulus_berkas') {
    nextActionLabel = t.studentDashboard.actions.monitorFileSelection;
    onPrimaryAction = () => onNavigate('progres');
    heroDescription = t.studentDashboard.heroDesc.awaitingFileSelection(
      siteConfig.institutionShortName
    );
  } else if (graduationStatus === 'lulus') {
    nextActionLabel = t.studentDashboard.actions.downloadGradCard;
    onPrimaryAction = onDownloadCardPdf;
    heroDescription = t.studentDashboard.heroDesc.graduated(
      siteConfig.institutionShortName,
      displayProdi || '-'
    );
  } else if (graduationStatus === 'tidak_lulus') {
    nextActionLabel = t.studentDashboard.actions.viewSelectionDetails;
    onPrimaryAction = () => onNavigate('pengumuman');
    heroDescription = t.studentDashboard.heroDesc.notGraduated;
  } else {
    heroDescription = t.studentDashboard.heroDesc.testQualified;
  }

  const selectionBadge = (() => {
    if (fileSelectionStatus === 'tidak_lulus_berkas') {
      return { kind: 'danger' as const, label: t.studentDashboard.badges.failedFile };
    }
    if (graduationStatus === 'lulus') {
      return { kind: 'success' as const, label: t.studentDashboard.badges.passedFinal };
    }
    if (graduationStatus === 'tidak_lulus') {
      return { kind: 'danger' as const, label: t.studentDashboard.badges.failedFinal };
    }
    if (metrics.isCardUnlocked) {
      return { kind: 'info' as const, label: t.studentDashboard.badges.testQualified };
    }
    if (metrics.isAllRequirementsComplete) {
      return {
        kind: 'warning' as const,
        label: t.studentDashboard.badges.waitingFileSelection,
      };
    }
    return { kind: 'warning' as const, label: t.studentDashboard.badges.inProgress };
  })();

  const checklistTasks: {
    id: string;
    title: string;
    detail: string;
    done: boolean;
    failed?: boolean;
    cta: string;
    onClick: () => void;
  }[] = [
    {
      id: 'data',
      title: t.studentDashboard.tasks.dataTitle,
      detail: metrics.isDataComplete
        ? t.studentDashboard.tasks.dataDone(metrics.totalFields, displayProdi)
        : displayProdi
          ? t.studentDashboard.tasks.dataPartialWithProdi(
              metrics.filledFields,
              metrics.totalFields,
              displayProdi
            )
          : t.studentDashboard.tasks.dataPartialNoProdi(
              metrics.filledFields,
              metrics.totalFields
            ),
      done: metrics.isDataComplete,
      cta: metrics.isDataComplete
        ? t.studentDashboard.tasks.dataCtaDone
        : t.studentDashboard.tasks.dataCtaTodo,
      onClick: () => onNavigate('datadiri'),
    },
    {
      id: 'docs',
      title: t.studentDashboard.tasks.docsTitle,
      detail: metrics.isDocsVerified
        ? t.studentDashboard.tasks.docsDone(metrics.totalDocs)
        : t.studentDashboard.tasks.docsPartial(
            metrics.uploadedDocs,
            metrics.totalDocs,
            metrics.verifiedDocs
          ),
      done: metrics.isDocsVerified,
      cta: metrics.isDocsUploaded
        ? t.studentDashboard.tasks.docsCtaUploaded
        : t.studentDashboard.tasks.docsCtaTodo,
      onClick: () => onNavigate('dokumen'),
    },
    {
      id: 'finance',
      title: t.studentDashboard.tasks.financeTitle,
      detail: metrics.isFinanceCleared
        ? t.studentDashboard.tasks.financeDone(
            formatRupiah(metrics.totalRequiredAmount)
          )
        : t.studentDashboard.tasks.financePartial(
            formatRupiah(metrics.paidRequiredAmount),
            formatRupiah(metrics.totalRequiredAmount)
          ),
      done: metrics.isFinanceCleared,
      cta: metrics.isFinanceCleared
        ? t.studentDashboard.tasks.financeCtaDone
        : t.studentDashboard.tasks.financeCtaTodo,
      onClick: () => onNavigate('keuangan'),
    },
    {
      id: 'file_selection',
      title: t.studentDashboard.tasks.fileSelTitle,
      detail:
        fileSelectionStatus === 'lulus_berkas'
          ? t.studentDashboard.tasks.fileSelPassed(fileSelectionNote)
          : fileSelectionStatus === 'tidak_lulus_berkas'
            ? t.studentDashboard.tasks.fileSelFailed(fileSelectionNote)
            : metrics.isAllRequirementsComplete
              ? t.studentDashboard.tasks.fileSelWaiting
              : t.studentDashboard.tasks.fileSelLocked,
      done: fileSelectionStatus === 'lulus_berkas',
      failed: fileSelectionStatus === 'tidak_lulus_berkas',
      cta:
        fileSelectionStatus === 'dalam_proses'
          ? t.studentDashboard.tasks.fileSelCtaWaiting
          : t.studentDashboard.tasks.fileSelCtaDone,
      onClick: () =>
        onNavigate(
          fileSelectionStatus === 'dalam_proses' ? 'progres' : 'pengumuman'
        ),
    },
    {
      id: 'result',
      title: t.studentDashboard.tasks.resultTitle(siteConfig.institutionShortName),
      detail:
        fileSelectionStatus === 'tidak_lulus_berkas'
          ? t.studentDashboard.tasks.resultFailedFile
          : graduationStatus === 'dalam_proses'
            ? metrics.isFileSelectionPassed
              ? t.studentDashboard.tasks.resultWaitingQualified
              : t.studentDashboard.tasks.resultWaitingPreFile
            : t.studentDashboard.tasks.resultDecided(
                getGraduationLabel(graduationStatus, lang),
                applicant.adminNote
              ),
      done: graduationStatus === 'lulus',
      failed:
        graduationStatus === 'tidak_lulus' ||
        fileSelectionStatus === 'tidak_lulus_berkas',
      cta: t.studentDashboard.tasks.resultCta,
      onClick: () => onNavigate('pengumuman'),
    },
  ];

  return (
    <div className="space-y-6">
      <section className="rounded-xl bg-slate-900 text-white p-6 sm:p-8 border border-slate-800">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
              <span>{siteConfig.institutionShortName}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-teal-300">
                {registrationNumber}
              </span>
              <span aria-hidden="true">·</span>
              <span>{displayProdi || t.studentDashboard.prodiUnselected}</span>
            </div>

            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight [text-wrap:balance]">
              {t.studentDashboard.welcomeHeading(
                student.fullName || t.common.studentFallback
              )}
            </h2>

            <p className="text-sm sm:text-[15px] text-slate-300 leading-relaxed">
              {heroDescription}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-3 shrink-0">
            <button
              type="button"
              onClick={onPrimaryAction}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
            >
              {metrics.isAllRequirementsComplete && graduationStatus === 'lulus' ? (
                <FileDown className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : null}
              <span>{nextActionLabel}</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
            <div className="text-xs text-slate-400 tabular-nums">
              {fileSelectionStatus === 'tidak_lulus_berkas'
                ? `${t.studentDashboard.heroFooter.statusPrefix} ${getFileSelectionLabel(
                    fileSelectionStatus,
                    lang
                  )}`
                : metrics.isCardUnlocked
                  ? t.studentDashboard.heroFooter.cardUnlocked
                  : metrics.isAllRequirementsComplete
                    ? t.studentDashboard.heroFooter.waitingFileSelection
                    : `${t.studentDashboard.heroFooter.deadlinePrefix} ${siteConfig.deadlineDate}`}
            </div>
          </div>
        </div>
      </section>

      <section
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
        aria-label={t.studentDashboard.kpi.summaryAria}
      >
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-3">
          <div className="text-xs font-medium text-slate-500">
            {t.studentDashboard.kpi.completionProgress}
          </div>
          <div className="font-display text-3xl font-bold text-slate-900 tabular-nums">
            {metrics.overallPct}%
          </div>
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-teal-600 transition-all duration-300"
              style={{ width: `${metrics.overallPct}%` }}
            />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-2">
          <div className="text-xs font-medium text-slate-500">
            {t.studentDashboard.kpi.dataAndDocs}
          </div>
          <div className="font-display text-3xl font-bold text-slate-900 tabular-nums">
            {metrics.verifiedDocs}/{metrics.totalDocs}
          </div>
          <div className="text-xs text-slate-500 tabular-nums">
            {t.studentDashboard.kpi.dataDocsMeta(
              metrics.dataPct,
              metrics.uploadedDocs,
              metrics.totalDocs
            )}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-2">
          <div className="text-xs font-medium text-slate-500">
            {t.studentDashboard.kpi.registrationFinance}
          </div>
          <div className="font-display text-2xl font-bold text-slate-900 tabular-nums">
            {formatRupiah(metrics.paidRequiredAmount)}
          </div>
          <div className="text-xs text-slate-500 tabular-nums">
            {t.studentDashboard.kpi.billsClearedMeta(
              metrics.paidRequiredBillsCount,
              metrics.requiredBillsCount
            )}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-2">
          <div className="text-xs font-medium text-slate-500">
            {t.studentDashboard.kpi.selectionStatus}
          </div>
          <div className="py-1">
            <StatusLabel kind={selectionBadge.kind} label={selectionBadge.label} />
          </div>
          <div className="text-xs text-slate-500 truncate">
            {getFileSelectionLabel(fileSelectionStatus, lang)}
          </div>
        </div>
      </section>

      {fileSelectionStatus === 'tidak_lulus_berkas' && (
        <section className="bg-red-50 border border-red-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <XCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-0.5">
              <div className="text-sm font-bold text-red-950">
                {t.studentDashboard.failedBannerTitle}
              </div>
              <div className="text-xs text-red-800">
                {fileSelectionNote || t.studentDashboard.failedBannerDefaultNote}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('pengumuman')}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-red-300 bg-white hover:bg-red-100 text-red-800 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
          >
            <span>{t.studentDashboard.viewAnnouncementBtn}</span>
          </button>
        </section>
      )}

      {metrics.isCardUnlocked && graduationStatus !== 'lulus' && (
        <section className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-0.5">
              <div className="text-sm font-bold text-emerald-950">
                {t.studentDashboard.unlockedBannerTitle}
              </div>
              <div className="text-xs text-emerald-800">
                {t.studentDashboard.unlockedBannerDesc}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onDownloadCardPdf}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
          >
            <FileDown className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.studentDashboard.downloadCardBtn}</span>
          </button>
        </section>
      )}

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl">
          <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                {t.studentDashboard.checklistTitle}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {t.studentDashboard.checklistSubtitle}
              </p>
            </div>
            <span className="font-mono text-xs tabular-nums text-slate-500 shrink-0">
              {t.common.stageOf(metrics.currentStep, 5)}
            </span>
          </div>

          <div className="divide-y divide-slate-200">
            {checklistTasks.map((task) => (
              <div
                key={task.id}
                className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div
                    className={`mt-0.5 shrink-0 ${
                      task.failed
                        ? 'text-red-600'
                        : task.done
                          ? 'text-emerald-600'
                          : 'text-amber-600'
                    }`}
                  >
                    {task.failed ? (
                      <XCircle className="w-5 h-5" aria-hidden="true" />
                    ) : task.done ? (
                      <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                    ) : (
                      <Clock3 className="w-5 h-5" aria-hidden="true" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900">
                      {task.title}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                      {task.detail}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={task.onClick}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    task.done || task.failed
                      ? 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      : 'bg-teal-600 text-white hover:bg-teal-700'
                  }`}
                >
                  {task.cta}
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl">
          <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                {t.studentDashboard.announcementsTitle}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {t.studentDashboard.announcementsSubtitle(
                  siteConfig.institutionShortName
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('pengumuman')}
              className="text-xs font-semibold text-teal-700 hover:text-teal-800 whitespace-nowrap"
            >
              {t.studentDashboard.viewAllBtn}
            </button>
          </div>

          <div className="divide-y divide-slate-200">
            {siteConfig.announcements.slice(0, 3).map((item) => {
              const localized = translateAnnouncement(item, lang);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onOpenAnnouncementDetail(item)}
                  className="w-full text-left px-6 py-4 space-y-1.5 hover:bg-slate-50/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-500 transition-colors group"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 text-teal-700 font-medium tabular-nums min-w-0">
                      <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{localized.date}</span>
                      {item.category && (
                        <>
                          <span className="text-slate-300" aria-hidden="true">·</span>
                          <span className="text-slate-500 truncate">
                            {translateAnnouncementCategory(item.category, lang)}
                          </span>
                        </>
                      )}
                    </div>
                    <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-teal-700 group-hover:text-teal-800 shrink-0">
                      <span>{t.studentDashboard.readDetailBtn}</span>
                      <ChevronRight
                        className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                  <h4 className="text-sm font-semibold text-slate-900 group-hover:text-teal-700 transition-colors">
                    {localized.title}
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                    {localized.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
