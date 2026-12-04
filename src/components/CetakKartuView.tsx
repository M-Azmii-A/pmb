import { useRef } from 'react';
import {
  FileDown,
  Printer,
  HeartPulse,
  CheckCircle2,
  AlertCircle,
  Camera,
  UserRound,
} from 'lucide-react';
import { AdmissionMetrics, ApplicantRecord, SiteConfig, TabId } from '../types/pmb';
import {
  formatRupiah,
  getApplicantPhotoFileId,
  getApplicantPhotoUrl,
  getFileSelectionLabel,
  getGraduationLabel,
  getOfflineCbtLabel,
} from '../utils/metrics';
import { getPublicFileUrl, useProtectedFileUrl } from '../utils/api';
import { StatusLabel } from './StatusLabel';
import { useLanguage } from '../i18n/LanguageContext';
import { translateProdi, translateTrack } from '../i18n/domainLabels';
import { MotionCard, WordRevealHeading } from './motion/MotionPrimitives';

interface CetakKartuViewProps {
  applicant: ApplicantRecord;
  siteConfig: SiteConfig;
  metrics: AdmissionMetrics;
  authToken?: string;
  onNavigate: (tab: TabId) => void;
  onDownloadPdf: () => void;
  onUploadPhoto?: (file: File) => void;
}

export function CetakKartuView({
  applicant,
  siteConfig,
  metrics,
  authToken,
  onNavigate,
  onDownloadPdf,
  onUploadPhoto,
}: CetakKartuViewProps) {
  const { lang, t } = useLanguage();
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const {
    student,
    registrationNumber,
    fileSelectionStatus,
    graduationStatus,
  } = applicant;
  const canPrintFinal = metrics.isCardUnlocked;
  const logoUrl = siteConfig.logoFileId
    ? getPublicFileUrl(siteConfig.logoFileId)
    : undefined;
  const { url: photoUrl } = useProtectedFileUrl(
    authToken,
    getApplicantPhotoFileId(applicant),
    getApplicantPhotoUrl(applicant)
  );

  const requirements = [
    {
      id: 'req-data',
      label: t.cetakKartu.reqs.dataLabel,
      detail: t.cetakKartu.reqs.dataDetail(
        metrics.filledFields,
        metrics.totalFields,
        metrics.dataPct
      ),
      done: metrics.isDataComplete,
      tab: 'datadiri' as TabId,
      cta: t.cetakKartu.reqs.dataCta,
    },
    {
      id: 'req-docs',
      label: t.cetakKartu.reqs.docsLabel,
      detail: t.cetakKartu.reqs.docsDetail(
        metrics.verifiedDocs,
        metrics.totalDocs
      ),
      done: metrics.isDocsVerified,
      tab: 'dokumen' as TabId,
      cta: t.cetakKartu.reqs.docsCta,
    },
    {
      id: 'req-fin',
      label: t.cetakKartu.reqs.finLabel,
      detail: t.cetakKartu.reqs.finDetail(
        metrics.paidRequiredBillsCount,
        metrics.requiredBillsCount
      ),
      done: metrics.isFinanceCleared,
      tab: 'keuangan' as TabId,
      cta: t.cetakKartu.reqs.finCta,
    },
    {
      id: 'req-file-selection',
      label: t.cetakKartu.reqs.fileSelLabel,
      detail: getFileSelectionLabel(fileSelectionStatus, lang),
      done: metrics.isFileSelectionPassed,
      tab: 'pengumuman' as TabId,
      cta: t.cetakKartu.reqs.fileSelCta,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header & Action Bar */}
      <MotionCard
        index={0}
        className="no-print bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div className="space-y-1">
          <WordRevealHeading
            as="h2"
            text={t.cetakKartu.title}
            className="font-display text-xl font-bold text-slate-900 dark:text-white"
          />
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {t.cetakKartu.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => window.print()}
            disabled={!canPrintFinal}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed text-slate-800 dark:text-slate-200 text-xs font-semibold whitespace-nowrap transition-colors"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>{t.cetakKartu.printBrowserBtn}</span>
          </button>

          <button
            type="button"
            onClick={onDownloadPdf}
            disabled={!canPrintFinal}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-semibold whitespace-nowrap transition-colors"
          >
            <FileDown className="w-4 h-4" aria-hidden="true" />
            <span>{t.cetakKartu.downloadPdfBtn}</span>
          </button>
        </div>
      </MotionCard>

      {/* Requirement Verification Gate */}
      <MotionCard
        index={1}
        hoverLift={false}
        className="no-print bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-200 dark:divide-slate-800"
      >
        <div className="px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            {canPrintFinal ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
            ) : (
              <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" aria-hidden="true" />
            )}
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              {canPrintFinal
                ? t.cetakKartu.gateReady
                : metrics.isFileSelectionFailed
                  ? t.cetakKartu.gateFailed
                  : t.cetakKartu.gateIncomplete}
            </span>
          </div>
          <StatusLabel
            kind={
              canPrintFinal
                ? 'success'
                : metrics.isFileSelectionFailed
                  ? 'danger'
                  : 'warning'
            }
            label={
              canPrintFinal
                ? t.cetakKartu.gateBadgeReady
                : metrics.isFileSelectionFailed
                  ? t.cetakKartu.gateBadgeFailed
                  : t.cetakKartu.gateBadgeIncomplete
            }
          />
        </div>

        {requirements.map((req) => (
          <div
            key={req.id}
            className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
          >
            <div className="flex items-center gap-3">
              {req.done ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
              ) : (
                <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" aria-hidden="true" />
              )}
              <div>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {req.label}
                </span>
                <span className="text-slate-400 dark:text-slate-500 mx-2" aria-hidden="true">
                  ·
                </span>
                <span className="text-slate-600 dark:text-slate-300 tabular-nums">
                  {req.detail}
                </span>
              </div>
            </div>

            {!req.done && (
              <button
                type="button"
                onClick={() => onNavigate(req.tab)}
                className="px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white font-semibold whitespace-nowrap self-start sm:self-auto"
              >
                {req.cta}
              </button>
            )}
          </div>
        ))}
      </MotionCard>

      {/* Printable Official Card Preview */}
      <MotionCard
        index={2}
        hoverLift={false}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3.5">
            {logoUrl ? (
              <div className="w-12 h-12 rounded-lg bg-white border border-slate-200 dark:border-slate-700 overflow-hidden flex items-center justify-center shrink-0">
                <img
                  src={logoUrl}
                  alt={siteConfig.institutionShortName}
                  className="w-full h-full object-contain p-1"
                />
              </div>
            ) : (
              <div className="w-12 h-12 rounded-lg bg-slate-900 dark:bg-slate-800 text-white flex items-center justify-center shrink-0">
                <HeartPulse className="w-6 h-6 text-teal-400" aria-hidden="true" />
              </div>
            )}
            <div>
              <div className="font-display font-bold text-lg text-slate-900 dark:text-white">
                {siteConfig.institutionFullName}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {t.cetakKartu.cardHeaderSub(siteConfig.academicYear)}
              </div>
            </div>
          </div>

          <div className="sm:text-right">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {t.cetakKartu.regNumberLabel}
            </div>
            <div className="font-mono font-bold text-lg text-teal-700 dark:text-teal-400 tabular-nums">
              {registrationNumber}
            </div>
          </div>
        </div>

        {/* Biodata + Pas Foto 3x4 */}
        <div className="flex flex-col md:flex-row gap-6 items-start">
          <div className="flex-1 w-full grid grid-cols-1 sm:grid-cols-2 gap-y-5 gap-x-6 text-sm">
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {t.cetakKartu.bioFullName}
              </div>
              <div className="font-semibold text-slate-900 dark:text-white mt-0.5">
                {student.fullName || '-'}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {t.cetakKartu.bioNikNisn}
              </div>
              <div className="font-mono text-slate-900 dark:text-slate-100 tabular-nums mt-0.5">
                {student.nik || '-'} / {student.nisn || '-'}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {t.cetakKartu.bioBirth}
              </div>
              <div className="font-medium text-slate-900 dark:text-slate-100 mt-0.5 tabular-nums">
                {student.birthPlace || '-'}, {student.birthDate || '-'}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {t.cetakKartu.bioSchool}
              </div>
              <div className="font-medium text-slate-900 dark:text-slate-100 mt-0.5">
                {student.schoolName || '-'} ({student.gradYear || '-'})
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {t.cetakKartu.bioTrack}
              </div>
              <div className="font-medium text-slate-900 dark:text-slate-100 mt-0.5">
                {student.track ? translateTrack(student.track, lang) : '-'}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {t.cetakKartu.bioProdi}
              </div>
              <div className="font-bold text-slate-900 dark:text-white mt-0.5">
                {student.prodi ? translateProdi(student.prodi, lang) : '-'}
              </div>
            </div>
          </div>

          {/* Pas Foto 3x4 Frame */}
          <div className="shrink-0 flex flex-col items-center gap-2 self-center md:self-start">
            <div className="w-[114px] h-[152px] rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 overflow-hidden flex flex-col items-center justify-center text-center relative">
              {photoUrl ? (
                <img
                  src={photoUrl}
                  alt={t.cetakKartu.photoAlt(student.fullName)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="px-3 space-y-1.5 text-slate-400">
                  <UserRound className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-600" aria-hidden="true" />
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 leading-tight">
                    {t.cetakKartu.photoLabel}
                    <br />
                    {t.cetakKartu.photoSize}
                  </div>
                </div>
              )}
            </div>

            {onUploadPhoto && (
              <>
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      onUploadPhoto(file);
                      e.target.value = '';
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  className="no-print inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap transition-colors"
                >
                  <Camera className="w-3 h-3 text-teal-600 dark:text-teal-400" aria-hidden="true" />
                  <span>
                    {photoUrl
                      ? t.cetakKartu.replacePhotoBtn
                      : t.cetakKartu.uploadPhotoBtn}
                  </span>
                </button>
              </>
            )}
          </div>
        </div>

        <div className="pt-5 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
            <div>
              {t.cetakKartu.footerDataPct}{' '}
              <strong className="tabular-nums text-slate-900 dark:text-white">
                {metrics.dataPct}%
              </strong>{' '}
              · {t.cetakKartu.footerDocsVerified}{' '}
              <strong className="tabular-nums text-slate-900 dark:text-white">
                {metrics.verifiedDocs}/{metrics.totalDocs}
              </strong>{' '}
              · {t.cetakKartu.footerFinance}{' '}
              <strong className="tabular-nums text-slate-900 dark:text-white">
                {formatRupiah(metrics.paidRequiredAmount)}
              </strong>
            </div>
            <div className="text-xs text-slate-700 dark:text-slate-300">
              {t.cetakKartu.footerFileSelStatus}{' '}
              <strong className="text-slate-900 dark:text-white">
                {getFileSelectionLabel(fileSelectionStatus, lang)}
              </strong>{' '}
              · {t.cetakKartu.footerTestEligibility}{' '}
              <strong className="text-slate-900 dark:text-white">
                {canPrintFinal
                  ? `${t.cetakKartu.badgeTestQualified} (${getOfflineCbtLabel(
                      applicant.offlineCbtStatus,
                      lang
                    )})`
                  : t.cetakKartu.badgeWaitingFileSel}
              </strong>
            </div>
          </div>

          <StatusLabel
            kind={
              metrics.isFileSelectionFailed
                ? 'danger'
                : graduationStatus === 'lulus'
                  ? 'success'
                  : graduationStatus === 'tidak_lulus'
                    ? 'danger'
                    : canPrintFinal
                      ? 'info'
                      : 'warning'
            }
            label={
              metrics.isFileSelectionFailed
                ? t.cetakKartu.gateBadgeFailed
                : graduationStatus !== 'dalam_proses'
                  ? getGraduationLabel(graduationStatus, lang)
                  : canPrintFinal
                    ? t.cetakKartu.badgeTestQualified
                    : t.cetakKartu.badgeWaitingFileSel
            }
          />
        </div>
      </MotionCard>
    </div>
  );
}
