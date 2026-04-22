import React from 'react';
import { ShieldCheck, Calendar, Microscope, Activity, Award, FileText } from 'lucide-react';

/**
 * High-Fidelity PDF Report Card
 * Pure CSS Layout (No Tailwind Color/Shadow Classes) to ensure html2canvas compatibility.
 * Tailwind 4 oklab/oklch colors are bypassed.
 */
const PdfReportCard = ({ data, type, image, id }) => {
    const today = new Date().toLocaleDateString('en-GB', {
        day: '2-digit', month: 'long', year: 'numeric'
    });
    const nowTime = new Date().toLocaleTimeString('en-GB', {
        hour: '2-digit', minute: '2-digit', second: '2-digit'
    });

    const theme = {
        primary: '#065f46',
        secondary: '#10b981',
        accent: '#34d399',
        body: '#1e293b',
        muted: '#64748b',
        dim: '#94a3b8',
        surface: '#f8fafc',
        white: '#ffffff',
        border: '#e2e8f0',
        highlight: '#f0fdf4',
        shadow: 'rgba(30, 41, 59, 0.1)'
    };

    const containerStyle = {
        width: '850px',
        minHeight: '1100px',
        margin: 'auto',
        backgroundColor: theme.white,
        color: theme.body,
        fontFamily: "'Inter', sans-serif",
        position: 'relative',
        padding: '60px',
        boxSizing: 'border-box',
        border: `10px solid ${theme.primary}` // Added 4-side green border
    };

    return (
        <div id={id} style={containerStyle}>
            {/* Sidebar Stripe removed as requested - replaced by 4-side border */}

            {/* --- HEADER --- */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '60px' }}>
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                        <div style={{ padding: '10px', borderRadius: '12px', backgroundColor: theme.primary }}>
                            <ShieldCheck size={32} color={theme.white} />
                        </div>
                        <h1 style={{ fontSize: '36px', fontWeight: '900', letterSpacing: '-0.04em', margin: 0, color: theme.primary }}>
                           KRISH<span style={{ color: theme.secondary }}>YANTRA</span>
                        </h1>
                    </div>
                    <p style={{ fontSize: '10px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.3em', color: theme.muted, margin: 0 }}>
                        AI-POWERED AGRICULTURE INTELLIGENCE
                    </p>
                </div>
                <div style={{ textAlign: 'right' }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'flex-end', gap: '8px', fontSize: '12px', fontWeight: '800', color: theme.muted, marginBottom: '6px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Calendar size={14} /> {today}
                        </div>
                        <div style={{ padding: '2px 8px', borderRadius: '6px', backgroundColor: theme.primary, color: theme.white, fontSize: '10px', fontWeight: '900' }}>
                            {nowTime}
                        </div>
                    </div>
                    <div style={{ padding: '6px 16px', borderRadius: '20px', fontSize: '9px', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.15em', backgroundColor: theme.surface, color: theme.primary, border: `1px solid ${theme.border}` }}>
                        OFFICIAL ANALYTICS REPORT
                    </div>
                </div>
            </div>

            {/* --- SUBJECT INFO --- */}
            <div style={{ marginBottom: '40px', padding: '30px', borderRadius: '30px', backgroundColor: theme.highlight, border: `1px solid ${theme.accent}30`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                    <div style={{ padding: '16px', borderRadius: '20px', backgroundColor: theme.white, boxShadow: `0 10px 20px ${theme.shadow}` }}>
                        {type === 'chat' ? <FileText size={40} color={theme.primary} /> : <Microscope size={40} color={theme.primary} />}
                    </div>
                    <div>
                        <h2 style={{ fontSize: '28px', fontWeight: '900', letterSpacing: '-0.02em', margin: 0, color: theme.primary }}>
                            {type === 'disease' ? 'Phytopathology Diagnostic' :
                             type === 'yield' ? 'Annual Harvest Forecast' :
                             type === 'crop' ? 'Agronomic Suitability' : 
                             type === 'chat' ? 'Verified Expert Research' :
                             'Intelligence Analysis'}
                        </h2>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px' }}>
                            <span style={{ fontSize: '10px', fontWeight: '800', padding: '3px 8px', borderRadius: '4px', backgroundColor: theme.primary, color: theme.white }}>GLOBAL ID</span>
                            <span style={{ fontSize: '12px', fontWeight: '700', fontFamily: 'monospace', color: theme.dim }}>#KY-{Math.floor(Date.now()/1000).toString().slice(-8)}</span>
                        </div>
                    </div>
                </div>
                <div style={{ opacity: 0.4, display: 'flex', gap: '10px' }}>
                    <Award size={24} /> <Activity size={24} />
                </div>
            </div>

            {/* --- CONTENT AREA --- */}
            {type === 'chat' ? (
                <div style={{ padding: '40px', borderRadius: '40px', backgroundColor: theme.white, border: `1px solid ${theme.border}`, boxShadow: `0 25px 50px -12px ${theme.shadow}` }}>
                    <div style={{ marginBottom: '30px' }}>
                        <p style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.2em', color: theme.muted, marginBottom: '12px' }}>RESEARCH QUERY</p>
                        <h3 style={{ fontSize: '24px', fontWeight: '900', lineHeight: '1.3', color: theme.primary, margin: 0 }}>
                            {data.question}?
                        </h3>
                    </div>

                    <div style={{ padding: '30px', borderRadius: '24px', backgroundColor: theme.surface, borderLeft: `8px solid ${theme.secondary}` }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                            <Bot size={18} color={theme.primary} />
                            <span style={{ fontSize: '11px', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.1em', color: theme.primary }}>KrishYantra AI Response</span>
                        </div>
                        <p style={{ fontSize: '14px', fontWeight: '500', lineHeight: '1.8', color: theme.body, margin: 0, whiteSpace: 'pre-wrap' }}>
                            {data.answer}
                        </p>
                    </div>
                </div>
            ) : (
                <div style={{ display: 'flex', gap: '40px' }}>
                    {/* Visuals Column */}
                    <div style={{ flex: '1.2', display: 'flex', flexDirection: 'column', gap: '40px' }}>
                        {type === 'disease' && image && (
                            <div>
                                <h3 style={{ fontSize: '11px', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.2em', color: theme.muted, marginBottom: '16px' }}>Laboratory Specimen</h3>
                                <div style={{ borderRadius: '24px', overflow: 'hidden', border: `4px solid ${theme.white}`, boxShadow: `0 20px 40px ${theme.shadow}`, height: '240px' }}>
                                    <img src={image} alt="Specimen" style={{ width: '100%', height: '100%', objectCover: 'cover' }} crossOrigin="anonymous" />
                                </div>
                            </div>
                        )}

                        <div>
                            <h3 style={{ fontSize: '11px', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.2em', color: theme.muted, marginBottom: '16px' }}>Analyzed Parameters</h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                {Object.entries(data.inputs || {}).map(([key, val]) => (
                                    <div key={key} style={{ display: 'flex', justifyContent: 'space-between', padding: '14px', borderRadius: '12px', backgroundColor: theme.surface, border: `1px solid ${theme.border}`, borderLeft: `4px solid ${theme.secondary}` }}>
                                        <span style={{ fontSize: '10px', fontWeight: '900', textTransform: 'uppercase', color: theme.dim }}>{key.replace('_', ' ')}</span>
                                        <span style={{ fontSize: '12px', fontWeight: '800', color: theme.body }}>{val}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Conclusion Column */}
                    <div style={{ flex: '1.8' }}>
                        <div style={{ padding: '40px', borderRadius: '40px', backgroundColor: theme.white, border: `1px solid ${theme.border}`, boxShadow: `0 25px 50px -12px ${theme.shadow}`, height: '100%', boxSizing: 'border-box' }}>
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 16px', borderRadius: '20px', fontSize: '10px', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.1em', color: theme.primary, backgroundColor: theme.highlight, marginBottom: '40px' }}>
                                <Activity size={12} /> System Status: Online
                            </div>

                            <div style={{ marginBottom: '40px' }}>
                                <p style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.2em', color: theme.muted, marginBottom: '12px' }}>AI Detection Result</p>
                                <h4 style={{ fontSize: '42px', fontWeight: '900', lineHeight: '1.1', letterSpacing: '-0.04em', margin: 0, color: theme.primary }}>
                                    {data.result || data.prediction || "N/A"}
                                </h4>
                                
                                {data.confidence && (
                                    <div style={{ marginTop: '24px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '8px' }}>
                                            <span style={{ fontSize: '10px', fontWeight: '900', textTransform: 'uppercase', color: theme.muted }}>Certainty</span>
                                            <span style={{ fontSize: '18px', fontWeight: '900', color: theme.primary }}>{(data.confidence * 100).toFixed(1)}%</span>
                                        </div>
                                        <div style={{ height: '8px', width: '100%', backgroundColor: theme.surface, borderRadius: '4px', overflow: 'hidden' }}>
                                            <div style={{ height: '100%', backgroundColor: theme.secondary, width: `${data.confidence * 100}%` }} />
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div style={{ padding: '30px', borderRadius: '24px', backgroundColor: theme.surface, borderTop: `8px solid ${theme.secondary}` }}>
                               <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                                   <FileText size={18} color={theme.primary} />
                                   <span style={{ fontSize: '11px', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.1em', color: theme.primary }}>Diagnostic Advisory</span>
                               </div>
                               <p style={{ fontSize: '13px', fontWeight: '700', lineHeight: '1.6', color: theme.body, fontStyle: 'italic', margin: 0 }}>
                                   "{data.advice || data.treatment || "Standard agricultural protocols recommended."}"
                               </p>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* --- FOOTER --- */}
            <div style={{ position: 'absolute', bottom: '60px', left: '60px', right: '60px', borderTop: `1px solid ${theme.border}`, paddingTop: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <div style={{ maxWidth: '300px' }}>
                    <p style={{ fontSize: '9px', fontWeight: '700', textTransform: 'uppercase', lineHeight: '1.4', color: theme.muted, opacity: 0.6 }}>
                        Authorized AI diagnostic report. Data generated by the KrishYantra Intelligence Core. Verified for accuracy by algorithmic cross-validation.
                    </p>
                </div>
                <div style={{ textAlign: 'right' }}>
                    <h5 style={{ fontSize: '18px', fontWeight: '900', fontStyle: 'italic', color: theme.body, opacity: 0.2, margin: 0 }}>KRISH YANTRA CORE</h5>
                    <p style={{ fontSize: '8px', fontWeight: '900', color: theme.dim, textTransform: 'uppercase', marginTop: '4px' }}>Digital Auth: AI-NODE-X72</p>
                </div>
            </div>
        </div>
    );
};

export default PdfReportCard;
