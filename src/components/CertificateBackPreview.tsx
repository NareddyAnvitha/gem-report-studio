import { ReportCategory } from '../types/report';

interface CertificateBackPreviewProps {
  category: ReportCategory;
}

export function CertificateBackPreview({ category }: CertificateBackPreviewProps) {
  const isGemstone = category === 'gemstone';

  return (
    <div
      id="certificate-print-back"
      className="mx-auto w-full max-w-[560px] rounded-xl border-2 border-slate-400 bg-white p-3 shadow-md"
    >
      <div className="flex flex-col rounded-lg border border-slate-400 bg-white px-5 py-4 text-slate-900">
        {isGemstone ? (
          /* GEMSTONE BACKSIDE: Terms and Conditions (1–10) */
          <div className="flex flex-col">
            <h3 className="border-b border-slate-400 pb-2 text-center text-sm font-bold tracking-wide text-slate-900">
              Terms and Conditions
            </h3>

            <ol className="mt-2.5 space-y-2 text-[11.5px] leading-snug text-slate-800">
              <li>
                1. This gemological report is provided upon the request of the customer and/or
                owner of the gem. By making this report this lab does not agree to purchase or
                replace the gem.
              </li>
              <li>
                2. Neither this lab nor any member of its staff shall, at any time, be held
                responsible for any discrepency which may result from the application of other
                grading methods.
              </li>
              <li>3. This report is neither an appraisal, guaranty nor warranty.</li>
              <li>4. This report has security feature such as Hologram.</li>
              <li>
                5. Incase of Direct Indirect damages to the Gem, The GTL shall be only liable to
                the amount it receives as fee in regards to this report.
              </li>
              <li>
                6. GTL as Identified the Gem Carefully with sophisticated Instruments and Prepared
                this report to the best of its knowledge and professional standards.
              </li>
              <li>7. Test which are not applicable in Identification are not Conducted.</li>
              <li>
                8. Conclusions of this report reflect the Findings at the time Certificate is
                Issued.
              </li>
              <li>
                9. Weight mentioned in the certificate in the mounted jewellery is either esimate or
                supplemented by the client
              </li>
              <li>10. Legal Jurisdiction : Hyderabad, AP INDIA</li>
            </ol>
          </div>
        ) : (
          /* DIAMOND & JEWELLERY BACKSIDE: GIA Clarity + GIA Color + Terms and Conditions */
          <div className="flex flex-col text-[11px] leading-snug text-slate-900">
            <div>
              {/* Section 1: GIA(USA) Diamond Clarity Grade System */}
              <h3 className="text-[12px] font-bold underline underline-offset-2">
                GIA(USA) Diamond Clarity Grade System
              </h3>
              <div className="mt-1.5 space-y-1.5">
                <div className="grid grid-cols-12 gap-2">
                  <span className="col-span-3 font-bold">Flawless:</span>
                  <span className="col-span-9">
                    Stones free from internal and external Blemishes under 10x Corrected
                    Magnification in dark field illumination.
                  </span>
                </div>
                <div>
                  <div className="font-bold">VVS1/VVS2:</div>
                  <div>
                    Very very small inclusions or inclusions extremely difficult to be found under
                    10 X Magnification(Minute).
                  </div>
                </div>
                <div>
                  <div className="font-bold">VS1/VS2:</div>
                  <div>
                    Very small inclusions hardly to be found under 10X Maginification(Minor).
                  </div>
                </div>
                <div>
                  <div className="font-bold">SI1/SI2:</div>
                  <div>Small inclusions, easy to find under 10 X Magnification(Major).</div>
                </div>
                <div>
                  <div className="font-bold">I1,I2,I3:</div>
                  <div>
                    Inclusion immediately visible under 10 X Loupe and to the naked eye(Noticable).
                  </div>
                </div>
              </div>

              {/* Section 2: GIA Color - Grading Systems For Diamond */}
              <h3 className="mt-3 text-[12px] font-bold underline underline-offset-2">
                GIA Color - Grading Systems For Diamond
              </h3>
              <div className="mt-1.5 space-y-1">
                <div className="grid grid-cols-12 gap-2">
                  <span className="col-span-2 font-bold">DEF:</span>
                  <span className="col-span-10">Colorless</span>
                </div>
                <div className="grid grid-cols-12 gap-2">
                  <span className="col-span-2 font-bold">GHI:</span>
                  <span className="col-span-10">
                    Faceup Colorless. Traces of Color Seen To Trained Eye.
                  </span>
                </div>
                <div className="grid grid-cols-12 gap-2">
                  <span className="col-span-2 font-bold">JKL:</span>
                  <span className="col-span-10">Faceup Colorless Large Stones TINTED</span>
                </div>
                <div className="grid grid-cols-12 gap-2">
                  <span className="col-span-2 font-bold">MNO:</span>
                  <span className="col-span-10">
                    Mounted Stones Display Yellowish Tint seen to un trained Eye
                  </span>
                </div>
                <div className="grid grid-cols-12 gap-2">
                  <span className="col-span-2 font-bold">P:</span>
                  <span className="col-span-10">Towards Fancy Yellow Color.</span>
                </div>
              </div>

              {/* Section 3: Terms and Conditions */}
              <h3 className="mt-3 text-[12px] font-bold underline underline-offset-2">
                Terms and Conditions:
              </h3>
              <ul className="mt-1.5 space-y-1.5 text-[11px]">
                <li className="flex gap-2">
                  <span>*</span>
                  <span>This Certificate does not describe any value.</span>
                </li>
                <li className="flex gap-2">
                  <span>*</span>
                  <span>No Financial liabilities are entitled from this Laboratory.</span>
                </li>
                <li className="flex gap-2">
                  <span>*</span>
                  <span>
                    This certificate shall not be used as a warranty, guaranty, appraisal or
                    valuation.
                  </span>
                </li>
                <li className="flex gap-2">
                  <span>*</span>
                  <span>
                    Neither GTL nor any of its employees or representatives shall be held liable for
                    any error, damage, omissioin, loss inaccuracy or any other fault.
                  </span>
                </li>
                <li className="flex gap-2">
                  <span>*</span>
                  <span>
                    Weight mentioned in the certificate in the mounted jewellery is either estimated
                    or supplemented by the client
                  </span>
                </li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
