import { useEffect, useRef, useState } from 'react';
import { Check, X } from 'lucide-react';
import { AdmissionMetrics, ApplicantRecord, SiteConfig, TabId } from '../types/pmb';
import {
  formatRupiah,
  getFileSelectionLabel,
  getGraduationLabel,
} from '../utils/metrics';
import { StatusLabel, StatusKind } from './StatusLabel';
import { useLanguage } from '../i18n/LanguageContext';
import { translateProdi } from '../i18n/domainLabels';

interface ProgresViewProps {
  applicant: ApplicantRecord;
  siteConfig: SiteConfig;
  metrics: AdmissionMetrics;
  onNavigate: (tab: TabId) => void;
  onDownloadCardPdf: () => void;
}

interface TimelineStep {
  num: number;
  shortLabel: string;
  title: string;
  desc: string;
  visualState: 'done' | 'failed' | 'current' | 'locked';
  statusKind: StatusKind;
  statusLabel: string;
  action?: {
    label: string;
    onClick: () => void;
    variant: 'primary' | 'outline';
  };
}

export function ProgresView({
  applicant,
  siteConfig,
  metrics,
  onNavigate,
  onDownloadCardPdf,
}: ProgresViewProps) {
  const { lang, t } = useLanguage();
  const {
    isDataComplete,
    isProdiSelected,
    isDocsUploaded,
    isDocsVerified,
    isFinanceCleared,
    isAllRequirementsComplete,
    isFileSelectionPassed,
    isFileSelectionFailed,
    isCardUnlocked,
    currentStep,
  } = metrics;
  const {
    student,
    registrationNumber,
    fileSelectionStatus,
    fileSelectionNote,
    graduationStatus,
  } = applicant;

  const displayProdi = isProdiSelected
    ? translateProdi(student.prodi, lang)
    : t.progres.step2ProdiMissing;

  const steps: TimelineStep[] = [
    {
      num: 1,
      shortLabel: t.progres.shortLabels.step1,
      title: t.progres.step1Title,
      desc: t.progres.step1Desc(
        siteConfig.institutionShortName,
        student.email || '-',
        registrationNumber
      ),
      visualState: 'done',
      statusKind: 'success',
      statusLabel: t.progres.step1Status,
    },
    {
      num: 2,
      shortLabel: t.progres.shortLabels.step2,
      title: t.progres.step2Title,
      desc: t.progres.step2Desc(
        metrics.filledFields,
        metrics.totalFields,
        displayProdi,
        metrics.uploadedDocs,
        metrics.totalDocs,
        metrics.verifiedDocs
      ),
      visualState: isDataComplete && isDocsVerified ? 'done' : 'current',
      statusKind:
        isDataComplete && isDocsVerified
          ? 'success'
          : isDataComplete && isDocsUploaded
            ? 'info'
            : 'warning',
      statusLabel:
        isDataComplete && isDocsVerified
          ? t.progres.step2StatusDone
          : !isDataComplete
            ? t.progres.step2StatusData(metrics.dataPct)
            : !isDocsUploaded
              ? t.progres.step2StatusDocs(metrics.uploadedDocs, metrics.totalDocs)
              : t.progres.step2StatusWaitingAdmin,
      action: !isDataComplete
        ? {
            label: t.progres.step2CtaData,
            onClick: () => onNavigate('datadiri'),
            variant: 'primary',
          }
        : !isDocsUploaded
          ? {
              label: t.progres.step2CtaUpload,
              onClick: () => onNavigate('dokumen'),
              variant: 'primary',
            }
          : !isDocsVerified
            ? {
                label: t.progres.step2CtaCheckDocs,
                onClick: () => onNavigate('dokumen'),
                variant: 'outline',
              }
            : undefined,
    },
    {
      num: 3,
      shortLabel: t.progres.shortLabels.step3,
      title: t.progres.step3Title,
      desc: t.progres.step3Desc(
        formatRupiah(metrics.paidRequiredAmount),
        formatRupiah(metrics.totalRequiredAmount)
      ),
      visualState: isFinanceCleared
        ? 'done'
        : isDataComplete && isProdiSelected
          ? 'current'
          : 'locked',
      statusKind: isFinanceCleared
        ? 'success'
        : metrics.pendingRequiredBillsCount > 0
          ? 'info'
          : 'warning',
      statusLabel: isFinanceCleared
        ? t.progres.step3StatusPaid
        : metrics.pendingRequiredBillsCount > 0
          ? t.progres.step3StatusPending
          : t.progres.step3StatusUnpaid,
      action: !isFinanceCleared
        ? {
            label: t.progres.step3Cta,
            onClick: () => onNavigate('keuangan'),
            variant: isDataComplete ? 'primary' : 'outline',
          }
        : undefined,
    },
    {
      num: 4,
      shortLabel: t.progres.shortLabels.step4,
      title: t.progres.step4Title,
      desc: isFileSelectionPassed
        ? t.progres.step4DescPassed(fileSelectionNote)
        : isFileSelectionFailed
          ? t.progres.step4DescFailed(fileSelectionNote)
          : isAllRequirementsComplete
            ? t.progres.step4DescWaiting(siteConfig.institutionShortName)
            : t.progres.step4DescLocked,
      visualState: isFileSelectionPassed
        ? 'done'
        : isFileSelectionFailed
          ? 'failed'
          : isAllRequirementsComplete
            ? 'current'
            : 'locked',
      statusKind: isFileSelectionPassed
        ? 'success'
        : isFileSelectionFailed
          ? 'danger'
          : isAllRequirementsComplete
            ? 'info'
            : 'muted',
      statusLabel:
        isAllRequirementsComplete || fileSelectionStatus !== 'dalam_proses'
          ? getFileSelectionLabel(fileSelectionStatus, lang)
          : t.progres.step4StatusLocked,
      action: isCardUnlocked
        ? {
            label: t.progres.step4CtaDownloadCard,
            onClick: onDownloadCardPdf,
            variant: 'primary',
          }
        : isFileSelectionFailed
          ? {
              label: t.progres.step4CtaFailed,
              onClick: () => onNavigate('pengumuman'),
              variant: 'outline',
            }
          : undefined,
    },
    {
      num: 5,
      shortLabel: t.progres.shortLabels.step5,
      title: t.progres.step5Title,
      desc: isFileSelectionFailed
        ? t.progres.step5DescFailed
        : graduationStatus === 'lulus'
          ? t.progres.step5DescPassed(
              translateProdi(student.prodi, lang) || '-',
              applicant.adminNote
            )
          : graduationStatus === 'tidak_lulus'
            ? t.progres.step5DescNotPassed(applicant.adminNote)
            : t.progres.step5DescWaiting(siteConfig.institutionShortName),
      visualState: isFileSelectionFailed
        ? 'failed'
        : graduationStatus === 'lulus'
          ? 'done'
          : graduationStatus === 'tidak_lulus'
            ? 'failed'
            : isFileSelectionPassed
              ? 'current'
              : 'locked',
      statusKind: isFileSelectionFailed
        ? 'danger'
        : graduationStatus === 'lulus'
          ? 'success'
          : graduationStatus === 'tidak_lulus'
            ? 'danger'
            : isFileSelectionPassed
              ? 'info'
              : 'muted',
      statusLabel: isFileSelectionFailed
        ? t.progres.step5StatusFailed
        : getGraduationLabel(graduationStatus, lang),
      action:
        graduationStatus !== 'dalam_proses'
          ? {
              label: t.progres.step5Cta,
              onClick: () => onNavigate('pengumuman'),
              variant: 'primary',
            }
          : undefined,
    },
  ];

  const completedStepsCount = steps.filter(
    (s) => s.visualState === 'done' || s.visualState === 'failed'
  ).length;
  const targetProgressPct = Math.round((completedStepsCount / steps.length) * 100);

  const [animatedPct, setAnimatedPct] = useState(0);
  const [isProgressAnimating, setIsProgressAnimating] = useState(false);
  const prevTargetRef = useRef<number | null>(null);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      setAnimatedPct(targetProgressPct);
    });

    let timerId: number | undefined;
    if (prevTargetRef.current !== null && prevTargetRef.current !== targetProgressPct) {
      setIsProgressAnimating(true);
      timerId = window.setTimeout(() => {
        setIsProgressAnimating(false);
      }, 750);
    }
    prevTargetRef.current = targetProgressPct;

    return () => {
      window.cancelAnimationFrame(rafId);
      if (timerId !== undefined) {
        window.clearTimeout(timerId);
      }
    };
  }, [targetProgressPct]);

  const progressBarColor =
    graduationStatus === 'tidak_lulus' || isFileSelectionFailed
      ? 'bg-red-600'
      : graduationStatus === 'lulus' || targetProgressPct === 100
        ? 'bg-emerald-600'
        : 'bg-teal-600';

  const progressTextColor =
    graduationStatus === 'tidak_lulus' || isFileSelectionFailed
      ? 'text-red-700'
      : graduationStatus === 'lulus' || targetProgressPct === 100
        ? 'text-emerald-700'
        : 'text-teal-700';

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-medium text-slate-500">
              {t.progres.subtitle(siteConfig.institutionShortName)}
            </div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              {t.progres.heading(currentStep, steps.length)}
            </h2>
            <p className="text-sm text-slate-600">
              {t.progres.description}
            </p>
          </div>

          <div className="sm:text-right shrink-0">
            <div
              className={`font-display text-2xl font-bold tabular-nums transition-all duration-500 ease-out motion-reduce:transition-none ${progressTextColor} ${
                isProgressAnimating ? 'scale-105' : 'scale-100'
              }`}
            >
              {targetProgressPct}%
            </div>
            <div className="text-xs text-slate-500 font-mono tabular-nums">
              {t.progres.stepsCompleted(completedStepsCount, steps.length)}
            </div>
          </div>
        </div>

        <div className="space-y-2.5">
          <div
            role="progressbar"
            aria-label={t.progres.progressBarAria}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={targetProgressPct}
            className={`relative w-full h-3 bg-slate-100 rounded-full overflow-hidden border border-slate-200/80 transition-shadow duration-500 ${
              isProgressAnimating ? 'ring-2 ring-teal-200/80' : ''
            }`}
          >
            <div
              className={`relative h-full rounded-full transition-[width,background-color] duration-700 ease-out motion-reduce:transition-none ${progressBarColor}`}
              style={{ width: `${animatedPct}%` }}
            >
              {animatedPct > 0 && animatedPct < 100 && graduationStatus === 'dalam_proses' && (
                <span
                  aria-hidden="true"
                  className="absolute inset-y-0 right-0 w-8 bg-gradient-to-r from-transparent to-white/40 animate-pulse"
                />
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-0.5">
            {steps.map((step) => (
              <div
                key={step.num}
                className={`flex items-center gap-1.5 text-[11px] transition-colors duration-500 motion-reduce:transition-none ${
                  step.visualState === 'done'
                    ? 'text-emerald-700 font-semibold'
                    : step.visualState === 'failed'
                      ? 'text-red-700 font-semibold'
                      : step.visualState === 'current'
                        ? 'text-teal-700 font-semibold'
                        : 'text-slate-400'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`w-2 h-2 rounded-full shrink-0 transition-all duration-500 motion-reduce:transition-none ${
                    step.visualState === 'done'
                      ? 'bg-emerald-500'
                      : step.visualState === 'failed'
                        ? 'bg-red-500'
                        : step.visualState === 'current'
                          ? 'bg-teal-500 ring-2 ring-teal-100 scale-110'
                          : 'bg-slate-200'
                  }`}
                />
                <span className="truncate">
                  {step.num}. {step.shortLabel}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
        <ol className="relative space-y-6">
          {steps.map((step, index) => {
            const isLast = index === steps.length - 1;
            return (
              <li key={step.num} className="relative pl-12">
                {!isLast && (
                  <span
                    className="absolute left-[15px] top-9 bottom-[-24px] w-0.5 bg-slate-200 rounded-full overflow-hidden"
                    aria-hidden="true"
                  >
                    <span
                      className={`block w-full rounded-full transition-all duration-500 ease-out motion-reduce:transition-none ${
                        step.visualState === 'done'
                          ? 'h-full bg-emerald-400'
                          : step.visualState === 'failed'
                            ? 'h-full bg-red-400'
                            : step.visualState === 'current'
                              ? 'h-1/2 bg-teal-300'
                              : 'h-0 bg-slate-200'
                      }`}
                    />
                  </span>
                )}

                <span
                  className={`absolute left-0 top-0.5 w-8 h-8 rounded-lg flex items-center justify-center text-xs font-mono font-semibold tabular-nums border transition-all duration-500 ease-out motion-reduce:transition-none ${
                    step.visualState === 'done'
                      ? 'bg-emerald-600 border-emerald-600 text-white scale-100'
                      : step.visualState === 'failed'
                        ? 'bg-red-600 border-red-600 text-white scale-100'
                        : step.visualState === 'current'
                          ? 'bg-teal-600 border-teal-600 text-white ring-4 ring-teal-100 scale-105'
                          : 'bg-slate-50 border-slate-200 text-slate-500 scale-100'
                  }`}
                >
                  {step.visualState === 'done' ? (
                    <Check className="w-4 h-4" aria-hidden="true" />
                  ) : step.visualState === 'failed' ? (
                    <X className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    step.num
                  )}
                </span>

                <div className={!isLast ? 'pb-6 border-b border-slate-100' : ''}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <h3
                      className={`font-display text-base font-bold transition-colors duration-300 ${
                        step.visualState === 'locked'
                          ? 'text-slate-500'
                          : 'text-slate-900'
                      }`}
                    >
                      {step.num}. {step.title}
                    </h3>
                    <StatusLabel kind={step.statusKind} label={step.statusLabel} />
                  </div>

                  <p
                    className={`mt-1.5 text-sm leading-relaxed max-w-3xl transition-colors duration-300 ${
                      step.visualState === 'locked'
                        ? 'text-slate-400'
                        : 'text-slate-600'
                    }`}
                  >
                    {step.desc}
                  </p>

                  {step.action && (
                    <div className="mt-3.5">
                      <button
                        type="button"
                        onClick={step.action.onClick}
                        className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors duration-150 ${
                          step.action.variant === 'primary'
                            ? 'bg-teal-600 hover:bg-teal-700 text-white'
                            : 'border border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        {step.action.label}
                      </button>
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
