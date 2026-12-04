import type { AnnouncementItem, Language } from '../types/pmb.ts';

const PRODI_TRANSLATIONS: Record<string, { en: string; zh: string }> = {
  'S1 Ilmu Keperawatan': {
    en: 'B.Sc. in Nursing Science',
    zh: '护理学本科 (S1)',
  },
  'D3 Kebidanan': {
    en: 'D3 Diploma in Midwifery',
    zh: '助产学专科 (D3)',
  },
  'S1 Farmasi': {
    en: 'B.Sc. in Pharmacy',
    zh: '药学本科 (S1)',
  },
  'S1 Kesehatan Masyarakat': {
    en: 'B.Sc. in Public Health',
    zh: '公共卫生学本科 (S1)',
  },
  'D3 Teknologi Laboratorium Medis': {
    en: 'D3 Diploma in Medical Laboratory Technology',
    zh: '医学检验技术专科 (D3)',
  },
  'S1 Administrasi Rumah Sakit': {
    en: 'B.Sc. in Hospital Administration',
    zh: '医院管理学本科 (S1)',
  },
};

const TRACK_TRANSLATIONS: Record<string, { en: string; zh: string }> = {
  'Gelombang 1 - Reguler': {
    en: 'Batch 1 - Regular Track',
    zh: '第一批 - 常规招生通道',
  },
  'Jalur Prestasi Akademik (PMDK)': {
    en: 'Academic Achievement Track (PMDK)',
    zh: '学业成绩优异通道 (PMDK)',
  },
  'Jalur Beasiswa KIP-Kuliah': {
    en: 'KIP-Kuliah Scholarship Track',
    zh: 'KIP-Kuliah 助学金通道',
  },
  'Jalur Alih Jenjang / RPL': {
    en: 'Transfer / Prior Learning Track (RPL)',
    zh: '专升本 / 学分认定通道 (RPL)',
  },
};

const GENDER_TRANSLATIONS: Record<string, { en: string; zh: string }> = {
  'Laki-laki': { en: 'Male', zh: '男' },
  Perempuan: { en: 'Female', zh: '女' },
};

const RELIGION_TRANSLATIONS: Record<string, { en: string; zh: string }> = {
  Islam: { en: 'Islam', zh: '伊斯兰教' },
  'Kristen Protestan': { en: 'Protestant Christianity', zh: '基督教新教' },
  Katolik: { en: 'Catholicism', zh: '天主教' },
  Hindu: { en: 'Hinduism', zh: '印度教' },
  Buddha: { en: 'Buddhism', zh: '佛教' },
  Konghucu: { en: 'Confucianism', zh: '儒教' },
};

const DOC_TEMPLATES_TRANS: Record<
  string,
  { name: { en: string; zh: string }; desc: { en: string; zh: string } }
> = {
  ktp: {
    name: {
      en: 'ID Card (KTP) / Student Card Scan',
      zh: '身份证 (KTP) / 学生证扫描件',
    },
    desc: {
      en: 'Valid original identity card in JPG, PNG, or PDF format.',
      zh: '有效身份证件原件扫描件，支持 JPG、PNG 或 PDF 格式。',
    },
  },
  foto: {
    name: {
      en: 'Recent 3x4 Formal Photo',
      zh: '近期 3x4 寸证件照',
    },
    desc: {
      en: 'Red background, formal attire, front-facing portrait.',
      zh: '红底正面免冠证件照，着装端正。',
    },
  },
  rapor: {
    name: {
      en: 'Academic Transcripts (Semesters 1 - 5)',
      zh: '第 1 至第 5 学期成绩单扫描件',
    },
    desc: {
      en: 'Combined grade reports for semesters 1–5 in one clear PDF or image file.',
      zh: '将第 1 至第 5 学期成绩单合并为清晰的 PDF 或图片文件。',
    },
  },
  ijazah: {
    name: {
      en: 'Diploma / Graduation Certificate (SKL)',
      zh: '毕业证书 / 毕业证明 (SKL)',
    },
    desc: {
      en: 'Official graduation document legalized by your previous school.',
      zh: '由原学校盖章认证的正式毕业文件。',
    },
  },
  kk: {
    name: {
      en: 'Family Card (KK) Scan',
      zh: '户口本 / 家庭卡 (KK) 扫描件',
    },
    desc: {
      en: 'Used to verify family composition and parent/guardian details.',
      zh: '用于核验家庭成员关系及父母/监护人信息。',
    },
  },
  bebas_buta_warna: {
    name: {
      en: 'Health & Color-Vision Clearance Certificate',
      zh: '健康体检及无色盲证明',
    },
    desc: {
      en: 'Mandatory for health-science applicants from a Clinic, Puskesmas, or Hospital.',
      zh: '医学健康类专业申请者须提供社区卫生中心、诊所或医院出具的健康证明。',
    },
  },
};

const FINANCE_TEMPLATES_TRANS: Record<
  string,
  { title: { en: string; zh: string }; desc: { en: string; zh: string } }
> = {
  'fin-pendaftaran': {
    title: {
      en: 'Admissions Registration & Form Fee',
      zh: '新生报名与申请表工本费',
    },
    desc: {
      en: 'Administrative admission registration fee for STIKES Andalusia.',
      zh: 'STIKES Andalusia 新生入学报名行政管理费用。',
    },
  },
  'fin-kesehatan': {
    title: {
      en: 'Medical Screening & Psychotest Fee',
      zh: '健康体检与心理测评费',
    },
    desc: {
      en: 'Physical checkup, color-blindness test, and psychometric assessment for healthcare candidates.',
      zh: '涵盖医学健康专业学生的体格检查、色觉检测及心理测评费用。',
    },
  },
  'fin-daftar-ulang': {
    title: {
      en: 'Re-Registration, Campus Jacket & Lab Practicum Fee',
      zh: '入学注册、校服及临床实验费',
    },
    desc: {
      en: 'Payable after the candidate is officially declared Accepted.',
      zh: '仅在考生获正式录取通知后缴纳。',
    },
  },
};

const ANNOUNCEMENT_CATEGORY_TRANS: Record<string, { en: string; zh: string }> = {
  Semua: { en: 'All', zh: '全部' },
  Administrasi: { en: 'Administration', zh: '行政事务' },
  'Jadwal Seleksi': { en: 'Selection Schedule', zh: '考核日程' },
  Kelulusan: { en: 'Graduation & Results', zh: '录取结果' },
};

const ANNOUNCEMENT_DEFAULTS_TRANS: Record<
  string,
  { title: { en: string; zh: string }; desc: { en: string; zh: string } }
> = {
  'ann-1': {
    title: {
      en: 'Batch 1 Document Upload & Payment Deadline',
      zh: '第一批申请材料上传与缴费截止通知',
    },
    desc: {
      en: 'Applicants must complete personal biodata, required documents, and registration/health test payments by 30 May 2026.',
      zh: '所有新生申请者须于 2026 年 5 月 30 日前完成个人资料填写、必备材料上传及报名体检费用缴纳。',
    },
  },
  'ann-2': {
    title: {
      en: 'Document Screening & Test Qualification Announcement',
      zh: '材料初审与考试资格公布通知',
    },
    desc: {
      en: 'The committee determines test eligibility after verifying your biodata, required documents, and administrative fees. Only applicants who pass Document Screening qualify for the entrance test and Participant Card.',
      zh: '招生委员会在核验个人资料、必备材料及行政费用后评定考试资格。仅材料初审通过的考生方有资格参加入学测试并打印准考证。',
    },
  },
  'ann-3': {
    title: {
      en: 'Entrance Selection Test & Health Screening Schedule',
      zh: '入学选拔测试与健康体检日程安排',
    },
    desc: {
      en: 'Official Participant Cards (PDF) automatically unlock for applicants qualified to take the test. Please bring your printed card and original ID on the scheduled test date.',
      zh: '获准参加入学测试的考生将自动解锁官方准考证 (PDF) 下载权限。考试当天请携带打印版准考证与身份证原件。',
    },
  },
  'ann-4': {
    title: {
      en: 'STIKES Andalusia Final Admission Results',
      zh: 'STIKES Andalusia 最终录取结果公布',
    },
    desc: {
      en: 'Final admission decisions (Accepted / Not Accepted) determined by the selection committee are published in the Announcements and Progress views.',
      zh: '招生委员会评定的最终录取结果（正式录取 / 未获录取）将在“官方公告”与“申请进度”页面发布。',
    },
  },
  'ann-5': {
    title: {
      en: 'Re-Registration & Campus Jacket Fitting Deadline',
      zh: '新生注册缴费及校服量体截止时间',
    },
    desc: {
      en: 'Accepted candidates are expected to complete re-registration payment in the Finance view before 25 June 2026.',
      zh: '获正式录取的新生请在 2026 年 6 月 25 日前于“财务与缴费”页面完成入学注册缴费。',
    },
  },
};

const SITE_CONFIG_DEFAULTS = {
  officeHours: {
    id: 'Senin–Jumat · 08.00–16.00 WIB',
    en: 'Mon–Fri · 08:00–16:00 WIB',
    zh: '周一至周五 · 08:00–16:00 (WIB)',
  },
  loginHeadline: {
    id: 'Portal Penerimaan Mahasiswa Baru',
    en: 'New Student Admissions Portal',
    zh: '新生入学申请与招生门户',
  },
  loginDescription: {
    id: 'Sistem terpadu pendaftaran mahasiswa baru Sekolah Tinggi Ilmu Kesehatan Andalusia untuk pengelolaan biodata, dokumen persyaratan, administrasi keuangan, dan hasil seleksi.',
    en: 'Integrated admissions system of Andalusia College of Health Sciences for managing applicant biodata, document verification, fee payments, and two-stage selection results.',
    zh: '安达卢西亚健康科学学院 (STIKES Andalusia) 一体化新生招生系统，用于在线管理个人资料、材料审核、费用缴纳及两阶段录取结果查询。',
  },
  heroTagline: {
    id: 'Membina tenaga kesehatan yang profesional, kompeten, dan berjiwa humanis',
    en: 'Nurturing professional, competent, and compassionate healthcare practitioners',
    zh: '培养专业严谨、能力卓越、富有仁爱精神的医疗健康人才',
  },
  heroQuote: {
    id: 'Pendidikan kesehatan hari ini, untuk pengabdian masyarakat yang lebih baik.',
    en: 'Healthcare education today, for dedicated community service tomorrow.',
    zh: '今日悉心培育健康专才，明日真诚服务社会民生。',
  },
  loginFlowTitle: {
    id: 'Alur Pendaftaran Calon Mahasiswa',
    en: 'New Student Admission Steps',
    zh: '新生报名与选拔流程',
  },
  loginScheduleTitle: {
    id: 'Jadwal Penting Gelombang 1',
    en: 'Batch 1 Key Dates',
    zh: '第一批招生重要日程',
  },
  loginDeadlineLabel: {
    id: 'Batas Berkas & Pembayaran',
    en: 'Documents & Payment Deadline',
    zh: '材料上传与缴费截止',
  },
  loginExamLabel: {
    id: 'Ujian CBT (Offline) & Tes Kesehatan',
    en: 'Offline CBT Exam & Health Screening',
    zh: '线下机考 (CBT) 与健康体检',
  },
  loginAnnouncementLabel: {
    id: 'Pengumuman Kelulusan',
    en: 'Final Admission Results',
    zh: '最终录取结果公布',
  },
};

const DEFAULT_FLOW_STEPS_TRANS = {
  id: [
    'Buat akun atau aktivasi akun dengan Nomor Pendaftaran',
    'Isi formulir data diri, pilih prodi & unggah berkas',
    'Lakukan pembayaran & tunggu verifikasi panitia',
    'Lulus Seleksi Berkas · Cetak Kartu Peserta',
    'Ikuti Tes CBT (Offline) di kampus & pantau kelulusan akhir',
  ],
  en: [
    'Create an account or activate using your Registration Number',
    'Complete biodata, select a study program & upload documents',
    'Pay required fees & await committee verification',
    'Pass Document Screening · Print Participant Card',
    'Attend Offline CBT on campus & track final admission results',
  ],
  zh: [
    '注册新账号或使用报名编号激活已有账号',
    '填写个人资料、选择专业并上传申请材料',
    '缴纳相关费用并等待招生委员会审核',
    '材料初审通过 · 打印正式准考证',
    '到校参加线下机考 (CBT) 并查看最终录取结果',
  ],
};

export function translateProdi(value: string, lang: Language): string {
  if (!value || lang === 'id') return value;
  return PRODI_TRANSLATIONS[value]?.[lang] ?? value;
}

export function translateTrack(value: string, lang: Language): string {
  if (!value || lang === 'id') return value;
  return TRACK_TRANSLATIONS[value]?.[lang] ?? value;
}

export function translateGender(value: string, lang: Language): string {
  if (!value || lang === 'id') return value;
  return GENDER_TRANSLATIONS[value]?.[lang] ?? value;
}

export function translateReligion(value: string, lang: Language): string {
  if (!value || lang === 'id') return value;
  return RELIGION_TRANSLATIONS[value]?.[lang] ?? value;
}

export function translateDocumentField(
  id: string,
  field: 'name' | 'desc',
  fallback: string,
  lang: Language
): string {
  if (lang === 'id') return fallback;
  const entry = DOC_TEMPLATES_TRANS[id];
  if (!entry) return fallback;
  return entry[field][lang] ?? fallback;
}

export function translateFinanceField(
  id: string,
  field: 'title' | 'desc',
  fallback: string,
  lang: Language
): string {
  if (lang === 'id') return fallback;
  const entry = FINANCE_TEMPLATES_TRANS[id];
  if (!entry) return fallback;
  return entry[field][lang] ?? fallback;
}

export function translateAnnouncementCategory(
  category: string,
  lang: Language
): string {
  if (!category || lang === 'id') return category;
  return ANNOUNCEMENT_CATEGORY_TRANS[category]?.[lang] ?? category;
}

export function translateAnnouncement(
  item: AnnouncementItem,
  lang: Language
): AnnouncementItem {
  if (lang === 'id') return item;
  const matched = ANNOUNCEMENT_DEFAULTS_TRANS[item.id];
  return {
    ...item,
    category: item.category
      ? translateAnnouncementCategory(item.category, lang)
      : item.category,
    title: matched?.title[lang] ?? item.title,
    description: matched?.desc[lang] ?? item.description,
  };
}

export function translateSiteConfigText(
  key: keyof typeof SITE_CONFIG_DEFAULTS,
  currentValue: string,
  lang: Language
): string {
  if (lang === 'id') return currentValue;
  const def = SITE_CONFIG_DEFAULTS[key];
  if (currentValue.trim() === def.id) {
    return def[lang];
  }
  return currentValue;
}

export function translateLoginFlowSteps(
  steps: string[] | undefined,
  lang: Language
): string[] {
  const source =
    Array.isArray(steps) && steps.length > 0 ? steps : DEFAULT_FLOW_STEPS_TRANS.id;
  if (lang === 'id') return source;
  return source.map((step, idx) => {
    const defId = DEFAULT_FLOW_STEPS_TRANS.id[idx];
    if (defId && step.trim() === defId) {
      return DEFAULT_FLOW_STEPS_TRANS[lang][idx] ?? step;
    }
    return step;
  });
}
