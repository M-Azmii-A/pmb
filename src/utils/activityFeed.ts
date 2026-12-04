import { translateDocumentField, translateFinanceField } from '../i18n/domainLabels.ts';
import type { TranslationDict } from '../i18n/types.ts';
import type {
  ApplicantRecord,
  Language,
  NotificationLogItem,
  StudentActivityEventType,
  StudentActivityLogItem,
  TabId,
} from '../types/pmb.ts';
import { formatRupiah, parseIndonesianTimestamp } from './metrics.ts';

export type ActivityFeedCategory = 'documents' | 'payments' | 'selection' | 'account';
export type ActivityFeedTone = 'success' | 'info' | 'warning' | 'danger';

export interface ActivityFeedEntry {
  id: string;
  type: StudentActivityEventType;
  category: ActivityFeedCategory;
  tone: ActivityFeedTone;
  title: string;
  subtitle: string;
  categoryLabel: string;
  timestamp: string;
  sortMs: number;
  targetTab: TabId;
  orderPriority: number;
}

const TYPE_PRIORITY: Record<StudentActivityEventType, number> = {
  graduation_passed: 90,
  graduation_failed: 89,
  cbt_passed: 80,
  cbt_failed: 79,
  file_selection_passed: 70,
  file_selection_failed: 69,
  file_selection_reset: 68,
  email_nudge: 65,
  payment_received: 60,
  document_verified: 55,
  payment_rejected: 52,
  document_rejected: 51,
  payment_uploaded: 40,
  document_uploaded: 35,
  profile_updated: 20,
  registration: 10,
};

function getEventPresentation(
  type: StudentActivityEventType,
  t: TranslationDict
): {
  category: ActivityFeedCategory;
  tone: ActivityFeedTone;
  targetTab: TabId;
} {
  switch (type) {
    case 'document_verified':
      return { category: 'documents', tone: 'success', targetTab: 'dokumen' };
    case 'document_uploaded':
      return { category: 'documents', tone: 'info', targetTab: 'dokumen' };
    case 'document_rejected':
      return { category: 'documents', tone: 'danger', targetTab: 'dokumen' };
    case 'payment_received':
      return { category: 'payments', tone: 'success', targetTab: 'keuangan' };
    case 'payment_uploaded':
      return { category: 'payments', tone: 'info', targetTab: 'keuangan' };
    case 'payment_rejected':
      return { category: 'payments', tone: 'danger', targetTab: 'keuangan' };
    case 'file_selection_passed':
    case 'cbt_passed':
    case 'graduation_passed':
      return { category: 'selection', tone: 'success', targetTab: 'pengumuman' };
    case 'file_selection_failed':
    case 'cbt_failed':
    case 'graduation_failed':
      return { category: 'selection', tone: 'danger', targetTab: 'pengumuman' };
    case 'file_selection_reset':
      return { category: 'selection', tone: 'warning', targetTab: 'progres' };
    case 'email_nudge':
      return { category: 'selection', tone: 'warning', targetTab: 'progres' };
    case 'profile_updated':
    case 'registration':
      return { category: 'account', tone: 'info', targetTab: 'datadiri' };
    default:
      return { category: 'account', tone: 'info', targetTab: 'progres' };
  }
}

function formatActivitySubtitle(
  event: StudentActivityLogItem,
  lang: Language,
  t: TranslationDict
): string {
  const parts: string[] = [];

  if (
    event.type === 'document_verified' ||
    event.type === 'document_uploaded' ||
    event.type === 'document_rejected'
  ) {
    const name = event.entityId
      ? translateDocumentField(
          event.entityId,
          'name',
          event.entityName || event.entityId,
          lang
        )
      : event.entityName;
    if (name) parts.push(name);
    if (event.detail) parts.push(event.detail);
  } else if (
    event.type === 'payment_received' ||
    event.type === 'payment_uploaded' ||
    event.type === 'payment_rejected'
  ) {
    const billName = event.entityId
      ? translateFinanceField(
          event.entityId,
          'title',
          event.entityName || event.entityId,
          lang
        )
      : event.entityName;
    if (billName) parts.push(billName);
    if (typeof event.amount === 'number' && event.amount > 0) {
      parts.push(formatRupiah(event.amount));
    }
    if (event.detail) parts.push(event.detail);
  } else if (event.type === 'email_nudge') {
    if (event.detail) parts.push(event.detail);
    if (event.deliveryMode) {
      parts.push(
        event.deliveryMode === 'smtp'
          ? t.studentDashboard.activityFeed.deliverySmtp
          : t.studentDashboard.activityFeed.deliveryRecorded
      );
    }
  } else if (event.detail) {
    parts.push(event.detail);
  }

  return parts.join(' · ');
}

function getSortMs(timestamp: string, occurredAtIso?: string): number {
  if (occurredAtIso) {
    const isoMs = Date.parse(occurredAtIso);
    if (!Number.isNaN(isoMs)) return isoMs;
  }
  return parseIndonesianTimestamp(timestamp);
}

export function buildStudentActivityFeed(
  applicant: ApplicantRecord,
  notificationLogs: NotificationLogItem[],
  activityLogs: StudentActivityLogItem[],
  lang: Language,
  t: TranslationDict
): ActivityFeedEntry[] {
  const feedStrings = t.studentDashboard.activityFeed;
  const entries: ActivityFeedEntry[] = [];
  const dedupKeys = new Set<string>();

  const pushEntry = (
    event: StudentActivityLogItem,
    explicitTargetTab?: TabId,
    dedupSignature?: string
  ) => {
    const sig =
      dedupSignature ??
      (event.type === 'email_nudge'
        ? `email_nudge:${event.timestamp}:${event.detail ?? ''}`
        : `${event.type}:${event.entityId ?? ''}:${event.timestamp}`);
    if (dedupKeys.has(sig)) return;
    dedupKeys.add(sig);

    const presentation = getEventPresentation(event.type, t);
    const title = feedStrings.events[event.type];
    const subtitle = formatActivitySubtitle(event, lang, t);
    const categoryLabel = feedStrings.categories[presentation.category];

    entries.push({
      id: event.id,
      type: event.type,
      category: presentation.category,
      tone: presentation.tone,
      title,
      subtitle,
      categoryLabel,
      timestamp: event.timestamp,
      sortMs: getSortMs(event.timestamp, event.occurredAtIso),
      targetTab: explicitTargetTab ?? presentation.targetTab,
      orderPriority: TYPE_PRIORITY[event.type] ?? 0,
    });
  };

  // 1. Persisted structured activity events strictly for this applicant
  for (const act of activityLogs) {
    if (act.applicantId !== applicant.id) continue;
    pushEntry(act);
  }

  // 2. Email nudge notification history strictly for this applicant
  for (const log of notificationLogs) {
    if (log.applicantId !== applicant.id) continue;
    const hasDocWord = /dokumen|document|berkas/i.test(log.reason);
    const hasBillWord = /tagihan|bill|pembayaran/i.test(log.reason);
    const targetTab: TabId =
      hasBillWord && !hasDocWord
        ? 'keuangan'
        : hasDocWord
          ? 'dokumen'
          : 'progres';

    pushEntry(
      {
        id: log.id,
        applicantId: log.applicantId,
        type: 'email_nudge',
        timestamp: log.sentAt,
        detail: log.reason,
        deliveryMode: log.deliveryMode,
      },
      targetTab,
      `email_nudge:${log.sentAt}:${log.reason}`
    );
  }

  // 3. Backfill historical milestones already present on applicant record
  for (const doc of applicant.documents) {
    if (doc.status === 'verified' && doc.verifiedAt) {
      pushEntry(
        {
          id: `hist-doc-ver-${doc.id}`,
          applicantId: applicant.id,
          type: 'document_verified',
          timestamp: doc.verifiedAt,
          entityId: doc.id,
          entityName: doc.name,
          detail: doc.fileName || undefined,
        },
        'dokumen',
        `document_verified:${doc.id}:${doc.verifiedAt}`
      );
    }
    if (doc.status !== 'unuploaded' && doc.uploadedAt) {
      pushEntry(
        {
          id: `hist-doc-up-${doc.id}`,
          applicantId: applicant.id,
          type: 'document_uploaded',
          timestamp: doc.uploadedAt,
          entityId: doc.id,
          entityName: doc.name,
          detail: doc.fileName || undefined,
        },
        'dokumen',
        `document_uploaded:${doc.id}:${doc.uploadedAt}`
      );
    }
  }

  for (const bill of applicant.finances) {
    if (bill.status === 'paid' && (bill.verifiedAt || bill.paidAt)) {
      const ts = bill.verifiedAt || bill.paidAt || applicant.registeredAt;
      pushEntry(
        {
          id: `hist-fin-paid-${bill.id}`,
          applicantId: applicant.id,
          type: 'payment_received',
          timestamp: ts,
          entityId: bill.id,
          entityName: bill.title,
          amount: bill.amount,
          detail: bill.paymentMethod || undefined,
        },
        'keuangan',
        `payment_received:${bill.id}:${ts}`
      );
    }
    if (bill.status !== 'unpaid' && bill.paidAt) {
      pushEntry(
        {
          id: `hist-fin-up-${bill.id}`,
          applicantId: applicant.id,
          type: 'payment_uploaded',
          timestamp: bill.paidAt,
          entityId: bill.id,
          entityName: bill.title,
          amount: bill.amount,
          detail: bill.paymentMethod || undefined,
        },
        'keuangan',
        `payment_uploaded:${bill.id}:${bill.paidAt}`
      );
    }
  }

  if (
    applicant.fileSelectionUpdatedAt &&
    applicant.fileSelectionStatus !== 'dalam_proses'
  ) {
    const type: StudentActivityEventType =
      applicant.fileSelectionStatus === 'lulus_berkas'
        ? 'file_selection_passed'
        : 'file_selection_failed';
    pushEntry(
      {
        id: `hist-file-sel-${applicant.fileSelectionStatus}`,
        applicantId: applicant.id,
        type,
        timestamp: applicant.fileSelectionUpdatedAt,
        detail: applicant.fileSelectionNote,
      },
      'pengumuman',
      `${type}::${applicant.fileSelectionUpdatedAt}`
    );
  }

  if (
    applicant.offlineCbtUpdatedAt &&
    applicant.offlineCbtStatus &&
    applicant.offlineCbtStatus !== 'belum_tes'
  ) {
    const type: StudentActivityEventType =
      applicant.offlineCbtStatus === 'lulus_tes' ? 'cbt_passed' : 'cbt_failed';
    pushEntry(
      {
        id: `hist-cbt-${applicant.offlineCbtStatus}`,
        applicantId: applicant.id,
        type,
        timestamp: applicant.offlineCbtUpdatedAt,
        detail: applicant.offlineCbtNote,
      },
      'progres',
      `${type}::${applicant.offlineCbtUpdatedAt}`
    );
  }

  if (applicant.registeredAt) {
    pushEntry(
      {
        id: `hist-reg-${applicant.id}`,
        applicantId: applicant.id,
        type: 'registration',
        timestamp: applicant.registeredAt,
        detail: applicant.registrationNumber,
      },
      'datadiri',
      `registration::${applicant.registeredAt}`
    );
  }

  entries.sort((a, b) => {
    if (b.sortMs !== a.sortMs) {
      return b.sortMs - a.sortMs;
    }
    return b.orderPriority - a.orderPriority;
  });

  return entries;
}
