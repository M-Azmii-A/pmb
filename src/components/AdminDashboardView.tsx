import { useEffect, useState } from 'react';
import {
  Search,
  FileDown,
  Pencil,
  UserPlus,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  ApplicantRecord,
  DocumentItem,
  FileSelectionStatus,
  FinanceItem,
  GraduationStatus,
  SiteConfig,
} from '../types/pmb';
import {
  computeMetrics,
  getFileSelectionLabel,
  getGraduationLabel,
} from '../utils/metrics';
import { useModalA11y } from '../utils/useModalA11y';
import { useLanguage } from '../i18n/LanguageContext';
import { translateProdi, translateTrack } from '../i18n/domainLabels';
import { StatusLabel } from './StatusLabel';
import {
  AddApplicantPayload,
  AdminAddApplicantModal,
} from './admin/AdminAddApplicantModal';
import { AdminApplicantEditorModal } from './admin/AdminApplicantEditorModal';

interface AdminDashboardViewProps {
  applicants: ApplicantRecord[];
  siteConfig: SiteConfig;
  initialApplicantId?: string | null;
  onClearInitialApplicant?: () => void;
  onAddApplicant: (payload: AddApplicantPayload) => Promise<void> | void;
  onUpdateApplicantFull: (
    updated: ApplicantRecord,
    newPassword?: string
  ) => Promise<void> | void;
  onDeleteApplicant: (applicantId: string) => Promise<void> | void;
  onVerifySingleDoc: (applicantId: string, docId: string) => void;
  onVerifyAllDocs: (applicantId: string) => void;
  onVerifyFinanceBill: (applicantId: string, billId: string) => void;
  onSetFileSelection: (
    applicantId: string,
    status: FileSelectionStatus,
    fileSelectionNote?: string
  ) => void;
  onSetGraduationStatus: (
    applicantId: string,
    status: GraduationStatus,
    adminNote?: string
  ) => void;
  onPreviewDoc?: (doc: DocumentItem, studentName: string) => void;
  onPreviewPayment?: (bill: FinanceItem, studentName: string) => void;
}

type StatusFilter = 'all' | GraduationStatus;

const PAGE_SIZE = 10;

export function AdminDashboardView({
  applicants,
  siteConfig,
  initialApplicantId,
  onClearInitialApplicant,
  onAddApplicant,
  onUpdateApplicantFull,
  onDeleteApplicant,
  onVerifySingleDoc,
  onVerifyAllDocs,
  onVerifyFinanceBill,
  onSetFileSelection,
  onSetGraduationStatus,
  onPreviewDoc,
  onPreviewPayment,
}: AdminDashboardViewProps) {
  const { lang, t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [prodiFilter, setProdiFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedApplicantId, setSelectedApplicantId] = useState<string | null>(
    initialApplicantId ?? null
  );
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [confirmDeleteApplicant, setConfirmDeleteApplicant] =
    useState<ApplicantRecord | null>(null);

  const deleteDialogRef = useModalA11y(Boolean(confirmDeleteApplicant), () =>
    setConfirmDeleteApplicant(null)
  );

  useEffect(() => {
    if (initialApplicantId) {
      setSelectedApplicantId(initialApplicantId);
      onClearInitialApplicant?.();
    }
  }, [initialApplicantId, onClearInitialApplicant]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, prodiFilter, statusFilter]);

  const selectedApplicant =
    applicants.find((a) => a.id === selectedApplicantId) ?? null;

  const filteredApplicants = applicants.filter((app) => {
    const matchesProdi =
      prodiFilter === 'all' || app.student.prodi === prodiFilter;
    const matchesStatus =
      statusFilter === 'all' || app.graduationStatus === statusFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      app.student.fullName.toLowerCase().includes(q) ||
      app.registrationNumber.toLowerCase().includes(q) ||
      app.student.nik.includes(q) ||
      app.student.email.toLowerCase().includes(q) ||
      app.student.schoolName.toLowerCase().includes(q);
    return matchesProdi && matchesStatus && matchesQuery;
  });

  const totalPages = Math.max(
    1,
    Math.ceil(filteredApplicants.length / PAGE_SIZE)
  );
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const paginatedApplicants = filteredApplicants.slice(
    startIndex,
    startIndex + PAGE_SIZE
  );

  const totalCount = applicants.length;
  const lulusCount = applicants.filter((a) => a.graduationStatus === 'lulus').length;
  const tidakLulusCount = applicants.filter(
    (a) => a.graduationStatus === 'tidak_lulus'
  ).length;
  const needReviewCount = applicants.filter((a) => {
    const hasPendingDoc = a.documents.some((d) => d.status === 'pending');
    const hasPendingBill = a.finances.some((f) => f.status === 'pending');
    return hasPendingDoc || hasPendingBill;
  }).length;

  const pdfLang = lang === 'zh' ? 'en' : lang;
  const filterSummaryText = [
    prodiFilter === 'all'
      ? pdfLang === 'id'
        ? 'Semua Prodi'
        : 'All Programs'
      : translateProdi(prodiFilter, pdfLang),
    statusFilter === 'all'
      ? pdfLang === 'id'
        ? 'Semua Status'
        : 'All Statuses'
      : getGraduationLabel(statusFilter, pdfLang),
  ].join(' · ');

  const handleDownloadFilteredPdf = async () => {
    const { downloadAdminApplicantsReportPdf } = await import(
      '../utils/pdfExport'
    );
    downloadAdminApplicantsReportPdf(
      filteredApplicants,
      filterSummaryText,
      siteConfig,
      lang
    );
  };

  const handleDownloadSinglePdf = async (app: ApplicantRecord) => {
    const { downloadAdminSingleApplicantPdf } = await import(
      '../utils/pdfExport'
    );
    downloadAdminSingleApplicantPdf(app, siteConfig, lang);
  };

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <section
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
        aria-label={t.adminApplicants.statsAria}
      >
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1.5">
          <div className="text-xs font-medium text-slate-500">
            {t.adminApplicants.kpiTotalTitle}
          </div>
          <div className="font-display text-3xl font-bold text-slate-900 tabular-nums">
            {totalCount}
          </div>
          <div className="text-xs text-slate-500">
            {t.adminApplicants.kpiTotalSub}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1.5">
          <div className="text-xs font-medium text-slate-500">
            {t.adminApplicants.kpiReviewTitle}
          </div>
          <div className="font-display text-3xl font-bold text-amber-700 tabular-nums">
            {needReviewCount}
          </div>
          <div className="text-xs text-slate-500">
            {t.adminApplicants.kpiReviewSub}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1.5">
          <div className="text-xs font-medium text-slate-500">
            {t.adminApplicants.kpiPassedTitle}
          </div>
          <div className="font-display text-3xl font-bold text-emerald-700 tabular-nums">
            {lulusCount}
          </div>
          <div className="text-xs text-slate-500">
            {t.adminApplicants.kpiPassedSub(siteConfig.institutionShortName)}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1.5">
          <div className="text-xs font-medium text-slate-500">
            {t.adminApplicants.kpiNotPassedTitle}
          </div>
          <div className="font-display text-3xl font-bold text-red-700 tabular-nums">
            {tidakLulusCount}
          </div>
          <div className="text-xs text-slate-500">
            {t.adminApplicants.kpiNotPassedSub}
          </div>
        </div>
      </section>

      {/* Filter & Export Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              {t.adminApplicants.headerTitle(siteConfig.institutionShortName)}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {t.adminApplicants.headerSub}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setAddModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold whitespace-nowrap transition-colors"
            >
              <UserPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.adminApplicants.addBtn}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadFilteredPdf}
              disabled={filteredApplicants.length === 0}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-semibold whitespace-nowrap transition-colors"
            >
              <FileDown className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.adminApplicants.exportPdfBtn}</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-1">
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
                placeholder={t.adminApplicants.searchPlaceholder}
                className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
              />
            </div>

            <select
              aria-label={t.adminApplicants.filterProdiAria}
              value={prodiFilter}
              onChange={(e) => setProdiFilter(e.target.value)}
              className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-blue-600"
            >
              <option value="all">{t.adminApplicants.allProdiOption}</option>
              {siteConfig.prodiOptions.map((prodi) => (
                <option key={prodi} value={prodi}>
                  {translateProdi(prodi, lang)}
                </option>
              ))}
            </select>
          </div>

          <div
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg"
            role="tablist"
            aria-label={t.adminApplicants.filterStatusAria}
          >
            {(
              [
                { id: 'all', label: t.adminApplicants.filterTabs.all },
                { id: 'dalam_proses', label: t.adminApplicants.filterTabs.inProgress },
                { id: 'lulus', label: t.adminApplicants.filterTabs.passed },
                { id: 'tidak_lulus', label: t.adminApplicants.filterTabs.notPassed },
              ] as { id: StatusFilter; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={statusFilter === tab.id}
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                  statusFilter === tab.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Applicants Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3.5 px-5 whitespace-nowrap">
                  {t.adminApplicants.table.regNum}
                </th>
                <th className="py-3.5 px-4 whitespace-nowrap">
                  {t.adminApplicants.table.applicant}
                </th>
                <th className="py-3.5 px-4 whitespace-nowrap">
                  {t.adminApplicants.table.prodi}
                </th>
                <th className="py-3.5 px-4 whitespace-nowrap text-right">
                  {t.adminApplicants.table.biodata}
                </th>
                <th className="py-3.5 px-4 whitespace-nowrap text-right">
                  {t.adminApplicants.table.docs}
                </th>
                <th className="py-3.5 px-4 whitespace-nowrap">
                  {t.adminApplicants.table.finance}
                </th>
                <th className="py-3.5 px-4 whitespace-nowrap">
                  {t.adminApplicants.table.fileSelection}
                </th>
                <th className="py-3.5 px-4 whitespace-nowrap">
                  {t.adminApplicants.table.graduation}
                </th>
                <th className="py-3.5 px-5 whitespace-nowrap text-right">
                  {t.adminApplicants.table.action}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {paginatedApplicants.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 px-6 text-center text-slate-500">
                    {t.adminApplicants.table.empty}
                  </td>
                </tr>
              ) : (
                paginatedApplicants.map((app) => {
                  const m = computeMetrics(app);

                  return (
                    <tr
                      key={app.id}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="py-3.5 px-5 font-mono tabular-nums text-slate-900 whitespace-nowrap">
                        {app.registrationNumber}
                      </td>
                      <td className="py-3.5 px-4 min-w-[190px]">
                        <div className="font-semibold text-slate-900">
                          {app.student.fullName || '-'}
                        </div>
                        <div className="text-slate-500">
                          {app.student.schoolName || '-'} ·{' '}
                          {app.student.track
                            ? translateTrack(app.student.track, lang)
                            : '-'}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-800 whitespace-nowrap">
                        {app.student.prodi
                          ? translateProdi(app.student.prodi, lang)
                          : '-'}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                        {m.dataPct}%
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                        {m.verifiedDocs}/{m.totalDocs}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <StatusLabel
                          kind={
                            m.isFinanceCleared
                              ? 'success'
                              : m.pendingRequiredBillsCount > 0
                                ? 'warning'
                                : 'danger'
                          }
                          label={
                            m.isFinanceCleared
                              ? t.statusLabels.billPaid
                              : m.pendingRequiredBillsCount > 0
                                ? t.statusLabels.billNeedCheck
                                : t.statusLabels.billUnpaid
                          }
                        />
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <StatusLabel
                          kind={
                            app.fileSelectionStatus === 'lulus_berkas'
                              ? 'success'
                              : app.fileSelectionStatus === 'tidak_lulus_berkas'
                                ? 'danger'
                                : 'warning'
                          }
                          label={getFileSelectionLabel(app.fileSelectionStatus, lang)}
                        />
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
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
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedApplicantId(app.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 font-semibold transition-colors"
                          >
                            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{t.adminApplicants.table.manageBtn}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDownloadSinglePdf(app)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold transition-colors"
                            title={t.adminApplicants.table.pdfTitle(app.student.fullName)}
                          >
                            <FileDown className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>PDF</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setConfirmDeleteApplicant(app)}
                            className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-red-50 hover:border-red-200 text-slate-500 hover:text-red-600 transition-colors"
                            aria-label={t.adminApplicants.table.deleteAria(
                              app.student.fullName
                            )}
                            title={t.adminApplicants.table.deleteTitle}
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {filteredApplicants.length > 0 && (
          <div className="px-5 py-3.5 border-t border-slate-200 bg-slate-50 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
            <div className="tabular-nums">
              {t.adminApplicants.pagination(
                startIndex + 1,
                Math.min(startIndex + PAGE_SIZE, filteredApplicants.length),
                filteredApplicants.length
              )}
            </div>

            {totalPages > 1 && (
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={safePage <= 1}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 font-semibold text-slate-700"
                >
                  <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.common.previous}</span>
                </button>
                <span className="px-2 font-mono tabular-nums text-slate-700">
                  {safePage} / {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={safePage >= totalPages}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 font-semibold text-slate-700"
                >
                  <span>{t.common.next}</span>
                  <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Full Inspector & Editor Modal */}
      {selectedApplicant && (
        <AdminApplicantEditorModal
          applicant={selectedApplicant}
          siteConfig={siteConfig}
          onClose={() => setSelectedApplicantId(null)}
          onSaveFull={onUpdateApplicantFull}
          onVerifySingleDoc={onVerifySingleDoc}
          onVerifyAllDocs={onVerifyAllDocs}
          onVerifyFinanceBill={onVerifyFinanceBill}
          onSetFileSelection={onSetFileSelection}
          onSetGraduationStatus={onSetGraduationStatus}
          onPreviewDoc={onPreviewDoc}
          onPreviewPayment={onPreviewPayment}
        />
      )}

      {/* Add Applicant Modal */}
      {addModalOpen && (
        <AdminAddApplicantModal
          siteConfig={siteConfig}
          existingEmails={applicants.map((a) => a.student.email.toLowerCase())}
          onClose={() => setAddModalOpen(false)}
          onSubmit={async (payload) => {
            await onAddApplicant(payload);
            setAddModalOpen(false);
          }}
        />
      )}

      {/* Delete Confirmation Modal */}
      {confirmDeleteApplicant && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-applicant-title"
          onClick={() => setConfirmDeleteApplicant(null)}
        >
          <div
            ref={deleteDialogRef}
            tabIndex={-1}
            className="bg-white border border-slate-200 rounded-xl w-full max-w-md p-6 space-y-5 focus:outline-none"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-1.5">
              <h3
                id="delete-applicant-title"
                className="font-display text-base font-bold text-slate-900"
              >
                {t.adminApplicants.deleteTitle}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {t.adminApplicants.deleteDescPrefix}{' '}
                <strong>{confirmDeleteApplicant.student.fullName}</strong> (
                <span className="font-mono">
                  {confirmDeleteApplicant.registrationNumber}
                </span>
                ){t.adminApplicants.deleteDescSuffix}
              </p>
            </div>
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmDeleteApplicant(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
              >
                {t.common.cancel}
              </button>
              <button
                type="button"
                onClick={async () => {
                  const targetId = confirmDeleteApplicant.id;
                  await onDeleteApplicant(targetId);
                  if (selectedApplicantId === targetId) {
                    setSelectedApplicantId(null);
                  }
                  setConfirmDeleteApplicant(null);
                }}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold"
              >
                {t.adminApplicants.deleteConfirmBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
