import { motion, AnimatePresence } from 'framer-motion';
import {
    CheckCircle2, XCircle, Building2, Hash, Calendar,
    ShieldCheck, ChevronRight, Copy, Check
} from 'lucide-react';
import { useState } from 'react';
import { formatearMoneda, formatearCUIT } from '../services/geminiService';

function CopyButton({ value }) {
    const [copied, setCopied] = useState(false);
    const handleCopy = () => {
        navigator.clipboard.writeText(String(value));
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };
    return (
        <button
            onClick={handleCopy}
            className="p-1 rounded transition-colors opacity-0 group-hover:opacity-100"
            style={{ color: copied ? '#10b981' : '#64748b' }}
            title="Copiar"
        >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
        </button>
    );
}

function InfoRow({ label, value, mono = false, copyable = false }) {
    return (
        <div className="flex justify-between items-center py-2.5 group" style={{ borderBottom: '1px solid rgba(30,45,80,0.5)' }}>
            <span className="text-sm" style={{ color: '#64748b' }}>{label}</span>
            <div className="flex items-center gap-1.5">
                <span
                    className="text-sm font-medium"
                    style={{ color: '#e2e8f0', fontFamily: mono ? 'JetBrains Mono, monospace' : undefined }}
                >
                    {value || '—'}
                </span>
                {copyable && value && <CopyButton value={value} />}
            </div>
        </div>
    );
}

function MontoRow({ label, value, highlight = false, isTotal = false }) {
    return (
        <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex justify-between items-center py-3 px-4"
            style={{
                borderBottom: '1px solid rgba(30,45,80,0.4)',
                backgroundColor: isTotal
                    ? 'rgba(59,130,246,0.08)'
                    : highlight
                        ? 'rgba(30,45,80,0.3)'
                        : 'transparent',
            }}
        >
            <span
                className="text-sm"
                style={{ color: isTotal ? '#93c5fd' : '#94a3b8', fontWeight: isTotal ? 600 : 400 }}
            >
                {label}
            </span>
            <span
                className="font-mono text-sm"
                style={{
                    color: isTotal ? '#60a5fa' : value > 0 ? '#e2e8f0' : '#475569',
                    fontWeight: isTotal ? 700 : 400,
                    fontSize: isTotal ? '1rem' : '0.875rem',
                }}
            >
                {formatearMoneda(value)}
            </span>
        </motion.div>
    );
}

export default function ResultsTable({ data, validacion, isShaking }) {
    if (!data) return null;

    const { emisor, receptor, comprobante, importes } = data;
    const esValido = validacion?.es_valido;

    return (
        <AnimatePresence>
            <motion.div
                key="results"
                className={`w-full space-y-4 slide-up ${isShaking ? 'shake' : ''}`}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
            >
                {/* Validation Banner */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.1 }}
                    className="flex items-center gap-3 p-4 rounded-xl"
                    style={{
                        backgroundColor: esValido ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
                        border: esValido ? '1px solid rgba(16,185,129,0.4)' : '1px solid rgba(239,68,68,0.4)',
                        boxShadow: esValido
                            ? '0 0 20px rgba(16,185,129,0.1)'
                            : '0 0 20px rgba(239,68,68,0.1)',
                    }}
                >
                    {esValido ? (
                        <CheckCircle2 className="w-5 h-5 flex-shrink-0" style={{ color: '#10b981' }} />
                    ) : (
                        <XCircle className="w-5 h-5 flex-shrink-0" style={{ color: '#ef4444' }} />
                    )}
                    <div>
                        <p className="text-sm font-semibold" style={{ color: esValido ? '#10b981' : '#ef4444' }}>
                            {esValido ? 'Comprobante válido · Matemática fiscal correcta' : 'Advertencia · Error en la matemática fiscal'}
                        </p>
                        {!esValido && (
                            <p className="text-xs mt-0.5" style={{ color: '#fca5a5' }}>
                                Diferencia detectada: {formatearMoneda(validacion?.diferencia)}
                            </p>
                        )}
                        {data.validacion_matematica?.observaciones && (
                            <p className="text-xs mt-0.5" style={{ color: '#94a3b8' }}>
                                {data.validacion_matematica.observaciones}
                            </p>
                        )}
                    </div>
                </motion.div>

                <div className="grid grid-cols-1 gap-4" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
                    {/* Emisor Card */}
                    <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15 }}
                        className="rounded-2xl p-5 glass-card"
                    >
                        <div className="flex items-center gap-2.5 mb-4">
                            <div className="p-1.5 rounded-lg" style={{ backgroundColor: 'rgba(59,130,246,0.15)' }}>
                                <Building2 className="w-4 h-4" style={{ color: '#3b82f6' }} />
                            </div>
                            <h3 className="font-semibold text-sm" style={{ color: '#93c5fd' }}>Emisor</h3>
                        </div>
                        <InfoRow label="Razón Social" value={emisor?.razon_social} />
                        <InfoRow label="CUIT" value={formatearCUIT(emisor?.cuit)} mono copyable />
                        <InfoRow label="Condición IVA" value={emisor?.condicion_iva} />
                        <InfoRow label="Domicilio" value={emisor?.domicilio} />
                    </motion.div>

                    {/* Comprobante Card */}
                    <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="rounded-2xl p-5 glass-card"
                    >
                        <div className="flex items-center gap-2.5 mb-4">
                            <div className="p-1.5 rounded-lg" style={{ backgroundColor: 'rgba(139,92,246,0.15)' }}>
                                <Hash className="w-4 h-4" style={{ color: '#a78bfa' }} />
                            </div>
                            <h3 className="font-semibold text-sm" style={{ color: '#c4b5fd' }}>Comprobante</h3>
                        </div>
                        <InfoRow label="Tipo" value={comprobante?.tipo} />
                        <InfoRow label="Número" value={comprobante?.numero} mono copyable />
                        <InfoRow label="Fecha Emisión" value={comprobante?.fecha_emision} />
                        <InfoRow label="CAE" value={comprobante?.cae} mono copyable />
                        <InfoRow label="Vto. CAE" value={comprobante?.fecha_vto_cae} />
                    </motion.div>

                    {/* Receptor Card (si hay datos) */}
                    {receptor?.razon_social && (
                        <motion.div
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.25 }}
                            className="rounded-2xl p-5 glass-card"
                        >
                            <div className="flex items-center gap-2.5 mb-4">
                                <div className="p-1.5 rounded-lg" style={{ backgroundColor: 'rgba(16,185,129,0.15)' }}>
                                    <Building2 className="w-4 h-4" style={{ color: '#10b981' }} />
                                </div>
                                <h3 className="font-semibold text-sm" style={{ color: '#6ee7b7' }}>Receptor</h3>
                            </div>
                            <InfoRow label="Razón Social" value={receptor?.razon_social} />
                            <InfoRow label="CUIT" value={formatearCUIT(receptor?.cuit)} mono copyable />
                            <InfoRow label="Domicilio" value={receptor?.domicilio} />
                        </motion.div>
                    )}
                </div>

                {/* Importes Table */}
                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="rounded-2xl overflow-hidden glass-card"
                >
                    <div
                        className="px-5 py-3.5 flex items-center gap-2.5"
                        style={{ borderBottom: '1px solid #1e2d50', backgroundColor: 'rgba(30,45,80,0.3)' }}
                    >
                        <ShieldCheck className="w-4 h-4" style={{ color: '#3b82f6' }} />
                        <h3 className="font-semibold text-sm" style={{ color: '#93c5fd' }}>Desglose de Importes</h3>
                    </div>

                    <div>
                        {importes?.neto_gravado > 0 && (
                            <MontoRow label="Neto Gravado" value={importes.neto_gravado} />
                        )}
                        {importes?.iva_21 > 0 && (
                            <MontoRow label="IVA 21%" value={importes.iva_21} />
                        )}
                        {importes?.iva_105 > 0 && (
                            <MontoRow label="IVA 10.5%" value={importes.iva_105} />
                        )}
                        {importes?.iva_27 > 0 && (
                            <MontoRow label="IVA 27%" value={importes.iva_27} />
                        )}
                        {importes?.percepcion_arca > 0 && (
                            <MontoRow label="Percepción ARCA" value={importes.percepcion_arca} />
                        )}
                        {importes?.percepcion_iibb > 0 && (
                            <MontoRow label="Percepción IIBB" value={importes.percepcion_iibb} />
                        )}
                        {importes?.no_gravado > 0 && (
                            <MontoRow label="No Gravado" value={importes.no_gravado} />
                        )}
                        <MontoRow label="TOTAL" value={importes?.total} isTotal />
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}
