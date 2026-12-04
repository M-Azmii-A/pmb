import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { ApplicantRecord, Language, SiteConfig } from '../types/pmb.ts';
import {
  translateDocumentField,
  translateFinanceField,
  translateGender,
  translateProdi,
  translateReligion,
  translateTrack,
} from '../i18n/domainLabels.ts';
import {
  computeMetrics,
  formatRupiah,
  getApplicantPhotoUrl,
  getFileSelectionLabel,
  getGraduationLabel,
  getOfflineCbtLabel,
} from './metrics.ts';

export function resolvePdfLanguage(lang: Language = 'id'): 'id' | 'en' {
  // jsPDF's built-in Helvetica font only supports Latin characters cleanly
  return lang === 'zh' ? 'en' : lang;
}

export function getPdfCopy(lang: Language = 'id') {
  const pdfLang = resolvePdfLanguage(lang);
  if (pdfLang === 'en') {
    return {
      pdfLang,
      cardSubtitle: (year: string) =>
        `New Student Admissions Committee · Academic Year ${year}`,
      cardTitle: 'PARTICIPANT CARD & ADMISSIONS COMPLETION RECORD',
      printedAt: 'Printed at:',
      regNumber: 'REGISTRATION NO.',
      prodiChoice: 'STUDY PROGRAM',
      gradStatus: 'ADMISSION STATUS',
      photoPlaceholderTop: 'PHOTO',
      photoPlaceholderSize: '3 x 4 cm',
      officialPhotoCaption: 'Official Participant Photo',
      bioHeader: ['Applicant Biodata', 'Details'],
      fullName: 'Full Name',
      nikNisn: 'National ID (NIK) / NISN',
      birthPlaceDate: 'Place & Date of Birth',
      genderReligion: 'Gender / Religion',
      schoolOrigin: 'Previous School (Grad Year)',
      trackLabel: 'Admission Track',
      emailPhone: 'Email / WhatsApp',
      addressLabel: 'Residential Address',
      parentLabel: 'Parent / Guardian',
      progressHeader: ['Completion Requirement', 'Progress', 'Status'],
      aspectBiodata: 'Biodata & Study Program Choice',
      biodataMeta: (filled: number, total: number, pct: number) =>
        `${filled}/${total} required fields (${pct}%)`,
      statusComplete: 'Complete',
      statusIncomplete: 'Incomplete',
      aspectDocs: 'Document Verification',
      docsMeta: (verified: number, total: number) =>
        `${verified}/${total} documents verified`,
      statusVerified: 'Verified',
      aspectFinance: 'Registration & Medical Screening Fees',
      statusPaid: 'Paid',
      statusUnpaid: 'Unpaid',
      aspectFileSel: 'Document Screening Result',
      fileSelDefaultMeta: 'Admissions Committee Review',
      aspectTestEligibility: 'Offline CBT & Final Admission Decision',
      aspectOfflineCbt: 'Offline CBT Examination (On Campus)',
      testQualified: 'Qualified for Test',
      testNotQualified: 'Not Qualified for Test',
      testWaiting: 'Awaiting Committee Decision',
      adminNoteTitle: 'Admissions Committee Note:',
      signAck: 'Approved by,',
      signCommittee: (shortName: string) => `Admissions Committee — ${shortName}`,
      signElectronic:
        'Electronically verified document issued by the Admissions System.',
      cardFilePrefix: 'Participant_Card',
      reportSubtitle: (year: string) =>
        `New Student Applicants Summary · Academic Year ${year}`,
      reportTitle: 'NEW STUDENT APPLICANTS SUMMARY REPORT',
      reportSummaryLine: (
        filterLabel: string,
        total: number,
        accepted: number,
        rejected: number,
        inProgress: number,
        printedAt: string
      ) =>
        `Filter: ${filterLabel} · Total: ${total} Applicants (Accepted: ${accepted}, Not Accepted: ${rejected}, In Progress: ${inProgress}) · Printed: ${printedAt}`,
      reportHead: [
        'Reg. No.',
        'Full Name',
        'Study Program',
        'Data',
        'Docs',
        'Finance',
        'Doc Screening',
        'Final Decision',
      ],
      reportDocsRatio: (verified: number, total: number) =>
        `${verified}/${total} verif.`,
      reportFileName: 'Admissions_Applicants_Summary.pdf',
      singleSubtitle: (shortName: string) =>
        `New Student Applicant Dossier · ${shortName} Admin`,
      singleTitlePrefix: 'APPLICANT RECORD',
      singleMetaLine: (
        prodi: string,
        gradLabel: string,
        printedAt: string
      ) =>
        `Study Program: ${prodi} · Admission Status: ${gradLabel} · Printed: ${printedAt}`,
      singleBioHeader: ['Applicant Biodata', 'Value'],
      singleRegNo: 'Registration Number',
      singlePhone: 'Email / Mobile No.',
      singleAddress: 'Address',
      singleSchool: 'Previous School',
      singleGradPrefix: 'Graduated',
      singleProdi: 'Study Program Choice',
      singleDocsHead: ['Required Document', 'File Name', 'Status'],
      docPending: 'Awaiting Review',
      docUnuploaded: 'Not Uploaded',
      singleFinHead: ['Invoice Item', 'Amount', 'Method & Account', 'Status'],
      finPending: 'Awaiting Verification',
      singleFilePrefix: 'Applicant_Record',
      fallbackStudentFile: 'Applicant',
    };
  }

  return {
    pdfLang,
    cardSubtitle: (year: string) =>
      `Panitia Penerimaan Mahasiswa Baru · Tahun Akademik ${year}`,
    cardTitle: 'KARTU PESERTA & BUKTI KELENGKAPAN PMB',
    printedAt: 'Dicetak pada:',
    regNumber: 'NOMOR PENDAFTARAN',
    prodiChoice: 'PILIHAN PROGRAM STUDI',
    gradStatus: 'STATUS KELULUSAN',
    photoPlaceholderTop: 'PAS FOTO',
    photoPlaceholderSize: '3 x 4 cm',
    officialPhotoCaption: 'Foto Resmi Peserta',
    bioHeader: ['Data Calon Mahasiswa', 'Keterangan'],
    fullName: 'Nama Lengkap',
    nikNisn: 'NIK / NISN',
    birthPlaceDate: 'Tempat, Tanggal Lahir',
    genderReligion: 'Jenis Kelamin / Agama',
    schoolOrigin: 'Asal Sekolah (Lulus)',
    trackLabel: 'Jalur Pendaftaran',
    emailPhone: 'Email / WhatsApp',
    addressLabel: 'Alamat Domisili',
    parentLabel: 'Orang Tua / Wali',
    progressHeader: ['Aspek Kelengkapan', 'Progres', 'Status'],
    aspectBiodata: 'Biodata & Pilihan Program Studi',
    biodataMeta: (filled: number, total: number, pct: number) =>
      `${filled}/${total} kolom wajib (${pct}%)`,
    statusComplete: 'Lengkap',
    statusIncomplete: 'Belum Lengkap',
    aspectDocs: 'Verifikasi Berkas Persyaratan',
    docsMeta: (verified: number, total: number) =>
      `${verified}/${total} berkas terverifikasi`,
    statusVerified: 'Terverifikasi',
    aspectFinance: 'Administrasi Keuangan Pendaftaran & Tes Kesehatan',
    statusPaid: 'Lunas',
    statusUnpaid: 'Belum Lunas',
    aspectFileSel: 'Kelulusan Seleksi Berkas',
    fileSelDefaultMeta: 'Evaluasi Panitia PMB',
    aspectTestEligibility: 'Kelayakan Tes & Kelulusan Akhir',
    aspectOfflineCbt: 'Tes CBT Offline (Di Kampus)',
    testQualified: 'Lolos untuk Mengikuti Tes',
    testNotQualified: 'Tidak Lolos untuk Mengikuti Tes',
    testWaiting: 'Menunggu Penetapan Panitia',
    adminNoteTitle: 'Catatan Panitia PMB:',
    signAck: 'Mengetahui,',
    signCommittee: (shortName: string) => `Panitia PMB ${shortName}`,
    signElectronic: 'Dokumen ini sah secara elektronik dari sistem PMB.',
    cardFilePrefix: 'Kartu_Peserta',
    reportSubtitle: (year: string) =>
      `Rekapitulasi Data Pendaftar Mahasiswa Baru · T.A. ${year}`,
    reportTitle: 'LAPORAN DATA PENDAFTAR MAHASISWA BARU',
    reportSummaryLine: (
      filterLabel: string,
      total: number,
      accepted: number,
      rejected: number,
      inProgress: number,
      printedAt: string
    ) =>
      `Filter: ${filterLabel} · Total: ${total} Pendaftar (Lulus: ${accepted}, Tidak Lulus: ${rejected}, Dalam Proses: ${inProgress}) · Dicetak: ${printedAt}`,
    reportHead: [
      'No. Reg',
      'Nama Lengkap',
      'Program Studi',
      'Data',
      'Berkas',
      'Keuangan',
      'Seleksi Berkas',
      'Kelulusan Akhir',
    ],
    reportDocsRatio: (verified: number, total: number) =>
      `${verified}/${total} verif`,
    reportFileName: 'Rekap_Pendaftar_PMB.pdf',
    singleSubtitle: (shortName: string) =>
      `Arsip Berkas Pendaftar Mahasiswa Baru · Admin ${shortName}`,
    singleTitlePrefix: 'DATA PENDAFTAR',
    singleMetaLine: (prodi: string, gradLabel: string, printedAt: string) =>
      `Program Studi: ${prodi} · Status Kelulusan: ${gradLabel} · Dicetak: ${printedAt}`,
    singleBioHeader: ['Biodata Pendaftar', 'Nilai'],
    singleRegNo: 'Nomor Pendaftaran',
    singlePhone: 'Email / No. HP',
    singleAddress: 'Alamat',
    singleSchool: 'Asal Sekolah',
    singleGradPrefix: 'Lulus',
    singleProdi: 'Pilihan Program Studi',
    singleDocsHead: ['Dokumen Persyaratan', 'Nama File', 'Status'],
    docPending: 'Menunggu Verifikasi',
    docUnuploaded: 'Belum Diunggah',
    singleFinHead: ['Tagihan Keuangan', 'Nominal', 'Metode & Rekening', 'Status'],
    finPending: 'Menunggu Verifikasi',
    singleFilePrefix: 'Data_Pendaftar',
    fallbackStudentFile: 'Siswa',
  };
}

function formatPdfTimestamp(pdfLang: 'id' | 'en'): string {
  const now = new Date();
  const locale = pdfLang === 'id' ? 'id-ID' : 'en-GB';
  const datePart = now.toLocaleDateString(locale, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const timePart = now.toLocaleTimeString(locale, {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  return `${datePart}, ${timePart}`;
}

function drawInstitutionHeader(
  doc: jsPDF,
  title: string,
  subtitle: string,
  logoDataUrl?: string
) {
  const pageWidth = doc.internal.pageSize.getWidth();

  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 30, 'F');

  let textStartX = 14;
  if (logoDataUrl && logoDataUrl.startsWith('data:image/')) {
    try {
      const imgFormat = logoDataUrl.startsWith('data:image/png')
        ? 'PNG'
        : logoDataUrl.startsWith('data:image/webp')
          ? 'WEBP'
          : 'JPEG';
      doc.setFillColor(255, 255, 255);
      doc.roundedRect(14, 5, 20, 20, 2, 2, 'F');
      doc.addImage(logoDataUrl, imgFormat, 15, 6, 18, 18);
      textStartX = 39;
    } catch {
      textStartX = 14;
    }
  }

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(title.toUpperCase(), textStartX, 13);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(203, 213, 225);
  doc.text(subtitle, textStartX, 21);

  doc.setTextColor(15, 23, 42);
}

export function downloadApplicantCardPdf(
  applicant: ApplicantRecord,
  siteConfig: SiteConfig,
  photoDataUrl?: string,
  lang: Language = 'id',
  logoDataUrl?: string
): void {
  const copy = getPdfCopy(lang);
  const { pdfLang } = copy;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const metrics = computeMetrics(applicant);
  const { student } = applicant;
  const prodiDisplay = student.prodi ? translateProdi(student.prodi, pdfLang) : '-';
  const trackDisplay = student.track ? translateTrack(student.track, pdfLang) : '-';
  const genderDisplay = student.gender ? translateGender(student.gender, pdfLang) : '-';
  const religionDisplay = student.religion
    ? translateReligion(student.religion, pdfLang)
    : '-';

  drawInstitutionHeader(
    doc,
    siteConfig.institutionFullName,
    copy.cardSubtitle(siteConfig.academicYear),
    logoDataUrl
  );

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text(copy.cardTitle, 14, 42);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.text(`${copy.printedAt} ${formatPdfTimestamp(pdfLang)}`, 14, 48);

  doc.setDrawColor(226, 232, 240);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(14, 53, 182, 20, 2, 2, 'FD');

  doc.setTextColor(100, 116, 139);
  doc.setFontSize(8.5);
  doc.text(copy.regNumber, 20, 60);
  doc.text(copy.prodiChoice, 85, 60);
  doc.text(copy.gradStatus, 150, 60);

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(applicant.registrationNumber, 20, 67);
  doc.text(prodiDisplay, 85, 67, { maxWidth: 60 });
  doc.text(
    getGraduationLabel(applicant.graduationStatus, pdfLang).toUpperCase(),
    150,
    67
  );

  const photoUrl = photoDataUrl || getApplicantPhotoUrl(applicant);
  const photoBoxX = 162;
  const photoBoxY = 80;
  const photoBoxW = 34;
  const photoBoxH = 45;

  // Draw Pas Foto 3x4 frame beside biodata table
  doc.setDrawColor(203, 213, 225);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(photoBoxX, photoBoxY, photoBoxW, photoBoxH, 2, 2, 'FD');

  let photoDrawn = false;
  if (photoUrl && photoUrl.startsWith('data:image/')) {
    try {
      const imgFormat = photoUrl.startsWith('data:image/png')
        ? 'PNG'
        : photoUrl.startsWith('data:image/webp')
          ? 'WEBP'
          : 'JPEG';
      doc.addImage(
        photoUrl,
        imgFormat,
        photoBoxX + 1,
        photoBoxY + 1,
        photoBoxW - 2,
        photoBoxH - 2
      );
      photoDrawn = true;
    } catch {
      photoDrawn = false;
    }
  }

  if (!photoDrawn) {
    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text(copy.photoPlaceholderTop, photoBoxX + photoBoxW / 2, photoBoxY + 20, {
      align: 'center',
    });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text(copy.photoPlaceholderSize, photoBoxX + photoBoxW / 2, photoBoxY + 26, {
      align: 'center',
    });
  }

  doc.setTextColor(100, 116, 139);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.text(
    copy.officialPhotoCaption,
    photoBoxX + photoBoxW / 2,
    photoBoxY + photoBoxH + 4.5,
    {
      align: 'center',
    }
  );

  autoTable(doc, {
    startY: 80,
    margin: { left: 14, right: 54 },
    theme: 'grid',
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 9.5,
    },
    styles: {
      fontSize: 8.8,
      cellPadding: 3,
      textColor: [15, 23, 42],
      lineColor: [226, 232, 240],
    },
    head: [copy.bioHeader],
    body: [
      [copy.fullName, student.fullName || '-'],
      [copy.nikNisn, `${student.nik || '-'} / ${student.nisn || '-'}`],
      [
        copy.birthPlaceDate,
        `${student.birthPlace || '-'}, ${student.birthDate || '-'}`,
      ],
      [copy.genderReligion, `${genderDisplay} / ${religionDisplay}`],
      [copy.schoolOrigin, `${student.schoolName || '-'} (${student.gradYear || '-'})`],
      [copy.trackLabel, trackDisplay],
      [copy.emailPhone, `${student.email || '-'} / ${student.phone || '-'}`],
      [copy.addressLabel, `${student.address || '-'}, ${student.city || '-'}`],
      [
        copy.parentLabel,
        `${student.parentName || '-'} (${student.parentPhone || '-'})`,
      ],
    ],
  });

  const tableEndY =
    (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable
      ?.finalY ?? 170;
  const afterBioY = Math.max(tableEndY, photoBoxY + photoBoxH + 8);

  autoTable(doc, {
    startY: afterBioY + 8,
    theme: 'grid',
    headStyles: {
      fillColor: [30, 41, 59],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 9,
    },
    styles: {
      fontSize: 8.8,
      cellPadding: 3,
      textColor: [15, 23, 42],
      lineColor: [226, 232, 240],
    },
    head: [copy.progressHeader],
    body: [
      [
        copy.aspectBiodata,
        copy.biodataMeta(metrics.filledFields, metrics.totalFields, metrics.dataPct),
        metrics.isDataComplete ? copy.statusComplete : copy.statusIncomplete,
      ],
      [
        copy.aspectDocs,
        copy.docsMeta(metrics.verifiedDocs, metrics.totalDocs),
        metrics.isDocsVerified ? copy.statusVerified : copy.statusIncomplete,
      ],
      [
        copy.aspectFinance,
        `${formatRupiah(metrics.paidRequiredAmount)} / ${formatRupiah(metrics.totalRequiredAmount)}`,
        metrics.isFinanceCleared ? copy.statusPaid : copy.statusUnpaid,
      ],
      [
        copy.aspectFileSel,
        applicant.fileSelectionUpdatedAt || copy.fileSelDefaultMeta,
        getFileSelectionLabel(applicant.fileSelectionStatus, pdfLang),
      ],
      [
        copy.aspectOfflineCbt,
        siteConfig.examDate,
        getOfflineCbtLabel(applicant.offlineCbtStatus, pdfLang),
      ],
      [
        copy.aspectTestEligibility,
        applicant.fileSelectionStatus === 'lulus_berkas'
          ? copy.testQualified
          : applicant.fileSelectionStatus === 'tidak_lulus_berkas'
            ? copy.testNotQualified
            : copy.testWaiting,
        getGraduationLabel(applicant.graduationStatus, pdfLang),
      ],
    ],
  });

  const afterStatusY =
    (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable
      ?.finalY ?? 230;

  if (applicant.adminNote) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text(copy.adminNoteTitle, 14, afterStatusY + 10);
    doc.setFont('helvetica', 'normal');
    doc.text(applicant.adminNote, 14, afterStatusY + 15, { maxWidth: 182 });
  }

  const signY = Math.min(afterStatusY + 28, 265);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(copy.signAck, 140, signY);
  doc.setFont('helvetica', 'bold');
  doc.text(copy.signCommittee(siteConfig.institutionShortName), 140, signY + 5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(copy.signElectronic, 140, signY + 20);

  doc.save(`${copy.cardFilePrefix}_${applicant.registrationNumber}.pdf`);
}

export function downloadAdminApplicantsReportPdf(
  applicants: ApplicantRecord[],
  filterLabel: string,
  siteConfig: SiteConfig,
  lang: Language = 'id',
  logoDataUrl?: string
): void {
  const copy = getPdfCopy(lang);
  const { pdfLang } = copy;
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });

  drawInstitutionHeader(
    doc,
    siteConfig.institutionFullName,
    copy.reportSubtitle(siteConfig.academicYear),
    logoDataUrl
  );

  const lulusCount = applicants.filter((a) => a.graduationStatus === 'lulus').length;
  const tidakLulusCount = applicants.filter(
    (a) => a.graduationStatus === 'tidak_lulus'
  ).length;
  const prosesCount = applicants.filter(
    (a) => a.graduationStatus === 'dalam_proses'
  ).length;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(copy.reportTitle, 14, 41);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text(
    copy.reportSummaryLine(
      filterLabel,
      applicants.length,
      lulusCount,
      tidakLulusCount,
      prosesCount,
      formatPdfTimestamp(pdfLang)
    ),
    14,
    47
  );

  autoTable(doc, {
    startY: 53,
    theme: 'grid',
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8.5,
    },
    styles: {
      fontSize: 8.2,
      cellPadding: 2.8,
      textColor: [15, 23, 42],
      lineColor: [226, 232, 240],
    },
    head: [copy.reportHead],
    body: applicants.map((app) => {
      const m = computeMetrics(app);
      return [
        app.registrationNumber,
        app.student.fullName || '-',
        app.student.prodi ? translateProdi(app.student.prodi, pdfLang) : '-',
        `${m.dataPct}%`,
        copy.reportDocsRatio(m.verifiedDocs, m.totalDocs),
        m.isFinanceCleared ? copy.statusPaid : copy.statusUnpaid,
        getFileSelectionLabel(app.fileSelectionStatus, pdfLang),
        getGraduationLabel(app.graduationStatus, pdfLang),
      ];
    }),
  });

  doc.save(copy.reportFileName);
}

export function downloadAdminSingleApplicantPdf(
  applicant: ApplicantRecord,
  siteConfig: SiteConfig,
  lang: Language = 'id',
  logoDataUrl?: string
): void {
  const copy = getPdfCopy(lang);
  const { pdfLang } = copy;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const { student } = applicant;
  const prodiDisplay = student.prodi ? translateProdi(student.prodi, pdfLang) : '-';
  const trackDisplay = student.track ? translateTrack(student.track, pdfLang) : '-';
  const genderDisplay = student.gender ? translateGender(student.gender, pdfLang) : '-';
  const religionDisplay = student.religion
    ? translateReligion(student.religion, pdfLang)
    : '-';

  drawInstitutionHeader(
    doc,
    siteConfig.institutionFullName,
    copy.singleSubtitle(siteConfig.institutionShortName),
    logoDataUrl
  );

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12.5);
  doc.text(
    `${copy.singleTitlePrefix}: ${student.fullName.toUpperCase()} (${applicant.registrationNumber})`,
    14,
    41
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text(
    copy.singleMetaLine(
      prodiDisplay,
      getGraduationLabel(applicant.graduationStatus, pdfLang),
      formatPdfTimestamp(pdfLang)
    ),
    14,
    47
  );

  autoTable(doc, {
    startY: 53,
    theme: 'grid',
    headStyles: { fillColor: [15, 23, 42], fontSize: 9 },
    styles: { fontSize: 8.5, cellPadding: 2.8, lineColor: [226, 232, 240] },
    head: [copy.singleBioHeader],
    body: [
      [copy.singleRegNo, applicant.registrationNumber],
      [copy.fullName, student.fullName || '-'],
      [copy.nikNisn, `${student.nik || '-'} / ${student.nisn || '-'}`],
      [
        copy.birthPlaceDate,
        `${student.birthPlace || '-'}, ${student.birthDate || '-'}`,
      ],
      [copy.genderReligion, `${genderDisplay} / ${religionDisplay}`],
      [copy.singlePhone, `${student.email || '-'} / ${student.phone || '-'}`],
      [copy.singleAddress, `${student.address || '-'}, ${student.city || '-'}`],
      [
        copy.singleSchool,
        `${student.schoolName || '-'} (${copy.singleGradPrefix} ${student.gradYear || '-'})`,
      ],
      [copy.singleProdi, prodiDisplay],
      [copy.trackLabel, trackDisplay],
      [
        copy.parentLabel,
        `${student.parentName || '-'} (${student.parentPhone || '-'})`,
      ],
    ],
  });

  const afterBioY =
    (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable
      ?.finalY ?? 140;

  autoTable(doc, {
    startY: afterBioY + 7,
    theme: 'grid',
    headStyles: { fillColor: [30, 41, 59], fontSize: 8.8 },
    styles: { fontSize: 8.2, cellPadding: 2.6, lineColor: [226, 232, 240] },
    head: [copy.singleDocsHead],
    body: applicant.documents.map((d) => [
      translateDocumentField(d.id, 'name', d.name, pdfLang),
      d.fileName || '-',
      d.status === 'verified'
        ? copy.statusVerified
        : d.status === 'pending'
          ? copy.docPending
          : copy.docUnuploaded,
    ]),
  });

  const afterDocsY =
    (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable
      ?.finalY ?? 200;

  autoTable(doc, {
    startY: afterDocsY + 7,
    theme: 'grid',
    headStyles: { fillColor: [30, 41, 59], fontSize: 8.8 },
    styles: { fontSize: 8.2, cellPadding: 2.6, lineColor: [226, 232, 240] },
    head: [copy.singleFinHead],
    body: applicant.finances.map((f) => [
      translateFinanceField(f.id, 'title', f.title, pdfLang),
      formatRupiah(f.amount),
      f.senderAccount
        ? `${f.paymentMethod || '-'} (${f.senderAccount})`
        : f.paymentMethod || '-',
      f.status === 'paid'
        ? copy.statusPaid
        : f.status === 'pending'
          ? copy.finPending
          : copy.statusUnpaid,
    ]),
  });

  doc.save(
    `${copy.singleFilePrefix}_${applicant.registrationNumber}_${(student.fullName || copy.fallbackStudentFile).replace(/\s+/g, '_')}.pdf`
  );
}
