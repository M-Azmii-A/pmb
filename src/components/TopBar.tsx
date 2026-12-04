import { Menu, FileDown, IdCard, LogOut, Bell } from 'lucide-react';
import { AdminTabId, TabId, UserRole } from '../types/pmb';
import { LanguageSwitcher, useLanguage } from '../i18n/LanguageContext';
import { ThemeToggle } from './ThemeToggle';

interface TopBarProps {
  activeRole: UserRole;
  activeTab: TabId;
  activeAdminTab: AdminTabId;
  institutionShortName: string;
  academicYear?: string;
  pendingVerificationCount?: number;
  userName: string;
  userSubLabel: string;
  onOpenMobileMenu: () => void;
  onOpenCardModal: () => void;
  onOpenVerification?: () => void;
  onExportAdminPdf: () => void;
  onLogout: () => void;
}

export function TopBar({
  activeRole,
  activeTab,
  institutionShortName,
  academicYear = '2025/2026',
  pendingVerificationCount = 0,
  userName,
  userSubLabel,
  onOpenMobileMenu,
  onOpenCardModal,
  onOpenVerification,
  onExportAdminPdf,
  onLogout,
}: TopBarProps) {
  const { t } = useLanguage();

  if (activeRole === 'admin') {
    return (
      <header className="no-print sticky top-0 z-30 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-7 h-16 flex items-center justify-between gap-4 transition-colors">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="lg:hidden p-2 -ml-1 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            aria-label={t.topBar.openMenuAria}
          >
            <Menu className="w-4 h-4" />
          </button>

          <div className="min-w-0 leading-tight">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {t.topBar.welcomeBack}
            </div>
            <h1 className="font-display font-bold text-slate-900 dark:text-white text-sm sm:text-base truncate">
              {userName}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <div className="hidden md:block text-right leading-tight pr-1">
            <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
              {t.topBar.academicYearLabel} {academicYear}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {t.topBar.pmbPrefix} {institutionShortName}
            </div>
          </div>

          <ThemeToggle />
          <LanguageSwitcher variant="light" />

          <button
            type="button"
            onClick={onOpenVerification}
            className="relative w-9 h-9 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center transition-colors"
            aria-label={t.topBar.verificationQueueAria}
            title={t.topBar.verificationQueueTitle}
          >
            <Bell className="w-4 h-4" aria-hidden="true" />
            {pendingVerificationCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-rose-500 ring-2 ring-white dark:ring-slate-900" />
            )}
          </button>

          <button
            type="button"
            onClick={onExportAdminPdf}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
          >
            <FileDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">{t.topBar.downloadAdminPdf}</span>
          </button>
        </div>
      </header>
    );
  }

  return (
    <header className="no-print sticky top-0 z-30 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-7 h-16 flex items-center justify-between gap-4 transition-colors">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 -ml-1 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          aria-label={t.topBar.openMenuAria}
        >
          <Menu className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 text-sm min-w-0">
          <span className="hidden sm:inline text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
            {t.topBar.pmbPrefix} {institutionShortName}
          </span>
          <span
            className="hidden sm:inline text-slate-300 dark:text-slate-600"
            aria-hidden="true"
          >
            /
          </span>
          <h1 className="font-display font-bold text-slate-900 dark:text-white text-base sm:text-[17px] truncate">
            {t.topBar.studentTabTitles[activeTab]}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        <div className="hidden xl:flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 pr-1">
          <span className="font-medium text-slate-900 dark:text-white truncate max-w-[170px]">
            {userName}
          </span>
          <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">
            ·
          </span>
          <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
            {userSubLabel}
          </span>
        </div>

        <ThemeToggle />
        <LanguageSwitcher variant="light" />

        <button
          type="button"
          onClick={onOpenCardModal}
          className="inline-flex items-center gap-2 px-3 sm:px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-teal-600 dark:hover:bg-teal-700 text-white text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
        >
          <IdCard className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">{t.topBar.studentCardPdf}</span>
        </button>

        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium whitespace-nowrap shrink-0 transition-colors"
          title={t.topBar.logoutTitle}
        >
          <LogOut className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">{t.topBar.logout}</span>
        </button>
      </div>
    </header>
  );
}
