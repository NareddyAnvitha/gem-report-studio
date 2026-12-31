import { ImageIcon, ShieldCheck } from 'lucide-react';
import { CATEGORY_META, ReportDraft, TextStyle } from '../types/report';

interface CertificatePreviewProps {
  draft: ReportDraft;
}

function toCssStyle(style: TextStyle): React.CSSProperties {
  return {
    fontFamily: style.fontFamily,
    fontSize: `${style.fontSize}px`,
    fontWeight: style.bold ? 700 : 400,
    fontStyle: style.italic ? 'italic' : 'normal',
    textAlign: style.align,
  };
}

function ImageBox({
  imageUrl,
  heightClass = 'h-36',
  label = 'Specimen Image',
}: {
  imageUrl: string | null;
  heightClass?: string;
  label?: string;
}) {
  return (
    <div
      className={`flex ${heightClass} w-full items-center justify-center overflow-hidden rounded border border-slate-200 bg-slate-100`}
    >
      {imageUrl ? (
        <img src={imageUrl} alt={label} className="h-full w-full object-contain" />
      ) : (
        <div className="flex flex-col items-center gap-1 px-2 text-center text-slate-400">
          <ImageIcon className="h-6 w-6 stroke-[1.5]" />
          <span className="text-[10px]">{label}</span>
        </div>
      )}
    </div>
  );
}

function CuttingBox({ imageUrl, label }: { imageUrl: string | null; label: string }) {
  return (
    <div className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-full border border-dashed border-slate-300 bg-slate-50">
      {imageUrl ? (
        <img src={imageUrl} alt={label} className="h-full w-full object-contain p-1" />
      ) : (
        <div className="flex flex-col items-center px-1 text-center text-slate-400">
          <ImageIcon className="h-4 w-4 stroke-[1.5]" />
          <span className="mt-0.5 text-[9px] leading-tight">{label}</span>
        </div>
      )}
    </div>
  );
}

function HologramBox({
  hologramUrl,
  sizeClass = 'h-20 w-24',
}: {
  hologramUrl: string | null;
  sizeClass?: string;
}) {
  if (hologramUrl) {
    return (
      <div className={`flex ${sizeClass} items-center justify-center overflow-hidden rounded`}>
        <img src={hologramUrl} alt="Security hologram" className="h-full w-full object-contain" />
      </div>
    );
  }

  return (
    <div
      className={`flex ${sizeClass} flex-col items-center justify-center rounded border border-dashed border-slate-300 bg-gradient-to-br from-slate-100 via-slate-50 to-slate-200 text-center`}
    >
      <ShieldCheck className="h-5 w-5 text-slate-400" />
      <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-wider text-slate-400">
        Hologram
      </span>
    </div>
  );
}

function GemologistBox() {
  return (
    <div className="mt-auto w-full pt-4 text-center">
      <div className="mx-auto h-6 w-36 border-b border-slate-400" />
      <div className="mt-1 text-xs font-medium text-slate-900">Gemologist</div>
    </div>
  );
}

export function CertificatePreview({ draft }: CertificatePreviewProps) {
  const meta = CATEGORY_META[draft.category];
  const isGemstone = draft.category === 'gemstone';
  const isDiamond = draft.category === 'diamond';

  return (
    <div
      id="certificate-print-front"
      className="mx-auto w-full max-w-[560px] rounded-xl border-2 border-slate-400 bg-white p-3 shadow-md"
    >
      {/* Inner card frame hugging content without extra empty space */}
      <div className="flex flex-col rounded-lg border border-slate-400 bg-white px-5 py-3.5">
        {/* TOP HEADER AREA (Reserved for branding) */}
        <header className="border-b border-slate-400 pb-2.5">
          <h2
            style={toCssStyle(draft.headerStyle)}
            className="tracking-wide text-slate-900 uppercase"
          >
            {draft.labName || 'YOUR GEM TESTING LAB NAME'}
          </h2>
          <div className="mt-1.5 flex items-center justify-between text-[11px] font-medium text-slate-700">
            <span className="min-w-[80px]">{draft.labEstd || 'ESTD: ----'}</span>
            <span className="text-center text-xs font-semibold tracking-wider text-slate-900">
              {meta.certificateTitle}
            </span>
            <span className="min-w-[80px] text-right">{draft.labPhone || 'Ph: --------'}</span>
          </div>
        </header>

        {/* MIDDLE PARTITION */}
        <div className="py-2.5">
          {/* No: and Dt.: row */}
          <div className="flex items-center justify-between text-xs font-bold text-slate-900">
            <div>
              No:{' '}
              <span className="font-cert-mono font-semibold text-slate-900">
                {draft.certificationNumber}
              </span>
            </div>
            <div>
              Dt.:{' '}
              <span className="font-cert-mono font-semibold text-slate-900">{draft.date}</span>
            </div>
          </div>

          {isGemstone ? (
            /* GEMSTONE REFERENCE LAYOUT */
            <div className="mt-2.5 grid grid-cols-12 gap-3">
              <div className="col-span-7 space-y-2 text-[13px] leading-snug text-slate-900">
                <div>
                  <div className="text-xs font-medium text-slate-800">
                    The Specimen Submitted is Identified as
                  </div>
                  <div
                    style={toCssStyle(draft.identificationStyle)}
                    className="mt-0.5 tracking-wide text-blue-700"
                  >
                    {draft.specimenIdentification || '\u00A0'}
                  </div>
                </div>

                <div className="pt-0.5">
                  <span className="font-medium">Shape:</span>{' '}
                  <span className="font-normal">{draft.shape || '—'}</span>
                </div>
                <div>
                  <span className="font-medium">Cut:</span>{' '}
                  <span className="font-normal">{draft.cut || '—'}</span>
                </div>
                <div>
                  <span className="font-medium">Carat Wt:</span>{' '}
                  <span className="font-normal">{draft.caratWt || '—'}</span>
                </div>
                <div>
                  <span className="font-medium">Dim&apos;s:</span>{' '}
                  <span className="font-normal">{draft.dims || '—'}</span>
                </div>
                <div>
                  <span className="font-medium">Transparency:</span>{' '}
                  <span className="font-normal">{draft.transparency || '—'}</span>
                </div>
                <div>
                  <span className="font-medium">Color:</span>{' '}
                  <span className="font-normal">{draft.color || '—'}</span>
                </div>
                <div>
                  <span className="font-medium">Fluorescence:</span>{' '}
                  <span className="font-normal">{draft.fluorescence || '—'}</span>
                </div>
                <div className="pt-0.5">
                  <span className="font-medium">Comments:</span>{' '}
                  <span className="whitespace-pre-wrap text-[12.5px] leading-relaxed text-slate-800">
                    {draft.comments || '—'}
                  </span>
                </div>
              </div>

              <div className="col-span-5 flex flex-col items-center justify-between gap-3">
                <HologramBox hologramUrl={draft.hologramUrl} />
                <ImageBox imageUrl={draft.imageUrl} />
                <GemologistBox />
              </div>
            </div>
          ) : isDiamond ? (
            /* DIAMOND REFERENCE LAYOUT (with Cut sub-fields & 2 Cutting Diagrams) */
            <div className="mt-2 grid grid-cols-12 gap-3">
              {/* Left Column: Identification + Diamond Specs + Cut Proportions */}
              <div className="col-span-6 space-y-1.5 text-[12.5px] leading-snug text-slate-900">
                <div>
                  <div className="text-[11.5px] font-medium text-slate-800">
                    The Specimen Submitted is Identified as
                  </div>
                  <div
                    style={toCssStyle(draft.identificationStyle)}
                    className="mt-0.5 uppercase tracking-wide text-blue-700"
                  >
                    {draft.specimenIdentification || '\u00A0'}
                  </div>
                </div>

                <div>
                  <span className="font-medium">Carat Wt:</span>{' '}
                  <span>{draft.caratWt || '—'}</span>
                </div>
                <div>
                  <span className="font-medium">Clarity:</span>{' '}
                  <span>{draft.clarity || '—'}</span>
                </div>
                <div>
                  <span className="font-medium">Colour:</span>{' '}
                  <span>{draft.colour || '—'}</span>
                </div>

                <div className="pt-0.5">
                  <span className="font-medium underline underline-offset-2">Cut</span>
                </div>
                <div>
                  <span className="font-medium">AV-Table%:</span>{' '}
                  <span>{draft.avTable || '—'}</span>
                </div>
                <div>
                  <span className="font-medium">AV-Pav%:</span>{' '}
                  <span>{draft.avPav || '—'}</span>
                </div>
                <div>
                  <span className="font-medium">AV-Crown:</span>{' '}
                  <span>{draft.avCrown || '—'}</span>
                </div>
                <div>
                  <span className="font-medium">AV-Girdle:</span>{' '}
                  <span>{draft.avGirdle || '—'}</span>
                </div>
                <div>
                  <span className="font-medium">Sym&apos;ry/Finish:</span>{' '}
                  <span>{draft.symryFinish || '—'}</span>
                </div>
                <div>
                  <span className="font-medium">Dim&apos;s(mm):</span>{' '}
                  <span>{draft.dims || '—'}</span>
                </div>
                <div>
                  <span className="font-medium">Fluorescence:</span>{' '}
                  <span>{draft.fluorescence || '—'}</span>
                </div>
              </div>

              {/* Right Column: Diamond Image -> 2 Cutting Diagrams -> Comments + Hologram -> Gemologist */}
              <div className="col-span-6 flex flex-col justify-between gap-2.5">
                {/* Top-right: Diamond specimen image */}
                <div className="flex justify-end">
                  <div className="w-36">
                    <ImageBox
                      imageUrl={draft.imageUrl}
                      heightClass="h-24"
                      label="Diamond Image"
                    />
                  </div>
                </div>

                {/* Middle-right: Two cutting diagrams side by side */}
                <div className="grid grid-cols-2 gap-2 px-1">
                  <CuttingBox imageUrl={draft.cuttingImage1Url} label="Cutting 1" />
                  <CuttingBox imageUrl={draft.cuttingImage2Url} label="Cutting 2" />
                </div>

                {/* Below cuttings: Comments (left) & Hologram (right) */}
                <div className="grid grid-cols-12 items-start gap-2 pt-1">
                  <div className="col-span-6 text-[12px] leading-snug text-slate-900">
                    <div className="font-medium underline underline-offset-2">Comments:</div>
                    <div className="mt-1 whitespace-pre-wrap text-[11.5px] text-slate-800">
                      {draft.comments || '—'}
                    </div>
                  </div>
                  <div className="col-span-6 flex justify-end">
                    <HologramBox hologramUrl={draft.hologramUrl} sizeClass="h-20 w-20" />
                  </div>
                </div>

                {/* Bottom-right: Gemologist */}
                <div className="flex justify-end">
                  <div className="w-36">
                    <GemologistBox />
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* JEWELRY / VIRTUAL REFERENCE LAYOUT */
            <>
              <div className="mt-2.5">
                <div className="text-xs font-medium text-slate-800">
                  The Specimen Submitted is Identified as
                </div>
                <div
                  style={toCssStyle(draft.identificationStyle)}
                  className="mt-0.5 uppercase tracking-wide text-blue-700"
                >
                  {draft.specimenIdentification || '\u00A0'}
                </div>
              </div>

              <div className="mt-2 grid grid-cols-12 gap-3">
                <div className="col-span-7 space-y-2 text-[13px] leading-snug text-slate-900">
                  <div>
                    <span className="font-medium">Carat Wt:</span>{' '}
                    <span className="font-normal">{draft.caratWt || '—'}</span>
                  </div>
                  <div>
                    <span className="font-medium">Clarity:</span>{' '}
                    <span className="font-normal">{draft.clarity || '—'}</span>
                  </div>
                  <div>
                    <span className="font-medium">Colour:</span>{' '}
                    <span className="font-normal">{draft.colour || '—'}</span>
                  </div>
                  <div>
                    <span className="font-medium underline underline-offset-2">Cut</span>
                    {draft.cut ? <span className="ml-1.5 font-normal">{draft.cut}</span> : null}
                  </div>
                  <div>
                    <span className="font-medium">Sym&apos;ry/Finish:</span>{' '}
                    <span className="font-normal">{draft.symryFinish || '—'}</span>
                  </div>
                  <div>
                    <span className="font-medium">Dim&apos;s:</span>{' '}
                    <span className="font-normal">{draft.dims || '—'}</span>
                  </div>
                  <div>
                    <span className="font-medium">Fluorescence:</span>{' '}
                    <span className="font-normal">{draft.fluorescence || '—'}</span>
                  </div>
                  <div className="pt-1">
                    <div className="font-medium">Comments:</div>
                    <div className="mt-0.5 min-h-[2.5rem] whitespace-pre-wrap text-[12.5px] leading-relaxed text-slate-800">
                      {draft.comments || '—'}
                    </div>
                  </div>
                </div>

                <div className="col-span-5 flex flex-col items-center justify-between gap-3">
                  <ImageBox imageUrl={draft.imageUrl} />
                  <HologramBox hologramUrl={draft.hologramUrl} />
                  <GemologistBox />
                </div>
              </div>
            </>
          )}
        </div>

        {/* BOTTOM FOOTER AREA (Reserved for branding & contact info) */}
        <footer className="border-t border-slate-400 pt-2 text-center text-[11px] leading-snug text-slate-700">
          <div>{draft.footerLine1 || 'Lab Address Line (Reserved for Branding)'}</div>
          <div>{draft.footerLine2 || 'Phone / Website / Email (Reserved for Branding)'}</div>
        </footer>
      </div>
    </div>
  );
}
