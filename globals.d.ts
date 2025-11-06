
import * as XLSX_TYPE from 'xlsx';
import * as JSPDF_TYPE from 'jspdf';

declare global {
  const XLSX: typeof XLSX_TYPE;
  namespace jspdf {
    const jsPDF: typeof JSPDF_TYPE.jsPDF;
  }
}
