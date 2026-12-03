import {
  X,
  FileText,
  RotateCcw,
  AlertTriangle,
  Download,
  Loader2,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Megaphone,
  Phone,
} from 'lucide-react';
import { AnnouncementItem, SiteConfig } from '../types/pmb';
import { StatusLabel } from './StatusLabel';
import { useModalA11y } from '../utils/useModalA11y';
import { useProtectedFileUrl } from '../utils/api';
import { useLanguage } from '../i18n/LanguageContext';
import { translateAnnouncement, translateSiteConfigText } from '../i18n/domainLabels';

export interface PreviewPayload {
  title: string;
  fileName: string;
  fileSize: string;
  fileType: string;
  fileId?: string;
  previewUrl?: string;
  statusKind: 'success' | 'warning' | 'danger';
  statusLabel: string;
}

interface DocumentPreviewModalProps {
  preview: PreviewPayload | null;
  authToken?: string;
  onClose: () => void;
}

export function DocumentPreviewModal({
  preview,
  authToken,
  onClose,
}: DocumentPreviewModalProps) {
  const { t } = useLanguage();
  const dialogRef = useModalA11y(Boolean(preview), onClose);
  const { url: resolvedUrl, loading } = useProtectedFileUrl(
    authToken,
    preview?.fileId,
    preview?.previewUrl
  );

  if (!preview) return null;

  const isImage = preview.fileType.startsWith('image/') && Boolean(resolvedUrl);
  const isPdf = preview.fileType === 'application/pdf' && Boolean(resolvedUrl);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="preview-modal-title"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl overflow-hidden focus:outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h3
              id="preview-modal-title"
              className="font-display text-base font-bold text-slate-900 truncate"
            >
              {preview.title}
            </h3>
            <p className="text-xs text-slate-500 font-mono truncate mt-0.5">
              {preview.fileName}
              {preview.fileSize ? ` · ${preview.fileSize}` : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            aria-label={t.modals.closePreviewAria}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 bg-slate-50 flex flex-col items-center justify-center min-h-[280px]">
          {loading ? (
            <div className="flex flex-col items-center gap-2 text-xs text-slate-500">
              <Loader2 className="w-6 h-6 animate-spin text-teal-600" aria-hidden="true" />
              <span>{t.modals.loadingServerFile}</span>
            </div>
          ) : isImage ? (
            <img
              src={resolvedUrl}
              alt={`${t.common.preview} ${preview.title}`}
              className="max-h-[420px] w-auto rounded-lg border border-slate-200 object-contain bg-white"
            />
          ) : isPdf ? (
            <iframe
              src={resolvedUrl}
              title={`PDF ${preview.title}`}
              className="w-full h-[460px] rounded-lg border border-slate-200 bg-white"
            />
          ) : (
            <div className="text-center space-y-3 max-w-sm">
              <div className="w-14 h-14 mx-auto rounded-xl bg-white border border-slate-200 flex items-center justify-center text-teal-600">
                <FileText className="w-7 h-7" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <div className="text-sm font-semibold text-slate-900 break-all">
                  {preview.fileName || t.modals.noFileName}
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {t.modals.seedFilePlaceholderDesc}
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4 bg-white">
          <StatusLabel kind={preview.statusKind} label={preview.statusLabel} />
          <div className="flex items-center gap-2">
            {resolvedUrl && (
              <a
                href={resolvedUrl}
                download={preview.fileName || 'file'}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.common.downloadFile}</span>
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold"
            >
              {t.common.close}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface ConfirmResetModalProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmResetModal({
  isOpen,
  onConfirm,
  onCancel,
}: ConfirmResetModalProps) {
  const { t } = useLanguage();
  const dialogRef = useModalA11y(isOpen, onCancel);
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-modal-title"
      onClick={onCancel}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="bg-white border border-slate-200 rounded-xl w-full max-w-md p-6 space-y-5 focus:outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-lg bg-red-50 border border-red-200 text-red-600 flex items-center justify-center shrink-0">
            <RotateCcw className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h3 id="reset-modal-title" className="font-display text-base font-bold text-slate-900">
              {t.modals.resetTitle}
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              {t.modals.resetDesc}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold"
          >
            {t.common.cancel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold"
          >
            {t.modals.resetConfirm}
          </button>
        </div>
      </div>
    </div>
  );
}

interface UnsavedChangesModalProps {
  isOpen: boolean;
  onDiscard: () => void;
  onCancel: () => void;
}

export function UnsavedChangesModal({
  isOpen,
  onDiscard,
  onCancel,
}: UnsavedChangesModalProps) {
  const { t } = useLanguage();
  const dialogRef = useModalA11y(isOpen, onCancel);
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="unsaved-modal-title"
      onClick={onCancel}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="bg-white border border-slate-200 rounded-xl w-full max-w-md p-6 space-y-5 focus:outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-lg bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h3 id="unsaved-modal-title" className="font-display text-base font-bold text-slate-900">
              {t.modals.unsavedTitle}
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              {t.modals.unsavedDesc}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold"
          >
            {t.modals.stayOnPage}
          </button>
          <button
            type="button"
            onClick={onDiscard}
            className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold"
          >
            {t.modals.discardChanges}
          </button>
        </div>
      </div>
    </div>
  );
}

interface AnnouncementDetailModalProps {
  announcement: AnnouncementItem | null;
  announcements: AnnouncementItem[];
  siteConfig: SiteConfig;
  onSelectAnnouncement: (item: AnnouncementItem) => void;
  onClose: () => void;
}

export function AnnouncementDetailModal({
  announcement,
  announcements,
  siteConfig,
  onSelectAnnouncement,
  onClose,
}: AnnouncementDetailModalProps) {
  const { lang, t } = useLanguage();
  const dialogRef = useModalA11y(Boolean(announcement), onClose);

  if (!announcement) return null;

  const localized = translateAnnouncement(announcement, lang);
  const localizedOfficeHours = translateSiteConfigText(
    'officeHours',
    siteConfig.officeHours,
    lang
  );
  const currentIndex = announcements.findIndex((item) => item.id === announcement.id);
  const prevAnnouncement =
    currentIndex > 0 ? announcements[currentIndex - 1] : null;
  const nextAnnouncement =
    currentIndex >= 0 && currentIndex < announcements.length - 1
      ? announcements[currentIndex + 1]
      : null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="announcement-detail-title"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden shadow-xl focus:outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-slate-200 flex items-start justify-between gap-4">
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-teal-50 border border-teal-200 text-teal-800 font-semibold">
                <Megaphone className="w-3 h-3" aria-hidden="true" />
                <span>
                  {localized.category || t.modals.announcementDetail.categoryFallback}
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-500 tabular-nums">
                <Calendar className="w-3.5 h-3.5 text-teal-600" aria-hidden="true" />
                <span>
                  {t.modals.announcementDetail.publishedLabel}: {localized.date}
                </span>
              </span>
            </div>
            <h3
              id="announcement-detail-title"
              className="font-display text-lg sm:text-xl font-bold text-slate-900 leading-snug"
            >
              {localized.title}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 shrink-0"
            aria-label={t.modals.announcementDetail.closeAria}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed whitespace-pre-line">
            {localized.description}
          </p>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2.5 text-xs">
            <div className="font-bold text-slate-900">
              {t.modals.announcementDetail.secretariatLabel} —{' '}
              {siteConfig.institutionShortName}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-slate-600">
              <div className="flex items-start gap-2">
                <Phone className="w-3.5 h-3.5 text-teal-600 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <div className="text-[11px] text-slate-500">
                    {t.modals.announcementDetail.whatsappLabel}
                  </div>
                  <div className="font-mono font-semibold text-slate-800 tabular-nums">
                    {siteConfig.whatsappContact}
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Clock3 className="w-3.5 h-3.5 text-teal-600 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <div className="text-[11px] text-slate-500">
                    {t.modals.announcementDetail.officeHoursLabel}
                  </div>
                  <div className="font-medium text-slate-800">
                    {localizedOfficeHours}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!prevAnnouncement}
              onClick={() => prevAnnouncement && onSelectAnnouncement(prevAnnouncement)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold text-slate-700"
            >
              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.modals.announcementDetail.previousBtn}</span>
            </button>
            <button
              type="button"
              disabled={!nextAnnouncement}
              onClick={() => nextAnnouncement && onSelectAnnouncement(nextAnnouncement)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold text-slate-700"
            >
              <span>{t.modals.announcementDetail.nextBtn}</span>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold"
          >
            {t.modals.announcementDetail.closeBtn}
          </button>
        </div>
      </div>
    </div>
  );
}
