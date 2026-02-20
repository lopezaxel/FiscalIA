import { useState } from 'react';
import { motion } from 'framer-motion';
import { History, CheckCircle2, XCircle, Download, Search, Filter, Trash2 } from 'lucide-react';
import { formatearMoneda, formatearCUIT } from '../services/geminiService';

function exportCSV(data) {
    const headers = ['Fecha', 'Cliente', 'Emisor', 'CUIT Emisor', 'Tipo', 'Número', 'CAE', 'Neto', 'IVA 21%', 'IVA 10.5%', 'Percepciones', 'Total', 'Válido'];
    const rows = data.map(h => [
        new Date(h.id).toLocaleDateString('es-AR'),
        h.clientName || '',
        h.emisor?.razon_social || '',
        h.emisor?.cuit || '',
        h.comprobante?.tipo || '',
        h.comprobante?.numero || '',
        h.comprobante?.cae || '',
        h.importes?.neto_gravado || 0,
        h.importes?.iva_21 || 0,
        h.importes?.iva_105 || 0,
        (h.importes?.percepcion_arca || 0) + (h.importes?.percepcion_iibb || 0),
        h.importes?.total || 0,
        h.validacion?.es_valido ? 'SI' : 'NO',
    ]);

    const csv = [headers, ...rows].map(r => r.map(v => `"${v}"`).join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fiscalia_historial_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
}

export default function HistorialView({ historial, clients, onClearHistorial }) {
    const [search, setSearch] = useState('');
    const [filterValid, setFilterValid] = useState('all'); // 'all' | 'valid' | 'invalid'

    const filtered = historial.filter(h => {
        const matchSearch =
            h.emisor?.razon_social?.toLowerCase().includes(search.toLowerCase()) ||
            h.comprobante?.numero?.includes(search) ||
            h.clientName?.toLowerCase().includes(search.toLowerCase());

        const matchFilter =
            filterValid === 'all' ||
            (filterValid === 'valid' && h.validacion?.es_valido) ||
            (filterValid === 'invalid' && !h.validacion?.es_valido);

        return matchSearch && matchFilter;
    });

    const sorted = [...filtered].reverse();

    return (
        <div className="px-8 py-8 max-w-5xl mx-auto">
            {/* Header */}
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
                <div className="flex items-center gap-2 mb-1">
                    <History className="w-4 h-4" style={{ color: '#3b82f6' }} />
                    <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: '#3b82f6' }}>Registros</span>
                </div>
                <div className="flex items-end justify-between">
                    <div>
                        <h1 className="text-2xl font-bold" style={{ color: '#f1f5f9' }}>Historial</h1>
                        <p className="text-sm mt-1" style={{ color: '#64748b' }}>{historial.length} comprobante{historial.length !== 1 ? 's' : ''} procesados</p>
                    </div>
                    <div className="flex gap-2">
                        {historial.length > 0 && (
                            <>
                                <button
                                    onClick={onClearHistorial}
                                    className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm border transition-all"
                                    style={{ borderColor: 'rgba(239,68,68,0.3)', color: '#ef4444', backgroundColor: 'rgba(239,68,68,0.08)' }}
                                >
                                    <Trash2 className="w-4 h-4" /> Limpiar
                                </button>
                                <motion.button
                                    onClick={() => exportCSV(sorted)}
                                    whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white"
                                    style={{ background: 'linear-gradient(135deg, #2563eb, #7c3aed)', boxShadow: '0 0 20px rgba(59,130,246,0.3)' }}
                                >
                                    <Download className="w-4 h-4" /> Exportar CSV
                                </motion.button>
                            </>
                        )}
                    </div>
                </div>
            </motion.div>

            {/* Filters */}
            <div className="flex gap-3 mb-5">
                <div className="relative flex-1">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: '#475569' }} />
                    <input
                        type="text" placeholder="Buscar por emisor, número o cliente..."
                        value={search} onChange={e => setSearch(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm outline-none"
                        style={{ backgroundColor: '#111d35', border: '1px solid rgba(30,45,80,0.7)', color: '#e2e8f0' }}
                        onFocus={e => e.target.style.borderColor = '#3b82f6'}
                        onBlur={e => e.target.style.borderColor = 'rgba(30,45,80,0.7)'}
                    />
                </div>
                <div className="flex gap-1 p-1 rounded-xl" style={{ backgroundColor: '#111d35', border: '1px solid rgba(30,45,80,0.7)' }}>
                    {[['all', 'Todos'], ['valid', 'Válidos'], ['invalid', 'Con error']].map(([v, l]) => (
                        <button key={v} onClick={() => setFilterValid(v)}
                            className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
                            style={{
                                backgroundColor: filterValid === v ? 'rgba(59,130,246,0.15)' : 'transparent',
                                color: filterValid === v ? '#93c5fd' : '#64748b',
                            }}>
                            {l}
                        </button>
                    ))}
                </div>
            </div>

            {/* Table */}
            {sorted.length === 0 ? (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16">
                    <History className="w-12 h-12 mx-auto mb-3" style={{ color: '#1e3a5f' }} />
                    <p style={{ color: '#475569' }}>
                        {historial.length === 0 ? 'No hay registros aún. Cargá tu primera factura.' : 'Sin resultados para el filtro aplicado.'}
                    </p>
                </motion.div>
            ) : (
                <motion.div
                    initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                    className="rounded-2xl overflow-hidden"
                    style={{ backgroundColor: '#111d35', border: '1px solid rgba(30,45,80,0.7)' }}
                >
                    {/* Table header */}
                    <div className="grid px-4 py-3 text-xs font-semibold uppercase tracking-wider"
                        style={{
                            gridTemplateColumns: '2fr 1.5fr 1fr 1fr 1fr 80px',
                            borderBottom: '1px solid rgba(30,45,80,0.6)',
                            backgroundColor: 'rgba(30,45,80,0.25)',
                            color: '#475569',
                        }}>
                        <span>Emisor / Cliente</span>
                        <span>Comprobante</span>
                        <span className="text-right">Total</span>
                        <span className="text-center">CAE</span>
                        <span className="text-center">Estado</span>
                        <span className="text-right">Fecha</span>
                    </div>

                    {sorted.map((item, i) => {
                        const esValido = item.validacion?.es_valido;
                        return (
                            <motion.div
                                key={item.id}
                                initial={{ opacity: 0, x: -8 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.03 }}
                                className="grid px-4 py-3 items-center"
                                style={{
                                    gridTemplateColumns: '2fr 1.5fr 1fr 1fr 1fr 80px',
                                    borderBottom: i < sorted.length - 1 ? '1px solid rgba(30,45,80,0.4)' : 'none',
                                    backgroundColor: i % 2 === 0 ? 'transparent' : 'rgba(30,45,80,0.1)',
                                }}
                                onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(59,130,246,0.05)'}
                                onMouseLeave={e => e.currentTarget.style.backgroundColor = i % 2 === 0 ? 'transparent' : 'rgba(30,45,80,0.1)'}
                            >
                                <div className="min-w-0 pr-2">
                                    <p className="text-sm font-medium truncate" style={{ color: '#e2e8f0' }}>{item.emisor?.razon_social || '—'}</p>
                                    <p className="text-xs truncate" style={{ color: '#64748b' }}>{item.clientName}</p>
                                </div>
                                <div className="min-w-0 pr-2">
                                    <p className="text-sm truncate font-mono" style={{ color: '#94a3b8' }}>{item.comprobante?.tipo} {item.comprobante?.numero}</p>
                                    <p className="text-xs truncate" style={{ color: '#475569' }}>{item.comprobante?.fecha_emision}</p>
                                </div>
                                <p className="text-sm font-mono font-semibold text-right" style={{ color: '#60a5fa' }}>
                                    {formatearMoneda(item.importes?.total)}
                                </p>
                                <p className="text-xs text-center font-mono" style={{ color: '#475569' }}>
                                    {item.comprobante?.cae ? `${String(item.comprobante.cae).slice(0, 8)}...` : '—'}
                                </p>
                                <div className="flex justify-center">
                                    <span
                                        className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium"
                                        style={{
                                            backgroundColor: esValido ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)',
                                            color: esValido ? '#10b981' : '#ef4444',
                                        }}
                                    >
                                        {esValido ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                                        {esValido ? 'OK' : 'Error'}
                                    </span>
                                </div>
                                <p className="text-xs text-right" style={{ color: '#475569' }}>
                                    {new Date(item.id).toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit' })}
                                </p>
                            </motion.div>
                        );
                    })}
                </motion.div>
            )}
        </div>
    );
}
