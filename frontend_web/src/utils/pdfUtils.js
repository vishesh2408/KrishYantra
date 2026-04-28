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
            scale: 1.5, // Balanced quality and size
            useCORS: true, 
            logging: false,
            backgroundColor: "#ffffff"
        });

        // Use JPEG with 0.8 quality to drastically reduce size compared to PNG
        const imgData = canvas.toDataURL('image/jpeg', 0.8);
        
        const pdf = new jsPDF('p', 'mm', 'a4');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

        pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');
        pdf.save(filename);
        
        return true;
    } catch (err) {
        console.error("PDF Generation Error:", err);
        return false;
    }
};
