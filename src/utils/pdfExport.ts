import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';

function addCenteredPageImage(
  pdf: jsPDF,
  dataUrl: string,
  element: HTMLElement,
) {
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();

  const imgWidthMm = 155;
  const aspectRatio = element.offsetHeight / element.offsetWidth;
  const imgHeightMm = imgWidthMm * aspectRatio;

  const x = (pageWidth - imgWidthMm) / 2;
  const y = Math.max(15, (pageHeight - imgHeightMm) / 2);

  pdf.addImage(dataUrl, 'PNG', x, y, imgWidthMm, imgHeightMm, undefined, 'FAST');
}

export async function exportCertificateToPdf(
  frontElement: HTMLElement,
  backElement: HTMLElement | null,
  certificationNumber: string,
): Promise<void> {
  const frontDataUrl = await toPng(frontElement, {
    pixelRatio: 3,
    backgroundColor: '#ffffff',
    cacheBust: true,
  });

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  addCenteredPageImage(pdf, frontDataUrl, frontElement);

  if (backElement) {
    const backDataUrl = await toPng(backElement, {
      pixelRatio: 3,
      backgroundColor: '#ffffff',
      cacheBust: true,
    });
    pdf.addPage();
    addCenteredPageImage(pdf, backDataUrl, backElement);
  }

  pdf.save(`${certificationNumber}.pdf`);
}
