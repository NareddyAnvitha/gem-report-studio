import { useEffect, useRef, useState } from 'react';
import { Download, History, RefreshCw, Trash2, Upload } from 'lucide-react';
import { CertificateBackPreview } from './components/CertificateBackPreview';
import { CertificatePreview } from './components/CertificatePreview';
import { DailyDashboardBar } from './components/DailyDashboardBar';
import { HistoryDrawer } from './components/HistoryDrawer';
import { TypographyControls } from './components/TypographyControls';
import {
  fetchSyncState,
  getDefaultServerUrl,
  reserveAndSaveReport,
  saveBrandingSettings,
  setServerUrl,
  StoredReport,
} from './db/reportDb';
import { CATEGORY_META, DailyCounts, ReportCategory, ReportDraft } from './types/report';
import { formatCertNumber, getTodayDisplayDate } from './utils/dateAndId';
import { exportCertificateToPdf } from './utils/pdfExport';

const INITIAL_DATE = getTodayDisplayDate();

type ImageSlot = 'specimen' | 'cutting1' | 'cutting2' | 'hologram';

export function App() {
  const specimenInputRef = useRef<HTMLInputElement | null>(null);
  const cutting1InputRef = useRef<HTMLInputElement | null>(null);
  const cutting2InputRef = useRef<HTMLInputElement | null>(null);
  const hologramInputRef = useRef<HTMLInputElement | null>(null);

  const [manualCertOverride, setManualCertOverride] = useState(false);

  const [isExporting, setIsExporting] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [recentReports, setRecentReports] = useState<StoredReport[]>([]);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [syncMode, setSyncMode] = useState<'shared' | 'local'>('local');
  const [serverUrlInput, setServerUrlInput] = useState<string>(() => getDefaultServerUrl());

  const [counts, setCounts] = useState<DailyCounts>({
    total: 0,
    diamond: 0,
    gemstone: 0,
    jewelry: 0,
  });

  const [sequenceByCategory, setSequenceByCategory] = useState<Record<ReportCategory, number>>({
    diamond: 1,
    gemstone: 1,
    jewelry: 1,
  });

  const [draft, setDraft] = useState<ReportDraft>({
    category: 'diamond',
    certificationNumber: formatCertNumber('diamond', 1),
    date: INITIAL_DATE,
    // Branding placeholders
    labName: '',
    labEstd: '',
    labPhone: '',
    footerLine1: '',
    footerLine2: '',
    // Shared fields
    specimenIdentification: CATEGORY_META.diamond.defaultIdentification,
    caratWt: '',
    cut: '',
    dims: '',
    fluorescence: '',
    comments: '',
    gemologist: '',
    // Diamond & Jewelry fields
    clarity: '',
    colour: '',
    symryFinish: '',
    // Diamond Cut sub-fields
    avTable: '',
    avPav: '',
    avCrown: '',
    avGirdle: '',
    // Gemstone fields
    shape: '',
    transparency: '',
    color: '',
    // Images
    imageUrl: null,
    imageName: null,
    hologramUrl: null,
    cuttingImage1Url: null,
    cuttingImage1Name: null,
    cuttingImage2Url: null,
    cuttingImage2Name: null,
    // Typography
    headerStyle: {
      fontFamily: '"Inter", system-ui, sans-serif',
      fontSize: 15,
      bold: true,
      italic: false,
      align: 'center',
    },
    identificationStyle: {
      fontFamily: '"Inter", system-ui, sans-serif',
      fontSize: 15,
      bold: true,
      italic: false,
      align: 'left',
    },
  });

  // Load persisted counts, sequence numbers, branding, and history on startup + poll every 5s
  useEffect(() => {
    let active = true;

    async function syncFromStore(isInitial: boolean) {
      try {
        const state = await fetchSyncState(INITIAL_DATE, serverUrlInput);
        if (!active) return;

        setSyncMode(state.mode);
        setCounts(state.counts);
        setSequenceByCategory(state.nextSequences);
        setRecentReports(state.recentReports);

        setDraft((prev) => ({
          ...prev,
          ...(!manualCertOverride
            ? { certificationNumber: formatCertNumber(prev.category, state.nextSequences[prev.category]) }
            : {}),
          ...(isInitial && state.branding
            ? {
                labName: state.branding.labName,
                labEstd: state.branding.labEstd,
                labPhone: state.branding.labPhone,
                footerLine1: state.branding.footerLine1,
                footerLine2: state.branding.footerLine2,
                hologramUrl: state.branding.hologramUrl ?? null,
                headerStyle: state.branding.headerStyle,
                identificationStyle: state.branding.identificationStyle,
              }
            : {}),
        }));
      } catch (err) {
        console.error('Failed to sync state:', err);
      }
    }

    syncFromStore(true);
    const interval = window.setInterval(() => syncFromStore(false), 5000);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [serverUrlInput, manualCertOverride]);

  // Persist branding & typography preferences whenever they change
  useEffect(() => {
    const timer = window.setTimeout(() => {
      saveBrandingSettings(
        {
          labName: draft.labName,
          labEstd: draft.labEstd,
          labPhone: draft.labPhone,
          footerLine1: draft.footerLine1,
          footerLine2: draft.footerLine2,
          hologramUrl: draft.hologramUrl,
          headerStyle: draft.headerStyle,
          identificationStyle: draft.identificationStyle,
        },
        serverUrlInput,
      ).catch((err) => console.error('Failed to save branding:', err));
    }, 300);

    return () => window.clearTimeout(timer);
  }, [
    draft.labName,
    draft.labEstd,
    draft.labPhone,
    draft.footerLine1,
    draft.footerLine2,
    draft.hologramUrl,
    draft.headerStyle,
    draft.identificationStyle,
    serverUrlInput,
  ]);

  const handleCategoryChange = (category: ReportCategory) => {
    const nextSeq = sequenceByCategory[category];
    setDraft((prev) => ({
      ...prev,
      category,
      certificationNumber: formatCertNumber(category, nextSeq),
      specimenIdentification: CATEGORY_META[category].defaultIdentification,
    }));
  };

  const handleImageSelect = (slot: ImageSlot, file: File | undefined) => {
    if (!file) return;
    if (!['image/jpeg', 'image/jpg', 'image/png'].includes(file.type)) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const dataUrl = reader.result;
      setDraft((prev) => {
        if (slot === 'specimen') {
          return { ...prev, imageUrl: dataUrl, imageName: file.name };
        }
        if (slot === 'cutting1') {
          return { ...prev, cuttingImage1Url: dataUrl, cuttingImage1Name: file.name };
        }
        if (slot === 'hologram') {
          return { ...prev, hologramUrl: dataUrl };
        }
        return { ...prev, cuttingImage2Url: dataUrl, cuttingImage2Name: file.name };
      });
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = (slot: ImageSlot) => {
    if (slot === 'specimen') {
      if (specimenInputRef.current) specimenInputRef.current.value = '';
      setDraft((prev) => ({ ...prev, imageUrl: null, imageName: null }));
    } else if (slot === 'cutting1') {
      if (cutting1InputRef.current) cutting1InputRef.current.value = '';
      setDraft((prev) => ({ ...prev, cuttingImage1Url: null, cuttingImage1Name: null }));
    } else if (slot === 'hologram') {
      if (hologramInputRef.current) hologramInputRef.current.value = '';
      setDraft((prev) => ({ ...prev, hologramUrl: null }));
    } else {
      if (cutting2InputRef.current) cutting2InputRef.current.value = '';
      setDraft((prev) => ({ ...prev, cuttingImage2Url: null, cuttingImage2Name: null }));
    }
  };

  const handleDownloadPdf = async () => {
    const frontEl = document.getElementById('certificate-print-front');
    const backEl = document.getElementById('certificate-print-back');
    if (!frontEl || isExporting) return;

    setIsExporting(true);
    setStatusMessage(null);
    try {
      // Atomically reserve unique certificate number from shared server (or local DB)
      const result = await reserveAndSaveReport(draft, manualCertOverride, serverUrlInput);
      const assignedCertNo = result.savedCertNumber;

      // Update preview with the exact reserved number before rendering PDF
      setDraft((prev) => ({
        ...prev,
        certificationNumber: assignedCertNo,
      }));
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      );

      await exportCertificateToPdf(frontEl, backEl, assignedCertNo);

      setSyncMode(result.mode);
      setCounts(result.counts);
      setSequenceByCategory(result.nextSequences);
      setRecentReports(result.recentReports);

      setManualCertOverride(false);
      setDraft((prev) => ({
        ...prev,
        certificationNumber: formatCertNumber(
          prev.category,
          result.nextSequences[prev.category],
        ),
      }));
      setStatusMessage(`Saved ${assignedCertNo}.pdf`);
    } catch (err) {
      console.error('PDF export failed:', err);
      setStatusMessage(
        err instanceof Error ? err.message : 'PDF export failed. Please try again.',
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handleLoadReport = (record: StoredReport) => {
    setDraft(record.draft);
    setStatusMessage(`Loaded ${record.certificationNumber} from history`);
  };

  const isGemstone = draft.category === 'gemstone';
  const isDiamond = draft.category === 'diamond';

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <DailyDashboardBar counts={counts} todayDate={INITIAL_DATE} />

      <main className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
        {/* Left Panel: Predefined Editable Certificate Form */}
        <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5">
          {/* Category Selection */}
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500">
              1. Report Category
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(CATEGORY_META) as ReportCategory[]).map((cat) => {
                const active = draft.category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleCategoryChange(cat)}
                    className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                      active
                        ? 'border-emerald-700 bg-emerald-700 text-white shadow-sm'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {CATEGORY_META[cat].shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Specimen Image Upload & Preview */}
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500">
              2. Specimen Image (JPG, JPEG, PNG)
            </label>
            <input
              ref={specimenInputRef}
              type="file"
              accept=".jpg,.jpeg,.png,image/jpeg,image/png"
              className="hidden"
              onChange={(e) => handleImageSelect('specimen', e.target.files?.[0])}
            />

            {!draft.imageUrl ? (
              <button
                type="button"
                onClick={() => specimenInputRef.current?.click()}
                className="flex w-full flex-col items-center justify-center gap-1.5 rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-4 text-slate-500 transition hover:border-emerald-500 hover:bg-emerald-50/40 hover:text-emerald-700"
              >
                <Upload className="h-5 w-5" />
                <span className="text-xs font-medium">Upload specimen image</span>
                <span className="text-[11px] text-slate-400">
                  Original resolution preserved for PDF
                </span>
              </button>
            ) : (
              <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 p-2.5">
                <div className="flex min-w-0 items-center gap-3">
                  <img
                    src={draft.imageUrl}
                    alt="Thumbnail"
                    className="h-12 w-12 rounded border border-slate-200 bg-white object-contain"
                  />
                  <div className="min-w-0">
                    <div className="truncate text-xs font-medium text-slate-800">
                      {draft.imageName}
                    </div>
                    <div className="text-[11px] text-emerald-700">Ready for certificate</div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => specimenInputRef.current?.click()}
                    className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Replace
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveImage('specimen')}
                    className="inline-flex items-center gap-1 rounded border border-red-200 bg-white px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
              </div>
            )}

            {/* Diamond Cutting Diagrams Upload (2 slots) */}
            {isDiamond && (
              <div className="mt-3 space-y-2">
                <label className="block text-xs font-medium text-slate-700">
                  Cutting Diagrams (Upload 2 images)
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <input
                      ref={cutting1InputRef}
                      type="file"
                      accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                      className="hidden"
                      onChange={(e) => handleImageSelect('cutting1', e.target.files?.[0])}
                    />
                    {!draft.cuttingImage1Url ? (
                      <button
                        type="button"
                        onClick={() => cutting1InputRef.current?.click()}
                        className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-600 hover:border-emerald-500 hover:text-emerald-700"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        Cutting Image 1
                      </button>
                    ) : (
                      <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 p-1.5">
                        <img
                          src={draft.cuttingImage1Url}
                          alt="Cutting 1"
                          className="h-9 w-9 rounded bg-white object-contain"
                        />
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => cutting1InputRef.current?.click()}
                            title="Replace Cutting 1"
                            className="rounded border border-slate-200 bg-white p-1 text-slate-600 hover:bg-slate-100"
                          >
                            <RefreshCw className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveImage('cutting1')}
                            title="Remove Cutting 1"
                            className="rounded border border-red-200 bg-white p-1 text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  <div>
                    <input
                      ref={cutting2InputRef}
                      type="file"
                      accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                      className="hidden"
                      onChange={(e) => handleImageSelect('cutting2', e.target.files?.[0])}
                    />
                    {!draft.cuttingImage2Url ? (
                      <button
                        type="button"
                        onClick={() => cutting2InputRef.current?.click()}
                        className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-600 hover:border-emerald-500 hover:text-emerald-700"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        Cutting Image 2
                      </button>
                    ) : (
                      <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 p-1.5">
                        <img
                          src={draft.cuttingImage2Url}
                          alt="Cutting 2"
                          className="h-9 w-9 rounded bg-white object-contain"
                        />
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => cutting2InputRef.current?.click()}
                            title="Replace Cutting 2"
                            className="rounded border border-slate-200 bg-white p-1 text-slate-600 hover:bg-slate-100"
                          >
                            <RefreshCw className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveImage('cutting2')}
                            title="Remove Cutting 2"
                            className="rounded border border-red-200 bg-white p-1 text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Auto-generated No & Date */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="block text-xs font-medium text-slate-700">
                  No: ({manualCertOverride ? 'Manual' : 'Auto'})
                </label>
                <button
                  type="button"
                  onClick={() => {
                    const nextManual = !manualCertOverride;
                    setManualCertOverride(nextManual);
                    if (!nextManual) {
                      setDraft((prev) => ({
                        ...prev,
                        certificationNumber: formatCertNumber(
                          prev.category,
                          sequenceByCategory[prev.category],
                        ),
                      }));
                    }
                  }}
                  className="text-[11px] font-medium text-emerald-700 hover:underline"
                >
                  {manualCertOverride ? 'Use Auto' : 'Edit'}
                </button>
              </div>
              <input
                type="text"
                value={draft.certificationNumber}
                readOnly={!manualCertOverride}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, certificationNumber: e.target.value }))
                }
                className={`font-cert-mono w-full rounded-lg border px-3 py-2 text-xs font-semibold ${
                  manualCertOverride
                    ? 'border-emerald-500 bg-white text-slate-900 focus:outline-none'
                    : 'border-slate-200 bg-slate-50 text-emerald-800'
                }`}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Dt.: (Auto-generated)
              </label>
              <input
                type="text"
                value={draft.date}
                readOnly
                className="font-cert-mono w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700"
              />
            </div>
          </div>

          {/* Predefined Certificate Fields */}
          <div className="space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              3. {CATEGORY_META[draft.category].shortLabel} Specifications (Predefined Labels)
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Identification ({isGemstone ? 'e.g. Natural Turquoise' : 'e.g. NATURAL DIAMOND'})
              </label>
              <input
                type="text"
                value={draft.specimenIdentification}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, specimenIdentification: e.target.value }))
                }
                placeholder={CATEGORY_META[draft.category].defaultIdentification}
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-emerald-600 focus:outline-none"
              />
              <TypographyControls
                label="Identification"
                value={draft.identificationStyle}
                onChange={(identificationStyle) =>
                  setDraft((prev) => ({ ...prev, identificationStyle }))
                }
              />
            </div>

            {isGemstone ? (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">Shape:</label>
                  <input
                    type="text"
                    value={draft.shape}
                    onChange={(e) => setDraft((prev) => ({ ...prev, shape: e.target.value }))}
                    placeholder="e.g. Oval"
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">Cut:</label>
                  <input
                    type="text"
                    value={draft.cut}
                    onChange={(e) => setDraft((prev) => ({ ...prev, cut: e.target.value }))}
                    placeholder="e.g. Cabochon"
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">Carat Wt:</label>
                  <input
                    type="text"
                    value={draft.caratWt}
                    onChange={(e) => setDraft((prev) => ({ ...prev, caratWt: e.target.value }))}
                    placeholder="e.g. 11.76 ct"
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">Dim&apos;s:</label>
                  <input
                    type="text"
                    value={draft.dims}
                    onChange={(e) => setDraft((prev) => ({ ...prev, dims: e.target.value }))}
                    placeholder="e.g. 16.80 x 14.07 x 8.14 mm"
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Transparency:
                  </label>
                  <input
                    type="text"
                    value={draft.transparency}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, transparency: e.target.value }))
                    }
                    placeholder="e.g. Opaque"
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">Color:</label>
                  <input
                    type="text"
                    value={draft.color}
                    onChange={(e) => setDraft((prev) => ({ ...prev, color: e.target.value }))}
                    placeholder="e.g. Blue"
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
              </div>
            ) : isDiamond ? (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">Carat Wt:</label>
                  <input
                    type="text"
                    value={draft.caratWt}
                    onChange={(e) => setDraft((prev) => ({ ...prev, caratWt: e.target.value }))}
                    placeholder="e.g. 10.10 Cts"
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">Clarity:</label>
                  <input
                    type="text"
                    value={draft.clarity}
                    onChange={(e) => setDraft((prev) => ({ ...prev, clarity: e.target.value }))}
                    placeholder="e.g. S i 2"
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">Colour:</label>
                  <input
                    type="text"
                    value={draft.colour}
                    onChange={(e) => setDraft((prev) => ({ ...prev, colour: e.target.value }))}
                    placeholder="e.g. N -"
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    AV-Table%:
                  </label>
                  <input
                    type="text"
                    value={draft.avTable}
                    onChange={(e) => setDraft((prev) => ({ ...prev, avTable: e.target.value }))}
                    placeholder="e.g. 63"
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">AV-Pav%:</label>
                  <input
                    type="text"
                    value={draft.avPav}
                    onChange={(e) => setDraft((prev) => ({ ...prev, avPav: e.target.value }))}
                    placeholder="e.g. 44 1/2"
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    AV-Crown:
                  </label>
                  <input
                    type="text"
                    value={draft.avCrown}
                    onChange={(e) => setDraft((prev) => ({ ...prev, avCrown: e.target.value }))}
                    placeholder="e.g. 32"
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    AV-Girdle:
                  </label>
                  <input
                    type="text"
                    value={draft.avGirdle}
                    onChange={(e) => setDraft((prev) => ({ ...prev, avGirdle: e.target.value }))}
                    placeholder="e.g. Medium"
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Sym&apos;ry/Finish:
                  </label>
                  <input
                    type="text"
                    value={draft.symryFinish}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, symryFinish: e.target.value }))
                    }
                    placeholder="e.g. Very Good"
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div className="col-span-2">
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Dim&apos;s(mm):
                  </label>
                  <input
                    type="text"
                    value={draft.dims}
                    onChange={(e) => setDraft((prev) => ({ ...prev, dims: e.target.value }))}
                    placeholder="e.g. 14.06 x 8.44 mm"
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">Carat Wt:</label>
                  <input
                    type="text"
                    value={draft.caratWt}
                    onChange={(e) => setDraft((prev) => ({ ...prev, caratWt: e.target.value }))}
                    placeholder="e.g. 17.88cts"
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">Clarity:</label>
                  <input
                    type="text"
                    value={draft.clarity}
                    onChange={(e) => setDraft((prev) => ({ ...prev, clarity: e.target.value }))}
                    placeholder="e.g. VVS"
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">Colour:</label>
                  <input
                    type="text"
                    value={draft.colour}
                    onChange={(e) => setDraft((prev) => ({ ...prev, colour: e.target.value }))}
                    placeholder="e.g. E-F"
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">Cut:</label>
                  <input
                    type="text"
                    value={draft.cut}
                    onChange={(e) => setDraft((prev) => ({ ...prev, cut: e.target.value }))}
                    placeholder="Optional cut grade"
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Sym&apos;ry/Finish:
                  </label>
                  <input
                    type="text"
                    value={draft.symryFinish}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, symryFinish: e.target.value }))
                    }
                    placeholder="e.g. Excellent - Very Good"
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Dim&apos;s:
                  </label>
                  <input
                    type="text"
                    value={draft.dims}
                    onChange={(e) => setDraft((prev) => ({ ...prev, dims: e.target.value }))}
                    placeholder="e.g. Varying"
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Fluorescence:
              </label>
              <input
                type="text"
                value={draft.fluorescence}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, fluorescence: e.target.value }))
                }
                placeholder={isGemstone || isDiamond ? 'e.g. None' : 'e.g. Moderate - None'}
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Comments:</label>
              <textarea
                rows={2}
                value={draft.comments}
                onChange={(e) => setDraft((prev) => ({ ...prev, comments: e.target.value }))}
                placeholder={
                  isGemstone || isDiamond
                    ? 'e.g. 1 Pc Loose .'
                    : 'e.g. mounted in a necklace .Gwt:10.500gms'
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
              />
            </div>
          </div>

          {/* Collapsible / Auto-Saved Branding Slots (Header & Footer) */}
          <details className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <summary className="cursor-pointer text-xs font-semibold uppercase tracking-wider text-slate-600">
              4. Header &amp; Footer Branding (Auto-Saved)
            </summary>
            <div className="mt-3 space-y-2.5">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Top Header Title
                </label>
                <input
                  type="text"
                  value={draft.labName}
                  onChange={(e) => setDraft((prev) => ({ ...prev, labName: e.target.value }))}
                  placeholder="Leave blank or enter lab name"
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-emerald-600 focus:outline-none"
                />
                <TypographyControls
                  label="Header"
                  value={draft.headerStyle}
                  onChange={(headerStyle) => setDraft((prev) => ({ ...prev, headerStyle }))}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={draft.labEstd}
                  onChange={(e) => setDraft((prev) => ({ ...prev, labEstd: e.target.value }))}
                  placeholder="Left sub-label (e.g. ESTD: 1978)"
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-emerald-600 focus:outline-none"
                />
                <input
                  type="text"
                  value={draft.labPhone}
                  onChange={(e) => setDraft((prev) => ({ ...prev, labPhone: e.target.value }))}
                  placeholder="Right sub-label (e.g. Ph: ...)"
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-emerald-600 focus:outline-none"
                />
              </div>
              <input
                type="text"
                value={draft.footerLine1}
                onChange={(e) => setDraft((prev) => ({ ...prev, footerLine1: e.target.value }))}
                placeholder="Footer address line"
                className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-emerald-600 focus:outline-none"
              />
              <input
                type="text"
                value={draft.footerLine2}
                onChange={(e) => setDraft((prev) => ({ ...prev, footerLine2: e.target.value }))}
                placeholder="Footer contact / web / email line"
                className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-emerald-600 focus:outline-none"
              />

              {/* Custom Hologram / Security Seal Upload */}
              <div className="pt-1">
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Security Hologram Image (Optional)
                </label>
                <input
                  ref={hologramInputRef}
                  type="file"
                  accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                  className="hidden"
                  onChange={(e) => handleImageSelect('hologram', e.target.files?.[0])}
                />
                {!draft.hologramUrl ? (
                  <button
                    type="button"
                    onClick={() => hologramInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded border border-dashed border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:border-emerald-500 hover:text-emerald-700"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    Upload Hologram PNG/JPG
                  </button>
                ) : (
                  <div className="flex items-center justify-between rounded border border-slate-200 bg-white p-2">
                    <div className="flex items-center gap-2">
                      <img
                        src={draft.hologramUrl}
                        alt="Hologram preview"
                        className="h-8 w-8 rounded object-contain"
                      />
                      <span className="text-xs text-slate-600">Hologram saved</span>
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => hologramInputRef.current?.click()}
                        className="rounded border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
                      >
                        Replace
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveImage('hologram')}
                        className="rounded border border-red-200 px-2 py-1 text-[11px] font-medium text-red-600 hover:bg-red-50"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                )}
              </div>
              {/* Shared Multi-User Server URL */}
              <div className="border-t border-slate-200 pt-2.5">
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Shared Server URL (for Multi-User Sync)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={serverUrlInput}
                    onChange={(e) => {
                      const val = e.target.value;
                      setServerUrlInput(val);
                      setServerUrl(val);
                    }}
                    placeholder="http://localhost:3001"
                    className="font-cert-mono w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <p className="mt-1 text-[11px] text-slate-500">
                  Status:{' '}
                  <span
                    className={
                      syncMode === 'shared' ? 'font-medium text-emerald-700' : 'text-amber-700'
                    }
                  >
                    {syncMode === 'shared'
                      ? 'Connected (Atomic numbering & live sync active)'
                      : 'Server offline (Using local browser storage)'}
                  </span>
                </p>
              </div>
            </div>
          </details>
        </section>

        {/* Right Panel: Reference-Matched Live Certificate Preview */}
        <section className="space-y-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Live Certificate Preview</h2>
              <p className="text-xs text-slate-500">
                {statusMessage ? (
                  <span className="font-medium text-emerald-700">{statusMessage}</span>
                ) : (
                  `2-sided ${CATEGORY_META[draft.category].shortLabel} certificate (Front + Terms & Conditions)`
                )}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setHistoryOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <History className="h-4 w-4" />
                History ({recentReports.length})
              </button>
              <button
                type="button"
                disabled={isExporting}
                onClick={handleDownloadPdf}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-800 disabled:opacity-60"
              >
                <Download className="h-4 w-4" />
                {isExporting ? 'Exporting...' : 'Download PDF'}
              </button>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <div className="mb-1.5 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Side 1 &mdash; Certificate Front
              </div>
              <CertificatePreview draft={draft} />
            </div>

            <div>
              <div className="mb-1.5 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Side 2 &mdash; Back (Terms &amp; Conditions)
              </div>
              <CertificateBackPreview category={draft.category} />
            </div>
          </div>
        </section>
      </main>

      <HistoryDrawer
        open={historyOpen}
        reports={recentReports}
        onClose={() => setHistoryOpen(false)}
        onLoadReport={handleLoadReport}
      />
    </div>
  );
}

export default App;
