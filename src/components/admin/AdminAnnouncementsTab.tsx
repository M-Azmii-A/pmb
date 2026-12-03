import { useState } from 'react';
import { Plus, Pencil, Trash2, Save, X, Megaphone } from 'lucide-react';
import { AnnouncementItem } from '../../types/pmb';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  translateAnnouncement,
  translateAnnouncementCategory,
} from '../../i18n/domainLabels';

interface AdminAnnouncementsTabProps {
  announcements: AnnouncementItem[];
  institutionShortName: string;
  onUpdateAnnouncements: (next: AnnouncementItem[]) => void;
}

const ANNOUNCEMENT_CATEGORIES = ['Administrasi', 'Jadwal Seleksi', 'Kelulusan'];

export function AdminAnnouncementsTab({
  announcements,
  institutionShortName,
  onUpdateAnnouncements,
}: AdminAnnouncementsTabProps) {
  const { lang, t } = useLanguage();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [dateInput, setDateInput] = useState('');
  const [categoryInput, setCategoryInput] = useState('Administrasi');
  const [titleInput, setTitleInput] = useState('');
  const [descInput, setDescInput] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const openCreateForm = () => {
    setEditingId(null);
    setDateInput(
      new Date().toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    );
    setCategoryInput('Administrasi');
    setTitleInput('');
    setDescInput('');
    setErrorMsg(null);
    setFormOpen(true);
  };

  const openEditForm = (item: AnnouncementItem) => {
    setEditingId(item.id);
    setDateInput(item.date);
    setCategoryInput(item.category || 'Administrasi');
    setTitleInput(item.title);
    setDescInput(item.description);
    setErrorMsg(null);
    setFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleInput.trim() || !descInput.trim() || !dateInput.trim()) {
      setErrorMsg(t.adminAnnouncements.errRequired);
      return;
    }

    if (editingId) {
      onUpdateAnnouncements(
        announcements.map((a) =>
          a.id === editingId
            ? {
                ...a,
                date: dateInput.trim(),
                category: categoryInput,
                title: titleInput.trim(),
                description: descInput.trim(),
              }
            : a
        )
      );
    } else {
      const created: AnnouncementItem = {
        id: `ann-${Date.now()}`,
        date: dateInput.trim(),
        category: categoryInput,
        title: titleInput.trim(),
        description: descInput.trim(),
      };
      onUpdateAnnouncements([created, ...announcements]);
    }
    setFormOpen(false);
    setEditingId(null);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-xl font-bold text-slate-900">
            {t.adminAnnouncements.title(institutionShortName)}
          </h2>
          <p className="text-sm text-slate-600">
            {t.adminAnnouncements.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>{t.adminAnnouncements.addBtn}</span>
        </button>
      </div>

      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h3 className="font-display text-base font-bold text-slate-900">
              {editingId
                ? t.adminAnnouncements.formEditTitle
                : t.adminAnnouncements.formCreateTitle}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              aria-label={t.adminAnnouncements.closeFormAria}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="ann-date"
                className="block text-xs font-semibold text-slate-700"
              >
                {t.adminAnnouncements.dateLabel}
              </label>
              <input
                id="ann-date"
                type="text"
                value={dateInput}
                onChange={(e) => setDateInput(e.target.value)}
                placeholder={t.adminAnnouncements.datePlaceholder}
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="ann-category"
                className="block text-xs font-semibold text-slate-700"
              >
                {t.adminAnnouncements.categoryLabel}
              </label>
              <select
                id="ann-category"
                value={categoryInput}
                onChange={(e) => setCategoryInput(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-blue-600"
              >
                {ANNOUNCEMENT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {translateAnnouncementCategory(cat, lang)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="ann-title"
              className="block text-xs font-semibold text-slate-700"
            >
              {t.adminAnnouncements.titleLabel}
            </label>
            <input
              id="ann-title"
              type="text"
              value={titleInput}
              onChange={(e) => setTitleInput(e.target.value)}
              placeholder={t.adminAnnouncements.titlePlaceholder(
                institutionShortName
              )}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="ann-desc"
              className="block text-xs font-semibold text-slate-700"
            >
              {t.adminAnnouncements.descLabel}
            </label>
            <textarea
              id="ann-desc"
              rows={3}
              value={descInput}
              onChange={(e) => setDescInput(e.target.value)}
              placeholder={t.adminAnnouncements.descPlaceholder}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
            >
              {t.common.cancel}
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
            >
              <Save className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {editingId
                  ? t.adminAnnouncements.saveChangesBtn
                  : t.adminAnnouncements.publishBtn}
              </span>
            </button>
          </div>
        </form>
      )}

      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
        {announcements.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            {t.adminAnnouncements.emptyMsg}
          </div>
        ) : (
          announcements.map((item) => {
            const localized = translateAnnouncement(item, lang);
            return (
              <div
                key={item.id}
                className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1.5 font-medium text-blue-700 tabular-nums">
                      <Megaphone className="w-3.5 h-3.5" aria-hidden="true" />
                      {localized.date}
                    </span>
                    {localized.category && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{localized.category}</span>
                      </>
                    )}
                  </div>
                  <h3 className="font-display text-base font-bold text-slate-900">
                    {localized.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed max-w-3xl">
                    {localized.description}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {confirmDeleteId === item.id ? (
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateAnnouncements(
                            announcements.filter((a) => a.id !== item.id)
                          );
                          setConfirmDeleteId(null);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold"
                      >
                        {t.adminAnnouncements.confirmDeleteBtn}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 text-xs font-medium"
                      >
                        {t.common.cancel}
                      </button>
                    </div>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => openEditForm(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold"
                      >
                        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t.common.edit}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(item.id)}
                        className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-red-50 hover:border-red-200 text-slate-500 hover:text-red-600"
                        aria-label={`${t.common.delete} ${localized.title}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
