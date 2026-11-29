export function EstilosImpressao() {
  return (
    <style>{`
      @page { size: A4; margin: 0; }
      @media print {
        html, body { background: #fff !important; }
        body * { visibility: hidden !important; }
        #a4-print, #a4-print * { visibility: visible !important; }
        .a4-fora { height: auto !important; overflow: visible !important; }
        #a4-print { position: absolute !important; left: 0; top: 0; transform: none !important;
          width: 210mm !important; max-width: none !important; min-height: 297mm !important; padding: 14.8mm 14.8mm 12.7mm !important;
          -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      }
    `}</style>
  );
}
