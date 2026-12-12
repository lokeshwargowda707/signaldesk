import { jsPDF } from "jspdf";
import { GUIDE_CATEGORIES, MARKET_GUIDE_TERMS } from "../data/marketGuideData";

/**
 * Replace Unicode characters that Helvetica standard PDF font cannot encode natively.
 */
function sanitizePdfText(text: string): string {
  return String(text || "")
    .replace(/₹/g, "Rs. ")
    .replace(/—/g, "-")
    .replace(/–/g, "-")
    .replace(/•/g, "*")
    .replace(/×/g, "x")
    .replace(/σ/g, "sigma")
    .replace(/√/g, "sqrt")
    .replace(/β/g, "beta")
    .replace(/±/g, "+/-")
    .replace(/≥/g, ">=");
}

export function downloadMarketGuidePdf(): void {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;
  let y = 16;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageHeight - 18) {
      doc.addPage();
      y = 18;
    }
  };

  // Header Banner (Deep Ocean-Teal + Lime Accent)
  doc.setFillColor(4, 46, 67);
  doc.roundedRect(margin, y, contentWidth, 30, 4, 4, "F");
  doc.setFillColor(163, 230, 53);
  doc.rect(margin, y, 4, 30, "F");

  doc.setTextColor(163, 230, 53);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text("SIGNALDESK - NSE AI EQUITY RESEARCH CONSOLE", margin + 9, y + 8);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(15);
  doc.text("NSE Stock Market Guide, Norms & Working Conditions", margin + 9, y + 17);

  doc.setTextColor(186, 230, 253);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(
    sanitizePdfText(
      `Generated ${new Date().toLocaleDateString("en-IN")} • ${MARKET_GUIDE_TERMS.length} Terms, Risk Rules & SEBI Boundaries`
    ),
    margin + 9,
    y + 24
  );

  y += 37;

  // Quick NSE Working Hours & Guardrails Box
  doc.setFillColor(236, 252, 203);
  doc.roundedRect(margin, y, contentWidth, 24, 3, 3, "F");
  doc.setTextColor(6, 33, 17);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.text("NSE Working Hours (IST) & SignalDesk Risk Guardrails", margin + 4, y + 7);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.text(
    sanitizePdfText(
      "Sessions: Pre-Open 09:00-09:08 IST | Continuous Market 09:15-15:30 IST (Mon-Fri) | Closing 15:40-16:00 IST | Settlement: T+1"
    ),
    margin + 4,
    y + 13.5
  );
  doc.text(
    sanitizePdfText(
      "Risk Rules: Max 20% Single Stock | Max 35% Sector Cap | Min 10% Cash Buffer | 10% Drawdown BUY Halt | Paper Simulation Only"
    ),
    margin + 4,
    y + 19.5
  );

  y += 31;

  for (const category of GUIDE_CATEGORIES) {
    const terms = MARKET_GUIDE_TERMS.filter((t) => t.category === category);
    if (terms.length === 0) continue;

    ensureSpace(16);
    doc.setFillColor(4, 46, 67);
    doc.roundedRect(margin, y, contentWidth, 8.5, 2, 2, "F");
    doc.setTextColor(163, 230, 53);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text(sanitizePdfText(category.toUpperCase()), margin + 4, y + 5.8);
    y += 12;

    for (const item of terms) {
      const meaningLines = doc.splitTextToSize(sanitizePdfText(item.meaning), contentWidth - 8);
      const usageLines = doc.splitTextToSize(
        sanitizePdfText(`Usage: ${item.usage}`),
        contentWidth - 8
      );
      const normLines = doc.splitTextToSize(
        sanitizePdfText(`Norms & Conditions: ${item.normsAndConditions}`),
        contentWidth - 8
      );

      const blockHeight =
        10 + (meaningLines.length + usageLines.length + normLines.length) * 4.2 + 5;
      ensureSpace(blockHeight);

      doc.setFillColor(248, 251, 255);
      doc.setDrawColor(214, 229, 240);
      doc.roundedRect(margin, y, contentWidth, blockHeight - 2, 2.5, 2.5, "FD");

      doc.setTextColor(7, 30, 44);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.text(sanitizePdfText(`${item.term}  [${item.shortTag}]`), margin + 4, y + 6);

      let innerY = y + 11.5;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(59, 85, 104);
      doc.text(meaningLines, margin + 4, innerY);
      innerY += meaningLines.length * 4.2 + 1;

      doc.setTextColor(14, 116, 144);
      doc.text(usageLines, margin + 4, innerY);
      innerY += usageLines.length * 4.2 + 1;

      doc.setTextColor(21, 128, 61);
      doc.text(normLines, margin + 4, innerY);

      y += blockHeight + 1.5;
    }

    y += 3;
  }

  // Page Footers
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i += 1) {
    doc.setPage(i);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(
      `SignalDesk Educational Equity Research Guide • Not SEBI Investment Advice`,
      margin,
      pageHeight - 8
    );
    doc.text(`Page ${i} of ${pageCount}`, pageWidth - margin, pageHeight - 8, {
      align: "right",
    });
  }

  doc.save("NSE-Stock-Market-Guide.pdf");
}
