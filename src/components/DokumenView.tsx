import { useRef, useState } from 'react';
import {
  FileText,
  Upload,
  Trash2,
  Eye,
  Search,
  AlertCircle,
} from 'lucide-react';
import { AdmissionMetrics, DocumentItem, DocumentStatus } from '../types/pmb';
import { StatusLabel } from './StatusLabel';
import { useLanguage } from '../i18n/LanguageContext';
import { translateDocumentField } from '../i18n/domainLabels';

interface DokumenViewProps {
  documents: DocumentItem[];
  metrics: AdmissionMetrics;
  onUploadFile: (docId: string, file: File) => void;
  onRemoveDoc: (docId: string) => void;
  onPreviewDoc: (doc: DocumentItem) => void;
}

type FilterOption = 'all' | DocumentStatus;

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];

export function DokumenView({
  documents,
  metrics,
  onUploadFile,
  onRemoveDoc,
  onPreviewDoc,
}: DokumenViewProps) {
  const { lang, t } = useLanguage();
  const [filter, setFilter] = useState<FilterOption>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [dragDocId, setDragDocId] = useState<string | null>(null);
  const activeDocIdRef = useRef<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleTriggerUpload = (docId: string) => {
    setUploadError(null);
    activeDocIdRef.current = docId;
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  const validateAndProcessFile = (docId: string, file: File) => {
    setUploadError(null);

    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
    const validExt = ['pdf', 'jpg', 'jpeg', 'png'].includes(ext);
    if (!ALLOWED_TYPES.includes(file.type) && !validExt) {
      setUploadError(t.dokumen.errUnsupportedFormat(file.name));
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      setUploadError(t.dokumen.errMaxSize(file.name));
      return;
    }

    onUploadFile(docId, file);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const docId = activeDocIdRef.current;
    if (file && docId) {
      validateAndProcessFile(docId, file);
    }
    activeDocIdRef.current = null;
  };

  const filteredDocs = documents.filter((doc) => {
    const matchesStatus = filter === 'all' || doc.status === filter;
    const q = searchQuery.trim().toLowerCase();
    const localizedName = translateDocumentField(doc.id, 'name', doc.name, lang);
    const localizedDesc = translateDocumentField(doc.id, 'desc', doc.desc, lang);
    const matchesQuery =
      !q ||
      doc.name.toLowerCase().includes(q) ||
      doc.desc.toLowerCase().includes(q) ||
      localizedName.toLowerCase().includes(q) ||
      localizedDesc.toLowerCase().includes(q) ||
      doc.fileName.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const pendingCount = documents.filter((d) => d.status === 'pending').length;

  const filterTabs: { id: FilterOption; label: string; count: number }[] = [
    { id: 'all', label: t.common.all, count: documents.length },
    {
      id: 'unuploaded',
      label: t.statusLabels.docUnuploaded,
      count: documents.filter((d) => d.status === 'unuploaded').length,
    },
    {
      id: 'pending',
      label: t.statusLabels.docPending,
      count: pendingCount,
    },
    {
      id: 'verified',
      label: t.statusLabels.docVerified,
      count: documents.filter((d) => d.status === 'verified').length,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header & Progress Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-slate-900">
              {t.dokumen.title}
            </h2>
            <p className="text-sm text-slate-600">
              {t.dokumen.subtitle}
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-medium text-slate-600">
            <span>{t.dokumen.progressLabel}</span>
            <span className="font-mono tabular-nums text-slate-900">
              {t.dokumen.progressMeta(
                metrics.docPct,
                metrics.uploadedDocs,
                metrics.totalDocs,
                metrics.verifiedDocs
              )}
            </span>
          </div>
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-600 transition-all duration-300"
              style={{ width: `${metrics.docPct}%` }}
            />
          </div>
        </div>

        {/* Search & Segmented Filter */}
        <div className="pt-2 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg"
            role="tablist"
            aria-label={t.dokumen.filterAria}
          >
            {filterTabs.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}{' '}
                  <span className="font-mono tabular-nums text-slate-400 ml-1">
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-64">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.dokumen.searchPlaceholder}
              className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>

        {uploadError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800"
          >
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{uploadError}</span>
          </div>
        )}
      </div>

      {/* Document Checklist */}
      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
        {filteredDocs.length === 0 ? (
          <div className="px-6 py-12 text-center space-y-3">
            <p className="text-sm font-medium text-slate-700">
              {t.dokumen.emptyFilterMsg}
            </p>
            <button
              type="button"
              onClick={() => {
                setFilter('all');
                setSearchQuery('');
              }}
              className="px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
            >
              {t.dokumen.showAllBtn}
            </button>
          </div>
        ) : (
          filteredDocs.map((doc) => {
            const isDragging = dragDocId === doc.id;
            const docName = translateDocumentField(doc.id, 'name', doc.name, lang);
            const docDesc = translateDocumentField(doc.id, 'desc', doc.desc, lang);
            const statusProps =
              doc.status === 'verified'
                ? { kind: 'success' as const, label: t.statusLabels.docVerified }
                : doc.status === 'pending'
                  ? { kind: 'warning' as const, label: t.statusLabels.docPending }
                  : { kind: 'danger' as const, label: t.statusLabels.docUnuploaded };

            return (
              <div
                key={doc.id}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragDocId(doc.id);
                }}
                onDragLeave={() => setDragDocId(null)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragDocId(null);
                  const droppedFile = e.dataTransfer.files?.[0];
                  if (droppedFile) {
                    validateAndProcessFile(doc.id, droppedFile);
                  }
                }}
                className={`p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition-colors ${
                  isDragging ? 'bg-blue-50/70' : 'hover:bg-slate-50/50'
                }`}
              >
                <div className="flex items-start gap-4 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-lg border flex items-center justify-center shrink-0 ${
                      doc.status === 'verified'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                        : doc.status === 'pending'
                          ? 'bg-amber-50 border-amber-200 text-amber-700'
                          : 'bg-slate-50 border-slate-200 text-slate-500'
                    }`}
                  >
                    <FileText className="w-5 h-5" aria-hidden="true" />
                  </div>

                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900">
                        {docName}
                      </h3>
                      <span className="text-xs text-slate-400">·</span>
                      <span
                        className={`text-xs font-medium ${
                          doc.required ? 'text-red-600' : 'text-slate-500'
                        }`}
                      >
                        {doc.required ? t.common.required : t.common.optional}
                      </span>
                    </div>

                    {doc.fileName ? (
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                        <span className="font-mono text-blue-700 truncate max-w-[260px]">
                          {doc.fileName}
                        </span>
                        <span className="text-slate-300" aria-hidden="true">
                          ·
                        </span>
                        <span className="tabular-nums">{doc.fileSize}</span>
                        {doc.uploadedAt && (
                          <>
                            <span className="text-slate-300" aria-hidden="true">
                              ·
                            </span>
                            <span className="tabular-nums text-slate-500">
                              {t.dokumen.uploadedAtPrefix} {doc.uploadedAt}
                            </span>
                          </>
                        )}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500 leading-relaxed">
                        {docDesc}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <StatusLabel kind={statusProps.kind} label={statusProps.label} />

                  {doc.status !== 'unuploaded' && (
                    <button
                      type="button"
                      onClick={() => onPreviewDoc(doc)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium whitespace-nowrap transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t.common.preview}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleTriggerUpload(doc.id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                      doc.status === 'unuploaded'
                        ? 'bg-blue-600 hover:bg-blue-700 text-white'
                        : 'border border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {doc.status === 'unuploaded'
                        ? t.dokumen.uploadFileBtn
                        : t.dokumen.replaceFileBtn}
                    </span>
                  </button>

                  {doc.status !== 'unuploaded' && (
                    <button
                      type="button"
                      onClick={() => onRemoveDoc(doc.id)}
                      className="inline-flex items-center justify-center p-2 rounded-lg border border-slate-200 bg-white hover:bg-red-50 hover:border-red-200 text-slate-500 hover:text-red-600 transition-colors"
                      aria-label={t.dokumen.deleteFileAria(docName)}
                      title={t.dokumen.deleteFileTitle}
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.jpg,.jpeg,.png"
        className="hidden"
        onChange={handleFileInputChange}
      />
    </div>
  );
}
