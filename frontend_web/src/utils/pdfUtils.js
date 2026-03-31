import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

/**
 * Modern PDF Service for KrishYantra
 * Captures a DOM element and exports it as a premium PDF report.
 */
export const generateReport = async (elementId, filename = "KrishYantra_Report.pdf") => {
    const element = document.getElementById(elementId);
    if (!element) {
        console.error("Report element not found");
        return;
    }

    try {
        const canvas = await html2canvas(element, {
            scale: 2, // Higher quality
            useCORS: true, 
            logging: false,
            backgroundColor: "#ffffff"
        });

        const imgData = canvas.toDataURL('image/png');
        
        // A4 Paper Dimensions in points
        const pdf = new jsPDF('p', 'mm', 'a4');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
        pdf.save(filename);
        
        return true;
    } catch (err) {
        console.error("PDF Generation Error:", err);
        return false;
    }
};
