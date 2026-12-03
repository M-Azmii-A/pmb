import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type NextFunction, type Request, type Response } from 'express';
import {
  DEFAULT_APPLICANTS_SEED,
  DEFAULT_PAYMENT_ACCOUNTS,
  DEFAULT_SITE_CONFIG,
  createBaseDocuments,
  createBaseFinances,
} from './src/data/defaultPmbState.ts';
import {
  computeMetrics,
  formatFileSize,
  formatTimestampNow,
  isValidIndonesianPhone,
  normalizeIndonesianPhone,
} from './src/utils/metrics.ts';
import type {
  AnnouncementItem,
  ApplicantRecord,
  DocumentItem,
  DocumentTemplate,
  FileSelectionStatus,
  FinanceItem,
  FinanceTemplate,
  GraduationStatus,
  SiteConfig,
  StudentData,
} from './src/types/pmb.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

const DATA_DIR = path.resolve(__dirname, 'data');
const UPLOAD_DIR = path.resolve(DATA_DIR, 'uploads');
const STORE_PATH = path.resolve(DATA_DIR, 'pmb-store.json');

const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const ENV_ADMIN_EMAIL = (
  process.env.ADMIN_EMAIL || 'admin@stikesandalusia.ac.id'
)
  .trim()
  .toLowerCase();
const ENV_ADMIN_PASSWORD = (process.env.ADMIN_PASSWORD || '').trim();
const ENV_SEED_STUDENT_PASSWORD = (
  process.env.SEED_STUDENT_PASSWORD || ''
).trim();

interface StoredAdminCredential {
  name: string;
  email: string;
  passwordHash: string;
}

interface StoredApplicant extends ApplicantRecord {
  passwordHash: string | null;
}

interface StoredFileMeta {
  fileId: string;
  ownerApplicantId: string;
  fileName: string;
  storedName: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: string;
}

const CURRENT_SEED_VERSION = 3;

interface PmbStore {
  seedVersion?: number;
  lastRegSeq: number;
  adminCredential: StoredAdminCredential | null;
  siteConfig: SiteConfig;
  applicants: StoredApplicant[];
  files: Record<string, StoredFileMeta>;
}

interface AuthTokenPayload {
  sub: string;
  role: 'student' | 'admin';
  name: string;
  email: string;
  exp: number;
}

type AuthenticatedRequest = Request & { auth?: AuthTokenPayload };

function ensureStorageDirs() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasswordHash(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, hexHash] = parts;
  if (!salt || !hexHash) return false;
  const expected = Buffer.from(hexHash, 'hex');
  const actual = crypto.scryptSync(password, salt, 64);
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

function verifyTimingSafeString(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function signAuthToken(payload: Omit<AuthTokenPayload, 'exp'>): string {
  const fullPayload: AuthTokenPayload = {
    ...payload,
    exp: Date.now() + 12 * 60 * 60 * 1000,
  };
  const encodedPayload = Buffer.from(JSON.stringify(fullPayload)).toString(
    'base64url'
  );
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${sig}`;
}

function verifyAuthToken(token: string): AuthTokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encodedPayload, sig] = parts;
  if (!encodedPayload || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');

  if (!verifyTimingSafeString(sig, expectedSig)) return null;

  try {
    const decoded = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8')
    ) as AuthTokenPayload;
    if (!decoded || typeof decoded.exp !== 'number' || decoded.exp < Date.now()) {
      return null;
    }
    if (decoded.role !== 'admin' && decoded.role !== 'student') return null;
    return decoded;
  } catch {
    return null;
  }
}

function createInitialStore(): PmbStore {
  const seedHash =
    ENV_SEED_STUDENT_PASSWORD.length >= 6
      ? hashPassword(ENV_SEED_STUDENT_PASSWORD)
      : null;
  return {
    seedVersion: CURRENT_SEED_VERSION,
    lastRegSeq: 215,
    adminCredential: null,
    siteConfig: structuredClone(DEFAULT_SITE_CONFIG),
    applicants: DEFAULT_APPLICANTS_SEED.map((item) => ({
      ...structuredClone(item),
      passwordHash: seedHash,
      hasPassword: Boolean(seedHash),
    })),
    files: {},
  };
}

function loadStore(): PmbStore {
  ensureStorageDirs();
  if (!fs.existsSync(STORE_PATH)) {
    const initial = createInitialStore();
    saveStore(initial);
    return initial;
  }

  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<PmbStore>;
    const defaults = createInitialStore();
    let needsPersist = false;
    const seedPasswordHash =
      ENV_SEED_STUDENT_PASSWORD.length >= 6
        ? hashPassword(ENV_SEED_STUDENT_PASSWORD)
        : null;

    const existingFiles: Record<string, StoredFileMeta> =
      parsed.files && typeof parsed.files === 'object' ? { ...parsed.files } : {};

    let mergedApplicants: StoredApplicant[];
    let nextLastSeq =
      typeof parsed.lastRegSeq === 'number'
        ? parsed.lastRegSeq
        : defaults.lastRegSeq;

    let nextAnnouncements =
      Array.isArray(parsed.siteConfig?.announcements) &&
      parsed.siteConfig.announcements.length > 0
        ? parsed.siteConfig.announcements
        : defaults.siteConfig.announcements;

    if ((parsed.seedVersion ?? 1) < CURRENT_SEED_VERSION) {
      // Refresh seed students (`app-1`..`app-15`) and default announcements (`ann-1`..`ann-5`)
      // while preserving adminCredential, custom announcements, and custom registered accounts.
      const customApplicants: StoredApplicant[] = Array.isArray(parsed.applicants)
        ? parsed.applicants.filter(
            (a) => typeof a?.id === 'string' && !/^app-\d+$/.test(a.id)
          )
        : [];
      const keptApplicantIds = new Set(customApplicants.map((a) => a.id));
      for (const [fileId, meta] of Object.entries(existingFiles)) {
        if (!keptApplicantIds.has(meta.ownerApplicantId)) {
          delete existingFiles[fileId];
        }
      }
      const freshSeeds: StoredApplicant[] = DEFAULT_APPLICANTS_SEED.map((item) => ({
        ...structuredClone(item),
        passwordHash: seedPasswordHash,
        hasPassword: Boolean(seedPasswordHash),
      }));
      mergedApplicants = [...freshSeeds, ...customApplicants];
      nextLastSeq = Math.max(nextLastSeq, 215);

      const customAnnouncements = Array.isArray(parsed.siteConfig?.announcements)
        ? parsed.siteConfig.announcements.filter(
            (ann) => typeof ann?.id === 'string' && !/^ann-[1-5]$/.test(ann.id)
          )
        : [];
      nextAnnouncements = [...defaults.siteConfig.announcements, ...customAnnouncements];
      needsPersist = true;
    } else {
      const existingApps: StoredApplicant[] = Array.isArray(parsed.applicants)
        ? parsed.applicants.map((rawApp) => {
            const a = rawApp as StoredApplicant;
            const matchingSeed = DEFAULT_APPLICANTS_SEED.find(
              (s) => s.id === a.id
            );
            let nextPasswordHash = a.passwordHash ?? null;
            if (!nextPasswordHash && seedPasswordHash && matchingSeed) {
              nextPasswordHash = seedPasswordHash;
              needsPersist = true;
            }
            return {
              ...a,
              fileSelectionStatus: a.fileSelectionStatus ?? 'dalam_proses',
              passwordHash: nextPasswordHash,
              hasPassword: Boolean(nextPasswordHash),
            };
          })
        : defaults.applicants;
      mergedApplicants = existingApps;
      if (nextLastSeq < 215) {
        nextLastSeq = 215;
        needsPersist = true;
      }
    }

    const { examQuestions: _legacyExamQuestions, ...cleanParsedSiteConfig } =
      (parsed.siteConfig ?? {}) as Partial<SiteConfig> & {
        examQuestions?: unknown;
      };

    const loaded: PmbStore = {
      seedVersion: CURRENT_SEED_VERSION,
      lastRegSeq: nextLastSeq,
      adminCredential: parsed.adminCredential ?? null,
      siteConfig: {
        ...defaults.siteConfig,
        ...cleanParsedSiteConfig,
        announcements: nextAnnouncements,
        paymentAccounts:
          cleanParsedSiteConfig.paymentAccounts &&
          cleanParsedSiteConfig.paymentAccounts.length > 0
            ? cleanParsedSiteConfig.paymentAccounts
            : DEFAULT_PAYMENT_ACCOUNTS,
      },
      applicants: mergedApplicants,
      files: existingFiles,
    };

    if (needsPersist) {
      saveStore(loaded);
    }
    return loaded;
  } catch {
    const fallback = createInitialStore();
    saveStore(fallback);
    return fallback;
  }
}

function saveStore(nextStore: PmbStore) {
  ensureStorageDirs();
  const tmpPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(nextStore, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}

let store: PmbStore = loadStore();

function persistStore() {
  saveStore(store);
}

function sanitizeSiteConfigForPublic(config: SiteConfig): SiteConfig {
  return config;
}

function sanitizeApplicant(record: StoredApplicant): ApplicantRecord {
  const { passwordHash, ...rest } = record;
  return {
    ...rest,
    hasPassword: Boolean(passwordHash),
  };
}

function nextRegistrationNumber(): string {
  const year = new Date().getFullYear();
  let seq = store.lastRegSeq + 1;
  while (
    store.applicants.some(
      (a) =>
        a.registrationNumber === `AND-${year}-${String(seq).padStart(5, '0')}`
    )
  ) {
    seq += 1;
  }
  store.lastRegSeq = seq;
  return `AND-${year}-${String(seq).padStart(5, '0')}`;
}

function detectFileSignature(
  buf: Buffer
): { ext: string; mimeType: string } | null {
  if (buf.length < 12) return null;
  // PDF: %PDF-
  if (
    buf[0] === 0x25 &&
    buf[1] === 0x50 &&
    buf[2] === 0x44 &&
    buf[3] === 0x46 &&
    buf[4] === 0x2d
  ) {
    return { ext: 'pdf', mimeType: 'application/pdf' };
  }
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { ext: 'jpg', mimeType: 'image/jpeg' };
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return { ext: 'png', mimeType: 'image/png' };
  }
  // WEBP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { ext: 'webp', mimeType: 'image/webp' };
  }
  return null;
}

function saveUploadedBinary(
  ownerApplicantId: string,
  originalName: string,
  buf: Buffer,
  imageOnly = false
): StoredFileMeta | { error: string } {
  const sig = detectFileSignature(buf);
  if (!sig) {
    return {
      error:
        'Format file tidak valid atau rusak. Hanya mendukung PDF, JPG, PNG, atau WEBP.',
    };
  }
  if (imageOnly && !sig.mimeType.startsWith('image/')) {
    return { error: 'Pas foto harus berupa berkas gambar JPG, PNG, atau WEBP.' };
  }

  const fileId = crypto.randomUUID();
  const safeBaseName =
    path.basename(originalName || `berkas.${sig.ext}`).replace(/[^\w.\- ]+/g, '_') ||
    `berkas.${sig.ext}`;
  const storedName = `${fileId}.${sig.ext}`;
  const resolvedDest = path.resolve(UPLOAD_DIR, storedName);
  if (!resolvedDest.startsWith(`${UPLOAD_DIR}${path.sep}`)) {
    return { error: 'Lokasi penyimpanan file tidak valid.' };
  }

  fs.writeFileSync(resolvedDest, buf);

  const meta: StoredFileMeta = {
    fileId,
    ownerApplicantId,
    fileName: safeBaseName,
    storedName,
    mimeType: sig.mimeType,
    sizeBytes: buf.length,
    createdAt: formatTimestampNow(),
  };
  store.files[fileId] = meta;
  return meta;
}

function removeStoredFile(fileId?: string) {
  if (!fileId) return;
  const meta = store.files[fileId];
  if (!meta) return;
  const resolvedPath = path.resolve(UPLOAD_DIR, meta.storedName);
  if (
    resolvedPath.startsWith(`${UPLOAD_DIR}${path.sep}`) &&
    fs.existsSync(resolvedPath)
  ) {
    try {
      fs.unlinkSync(resolvedPath);
    } catch {
      // Ignore deletion errors
    }
  }
  delete store.files[fileId];
}

function requireAuth(requiredRole?: 'admin' | 'student') {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : '';
    if (!token) {
      res.status(401).json({ error: 'Sesi otentikasi tidak ditemukan.' });
      return;
    }
    const payload = verifyAuthToken(token);
    if (!payload) {
      res.status(401).json({ error: 'Sesi login telah berakhir atau tidak valid.' });
      return;
    }
    if (requiredRole && payload.role !== requiredRole) {
      res.status(403).json({ error: 'Anda tidak memiliki izin mengakses fitur ini.' });
      return;
    }
    req.auth = payload;
    next();
  };
}

function isAdminEmail(email: string): boolean {
  const normalized = email.trim().toLowerCase();
  if (ENV_ADMIN_PASSWORD && normalized === ENV_ADMIN_EMAIL) return true;
  if (store.adminCredential && normalized === store.adminCredential.email.toLowerCase()) {
    return true;
  }
  return false;
}

function buildBlankStudentData(
  fullName: string,
  email: string,
  phone = '',
  schoolName = '',
  track = store.siteConfig.trackOptions[0] || 'Gelombang 1 - Reguler',
  prodi = ''
): StudentData {
  return {
    fullName,
    nik: '',
    nisn: '',
    birthPlace: '',
    birthDate: '',
    gender: '',
    religion: '',
    email,
    phone,
    city: '',
    address: '',
    schoolName,
    gradYear: String(new Date().getFullYear()),
    track,
    prodi,
    parentName: '',
    parentJob: '',
    parentPhone: '',
  };
}

function createApplicantRecord(payload: {
  registrationNumber?: string;
  fullName: string;
  email: string;
  phone?: string;
  schoolName?: string;
  prodi?: string;
  track?: string;
  password?: string;
}): StoredApplicant {
  const regNumber =
    payload.registrationNumber && payload.registrationNumber.trim().length > 0
      ? payload.registrationNumber.trim()
      : nextRegistrationNumber();
  const regSuffix = regNumber.slice(-5).replace(/\D/g, '') || '00100';

  const passwordHash =
    payload.password && payload.password.length >= 6
      ? hashPassword(payload.password)
      : null;

  return {
    id: `app-${crypto.randomUUID().slice(0, 8)}`,
    registrationNumber: regNumber,
    registeredAt: new Date().toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }),
    student: buildBlankStudentData(
      payload.fullName.trim(),
      payload.email.trim(),
      payload.phone?.trim() || '',
      payload.schoolName?.trim() || '',
      payload.track ?? (store.siteConfig.trackOptions[0] || ''),
      payload.prodi ?? ''
    ),
    documents: createBaseDocuments('empty', store.siteConfig.documentTemplates),
    finances: createBaseFinances(
      regSuffix,
      'empty',
      store.siteConfig.financeTemplates
    ),
    fileSelectionStatus: 'dalam_proses',
    graduationStatus: 'dalam_proses',
    emailVerified: true,
    hasPassword: Boolean(passwordHash),
    passwordHash,
  };
}

async function createServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '2mb' }));

  const rawFileParser = express.raw({
    type: ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'],
    limit: '5mb',
  });

  // -------------------------------------------------------------------------
  // Public & Auth Endpoints
  // -------------------------------------------------------------------------
  app.get('/api/auth/bootstrap', (_req, res) => {
    const adminEnvConfigured = ENV_ADMIN_PASSWORD.length > 0;
    const adminClaimRequired = !adminEnvConfigured && !store.adminCredential;
    res.json({
      adminClaimRequired,
      adminEnvConfigured,
      siteConfig: sanitizeSiteConfigForPublic(store.siteConfig),
    });
  });

  app.post('/api/auth/admin/claim', (req, res) => {
    if (ENV_ADMIN_PASSWORD.length > 0 || store.adminCredential !== null) {
      res.status(409).json({
        error: 'Akun Admin sudah dikonfigurasi. Silakan masuk melalui formulir login.',
      });
      return;
    }

    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Nama dan email Admin yang valid wajib diisi.' });
      return;
    }
    if (password.length < 8) {
      res
        .status(400)
        .json({ error: 'Kata sandi Admin minimal 8 karakter untuk keamanan portal.' });
      return;
    }

    store.adminCredential = {
      name,
      email,
      passwordHash: hashPassword(password),
    };
    persistStore();

    const token = signAuthToken({
      sub: 'admin',
      role: 'admin',
      name,
      email,
    });

    res.status(201).json({
      token,
      role: 'admin',
      adminName: name,
      adminEmail: email,
      siteConfig: store.siteConfig,
      applicants: store.applicants.map(sanitizeApplicant),
    });
  });

  app.post('/api/auth/login', (req, res) => {
    const identifier = String(req.body?.identifier || '')
      .trim()
      .toLowerCase();
    const password = String(req.body?.password || '');

    if (!identifier || !password) {
      res.status(400).json({
        error: 'Harap masukkan Email / Nomor Pendaftaran dan Kata Sandi.',
      });
      return;
    }

    // 1. Check Environment-Configured Admin
    if (ENV_ADMIN_PASSWORD.length > 0 && identifier === ENV_ADMIN_EMAIL) {
      if (verifyTimingSafeString(password, ENV_ADMIN_PASSWORD)) {
        const adminName = `Admin ${store.siteConfig.institutionShortName}`;
        const token = signAuthToken({
          sub: 'admin',
          role: 'admin',
          name: adminName,
          email: ENV_ADMIN_EMAIL,
        });
        res.json({
          token,
          role: 'admin',
          adminName,
          adminEmail: ENV_ADMIN_EMAIL,
          siteConfig: store.siteConfig,
          applicants: store.applicants.map(sanitizeApplicant),
        });
        return;
      }
      res.status(401).json({
        error: 'Email / Nomor Pendaftaran atau Kata Sandi tidak valid.',
      });
      return;
    }

    // 2. Check Claimed Admin Credential
    if (
      store.adminCredential &&
      identifier === store.adminCredential.email.toLowerCase()
    ) {
      if (verifyPasswordHash(password, store.adminCredential.passwordHash)) {
        const token = signAuthToken({
          sub: 'admin',
          role: 'admin',
          name: store.adminCredential.name,
          email: store.adminCredential.email,
        });
        res.json({
          token,
          role: 'admin',
          adminName: store.adminCredential.name,
          adminEmail: store.adminCredential.email,
          siteConfig: store.siteConfig,
          applicants: store.applicants.map(sanitizeApplicant),
        });
        return;
      }
      res.status(401).json({
        error: 'Email / Nomor Pendaftaran atau Kata Sandi tidak valid.',
      });
      return;
    }

    // 3. Check Applicant Login
    const found = store.applicants.find(
      (app) =>
        app.student.email.toLowerCase() === identifier ||
        app.registrationNumber.toLowerCase() === identifier
    );

    if (
      !found ||
      !found.passwordHash ||
      !verifyPasswordHash(password, found.passwordHash)
    ) {
      res.status(401).json({
        error: 'Email / Nomor Pendaftaran atau Kata Sandi tidak valid.',
      });
      return;
    }

    const token = signAuthToken({
      sub: found.id,
      role: 'student',
      name: found.student.fullName,
      email: found.student.email,
    });

    res.json({
      token,
      role: 'student',
      applicant: sanitizeApplicant(found),
      siteConfig: sanitizeSiteConfigForPublic(store.siteConfig),
    });
  });

  app.post('/api/auth/register', (req, res) => {
    const fullName = String(req.body?.fullName || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!fullName) {
      res.status(400).json({ error: 'Nama lengkap wajib diisi.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Format email tidak valid.' });
      return;
    }
    if (
      isAdminEmail(email) ||
      store.applicants.some((a) => a.student.email.toLowerCase() === email)
    ) {
      res.status(409).json({
        error: 'Email tersebut sudah terdaftar. Silakan masuk melalui halaman Masuk.',
      });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({ error: 'Kata sandi minimal 6 karakter.' });
      return;
    }

    const created = createApplicantRecord({
      fullName,
      email,
      password,
      prodi: '',
      track: store.siteConfig.trackOptions[0] || 'Gelombang 1 - Reguler',
    });

    store.applicants.unshift(created);
    persistStore();

    const token = signAuthToken({
      sub: created.id,
      role: 'student',
      name: created.student.fullName,
      email: created.student.email,
    });

    res.status(201).json({
      token,
      role: 'student',
      applicant: sanitizeApplicant(created),
      siteConfig: sanitizeSiteConfigForPublic(store.siteConfig),
    });
  });

  app.post('/api/auth/student/activate', (req, res) => {
    const registrationNumber = String(req.body?.registrationNumber || '')
      .trim()
      .toLowerCase();
    const email = String(req.body?.email || '')
      .trim()
      .toLowerCase();
    const password = String(req.body?.password || '');

    if (!registrationNumber || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({
        error: 'Nomor Pendaftaran dan Email pendaftar yang valid wajib diisi.',
      });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({ error: 'Kata sandi baru minimal 6 karakter.' });
      return;
    }

    const idx = store.applicants.findIndex(
      (app) =>
        app.registrationNumber.toLowerCase() === registrationNumber &&
        app.student.email.toLowerCase() === email
    );

    if (idx === -1) {
      res.status(404).json({
        error:
          'Kombinasi Nomor Pendaftaran dan Email tidak ditemukan di daftar peserta.',
      });
      return;
    }

    const target = store.applicants[idx];
    if (target.passwordHash) {
      res.status(409).json({
        error:
          'Akun siswa ini sudah aktif memiliki kata sandi. Silakan masuk melalui tab Masuk atau minta Admin mereset kata sandi.',
      });
      return;
    }

    store.applicants[idx] = {
      ...target,
      passwordHash: hashPassword(password),
      hasPassword: true,
    };
    persistStore();

    const token = signAuthToken({
      sub: target.id,
      role: 'student',
      name: target.student.fullName,
      email: target.student.email,
    });

    res.json({
      token,
      role: 'student',
      applicant: sanitizeApplicant(store.applicants[idx]),
      siteConfig: sanitizeSiteConfigForPublic(store.siteConfig),
    });
  });

  app.get('/api/auth/me', requireAuth(), (req: AuthenticatedRequest, res) => {
    const auth = req.auth!;
    if (auth.role === 'admin') {
      res.json({
        role: 'admin',
        adminName: auth.name,
        adminEmail: auth.email,
        siteConfig: store.siteConfig,
        applicants: store.applicants.map(sanitizeApplicant),
      });
      return;
    }

    const found = store.applicants.find((a) => a.id === auth.sub);
    if (!found) {
      res.status(404).json({ error: 'Akun pendaftar tidak ditemukan.' });
      return;
    }
    res.json({
      role: 'student',
      applicant: sanitizeApplicant(found),
      siteConfig: sanitizeSiteConfigForPublic(store.siteConfig),
    });
  });

  // -------------------------------------------------------------------------
  // Protected File Serving (Admin or Owning Student)
  // -------------------------------------------------------------------------
  app.get('/api/files/:fileId', requireAuth(), (req: AuthenticatedRequest, res) => {
    const { fileId } = req.params;
    if (!/^[a-f0-9-]{36}$/i.test(fileId)) {
      res.status(400).json({ error: 'ID file tidak valid.' });
      return;
    }

    const meta = store.files[fileId];
    if (!meta) {
      res.status(404).json({ error: 'Berkas tidak ditemukan.' });
      return;
    }

    const auth = req.auth!;
    if (auth.role !== 'admin' && meta.ownerApplicantId !== auth.sub) {
      res.status(403).json({ error: 'Akses ditolak untuk berkas ini.' });
      return;
    }

    const resolvedPath = path.resolve(UPLOAD_DIR, meta.storedName);
    if (
      !resolvedPath.startsWith(`${UPLOAD_DIR}${path.sep}`) ||
      !fs.existsSync(resolvedPath)
    ) {
      res.status(404).json({ error: 'File fisik tidak ditemukan di penyimpanan.' });
      return;
    }

    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Type', meta.mimeType);
    res.setHeader(
      'Content-Disposition',
      `inline; filename="${meta.fileName.replace(/"/g, '')}"`
    );
    res.sendFile(resolvedPath);
  });

  // -------------------------------------------------------------------------
  // Student Protected Routes
  // -------------------------------------------------------------------------
  app.put(
    '/api/student/profile',
    requireAuth('student'),
    (req: AuthenticatedRequest, res) => {
      const idx = store.applicants.findIndex((a) => a.id === req.auth!.sub);
      if (idx === -1) {
        res.status(404).json({ error: 'Data pendaftar tidak ditemukan.' });
        return;
      }

      const body = req.body as Partial<StudentData>;
      const fullName = String(body.fullName || '').trim();
      const nik = String(body.nik || '').trim();
      const nisn = String(body.nisn || '').trim();
      const birthPlace = String(body.birthPlace || '').trim();
      const birthDate = String(body.birthDate || '').trim();
      const gender = String(body.gender || '').trim();
      const religion = String(body.religion || '').trim();
      const email = String(body.email || '').trim().toLowerCase();
      const phone = String(body.phone || '').trim();
      const city = String(body.city || '').trim();
      const address = String(body.address || '').trim();
      const schoolName = String(body.schoolName || '').trim();
      const gradYear = String(body.gradYear || '').trim();
      const track = String(body.track || '').trim();
      const prodi = String(body.prodi || '').trim();
      const parentName = String(body.parentName || '').trim();
      const parentJob = String(body.parentJob || '').trim();
      const parentPhone = String(body.parentPhone || '').trim();

      if (
        !fullName ||
        !/^\d{16}$/.test(nik) ||
        !/^\d{10}$/.test(nisn) ||
        !birthPlace ||
        !birthDate ||
        !gender ||
        !religion ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        !isValidIndonesianPhone(phone) ||
        !city ||
        !address ||
        !schoolName ||
        !gradYear ||
        !track ||
        !prodi ||
        !parentName ||
        !isValidIndonesianPhone(parentPhone)
      ) {
        res.status(400).json({
          error: 'Mohon lengkapi seluruh data wajib dengan format yang valid.',
        });
        return;
      }

      if (
        isAdminEmail(email) ||
        store.applicants.some(
          (a, i) => i !== idx && a.student.email.toLowerCase() === email
        )
      ) {
        res
          .status(409)
          .json({ error: 'Email tersebut sudah digunakan pendaftar lain.' });
        return;
      }

      const cleaned: StudentData = {
        fullName,
        nik,
        nisn,
        birthPlace,
        birthDate,
        gender,
        religion,
        email,
        phone: normalizeIndonesianPhone(phone),
        city,
        address,
        schoolName,
        gradYear,
        track,
        prodi,
        parentName,
        parentJob,
        parentPhone: normalizeIndonesianPhone(parentPhone),
      };

      store.applicants[idx] = {
        ...store.applicants[idx],
        student: cleaned,
      };
      persistStore();

      res.json({ applicant: sanitizeApplicant(store.applicants[idx]) });
    }
  );

  app.post(
    '/api/student/photo',
    requireAuth('student'),
    rawFileParser,
    (req: AuthenticatedRequest, res) => {
      const idx = store.applicants.findIndex((a) => a.id === req.auth!.sub);
      if (idx === -1) {
        res.status(404).json({ error: 'Data pendaftar tidak ditemukan.' });
        return;
      }

      const buf = req.body as Buffer;
      if (!Buffer.isBuffer(buf) || buf.length === 0) {
        res.status(400).json({ error: 'Berkas foto tidak ditemukan.' });
        return;
      }

      const rawHeaderName = String(req.headers['x-file-name'] || 'pas_foto.jpg');
      const originalName = decodeURIComponent(rawHeaderName);
      const saved = saveUploadedBinary(req.auth!.sub, originalName, buf, true);
      if ('error' in saved) {
        res.status(400).json({ error: saved.error });
        return;
      }

      const appRecord = store.applicants[idx];
      if (appRecord.photoFileId && appRecord.photoFileId !== saved.fileId) {
        removeStoredFile(appRecord.photoFileId);
      }

      const nowStr = formatTimestampNow();
      store.applicants[idx] = {
        ...appRecord,
        photoFileId: saved.fileId,
        photoUrl: undefined,
        documents: appRecord.documents.map((doc) => {
          if (doc.id !== 'foto') return doc;
          if (doc.fileId && doc.fileId !== appRecord.photoFileId) {
            removeStoredFile(doc.fileId);
          }
          return {
            ...doc,
            status: doc.status === 'verified' ? 'verified' : 'pending',
            fileName: saved.fileName,
            fileSize: formatFileSize(saved.sizeBytes),
            fileType: saved.mimeType,
            fileId: saved.fileId,
            previewUrl: undefined,
            uploadedAt: nowStr,
          };
        }),
      };
      persistStore();

      res.json({ applicant: sanitizeApplicant(store.applicants[idx]) });
    }
  );

  app.post(
    '/api/student/documents/:docId/upload',
    requireAuth('student'),
    rawFileParser,
    (req: AuthenticatedRequest, res) => {
      const idx = store.applicants.findIndex((a) => a.id === req.auth!.sub);
      if (idx === -1) {
        res.status(404).json({ error: 'Data pendaftar tidak ditemukan.' });
        return;
      }

      const docId = req.params.docId;
      const appRecord = store.applicants[idx];
      const existingDoc = appRecord.documents.find((d) => d.id === docId);
      if (!existingDoc) {
        res.status(404).json({ error: 'Jenis dokumen tidak ditemukan.' });
        return;
      }

      const buf = req.body as Buffer;
      if (!Buffer.isBuffer(buf) || buf.length === 0) {
        res.status(400).json({ error: 'Isi berkas kosong.' });
        return;
      }

      const rawHeaderName = String(req.headers['x-file-name'] || 'dokumen.pdf');
      const originalName = decodeURIComponent(rawHeaderName);
      const saved = saveUploadedBinary(req.auth!.sub, originalName, buf, false);
      if ('error' in saved) {
        res.status(400).json({ error: saved.error });
        return;
      }

      if (existingDoc.fileId) {
        removeStoredFile(existingDoc.fileId);
      }

      const nowStr = formatTimestampNow();
      const isFotoCard =
        docId === 'foto' && saved.mimeType.startsWith('image/');

      store.applicants[idx] = {
        ...appRecord,
        photoFileId: isFotoCard ? saved.fileId : appRecord.photoFileId,
        photoUrl: isFotoCard ? undefined : appRecord.photoUrl,
        documents: appRecord.documents.map((doc) =>
          doc.id === docId
            ? {
                ...doc,
                status: 'pending',
                fileName: saved.fileName,
                fileSize: formatFileSize(saved.sizeBytes),
                fileType: saved.mimeType,
                fileId: saved.fileId,
                previewUrl: undefined,
                uploadedAt: nowStr,
                verifiedAt: undefined,
              }
            : doc
        ),
      };
      persistStore();

      res.json({ applicant: sanitizeApplicant(store.applicants[idx]) });
    }
  );

  app.delete(
    '/api/student/documents/:docId',
    requireAuth('student'),
    (req: AuthenticatedRequest, res) => {
      const idx = store.applicants.findIndex((a) => a.id === req.auth!.sub);
      if (idx === -1) {
        res.status(404).json({ error: 'Data pendaftar tidak ditemukan.' });
        return;
      }

      const docId = req.params.docId;
      const appRecord = store.applicants[idx];
      const existingDoc = appRecord.documents.find((d) => d.id === docId);
      if (!existingDoc) {
        res.status(404).json({ error: 'Dokumen tidak ditemukan.' });
        return;
      }

      if (existingDoc.fileId) {
        removeStoredFile(existingDoc.fileId);
      }

      store.applicants[idx] = {
        ...appRecord,
        photoFileId: docId === 'foto' ? undefined : appRecord.photoFileId,
        photoUrl: docId === 'foto' ? undefined : appRecord.photoUrl,
        documents: appRecord.documents.map((doc) =>
          doc.id === docId
            ? {
                ...doc,
                status: 'unuploaded',
                fileName: '',
                fileSize: '',
                fileType: '',
                fileId: undefined,
                previewUrl: undefined,
                uploadedAt: undefined,
                verifiedAt: undefined,
              }
            : doc
        ),
      };
      persistStore();

      res.json({ applicant: sanitizeApplicant(store.applicants[idx]) });
    }
  );

  app.patch(
    '/api/student/finances/:billId/details',
    requireAuth('student'),
    (req: AuthenticatedRequest, res) => {
      const idx = store.applicants.findIndex((a) => a.id === req.auth!.sub);
      if (idx === -1) {
        res.status(404).json({ error: 'Data pendaftar tidak ditemukan.' });
        return;
      }

      const billId = req.params.billId;
      const appRecord = store.applicants[idx];
      const existingBill = appRecord.finances.find((b) => b.id === billId);
      if (!existingBill) {
        res.status(404).json({ error: 'Tagihan tidak ditemukan.' });
        return;
      }

      if (existingBill.status === 'paid') {
        res.status(400).json({
          error:
            'Tagihan yang sudah diverifikasi Lunas tidak dapat diubah lagi oleh pendaftar.',
        });
        return;
      }

      const paymentMethod = String(req.body?.paymentMethod || '').trim();
      const senderAccount = String(req.body?.senderAccount || '').trim();
      const senderName = String(req.body?.senderName || '').trim();

      store.applicants[idx] = {
        ...appRecord,
        finances: appRecord.finances.map((bill) =>
          bill.id === billId
            ? {
                ...bill,
                paymentMethod: paymentMethod || bill.paymentMethod,
                senderAccount: senderAccount || undefined,
                senderName: senderName || undefined,
              }
            : bill
        ),
      };
      persistStore();

      res.json({ applicant: sanitizeApplicant(store.applicants[idx]) });
    }
  );

  app.post(
    '/api/student/finances/:billId/proof',
    requireAuth('student'),
    rawFileParser,
    (req: AuthenticatedRequest, res) => {
      const idx = store.applicants.findIndex((a) => a.id === req.auth!.sub);
      if (idx === -1) {
        res.status(404).json({ error: 'Data pendaftar tidak ditemukan.' });
        return;
      }

      const billId = req.params.billId;
      const appRecord = store.applicants[idx];
      const existingBill = appRecord.finances.find((b) => b.id === billId);
      if (!existingBill) {
        res.status(404).json({ error: 'Tagihan tidak ditemukan.' });
        return;
      }
      if (existingBill.status === 'paid') {
        res.status(400).json({
          error: 'Tagihan ini sudah berstatus Lunas dan tidak menerima unggahan baru.',
        });
        return;
      }
      if (
        existingBill.category === 'daftar_ulang' &&
        appRecord.graduationStatus !== 'lulus'
      ) {
        res.status(400).json({
          error: 'Tagihan daftar ulang hanya aktif setelah peserta dinyatakan Lulus.',
        });
        return;
      }

      const buf = req.body as Buffer;
      if (!Buffer.isBuffer(buf) || buf.length === 0) {
        res.status(400).json({ error: 'File bukti pembayaran kosong.' });
        return;
      }

      const rawHeaderName = String(req.headers['x-file-name'] || 'bukti_bayar.jpg');
      const originalName = decodeURIComponent(rawHeaderName);
      const saved = saveUploadedBinary(req.auth!.sub, originalName, buf, false);
      if ('error' in saved) {
        res.status(400).json({ error: saved.error });
        return;
      }

      if (existingBill.proofFileId) {
        removeStoredFile(existingBill.proofFileId);
      }

      const method = decodeURIComponent(
        String(req.headers['x-payment-method'] || '')
      ).trim();
      const senderAccount = decodeURIComponent(
        String(req.headers['x-sender-account'] || '')
      ).trim();
      const senderName = decodeURIComponent(
        String(req.headers['x-sender-name'] || '')
      ).trim();
      const nowStr = formatTimestampNow();

      store.applicants[idx] = {
        ...appRecord,
        finances: appRecord.finances.map((bill) =>
          bill.id === billId
            ? {
                ...bill,
                status: 'pending',
                paymentMethod: method || bill.paymentMethod,
                senderAccount: senderAccount || bill.senderAccount,
                senderName: senderName || bill.senderName,
                proofFileName: saved.fileName,
                proofFileSize: formatFileSize(saved.sizeBytes),
                proofFileType: saved.mimeType,
                proofFileId: saved.fileId,
                proofPreviewUrl: undefined,
                paidAt: nowStr,
                verifiedAt: undefined,
              }
            : bill
        ),
      };
      persistStore();

      res.json({ applicant: sanitizeApplicant(store.applicants[idx]) });
    }
  );

  // -------------------------------------------------------------------------
  // Admin Protected Routes
  // -------------------------------------------------------------------------
  app.get('/api/admin/state', requireAuth('admin'), (_req, res) => {
    res.json({
      siteConfig: store.siteConfig,
      applicants: store.applicants.map(sanitizeApplicant),
    });
  });

  app.post('/api/admin/applicants', requireAuth('admin'), (req, res) => {
    const fullName = String(req.body?.fullName || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const registrationNumber = req.body?.registrationNumber
      ? String(req.body.registrationNumber).trim()
      : undefined;
    const phone = String(req.body?.phone || '').trim();
    const schoolName = String(req.body?.schoolName || '').trim();
    const prodi = String(req.body?.prodi || '').trim();
    const track = String(req.body?.track || '').trim();

    if (!fullName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Nama lengkap dan email yang valid wajib diisi.' });
      return;
    }
    if (
      isAdminEmail(email) ||
      store.applicants.some((a) => a.student.email.toLowerCase() === email)
    ) {
      res.status(409).json({
        error: 'Email tersebut sudah terdaftar pada data pendaftar lain.',
      });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({ error: 'Kata sandi minimal 6 karakter.' });
      return;
    }
    if (
      registrationNumber &&
      store.applicants.some(
        (a) =>
          a.registrationNumber.toLowerCase() === registrationNumber.toLowerCase()
      )
    ) {
      res.status(409).json({
        error: 'Nomor pendaftaran tersebut sudah digunakan pendaftar lain.',
      });
      return;
    }

    const created = createApplicantRecord({
      registrationNumber,
      fullName,
      email,
      phone,
      schoolName,
      prodi,
      track,
      password,
    });
    store.applicants.unshift(created);
    persistStore();

    res.status(201).json({ applicant: sanitizeApplicant(created) });
  });

  app.put('/api/admin/applicants/:id', requireAuth('admin'), (req, res) => {
    const idx = store.applicants.findIndex((a) => a.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Pendaftar tidak ditemukan.' });
      return;
    }

    const existing = store.applicants[idx];
    const updatedPayload = req.body?.applicant as ApplicantRecord | undefined;
    const newPassword =
      typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

    if (!updatedPayload || !updatedPayload.student) {
      res.status(400).json({ error: 'Payload pembaruan tidak valid.' });
      return;
    }
    if (newPassword && newPassword.length < 6) {
      res.status(400).json({ error: 'Kata sandi baru minimal 6 karakter.' });
      return;
    }

    const nextEmail = updatedPayload.student.email.trim().toLowerCase();
    if (
      nextEmail &&
      (isAdminEmail(nextEmail) ||
        store.applicants.some(
          (a, i) => i !== idx && a.student.email.toLowerCase() === nextEmail
        ))
    ) {
      res
        .status(409)
        .json({ error: 'Email tersebut sudah digunakan pendaftar lain.' });
      return;
    }

    const nextPasswordHash = newPassword
      ? hashPassword(newPassword)
      : existing.passwordHash;

    const validFileStatuses: FileSelectionStatus[] = [
      'dalam_proses',
      'lulus_berkas',
      'tidak_lulus_berkas',
    ];
    const nextFileSelectionStatus: FileSelectionStatus = validFileStatuses.includes(
      updatedPayload.fileSelectionStatus
    )
      ? updatedPayload.fileSelectionStatus
      : existing.fileSelectionStatus ?? 'dalam_proses';

    store.applicants[idx] = {
      ...existing,
      registrationNumber:
        updatedPayload.registrationNumber.trim() || existing.registrationNumber,
      registeredAt: updatedPayload.registeredAt || existing.registeredAt,
      student: updatedPayload.student,
      documents: updatedPayload.documents,
      finances: updatedPayload.finances,
      fileSelectionStatus: nextFileSelectionStatus,
      fileSelectionNote:
        typeof updatedPayload.fileSelectionNote === 'string' &&
        updatedPayload.fileSelectionNote.trim()
          ? updatedPayload.fileSelectionNote.trim()
          : undefined,
      fileSelectionUpdatedAt:
        nextFileSelectionStatus !== existing.fileSelectionStatus
          ? formatTimestampNow()
          : existing.fileSelectionUpdatedAt,
      graduationStatus: updatedPayload.graduationStatus,
      adminNote: updatedPayload.adminNote,
      passwordHash: nextPasswordHash,
      hasPassword: Boolean(nextPasswordHash),
    };
    persistStore();

    res.json({ applicant: sanitizeApplicant(store.applicants[idx]) });
  });

  app.delete('/api/admin/applicants/:id', requireAuth('admin'), (req, res) => {
    const idx = store.applicants.findIndex((a) => a.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Pendaftar tidak ditemukan.' });
      return;
    }

    const target = store.applicants[idx];
    if (target.photoFileId) removeStoredFile(target.photoFileId);
    target.documents.forEach((d) => removeStoredFile(d.fileId));
    target.finances.forEach((f) => removeStoredFile(f.proofFileId));

    store.applicants.splice(idx, 1);
    persistStore();

    res.json({ deletedId: target.id });
  });

  app.post(
    '/api/admin/applicants/:id/documents/:docId/verify',
    requireAuth('admin'),
    (req, res) => {
      const idx = store.applicants.findIndex((a) => a.id === req.params.id);
      if (idx === -1) {
        res.status(404).json({ error: 'Pendaftar tidak ditemukan.' });
        return;
      }
      const nowStr = formatTimestampNow();
      store.applicants[idx] = {
        ...store.applicants[idx],
        documents: store.applicants[idx].documents.map((doc) =>
          doc.id === req.params.docId
            ? { ...doc, status: 'verified', verifiedAt: nowStr }
            : doc
        ),
      };
      persistStore();
      res.json({ applicant: sanitizeApplicant(store.applicants[idx]) });
    }
  );

  app.post(
    '/api/admin/applicants/:id/documents/verify-all',
    requireAuth('admin'),
    (req, res) => {
      const idx = store.applicants.findIndex((a) => a.id === req.params.id);
      if (idx === -1) {
        res.status(404).json({ error: 'Pendaftar tidak ditemukan.' });
        return;
      }
      const nowStr = formatTimestampNow();
      store.applicants[idx] = {
        ...store.applicants[idx],
        documents: store.applicants[idx].documents.map((doc) =>
          doc.status === 'pending'
            ? { ...doc, status: 'verified', verifiedAt: nowStr }
            : doc
        ),
      };
      persistStore();
      res.json({ applicant: sanitizeApplicant(store.applicants[idx]) });
    }
  );

  app.post(
    '/api/admin/documents/verify-batch',
    requireAuth('admin'),
    (req, res) => {
      const items = req.body?.items as
        | { applicantId: string; docId: string }[]
        | undefined;
      if (!Array.isArray(items) || items.length === 0) {
        res.status(400).json({ error: 'Daftar dokumen batch tidak valid.' });
        return;
      }

      const targetMap = new Map<string, Set<string>>();
      items.forEach(({ applicantId, docId }) => {
        if (!targetMap.has(applicantId)) targetMap.set(applicantId, new Set());
        targetMap.get(applicantId)!.add(docId);
      });

      const nowStr = formatTimestampNow();
      store.applicants = store.applicants.map((appRecord) => {
        const docSet = targetMap.get(appRecord.id);
        if (!docSet) return appRecord;
        return {
          ...appRecord,
          documents: appRecord.documents.map((doc) =>
            docSet.has(doc.id)
              ? { ...doc, status: 'verified', verifiedAt: nowStr }
              : doc
          ),
        };
      });
      persistStore();

      res.json({ applicants: store.applicants.map(sanitizeApplicant) });
    }
  );

  app.post(
    '/api/admin/applicants/:id/documents/:docId/reject',
    requireAuth('admin'),
    (req, res) => {
      const idx = store.applicants.findIndex((a) => a.id === req.params.id);
      if (idx === -1) {
        res.status(404).json({ error: 'Pendaftar tidak ditemukan.' });
        return;
      }

      const appRecord = store.applicants[idx];
      const existingDoc = appRecord.documents.find((d) => d.id === req.params.docId);
      if (existingDoc?.fileId) {
        removeStoredFile(existingDoc.fileId);
      }

      store.applicants[idx] = {
        ...appRecord,
        photoFileId:
          req.params.docId === 'foto' ? undefined : appRecord.photoFileId,
        photoUrl: req.params.docId === 'foto' ? undefined : appRecord.photoUrl,
        documents: appRecord.documents.map((doc) =>
          doc.id === req.params.docId
            ? {
                ...doc,
                status: 'unuploaded',
                fileName: '',
                fileSize: '',
                fileType: '',
                fileId: undefined,
                previewUrl: undefined,
                uploadedAt: undefined,
                verifiedAt: undefined,
              }
            : doc
        ),
      };
      persistStore();
      res.json({ applicant: sanitizeApplicant(store.applicants[idx]) });
    }
  );

  app.post(
    '/api/admin/applicants/:id/finances/:billId/verify',
    requireAuth('admin'),
    (req, res) => {
      const idx = store.applicants.findIndex((a) => a.id === req.params.id);
      if (idx === -1) {
        res.status(404).json({ error: 'Pendaftar tidak ditemukan.' });
        return;
      }

      const nowStr = formatTimestampNow();
      store.applicants[idx] = {
        ...store.applicants[idx],
        finances: store.applicants[idx].finances.map((bill) =>
          bill.id === req.params.billId
            ? {
                ...bill,
                status: 'paid',
                paymentMethod: bill.paymentMethod || 'Transfer Bank (Admin)',
                paidAt: bill.paidAt || nowStr,
                verifiedAt: nowStr,
              }
            : bill
        ),
      };
      persistStore();
      res.json({ applicant: sanitizeApplicant(store.applicants[idx]) });
    }
  );

  app.post(
    '/api/admin/applicants/:id/finances/:billId/reject',
    requireAuth('admin'),
    (req, res) => {
      const idx = store.applicants.findIndex((a) => a.id === req.params.id);
      if (idx === -1) {
        res.status(404).json({ error: 'Pendaftar tidak ditemukan.' });
        return;
      }

      const appRecord = store.applicants[idx];
      const existingBill = appRecord.finances.find((b) => b.id === req.params.billId);
      if (existingBill?.proofFileId) {
        removeStoredFile(existingBill.proofFileId);
      }

      store.applicants[idx] = {
        ...appRecord,
        finances: appRecord.finances.map((bill) =>
          bill.id === req.params.billId
            ? {
                ...bill,
                status: 'unpaid',
                proofFileName: undefined,
                proofFileSize: undefined,
                proofFileType: undefined,
                proofFileId: undefined,
                proofPreviewUrl: undefined,
                paidAt: undefined,
                verifiedAt: undefined,
              }
            : bill
        ),
      };
      persistStore();
      res.json({ applicant: sanitizeApplicant(store.applicants[idx]) });
    }
  );

  app.post(
    '/api/admin/applicants/:id/file-selection',
    requireAuth('admin'),
    (req, res) => {
      const idx = store.applicants.findIndex((a) => a.id === req.params.id);
      if (idx === -1) {
        res.status(404).json({ error: 'Pendaftar tidak ditemukan.' });
        return;
      }

      const status = req.body?.status as FileSelectionStatus;
      if (
        !['dalam_proses', 'lulus_berkas', 'tidak_lulus_berkas'].includes(status)
      ) {
        res.status(400).json({ error: 'Status seleksi berkas tidak valid.' });
        return;
      }

      const fileSelectionNote =
        typeof req.body?.fileSelectionNote === 'string' &&
        req.body.fileSelectionNote.trim()
          ? req.body.fileSelectionNote.trim()
          : undefined;

      const existing = store.applicants[idx];
      store.applicants[idx] = {
        ...existing,
        fileSelectionStatus: status,
        fileSelectionNote,
        fileSelectionUpdatedAt:
          status === 'dalam_proses' ? undefined : formatTimestampNow(),
        graduationStatus:
          status === 'tidak_lulus_berkas'
            ? 'dalam_proses'
            : existing.graduationStatus,
      };
      persistStore();
      res.json({ applicant: sanitizeApplicant(store.applicants[idx]) });
    }
  );

  app.post(
    '/api/admin/applicants/:id/graduation',
    requireAuth('admin'),
    (req, res) => {
      const idx = store.applicants.findIndex((a) => a.id === req.params.id);
      if (idx === -1) {
        res.status(404).json({ error: 'Pendaftar tidak ditemukan.' });
        return;
      }

      const status = req.body?.status as GraduationStatus;
      if (!['dalam_proses', 'lulus', 'tidak_lulus'].includes(status)) {
        res.status(400).json({ error: 'Status kelulusan tidak valid.' });
        return;
      }

      const existing = store.applicants[idx];
      if (status === 'lulus' && existing.fileSelectionStatus !== 'lulus_berkas') {
        res.status(400).json({
          error:
            'Pendaftar harus dinyatakan Lulus Seleksi Berkas terlebih dahulu sebelum ditetapkan Lulus Akhir.',
        });
        return;
      }

      const adminNote =
        typeof req.body?.adminNote === 'string' && req.body.adminNote.trim()
          ? req.body.adminNote.trim()
          : undefined;

      store.applicants[idx] = {
        ...existing,
        graduationStatus: status,
        adminNote,
      };
      persistStore();
      res.json({ applicant: sanitizeApplicant(store.applicants[idx]) });
    }
  );

  app.put('/api/admin/announcements', requireAuth('admin'), (req, res) => {
    const next = req.body?.announcements as AnnouncementItem[] | undefined;
    if (!Array.isArray(next)) {
      res.status(400).json({ error: 'Daftar pengumuman tidak valid.' });
      return;
    }
    store.siteConfig = {
      ...store.siteConfig,
      announcements: next,
    };
    persistStore();
    res.json({ siteConfig: store.siteConfig });
  });

  app.put('/api/admin/config', requireAuth('admin'), (req, res) => {
    const partial = req.body as Partial<SiteConfig> | undefined;
    if (!partial || typeof partial !== 'object') {
      res.status(400).json({ error: 'Konfigurasi tidak valid.' });
      return;
    }

    store.siteConfig = {
      ...store.siteConfig,
      ...partial,
    };
    persistStore();
    res.json({ siteConfig: store.siteConfig });
  });

  app.post('/api/admin/templates/sync', requireAuth('admin'), (req, res) => {
    const docTemplates =
      (req.body?.documentTemplates as DocumentTemplate[] | undefined) ??
      store.siteConfig.documentTemplates;
    const finTemplates =
      (req.body?.financeTemplates as FinanceTemplate[] | undefined) ??
      store.siteConfig.financeTemplates;

    store.applicants = store.applicants.map((appRecord) => {
      const regSuffix = appRecord.registrationNumber.slice(-5) || '00100';

      const syncedDocs: DocumentItem[] = docTemplates.map((tpl) => {
        const existing = appRecord.documents.find((d) => d.id === tpl.id);
        if (existing) {
          return {
            ...existing,
            name: tpl.name,
            desc: tpl.desc,
            required: tpl.required,
          };
        }
        return {
          id: tpl.id,
          name: tpl.name,
          desc: tpl.desc,
          required: tpl.required,
          status: 'unuploaded',
          fileName: '',
          fileSize: '',
          fileType: '',
        };
      });
      const customDocs = appRecord.documents.filter((d) =>
        d.id.startsWith('custom-doc-')
      );

      const syncedFinances: FinanceItem[] = finTemplates.map((tpl, idx) => {
        const existing = appRecord.finances.find((f) => f.id === tpl.id);
        if (existing) {
          return {
            ...existing,
            title: tpl.title,
            category: tpl.category,
            description: tpl.description,
            amount: tpl.amount,
            dueDate: tpl.dueDate,
            requiredForCard: tpl.requiredForCard,
          };
        }
        return {
          id: tpl.id,
          title: tpl.title,
          category: tpl.category,
          description: tpl.description,
          amount: tpl.amount,
          dueDate: tpl.dueDate,
          requiredForCard: tpl.requiredForCard,
          status: 'unpaid',
          virtualAccount: `88420${idx + 1}${regSuffix}`,
        };
      });
      const customFinances = appRecord.finances.filter((f) =>
        f.id.startsWith('custom-fin-')
      );

      return {
        ...appRecord,
        documents: [...syncedDocs, ...customDocs],
        finances: [...syncedFinances, ...customFinances],
      };
    });

    persistStore();
    res.json({ applicants: store.applicants.map(sanitizeApplicant) });
  });

  app.post('/api/admin/reset-demo', requireAuth('admin'), (_req, res) => {
    Object.keys(store.files).forEach((fileId) => removeStoredFile(fileId));
    const currentAdminCred = store.adminCredential;
    store = createInitialStore();
    store.adminCredential = currentAdminCred;
    persistStore();
    res.json({
      siteConfig: store.siteConfig,
      applicants: store.applicants.map(sanitizeApplicant),
    });
  });

  // Error handler for raw payload size / syntax issues
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    const status =
      (err as { status?: number }).status === 413 ? 413 : 400;
    res.status(status).json({
      error:
        status === 413
          ? 'Ukuran berkas melebihi batas maksimal 5 MB.'
          : err.message || 'Permintaan tidak valid.',
    });
  });

  // -------------------------------------------------------------------------
  // Vite Middleware (Dev) or Static Assets + SPA Fallback (Prod)
  // -------------------------------------------------------------------------
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: 'spa',
    });

    // Serve a zero-WebSocket /@vite/client shim when HMR is disabled so Vite CSS
    // and React dev transforms work without throwing unhandled WebSocket rejections
    // behind reverse proxies.
    app.get('/@vite/client', (_req, res) => {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache');
      res.send(`
const sheetsMap = new Map();
const linkSheetsMap = new Map();
if (typeof document !== 'undefined') {
  document.querySelectorAll('style[data-vite-dev-id]').forEach((el) => {
    sheetsMap.set(el.getAttribute('data-vite-dev-id'), el);
  });
  document.querySelectorAll('link[rel="stylesheet"][data-vite-dev-id]').forEach((el) => {
    linkSheetsMap.set(el.getAttribute('data-vite-dev-id'), el);
  });
}
let lastInsertedStyle;
export function updateStyle(id, content) {
  if (linkSheetsMap.has(id)) return;
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    if (!lastInsertedStyle) {
      document.head.appendChild(style);
      setTimeout(() => { lastInsertedStyle = undefined; }, 0);
    } else {
      lastInsertedStyle.insertAdjacentElement('afterend', style);
    }
    lastInsertedStyle = style;
  } else if (style.textContent !== content) {
    style.textContent = content;
  }
  sheetsMap.set(id, style);
}
export function removeStyle(id) {
  if (linkSheetsMap.has(id)) {
    document.querySelectorAll(\`link[rel="stylesheet"][data-vite-dev-id="\${CSS.escape(id)}"]\`).forEach((el) => el.remove());
    linkSheetsMap.delete(id);
  }
  const style = sheetsMap.get(id);
  if (style) {
    style.remove();
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    decline() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
export function injectQuery(url, queryToInject) {
  if (!url || (url[0] !== '.' && url[0] !== '/')) return url;
  const pathname = url.replace(/[?#].*$/, '');
  const { search, hash } = new URL(url, 'http://vite.dev');
  return \`\${pathname}?\${queryToInject}\${search ? '&' + search.slice(1) : ''}\${hash || ''}\`;
}
export class ErrorOverlay {}
`);
    });

    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PMB Server listening on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start PMB server:', err);
  process.exit(1);
});
