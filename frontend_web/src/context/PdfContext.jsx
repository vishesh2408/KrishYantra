import React, { createContext, useContext, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { generateReport } from '../utils/pdfUtils';
import PdfReportCard from '../features/ai/components/PdfReportCard';

const PdfContext = createContext();

/**
 * Global PDF Provider for KrishYantra Web Portal
 * Manages high-fidelity PDF report generation by rendering a hidden 
 * report component and capturing it with html2canvas/jsPDF.
 */
export const PdfProvider = ({ children }) => {
    const [activeReport, setActiveReport] = useState(null);
    const reportRef = useRef(null);

    const downloadReport = async (data, type, image = null) => {
        return new Promise((resolve) => {
            // 1. Prepare data for the hidden card
            setActiveReport({ data, type, image, id: "hidden-pdf-report" });

            // 2. Wait for React to render the portal, then capture
            setTimeout(async () => {
                const success = await generateReport("hidden-pdf-report", `KrishYantra_${type}_Report.pdf`);
                // 3. Cleanup
                setActiveReport(null);
                resolve(success);
            }, 500); // Wait for images to load in the hidden DOM if any
        });
    };

    return (
        <PdfContext.Provider value={{ downloadReport }}>
            {children}
            {/* 4. Render the hidden report container via Portal to avoid layout shifts */}
            {activeReport && createPortal(
                <div style={{ position: 'fixed', left: '-5000px', top: 0, opacity: 1, zIndex: -100 }}>
                    <PdfReportCard 
                        data={activeReport.data} 
                        type={activeReport.type} 
                        image={activeReport.image} 
                        id={activeReport.id} 
                    />
                </div>,
                document.body
            )}
        </PdfContext.Provider>
    );
};

export const usePdf = () => useContext(PdfContext);
