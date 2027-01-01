import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';

// 3 x 4 inches (portrait laminated certificate card) in millimetres
const CARD_WIDTH_MM = 76.2; // 3 in
const CARD_HEIGHT_MM = 101.6; // 4 in

function addCardPageImage(pdf: jsPDF, dataUrl: string, element: HTMLElement) {
  const margin = 1.5;
  const maxW = CARD_WIDTH_MM - margin * 2;
  const maxH = CARD_HEIGHT_MM - margin * 2;
  const aspectRatio = element.offsetHeight / element.offsetWidth;

  let drawW = maxW;
  let drawH = drawW * aspectRatio;

  if (drawH > maxH) {
    drawH = maxH;
    drawW = drawH / aspectRatio;
  }

  const x = (CARD_WIDTH_MM - drawW) / 2;
  const y = (CARD_HEIGHT_MM - drawH) / 2;

  pdf.addImage(dataUrl, 'PNG', x, y, drawW, drawH, undefined, 'FAST');
}

export async function exportCertificateToPdf(
  frontElement: HTMLElement,
  backElement: HTMLElement | null,
  certificationNumber: string,
): Promise<void> {
  const frontDataUrl = await toPng(frontElement, {
    pixelRatio: 4,
    backgroundColor: '#ffffff',
    cacheBust: true,
  });

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: [CARD_WIDTH_MM, CARD_HEIGHT_MM],
  });

  addCardPageImage(pdf, frontDataUrl, frontElement);

  if (backElement) {
    const backDataUrl = await toPng(backElement, {
      pixelRatio: 4,
      backgroundColor: '#ffffff',
      cacheBust: true,
    });
    pdf.addPage([CARD_WIDTH_MM, CARD_HEIGHT_MM], 'portrait');
    addCardPageImage(pdf, backDataUrl, backElement);
  }

  pdf.save(`${certificationNumber}.pdf`);
}
