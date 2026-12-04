import { useState } from 'react';
import {
  HeartPulse,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  UserPlus,
  LogIn,
  ShieldCheck,
  Loader2,
  KeyRound,
} from 'lucide-react';
import { SiteConfig } from '../types/pmb';
import { LanguageSwitcher, useLanguage } from '../i18n/LanguageContext';
import {
  translateLoginFlowSteps,
  translateSiteConfigText,
} from '../i18n/domainLabels';
import { getPublicFileUrl } from '../utils/api';
import { ThemeToggle } from './ThemeToggle';
import { MotionSection, WordRevealHeading } from './motion/MotionPrimitives';

interface LoginPortalProps {
  siteConfig: SiteConfig;
  adminClaimRequired: boolean;
  onLogin: (identifier: string, password: string) => Promise<void>;
  onRegister: (payload: {
    fullName: string;
    email: string;
    password: string;
  }) => Promise<void>;
  onActivateStudent: (payload: {
    registrationNumber: string;
    email: string;
    password: string;
  }) => Promise<void>;
  onClaimAdmin: (payload: {
    name: string;
    email: string;
    password: string;
  }) => Promise<void>;
}

type AuthMode = 'login' | 'activate' | 'register' | 'claim_admin';

export function LoginPortal({
  siteConfig,
  adminClaimRequired,
  onLogin,
  onRegister,
  onActivateStudent,
  onClaimAdmin,
}: LoginPortalProps) {
  const { lang, t } = useLanguage();
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);

  const [actRegNumber, setActRegNumber] = useState('');
  const [actEmail, setActEmail] = useState('');
  const [actPassword, setActPassword] = useState('');

  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');

  const [adminName, setAdminName] = useState('Super Admin PMB');
  const [adminEmail, setAdminEmail] = useState('admin@stikesandalusia.ac.id');
  const [adminPassword, setAdminPassword] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!identifier.trim() || !password) {
      setErrorMsg(t.login.errors.loginRequired);
      return;
    }

    setSubmitting(true);
    try {
      await onLogin(identifier.trim(), password);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : t.login.errors.loginInvalid
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleActivateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!actRegNumber.trim()) {
      setErrorMsg(t.login.errors.actRegRequired);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(actEmail.trim())) {
      setErrorMsg(t.login.errors.actEmailInvalid);
      return;
    }
    if (actPassword.length < 6) {
      setErrorMsg(t.login.errors.actPassMin);
      return;
    }

    setSubmitting(true);
    try {
      await onActivateStudent({
        registrationNumber: actRegNumber.trim(),
        email: actEmail.trim(),
        password: actPassword,
      });
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : t.login.errors.actFailed
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!regName.trim()) {
      setErrorMsg(t.login.errors.regNameRequired);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(regEmail.trim())) {
      setErrorMsg(t.login.errors.regEmailInvalid);
      return;
    }
    if (regPassword.length < 6) {
      setErrorMsg(t.login.errors.regPassMin);
      return;
    }

    setSubmitting(true);
    try {
      await onRegister({
        fullName: regName.trim(),
        email: regEmail.trim(),
        password: regPassword,
      });
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : t.login.errors.regFailed
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleClaimAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!adminName.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adminEmail.trim())) {
      setErrorMsg(t.login.errors.adminRequired);
      return;
    }
    if (adminPassword.length < 8) {
      setErrorMsg(t.login.errors.adminPassMin);
      return;
    }

    setSubmitting(true);
    try {
      await onClaimAdmin({
        name: adminName.trim(),
        email: adminEmail.trim(),
        password: adminPassword,
      });
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : t.login.errors.adminFailed
      );
    } finally {
      setSubmitting(false);
    }
  };

  const localizedHeadline = translateSiteConfigText(
    'loginHeadline',
    siteConfig.loginHeadline,
    lang
  );
  const localizedDescription = translateSiteConfigText(
    'loginDescription',
    siteConfig.loginDescription,
    lang
  );
  const localizedOfficeHours = translateSiteConfigText(
    'officeHours',
    siteConfig.officeHours,
    lang
  );
  const localizedFlowTitle = siteConfig.loginFlowTitle?.trim()
    ? translateSiteConfigText('loginFlowTitle', siteConfig.loginFlowTitle, lang)
    : t.login.flowTitle;
  const localizedFlowSteps = translateLoginFlowSteps(
    siteConfig.loginFlowSteps,
    lang
  );
  const localizedScheduleTitle = siteConfig.loginScheduleTitle?.trim()
    ? translateSiteConfigText(
        'loginScheduleTitle',
        siteConfig.loginScheduleTitle,
        lang
      )
    : t.login.scheduleTitle;
  const localizedDeadlineLabel = siteConfig.loginDeadlineLabel?.trim()
    ? translateSiteConfigText(
        'loginDeadlineLabel',
        siteConfig.loginDeadlineLabel,
        lang
      )
    : t.login.scheduleDeadline;
  const localizedExamLabel = siteConfig.loginExamLabel?.trim()
    ? translateSiteConfigText('loginExamLabel', siteConfig.loginExamLabel, lang)
    : t.login.scheduleExam;
  const localizedAnnouncementLabel = siteConfig.loginAnnouncementLabel?.trim()
    ? translateSiteConfigText(
        'loginAnnouncementLabel',
        siteConfig.loginAnnouncementLabel,
        lang
      )
    : t.login.scheduleAnnouncement;

  const logoUrl = siteConfig.logoFileId
    ? getPublicFileUrl(siteConfig.logoFileId)
    : undefined;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-center px-4 py-8 sm:px-6 lg:px-8 transition-colors duration-200">
      <div className="w-full max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <MotionSection
          delay={0.02}
          className="lg:col-span-5 rounded-xl bg-slate-900 dark:bg-slate-950 text-slate-100 p-7 sm:p-8 flex flex-col justify-between gap-8 border border-slate-800"
        >
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              {logoUrl ? (
                <div className="w-11 h-11 rounded-lg bg-white border border-slate-700 overflow-hidden flex items-center justify-center shrink-0">
                  <img
                    src={logoUrl}
                    alt={siteConfig.institutionShortName}
                    className="w-full h-full object-contain p-1"
                  />
                </div>
              ) : (
                <div className="w-11 h-11 rounded-lg bg-teal-600 text-white flex items-center justify-center shrink-0">
                  <HeartPulse className="w-6 h-6" aria-hidden="true" />
                </div>
              )}
              <div>
                <div className="font-display font-bold text-lg text-white leading-tight">
                  {siteConfig.institutionShortName}
                </div>
                <div className="text-xs text-slate-400">
                  {t.common.academicYearPrefix} {siteConfig.academicYear}
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              <WordRevealHeading
                as="h1"
                text={localizedHeadline}
                className="font-display text-2xl sm:text-[26px] font-bold text-white leading-snug [text-wrap:balance]"
              />
              <p className="text-sm text-slate-300 leading-relaxed">
                {localizedDescription}
              </p>
            </div>

            <div className="pt-2 border-t border-slate-800 space-y-2.5 text-xs">
              <div className="text-slate-400 font-medium">
                {localizedFlowTitle}
              </div>
              <ol className="space-y-1.5 text-slate-300 list-decimal list-inside">
                {localizedFlowSteps.map((stepText, idx) => (
                  <li key={`${idx}-${stepText}`}>{stepText}</li>
                ))}
              </ol>
            </div>

            <div className="pt-2 border-t border-slate-800 space-y-3 text-xs">
              <div className="text-slate-400 font-medium">
                {localizedScheduleTitle}
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-300">{localizedDeadlineLabel}</span>
                  <span className="font-mono tabular-nums text-teal-300">
                    {siteConfig.deadlineDate}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-300">{localizedExamLabel}</span>
                  <span className="font-mono tabular-nums text-slate-200">
                    {siteConfig.examDate}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-300">
                    {localizedAnnouncementLabel}
                  </span>
                  <span className="font-mono tabular-nums text-slate-200">
                    {siteConfig.announcementDate}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-slate-400">
              {t.login.secretariatPrefix} · {siteConfig.whatsappContact}
            </span>
            <span className="text-xs text-slate-500">{localizedOfficeHours}</span>
          </div>
        </MotionSection>

        <MotionSection
          delay={0.08}
          className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 flex flex-col justify-between transition-colors"
        >
          <div className="space-y-5">
            <div className="space-y-4 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <WordRevealHeading
                    as="h2"
                    text={
                      authMode === 'login'
                        ? t.login.titles.login
                        : authMode === 'activate'
                          ? t.login.titles.activate
                          : authMode === 'register'
                            ? t.login.titles.register
                            : t.login.titles.claim_admin
                    }
                    className="font-display text-xl font-bold text-slate-900 dark:text-white"
                  />
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {authMode === 'login'
                      ? t.login.subtitles.login(siteConfig.institutionShortName)
                      : authMode === 'activate'
                        ? t.login.subtitles.activate
                        : authMode === 'register'
                          ? t.login.subtitles.register
                          : t.login.subtitles.claim_admin}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <ThemeToggle variant="login" />
                  <LanguageSwitcher variant="light" />
                </div>
              </div>

              <div
                className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg"
                role="tablist"
                aria-label={t.login.tabsAria}
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={authMode === 'login'}
                  onClick={() => {
                    setAuthMode('login');
                    setErrorMsg(null);
                    setSuccessMsg(null);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                    authMode === 'login'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.login.tabs.login}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={authMode === 'activate'}
                  onClick={() => {
                    setAuthMode('activate');
                    setErrorMsg(null);
                    setSuccessMsg(null);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                    authMode === 'activate'
                      ? 'bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-400 shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.login.tabs.activate}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={authMode === 'register'}
                  onClick={() => {
                    setAuthMode('register');
                    setErrorMsg(null);
                    setSuccessMsg(null);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                    authMode === 'register'
                      ? 'bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-400 shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.login.tabs.register}</span>
                </button>
              </div>
            </div>

            {adminClaimRequired && authMode !== 'claim_admin' && (
              <div className="p-3.5 rounded-lg bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-sky-950 dark:text-sky-100">
                <div className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-sky-700 dark:text-sky-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <div className="font-semibold">{t.login.claimAdminBannerTitle}</div>
                    <div className="text-sky-800 dark:text-sky-300 mt-0.5">
                      {t.login.claimAdminBannerDesc}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('claim_admin');
                    setErrorMsg(null);
                    setSuccessMsg(null);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-sky-700 hover:bg-sky-800 text-white font-semibold whitespace-nowrap self-start sm:self-auto"
                >
                  {t.login.claimAdminBannerBtn}
                </button>
              </div>
            )}

            {successMsg && (
              <div
                role="status"
                className="p-3.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 flex items-start gap-2.5 text-xs text-emerald-900 dark:text-emerald-200"
              >
                <CheckCircle2
                  className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{successMsg}</span>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="p-3.5 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 flex items-start gap-2.5 text-xs text-red-800 dark:text-red-200"
              >
                <AlertCircle
                  className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{errorMsg}</span>
              </div>
            )}

            {authMode === 'login' && (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="login-identifier"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    {t.login.fields.identifier}
                  </label>
                  <input
                    id="login-identifier"
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder={t.login.fields.identifierPlaceholder}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100 dark:focus:ring-teal-900/40"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="login-password"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    {t.login.fields.password}
                  </label>
                  <div className="relative">
                    <input
                      id="login-password"
                      type={showPass ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={t.login.fields.passwordPlaceholder}
                      className="w-full pl-3.5 pr-10 py-2.5 text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100 dark:focus:ring-teal-900/40"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((v) => !v)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                      aria-label={
                        showPass ? t.login.fields.hidePassAria : t.login.fields.showPassAria
                      }
                    >
                      {showPass ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white text-sm font-semibold transition-colors"
                >
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>{submitting ? t.login.buttons.loggingIn : t.login.buttons.login}</span>
                </button>
              </form>
            )}

            {authMode === 'activate' && (
              <form onSubmit={handleActivateSubmit} className="space-y-4">
                <div className="p-3.5 rounded-lg bg-teal-50/80 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 text-xs text-teal-950 dark:text-teal-200 leading-relaxed">
                  {t.login.activateHintPrefix}{' '}
                  <strong>{t.login.activateHintReg}</strong> {t.login.activateHintAnd}{' '}
                  <strong>{t.login.activateHintEmail}</strong>{' '}
                  {t.login.activateHintMiddle}{' '}
                  <span className="font-mono">AND-2026-00205</span> ·{' '}
                  <span className="font-mono">bintang.pratama@email.com</span>
                  {t.login.activateHintSuffix}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="act-reg"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    {t.login.fields.regNumber} <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="act-reg"
                    type="text"
                    value={actRegNumber}
                    onChange={(e) => setActRegNumber(e.target.value)}
                    placeholder={t.login.fields.regNumberPlaceholder}
                    className="w-full px-3.5 py-2.5 text-sm font-mono border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg focus:outline-none focus:border-teal-600"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="act-email"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    {t.login.fields.registeredEmail} <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="act-email"
                    type="email"
                    value={actEmail}
                    onChange={(e) => setActEmail(e.target.value)}
                    placeholder={t.login.fields.registeredEmailPlaceholder}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg focus:outline-none focus:border-teal-600"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="act-password"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    {t.login.fields.newPassword} <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="act-password"
                    type="password"
                    value={actPassword}
                    onChange={(e) => setActPassword(e.target.value)}
                    placeholder={t.login.fields.newPasswordPlaceholder}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg focus:outline-none focus:border-teal-600"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white text-sm font-semibold transition-colors"
                >
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <KeyRound className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>{submitting ? t.login.buttons.activating : t.login.buttons.activate}</span>
                </button>
              </form>
            )}

            {authMode === 'register' && (
              <form onSubmit={handleRegisterSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="reg-name"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    {t.login.fields.fullName} <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder={t.login.fields.fullNamePlaceholder}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg focus:outline-none focus:border-teal-600"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="reg-email"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    {t.login.fields.activeEmail} <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder={t.login.fields.activeEmailPlaceholder}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg focus:outline-none focus:border-teal-600"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="reg-password"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    {t.login.fields.createPassword} <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="reg-password"
                    type="password"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder={t.login.fields.newPasswordPlaceholder}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg focus:outline-none focus:border-teal-600"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white text-sm font-semibold transition-colors"
                >
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>{submitting ? t.login.buttons.registering : t.login.buttons.register}</span>
                </button>
              </form>
            )}

            {authMode === 'claim_admin' && (
              <form onSubmit={handleClaimAdminSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="claim-admin-name"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    {t.login.fields.adminName} <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="claim-admin-name"
                    type="text"
                    value={adminName}
                    onChange={(e) => setAdminName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg focus:outline-none focus:border-teal-600"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="claim-admin-email"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    {t.login.fields.adminEmail} <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="claim-admin-email"
                    type="email"
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg focus:outline-none focus:border-teal-600"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="claim-admin-pass"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    {t.login.fields.adminPassMin8} <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="claim-admin-pass"
                    type="password"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder={t.login.fields.adminPassPlaceholder}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg focus:outline-none focus:border-teal-600"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-teal-600 dark:hover:bg-teal-700 disabled:opacity-50 text-white text-sm font-semibold transition-colors"
                >
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>{submitting ? t.login.buttons.activating : t.login.buttons.claimAdmin}</span>
                </button>
              </form>
            )}
          </div>
        </MotionSection>
      </div>
    </div>
  );
}
