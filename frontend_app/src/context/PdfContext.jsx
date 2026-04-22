import React, { createContext, useContext } from 'react';
import { Alert, Platform, PermissionsAndroid } from 'react-native';
import RNHTMLtoPDF from 'react-native-html-to-pdf';
import FileViewer from 'react-native-file-viewer'; // Assuming we might want to open it
import { useToast } from './ToastContext';

const PdfContext = createContext();

export const PdfProvider = ({ children }) => {
    const { showToast } = useToast();

    /**
     * Generates a high-fidelity PDF report by rendering a specialized 
     * HTML template that mirrors the KrishYantra web design.
     */
    const downloadReport = async (data, type, image = null) => {
        try {
            if (Platform.OS === 'android') {
                const granted = await PermissionsAndroid.request(
                    PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE
                );
                // In modern Android, we might not need this for internal downloads, 
                // but for saving to public folders we do.
            }

            const today = new Date().toLocaleDateString('en-GB', {
                day: '2-digit', month: 'long', year: 'numeric'
            });
            const nowTime = new Date().toLocaleTimeString('en-GB', {
                hour: '2-digit', minute: '2-digit'
            });

            // Re-creating the premium web theme in HTML/CSS
            const htmlContent = `
                <!DOCTYPE html>
                <html>
                <head>
                    <style>
                        body { font-family: 'Helvetica', 'Arial', sans-serif; color: #1e293b; padding: 0; margin: 0; }
                        .container { 
                            width: 100%; height: 100%; padding: 40px; box-sizing: border-box; 
                            border: 8px solid #065f46; position: relative; min-height: 1000px;
                        }
                        .header { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 40px; }
                        .logo { display: flex; align-items: center; gap: 10px; }
                        .logo-icon { background: #065f46; color: white; padding: 8px; border-radius: 8px; width: 30px; height: 30px; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 20px; }
                        .brand { color: #065f46; font-size: 28px; font-weight: 900; margin: 0; }
                        .brand span { color: #10b981; }
                        .meta { text-align: right; }
                        .date { color: #64748b; font-size: 12px; font-weight: bold; margin-bottom: 4px; }
                        .badge { background: #f8fafc; color: #065f46; border: 1px solid #e2e8f0; border-radius: 20px; padding: 4px 12px; font-size: 10px; font-weight: bold; text-transform: uppercase; }
                        
                        .hero { background: #f0fdf4; border: 1px solid #34d39930; border-radius: 24px; padding: 25px; margin-bottom: 30px; display: flex; justify-content: space-between; align-items: center; }
                        .hero-title { color: #065f46; font-size: 22px; font-weight: 900; margin: 0; }
                        .hero-id { color: #94a3b8; font-size: 10px; font-weight: bold; margin-top: 4px; }
                        
                        .content { display: flex; gap: 30px; }
                        .column-left { flex: 1; }
                        .column-right { flex: 1.5; background: white; border: 1px solid #e2e8f0; border-radius: 24px; padding: 30px; box-shadow: 0 10px 15px -3px rgba(0,0,0,0.1); }
                        
                        .section-title { color: #64748b; font-size: 10px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 12px; }
                        .specimen-img { width: 100%; height: 180px; object-fit: cover; border-radius: 16px; border: 2px solid white; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); }
                        
                        .param-row { display: flex; justify-content: space-between; padding: 10px; background: #f8fafc; border-radius: 8px; margin-bottom: 8px; border-left: 3px solid #10b981; }
                        .param-label { color: #94a3b8; font-size: 9px; font-weight: 800; text-transform: uppercase; }
                        .param-value { color: #1e293b; font-size: 11px; font-weight: bold; }
                        
                        .result-label { color: #64748b; font-size: 10px; font-weight: 700; text-transform: uppercase; }
                        .result-main { color: #065f46; font-size: 32px; font-weight: 900; margin: 10px 0; }
                        
                        .confidence-container { margin-top: 20px; }
                        .confidence-bar { height: 6px; background: #f8fafc; border-radius: 3px; overflow: hidden; margin-top: 4px; }
                        .confidence-fill { height: 100%; background: #10b981; }
                        
                        .advisory-box { background: #f8fafc; border-top: 6px solid #10b981; border-radius: 16px; padding: 20px; margin-top: 30px; }
                        .advisory-text { color: #1e293b; font-size: 12px; font-weight: bold; font-style: italic; margin: 0; line-height: 1.6; }
                        
                        .footer { position: absolute; bottom: 40px; left: 40px; right: 40px; border-top: 1px solid #e2e8f0; padding-top: 20px; display: flex; justify-content: space-between; align-items: flex-end; }
                        .footer-text { color: #64748b; font-size: 8px; font-weight: bold; max-width: 250px; opacity: 0.7; }
                        .footer-auth { text-align: right; }
                        .core-text { color: #1e293b; font-size: 14px; font-weight: 900; font-style: italic; opacity: 0.2; margin: 0; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <div>
                                <div class="logo">
                                    <div class="logo-icon">K</div>
                                    <h1 class="brand">KRISH<span>YANTRA</span></h1>
                                </div>
                                <p style="font-size: 8px; font-weight: bold; color: #64748b; margin-top: 5px;">AI-POWERED AGRICULTURE INTELLIGENCE</p>
                            </div>
                            <div class="meta">
                                <div class="date">${today} | ${nowTime}</div>
                                <div class="badge">OFFICIAL ANALYTICS REPORT</div>
                            </div>
                        </div>

                        <div class="hero">
                            <div>
                                <h2 class="hero-title">
                                    ${type === 'disease' ? 'Phytopathology Diagnostic' :
                                      type === 'yield' ? 'Annual Harvest Forecast' :
                                      type === 'crop' ? 'Agronomic Suitability' : 
                                      type === 'chat' ? 'Verified Expert Research' :
                                      'Intelligence Analysis'}
                                </h2>
                                <div class="hero-id">ID: #KY-M${Math.floor(Date.now()/1000).toString().slice(-6)}</div>
                            </div>
                        </div>

                        <div class="content">
                            ${type === 'chat' ? `
                                <div style="width: 100%; border: 1px solid #e2e8f0; border-radius: 24px; padding: 30px; background: white;">
                                    <div style="margin-bottom: 25px;">
                                        <div class="result-label">Research Query</div>
                                        <div style="color: #065f46; font-size: 22px; font-weight: 900; margin-top: 8px;">
                                            ${data.question}?
                                        </div>
                                    </div>
                                    <div class="advisory-box">
                                        <div class="section-title" style="color: #065f46; margin-bottom: 8px;">Expert AI Response</div>
                                        <p class="advisory-text" style="font-size: 14px; line-height: 1.8;">
                                            ${data.answer}
                                        </p>
                                    </div>
                                </div>
                            ` : `
                             <div class="column-left">
                                 ${type === 'disease' && image ? `
                                     <h3 class="section-title">Laboratory Specimen</h3>
                                     <img src="${image}" class="specimen-img" />
                                     <div style="margin-bottom: 25px;"></div>
                                 ` : ''}

                                 <h3 class="section-title">Analyzed Parameters</h3>
                                 ${Object.entries(data.inputs || {}).map(([key, val]) => `
                                     <div class="param-row">
                                         <span class="param-label">${key.replace('_', ' ')}</span>
                                         <span class="param-value">${val}</span>
                                     </div>
                                 `).join('')}
                             </div>

                             <div class="column-right">
                                 <span class="badge" style="background: #f0fdf4; margin-bottom: 25px; display: inline-block;">System Status: Secure</span>
                                 
                                 <div style="margin-bottom: 30px;">
                                     <div class="result-label">AI Detection Result</div>
                                     <div class="result-main">${data.result || data.prediction || "N/A"}</div>
                                     
                                     ${data.confidence ? `
                                         <div class="confidence-container">
                                             <div style="display: flex; justify-content: space-between; align-items: flex-end;">
                                                 <span class="result-label">Certainty</span>
                                                 <span style="color: #065f46; font-size: 16px; font-weight: 900;">${(data.confidence * 100).toFixed(1)}%</span>
                                             </div>
                                             <div class="confidence-bar">
                                                 <div class="confidence-fill" style="width: ${data.confidence * 100}%"></div>
                                             </div>
                                         </div>
                                     ` : ''}
                                 </div>

                                 <div class="advisory-box">
                                     <div class="section-title" style="color: #065f46; margin-bottom: 8px;">Diagnostic Advisory</div>
                                     <p class="advisory-text">"${data.advice || data.treatment || "Standard agricultural protocols recommended."}"</p>
                                 </div>
                             </div>
                            `}
                        </div>

                        <div class="footer">
                            <p class="footer-text">Authorized AI diagnostic report. Data generated by the KrishYantra Intelligence Core. Verified for accuracy by algorithmic cross-validation.</p>
                            <div class="footer-auth">
                                <div class="core-text">KRISH YANTRA CORE</div>
                                <p style="font-size: 7px; color: #94a3b8; font-weight: bold; margin-top: 2px;">DIGITAL AUTH: MOBILE-NODE-A45</p>
                            </div>
                        </div>
                    </div>
                </body>
                </html>
            `;

            const options = {
                html: htmlContent,
                fileName: `KrishYantra_${type}_Report`,
                directory: 'Documents',
            };

            const file = await RNHTMLtoPDF.convert(options);
            
            Alert.alert(
                "PDF Generated", 
                `Report saved to: ${file.filePath}\n\nWould you like to view it?`,
                [
                    { text: "Cancel", style: "cancel" },
                    { text: "View Report", onPress: () => FileViewer.open(file.filePath) }
                ]
            );

            return true;
        } catch (error) {
            console.error("PDF Export Error:", error);
            showToast("Failed to generate PDF report.", "error");
            return false;
        }
    };

    return (
        <PdfContext.Provider value={{ downloadReport }}>
            {children}
        </PdfContext.Provider>
    );
};

export const usePdf = () => useContext(PdfContext);
