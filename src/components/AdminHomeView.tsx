import {
  Users,
  Clock3,
  AlertCircle,
  CheckCircle2,
  CalendarDays,
  ArrowRight,
  FileCheck2,
  CreditCard,
  Megaphone,
  Settings,
  MoreHorizontal,
  GraduationCap,
  ShieldCheck,
} from 'lucide-react';
import { AdminTabId, ApplicantRecord, SiteConfig } from '../types/pmb';
import {
  computeMetrics,
  getGraduationLabel,
  parseIndonesianDate,
} from '../utils/metrics';
import { useLanguage } from '../i18n/LanguageContext';
import {
  translateProdi,
  translateSiteConfigText,
  translateTrack,
} from '../i18n/domainLabels';
import { StatusLabel } from './StatusLabel';

interface AdminHomeViewProps {
  applicants: ApplicantRecord[];
  siteConfig: SiteConfig;
  onNavigateAdmin: (
    tab: AdminTabId,
    options?: { verificationFocus?: 'all' | 'docs' | 'payments'; applicantId?: string }
  ) => void;
}

export function AdminHomeView({
  applicants,
  siteConfig,
  onNavigateAdmin,
}: AdminHomeViewProps) {
  const { lang, t } = useLanguage();

  const totalCount = applicants.length;
  const pendingDocsCount = applicants.reduce(
    (sum, a) => sum + a.documents.filter((d) => d.status === 'pending').length,
    0
  );
  const pendingBillsCount = applicants.reduce(
    (sum, a) => sum + a.finances.filter((f) => f.status === 'pending').length,
    0
  );
  const totalPendingReview = pendingDocsCount + pendingBillsCount;

  const incompleteCount = applicants.filter((a) => {
    const m = computeMetrics(a);
    return !m.isDataComplete || !m.isDocsUploaded;
  }).length;

  const verifiedOrLulusCount = applicants.filter((a) => {
    const m = computeMetrics(a);
    return a.graduationStatus === 'lulus' || m.isAllRequirementsComplete;
  }).length;

  const missingProdiCount = applicants.filter(
    (a) => !a.student.prodi || a.student.prodi.trim().length === 0
  ).length;
  const waitingFileSelectionCount = applicants.filter((a) => {
    const m = computeMetrics(a);
    return (
      m.isAllRequirementsComplete &&
      (a.fileSelectionStatus ?? 'dalam_proses') === 'dalam_proses'
    );
  }).length;
  const waitingGraduationDecisionCount = applicants.filter(
    (a) =>
      a.fileSelectionStatus === 'lulus_berkas' &&
      a.graduationStatus === 'dalam_proses'
  ).length;

  const deadlineObj = parseIndonesianDate(siteConfig.deadlineDate);
  const isRegistrationOpen =
    deadlineObj === null ? true : deadlineObj.getTime() >= Date.now();

  const latestApplicants = applicants.slice(0, 5);

  const quickMenuCards: {
    id: string;
    label: string;
    icon: typeof Users;
    cardClass: string;
    iconBgClass: string;
    arrowClass: string;
    onClick: () => void;
  }[] = [
    {
      id: 'menu-applicants',
      label: t.adminHome.quickMenus.applicants,
      icon: Users,
      cardClass:
        'bg-sky-50/70 border-sky-200/80 hover:border-sky-300 hover:bg-sky-50 text-sky-950',
      iconBgClass: 'bg-blue-600 text-white',
      arrowClass: 'text-blue-600',
      onClick: () => onNavigateAdmin('applicants'),
    },
    {
      id: 'menu-docs',
      label: t.adminHome.quickMenus.docs,
      icon: FileCheck2,
      cardClass:
        'bg-emerald-50/70 border-emerald-200/80 hover:border-emerald-300 hover:bg-emerald-50 text-emerald-950',
      iconBgClass: 'bg-emerald-600 text-white',
      arrowClass: 'text-emerald-600',
      onClick: () =>
        onNavigateAdmin('verification', { verificationFocus: 'docs' }),
    },
    {
      id: 'menu-payments',
      label: t.adminHome.quickMenus.payments,
      icon: CreditCard,
      cardClass:
        'bg-violet-50/70 border-violet-200/80 hover:border-violet-300 hover:bg-violet-50 text-violet-950',
      iconBgClass: 'bg-violet-600 text-white',
      arrowClass: 'text-violet-600',
      onClick: () =>
        onNavigateAdmin('verification', { verificationFocus: 'payments' }),
    },
    {
      id: 'menu-announcements',
      label: t.adminHome.quickMenus.announcements,
      icon: Megaphone,
      cardClass:
        'bg-amber-50/70 border-amber-200/80 hover:border-amber-300 hover:bg-amber-50 text-amber-950',
      iconBgClass: 'bg-amber-500 text-white',
      arrowClass: 'text-amber-600',
      onClick: () => onNavigateAdmin('announcements'),
    },
    {
      id: 'menu-master',
      label: t.adminHome.quickMenus.master,
      icon: Settings,
      cardClass:
        'bg-cyan-50/70 border-cyan-200/80 hover:border-cyan-300 hover:bg-cyan-50 text-cyan-950',
      iconBgClass: 'bg-sky-600 text-white',
      arrowClass: 'text-sky-600',
      onClick: () => onNavigateAdmin('master'),
    },
  ];

  const actionItems: {
    id: string;
    title: string;
    subtitle: string;
    count: number;
    icon: typeof FileCheck2;
    iconClass: string;
    pillClass: string;
    onClick: () => void;
  }[] = [
    {
      id: 'act-docs',
      title: t.adminHome.actions.docsTitle,
      subtitle: t.adminHome.actions.docsSub,
      count: pendingDocsCount,
      icon: FileCheck2,
      iconClass: 'bg-rose-50 text-rose-600',
      pillClass: 'bg-rose-100 text-rose-700',
      onClick: () =>
        onNavigateAdmin('verification', { verificationFocus: 'docs' }),
    },
    {
      id: 'act-bills',
      title: t.adminHome.actions.billsTitle,
      subtitle: t.adminHome.actions.billsSub,
      count: pendingBillsCount,
      icon: CreditCard,
      iconClass: 'bg-violet-50 text-violet-600',
      pillClass: 'bg-violet-100 text-violet-700',
      onClick: () =>
        onNavigateAdmin('verification', { verificationFocus: 'payments' }),
    },
    {
      id: 'act-file-sel',
      title: t.adminHome.actions.fileSelTitle,
      subtitle: t.adminHome.actions.fileSelSub,
      count: waitingFileSelectionCount,
      icon: ShieldCheck,
      iconClass: 'bg-teal-50 text-teal-600',
      pillClass: 'bg-teal-100 text-teal-700',
      onClick: () =>
        onNavigateAdmin('verification', { verificationFocus: 'docs' }),
    },
    {
      id: 'act-prodi',
      title: t.adminHome.actions.prodiTitle,
      subtitle: t.adminHome.actions.prodiSub,
      count: missingProdiCount,
      icon: GraduationCap,
      iconClass: 'bg-amber-50 text-amber-600',
      pillClass: 'bg-amber-100 text-amber-800',
      onClick: () => onNavigateAdmin('applicants'),
    },
    {
      id: 'act-grad',
      title: t.adminHome.actions.gradTitle,
      subtitle: t.adminHome.actions.gradSub,
      count: waitingGraduationDecisionCount,
      icon: ShieldCheck,
      iconClass: 'bg-sky-50 text-sky-600',
      pillClass: 'bg-sky-100 text-sky-700',
      onClick: () => onNavigateAdmin('applicants'),
    },
  ];

  const getApplicantStatusBadge = (app: ApplicantRecord) => {
    const m = computeMetrics(app);
    const hasPending =
      app.documents.some((d) => d.status === 'pending') ||
      app.finances.some((f) => f.status === 'pending');

    if (app.graduationStatus === 'lulus') {
      return { kind: 'success' as const, label: t.adminHome.badges.passed };
    }
    if (app.graduationStatus === 'tidak_lulus') {
      return { kind: 'danger' as const, label: t.adminHome.badges.notPassed };
    }
    if (m.isFileSelectionFailed) {
      return { kind: 'danger' as const, label: t.adminHome.badges.failedFile };
    }
    if (hasPending) {
      return { kind: 'warning' as const, label: t.adminHome.badges.pendingVerify };
    }
    if (!m.isFinanceCleared) {
      return { kind: 'muted' as const, label: t.adminHome.badges.waitingPayment };
    }
    if (m.isCardUnlocked) {
      return {
        kind: 'info' as const,
        label: t.adminHome.badges.testQualified,
      };
    }
    if (m.isAllRequirementsComplete) {
      return { kind: 'warning' as const, label: t.adminHome.badges.fileSelection };
    }
    return { kind: 'warning' as const, label: t.adminHome.badges.incomplete };
  };

  return (
    <div className="space-y-6">
      {/* Row 1: Campus Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-gradient-to-r from-white via-sky-50/70 to-teal-50/90 shadow-xs">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 px-6 py-6 sm:px-8 sm:py-7">
          <div className="max-w-xl space-y-2.5">
            <div className="text-[11px] font-bold tracking-[0.14em] text-slate-500 uppercase">
              {t.adminHome.bannerEyebrow}
            </div>
            <h2 className="font-display text-2xl sm:text-[26px] font-bold text-slate-900 tracking-tight leading-tight">
              {siteConfig.institutionFullName}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              {translateSiteConfigText('heroTagline', siteConfig.heroTagline, lang)}
            </p>
            <div className="pt-1">
              <div className="w-10 h-1 rounded-full bg-teal-600" />
            </div>
            <p className="text-xs italic text-slate-500 pt-0.5">
              &ldquo;{translateSiteConfigText('heroQuote', siteConfig.heroQuote, lang)}&rdquo;
            </p>
          </div>

          {/* Clean Architectural Health Campus Illustration */}
          <div
            className="hidden md:flex items-center justify-end shrink-0 select-none"
            aria-hidden="true"
          >
            <svg
              viewBox="0 0 360 140"
              className="w-[300px] lg:w-[340px] h-auto drop-shadow-xs"
              fill="none"
            >
              {/* Soft sky backdrop */}
              <rect
                x="12"
                y="12"
                width="336"
                height="116"
                rx="14"
                fill="url(#campusSky)"
                stroke="#cbd5e1"
                strokeWidth="1"
              />
              {/* Main building wing */}
              <rect x="44" y="42" width="176" height="72" rx="4" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.2" />
              <rect x="38" y="36" width="188" height="8" rx="2" fill="#0f766e" />
              {/* Center tower */}
              <rect x="220" y="26" width="96" height="88" rx="4" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.2" />
              <rect x="214" y="20" width="108" height="8" rx="2" fill="#1d4ed8" />
              {/* Windows */}
              {[58, 86, 114, 142, 170, 198].map((x) => (
                <g key={x}>
                  <rect x={x} y="54" width="16" height="18" rx="2" fill="#bae6fd" />
                  <rect x={x} y="82" width="16" height="18" rx="2" fill="#cbd5e1" />
                </g>
              ))}
              {/* Medical cross crest on right monument */}
              <rect x="242" y="46" width="52" height="52" rx="8" fill="#ecfeff" stroke="#0d9488" strokeWidth="1.2" />
              <rect x="263" y="56" width="10" height="32" rx="2" fill="#0d9488" />
              <rect x="252" y="67" width="32" height="10" rx="2" fill="#0d9488" />
              {/* Ground & Campus Greenery */}
              <rect x="12" y="112" width="336" height="16" rx="0" fill="#dcfce7" />
              <circle cx="32" cy="108" r="10" fill="#34d399" opacity="0.85" />
              <circle cx="328" cy="106" r="12" fill="#10b981" opacity="0.8" />
              <defs>
                <linearGradient id="campusSky" x1="12" y1="12" x2="348" y2="128" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#e0f2fe" />
                  <stop offset="1" stopColor="#ccfbf1" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>
      </section>

      {/* Row 2: 5 KPI Cards */}
      <section
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4"
        aria-label={t.adminHome.statsAria}
      >
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-3">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-medium text-slate-500">
                {t.adminHome.kpiTotalTitle}
              </div>
              <div className="font-display text-2xl font-bold text-slate-900 tabular-nums mt-0.5">
                {totalCount}
              </div>
            </div>
          </div>
          <div className="text-[11px] text-slate-500">
            {t.adminHome.kpiTotalSub}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-3">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <Clock3 className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-medium text-slate-500">
                {t.adminHome.kpiPendingTitle}
              </div>
              <div className="font-display text-2xl font-bold text-slate-900 tabular-nums mt-0.5">
                {totalPendingReview}
              </div>
            </div>
          </div>
          <div className="text-[11px] text-slate-500 tabular-nums">
            {t.adminHome.kpiPendingSub(pendingDocsCount, pendingBillsCount)}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-3">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
              <AlertCircle className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-medium text-slate-500">
                {t.adminHome.kpiIncompleteTitle}
              </div>
              <div className="font-display text-2xl font-bold text-slate-900 tabular-nums mt-0.5">
                {incompleteCount}
              </div>
            </div>
          </div>
          <div className="text-[11px] text-slate-500">
            {t.adminHome.kpiIncompleteSub}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-3">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-medium text-slate-500">
                {t.adminHome.kpiVerifiedTitle}
              </div>
              <div className="font-display text-2xl font-bold text-slate-900 tabular-nums mt-0.5">
                {verifiedOrLulusCount}
              </div>
            </div>
          </div>
          <div className="text-[11px] text-slate-500">
            {t.adminHome.kpiVerifiedSub}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-2.5">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
              <CalendarDays className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="min-w-0 space-y-1">
              <div className="text-xs font-medium text-slate-500">
                {t.adminHome.kpiPeriodTitle}
              </div>
              <span
                className={`inline-block px-2 py-0.5 rounded-md text-[11px] font-bold tracking-wide ${
                  isRegistrationOpen
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-red-100 text-red-800'
                }`}
              >
                {isRegistrationOpen
                  ? t.adminHome.kpiPeriodOpen
                  : t.adminHome.kpiPeriodClosed}
              </span>
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-[11px] font-semibold text-slate-700 tabular-nums">
              {t.adminHome.kpiPeriodDeadlinePrefix} {siteConfig.deadlineDate}
            </div>
            <button
              type="button"
              onClick={() => onNavigateAdmin('settings')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              <span>{t.adminHome.viewDetailBtn}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* Row 3: Quick Menu */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div>
          <h3 className="font-display text-sm font-bold text-slate-900">
            {t.adminHome.quickMenuTitle}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {t.adminHome.quickMenuSub(siteConfig.institutionShortName)}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {quickMenuCards.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.id}
                type="button"
                onClick={card.onClick}
                className={`group flex items-center justify-between gap-3 px-4 py-3.5 rounded-xl border text-left transition-colors ${card.cardClass}`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${card.iconBgClass}`}
                  >
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-bold leading-snug">{card.label}</span>
                </span>
                <ArrowRight
                  className={`w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 ${card.arrowClass}`}
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>
      </section>

      {/* Row 4: Latest Applicants + Action Items */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left: Latest Applicants */}
        <section className="xl:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                {t.adminHome.latestTitle}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {t.adminHome.latestSub}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateAdmin('applicants')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap"
            >
              <span>{t.adminHome.viewAllBtn}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                  <th className="py-3 px-5 whitespace-nowrap">{t.adminHome.table.regNum}</th>
                  <th className="py-3 px-3 whitespace-nowrap">{t.adminHome.table.fullName}</th>
                  <th className="py-3 px-3 whitespace-nowrap">{t.adminHome.table.prodi}</th>
                  <th className="py-3 px-3 whitespace-nowrap">{t.adminHome.table.track}</th>
                  <th className="py-3 px-3 whitespace-nowrap">{t.adminHome.table.status}</th>
                  <th className="py-3 px-3 whitespace-nowrap">{t.adminHome.table.regDate}</th>
                  <th className="py-3 px-5 whitespace-nowrap text-right">{t.adminHome.table.action}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {latestApplicants.map((app) => {
                  const status = getApplicantStatusBadge(app);
                  return (
                    <tr
                      key={app.id}
                      className="hover:bg-slate-50/70 transition-colors"
                    >
                      <td className="py-3.5 px-5 font-mono text-[11px] tabular-nums text-slate-700 whitespace-nowrap">
                        {app.registrationNumber}
                      </td>
                      <td className="py-3.5 px-3 font-semibold text-slate-900 whitespace-nowrap">
                        {app.student.fullName || '-'}
                      </td>
                      <td className="py-3.5 px-3 text-slate-700 whitespace-nowrap">
                        {app.student.prodi
                          ? translateProdi(app.student.prodi, lang)
                          : t.common.notSelected}
                      </td>
                      <td className="py-3.5 px-3 text-slate-600 whitespace-nowrap">
                        {app.student.track
                          ? translateTrack(app.student.track, lang)
                          : '-'}
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <StatusLabel
                          kind={status.kind}
                          label={
                            app.graduationStatus !== 'dalam_proses'
                              ? getGraduationLabel(app.graduationStatus, lang).toUpperCase()
                              : status.label
                          }
                        />
                      </td>
                      <td className="py-3.5 px-3 text-slate-500 tabular-nums whitespace-nowrap">
                        {app.registeredAt}
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() =>
                            onNavigateAdmin('applicants', { applicantId: app.id })
                          }
                          className="inline-flex items-center justify-center w-8 h-7 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-600"
                          aria-label={t.adminHome.table.manageAria(app.student.fullName)}
                          title={t.adminHome.table.manageTitle}
                        >
                          <MoreHorizontal className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Right: Action Items */}
        <section className="xl:col-span-4 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                {t.adminHome.actionItemsTitle}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {t.adminHome.actionItemsSub}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateAdmin('verification')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap"
            >
              <span>{t.adminHome.viewAllBtn}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="p-3 space-y-2">
            {actionItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.onClick}
                  className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl bg-slate-50/70 hover:bg-slate-100/80 border border-slate-100 text-left transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${item.iconClass}`}
                    >
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 truncate">
                        {item.title}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">
                        {item.subtitle}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`min-w-[26px] h-6 px-2 rounded-full text-[11px] font-bold tabular-nums inline-flex items-center justify-center shrink-0 ${item.pillClass}`}
                  >
                    {item.count}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
