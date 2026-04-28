import React, { createContext, useContext, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { generateReport } from '../utils/pdfUtils';
import PdfReportCard from '../features/ai/components/PdfReportCard';

const PdfContext = createContext({
    downloadReport: () => Promise.resolve(false)
});

export const PdfProvider = ({ children }) => {
    const [activeReport, setActiveReport] = useState(null);

    const downloadReport = async (data, type, image = null) => {
        return new Promise((resolve) => {
            setActiveReport({ data, type, image, id: "hidden-pdf-report" });
            setTimeout(async () => {
                const success = await generateReport("hidden-pdf-report", `KrishYantra_${type}_Report.pdf`);
                setActiveReport(null);
                resolve(success);
            }, 500);
        });
    };

    return (
        <PdfContext.Provider value={{ downloadReport }}>
            {children}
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

export const usePdf = () => {
    const context = useContext(PdfContext);
    if (!context) {
        throw new Error('usePdf must be used within a PdfProvider');
    }
    return context;
};
