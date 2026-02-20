import { useState } from 'react';
import { motion } from 'framer-motion';
import { Settings2, Key, Cpu, Shield, Eye, EyeOff, ExternalLink, Save, CheckCircle2, AlertCircle } from 'lucide-react';
import { GEMINI_MODELS } from '../services/geminiService';

function Section({ title, icon: Icon, children }) {
    return (
        <div className="rounded-2xl overflow-hidden" style={{ backgroundColor: '#111d35', border: '1px solid rgba(30,45,80,0.7)' }}>
            <div className="flex items-center gap-2.5 px-5 py-4" style={{ borderBottom: '1px solid rgba(30,45,80,0.5)', backgroundColor: 'rgba(30,45,80,0.2)' }}>
                <Icon className="w-4 h-4" style={{ color: '#3b82f6' }} />
                <h2 className="font-semibold text-sm" style={{ color: '#93c5fd' }}>{title}</h2>
            </div>
            <div className="p-5">{children}</div>
        </div>
    );
}

export default function ConfigView({ apiKey, onSaveApiKey, modelId, onModelChange }) {
    const [inputKey, setInputKey] = useState(apiKey || '');
    const [showKey, setShowKey] = useState(false);
    const [saved, setSaved] = useState(false);

    const handleSave = () => {
        onSaveApiKey(inputKey.trim());
        setSaved(true);
        setTimeout(() => setSaved(false), 2500);
    };

    const isConfigured = !!apiKey;

    return (
        <div className="px-8 py-8 max-w-2xl mx-auto">
            {/* Header */}
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
                <div className="flex items-center gap-2 mb-1">
                    <Settings2 className="w-4 h-4" style={{ color: '#3b82f6' }} />
                    <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: '#3b82f6' }}>Ajustes del sistema</span>
                </div>
                <h1 className="text-2xl font-bold" style={{ color: '#f1f5f9' }}>Configuración ARCA</h1>
                <p className="text-sm mt-1" style={{ color: '#64748b' }}>Gestión de credenciales e integración con servicios de IA</p>
            </motion.div>

            <div className="space-y-5">
                {/* API Key section */}
                <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}>
                    <Section title="Google Gemini API" icon={Key}>
                        {/* Status indicator */}
                        <div
                            className="flex items-center gap-2.5 p-3 rounded-xl mb-5"
                            style={{
                                backgroundColor: isConfigured ? 'rgba(16,185,129,0.08)' : 'rgba(245,158,11,0.08)',
                                border: isConfigured ? '1px solid rgba(16,185,129,0.25)' : '1px solid rgba(245,158,11,0.25)',
                            }}
                        >
                            {isConfigured
                                ? <CheckCircle2 className="w-4 h-4 flex-shrink-0" style={{ color: '#10b981' }} />
                                : <AlertCircle className="w-4 h-4 flex-shrink-0" style={{ color: '#f59e0b' }} />
                            }
                            <p className="text-sm" style={{ color: isConfigured ? '#6ee7b7' : '#fcd34d' }}>
                                {isConfigured ? 'API Key configurada y activa — Gemini listo para procesar facturas' : 'Sin API Key. El análisis de facturas no funcionará hasta configurarla.'}
                            </p>
                        </div>

                        <div className="space-y-2 mb-4">
                            <label className="text-sm font-medium" style={{ color: '#94a3b8' }}>API Key</label>
                            <div className="relative">
                                <input
                                    type={showKey ? 'text' : 'password'}
                                    value={inputKey}
                                    onChange={e => setInputKey(e.target.value)}
                                    placeholder="AIza..."
                                    className="w-full pr-10 px-4 py-3 rounded-xl text-sm font-mono outline-none transition-all"
                                    style={{ backgroundColor: 'rgba(8,12,20,0.8)', border: '1px solid rgba(30,45,80,0.8)', color: '#e2e8f0' }}
                                    onFocus={e => e.target.style.borderColor = '#3b82f6'}
                                    onBlur={e => e.target.style.borderColor = 'rgba(30,45,80,0.8)'}
                                />
                                <button type="button" onClick={() => setShowKey(!showKey)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: '#64748b' }}>
                                    {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>

                        <a
                            href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer"
                            className="flex items-center gap-1.5 text-xs mb-5 w-fit" style={{ color: '#3b82f6' }}
                        >
                            <ExternalLink className="w-3.5 h-3.5" />
                            Obtener API Key gratuita en Google AI Studio
                        </a>

                        <motion.button
                            onClick={handleSave}
                            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-all"
                            style={{
                                background: saved ? 'linear-gradient(135deg, #059669, #047857)' : 'linear-gradient(135deg, #2563eb, #7c3aed)',
                                boxShadow: saved ? '0 0 20px rgba(16,185,129,0.3)' : '0 0 20px rgba(59,130,246,0.3)',
                            }}
                        >
                            {saved ? <CheckCircle2 className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                            {saved ? '¡Guardado!' : 'Guardar API Key'}
                        </motion.button>
                    </Section>
                </motion.div>

                {/* Model selector */}
                <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.14 }}>
                    <Section title="Modelo de IA" icon={Cpu}>
                        <p className="text-sm mb-4" style={{ color: '#64748b' }}>
                            Seleccioná el modelo de Gemini a utilizar para el análisis de comprobantes.
                        </p>
                        <div className="space-y-2">
                            {GEMINI_MODELS.map(m => (
                                <button
                                    key={m.id}
                                    onClick={() => onModelChange(m.id)}
                                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-left"
                                    style={{
                                        backgroundColor: modelId === m.id ? 'rgba(59,130,246,0.1)' : 'rgba(8,12,20,0.5)',
                                        border: modelId === m.id ? '1px solid rgba(59,130,246,0.4)' : '1px solid rgba(30,45,80,0.6)',
                                    }}
                                >
                                    <div
                                        className="w-3 h-3 rounded-full flex-shrink-0 border-2 transition-all"
                                        style={{
                                            borderColor: modelId === m.id ? '#3b82f6' : '#334155',
                                            backgroundColor: modelId === m.id ? '#3b82f6' : 'transparent',
                                        }}
                                    />
                                    <div>
                                        <p className="text-sm font-medium" style={{ color: modelId === m.id ? '#93c5fd' : '#94a3b8' }}>{m.label}</p>
                                        <p className="text-xs font-mono mt-0.5" style={{ color: '#475569' }}>{m.id}</p>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </Section>
                </motion.div>

                {/* ARCA Certificates placeholder */}
                <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                    <Section title="Certificados ARCA / AFIP" icon={Shield}>
                        <div className="flex flex-col items-center py-6 gap-3">
                            <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ backgroundColor: 'rgba(30,45,80,0.4)' }}>
                                <Shield className="w-7 h-7" style={{ color: '#334155' }} />
                            </div>
                            <p className="text-sm font-medium" style={{ color: '#475569' }}>Gestión de certificados ARCA — Próximamente</p>
                            <p className="text-xs text-center max-w-xs" style={{ color: '#334155' }}>
                                Aquí podrás gestionar certificados digitales para consulta directa de CAE, contribuyentes y datos fiscales via webservices de ARCA.
                            </p>
                            <span className="text-xs px-3 py-1 rounded-full font-medium" style={{ backgroundColor: 'rgba(59,130,246,0.1)', color: '#60a5fa', border: '1px solid rgba(59,130,246,0.2)' }}>
                                En desarrollo
                            </span>
                        </div>
                    </Section>
                </motion.div>
            </div>
        </div>
    );
}
