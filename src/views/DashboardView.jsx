import { motion } from 'framer-motion';
import { FileText, CheckCircle2, XCircle, Clock, TrendingUp, Zap, ArrowRight } from 'lucide-react';
import { formatearMoneda } from '../services/geminiService';

function StatCard({ icon: Icon, label, value, color, delay = 0 }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay, duration: 0.4 }}
            className="rounded-2xl p-5"
            style={{
                backgroundColor: '#111d35',
                border: '1px solid rgba(30,45,80,0.7)',
            }}
        >
            <div className="flex items-start justify-between mb-4">
                <div
                    className="p-2.5 rounded-xl"
                    style={{ backgroundColor: `${color}18` }}
                >
                    <Icon className="w-5 h-5" style={{ color }} />
                </div>
                <span
                    className="text-xs px-2 py-0.5 rounded-full font-medium"
                    style={{ backgroundColor: `${color}15`, color }}
                >
                    Hoy
                </span>
            </div>
            <p className="text-2xl font-bold mb-1" style={{ color: '#f1f5f9' }}>{value}</p>
            <p className="text-sm" style={{ color: '#64748b' }}>{label}</p>
        </motion.div>
    );
}

function RecentRow({ item, index }) {
    const esValido = item.validacion?.es_valido;
    return (
        <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 + index * 0.06 }}
            className="flex items-center gap-4 px-4 py-3 rounded-xl"
            style={{
                backgroundColor: index % 2 === 0 ? 'rgba(17,29,53,0.5)' : 'transparent',
                border: '1px solid transparent',
            }}
            onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(30,45,80,0.6)'}
            onMouseLeave={e => e.currentTarget.style.borderColor = 'transparent'}
        >
            <div
                className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: esValido ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)' }}
            >
                {esValido
                    ? <CheckCircle2 className="w-4 h-4" style={{ color: '#10b981' }} />
                    : <XCircle className="w-4 h-4" style={{ color: '#ef4444' }} />
                }
            </div>
            <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate" style={{ color: '#e2e8f0' }}>
                    {item.emisor?.razon_social || 'Emisor desconocido'}
                </p>
                <p className="text-xs truncate" style={{ color: '#64748b' }}>
                    {item.comprobante?.tipo} · {item.comprobante?.numero}
                </p>
            </div>
            <div className="text-right flex-shrink-0">
                <p className="text-sm font-mono font-semibold" style={{ color: '#93c5fd' }}>
                    {formatearMoneda(item.importes?.total)}
                </p>
                <p className="text-xs" style={{ color: '#475569' }}>{item.clientName}</p>
            </div>
        </motion.div>
    );
}

export default function DashboardView({ historial, onNavigate, activeClient }) {
    const total = historial.length;
    const validos = historial.filter(h => h.validacion?.es_valido).length;
    const errores = total - validos;
    const recent = [...historial].reverse().slice(0, 6);

    const totalImporte = historial.reduce((sum, h) => sum + (h.importes?.total || 0), 0);

    return (
        <div className="px-8 py-8 max-w-5xl mx-auto">
            {/* Page header */}
            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8"
            >
                <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: '#3b82f6' }}>
                        Sistema NIKI
                    </span>
                </div>
                <h1 className="text-2xl font-bold" style={{ color: '#f1f5f9' }}>
                    Dashboard{activeClient ? ` · ${activeClient.name}` : ''}
                </h1>
                <p className="text-sm mt-1" style={{ color: '#64748b' }}>
                    Resumen de actividad fiscal del estudio
                </p>
            </motion.div>

            {/* Stats grid */}
            <div className="grid grid-cols-2 gap-4 mb-8" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
                <StatCard icon={FileText} label="Comprobantes procesados" value={total} color="#3b82f6" delay={0.05} />
                <StatCard icon={CheckCircle2} label="Validados correctamente" value={validos} color="#10b981" delay={0.1} />
                <StatCard icon={XCircle} label="Con errores fiscales" value={errores} color="#ef4444" delay={0.15} />
                <StatCard icon={TrendingUp} label="Total procesado" value={formatearMoneda(totalImporte)} color="#8b5cf6" delay={0.2} />
            </div>

            {/* Recent activity */}
            <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="rounded-2xl overflow-hidden"
                style={{ backgroundColor: '#111d35', border: '1px solid rgba(30,45,80,0.7)' }}
            >
                <div
                    className="px-5 py-4 flex items-center justify-between"
                    style={{ borderBottom: '1px solid rgba(30,45,80,0.6)' }}
                >
                    <div className="flex items-center gap-2.5">
                        <Clock className="w-4 h-4" style={{ color: '#3b82f6' }} />
                        <h2 className="font-semibold text-sm" style={{ color: '#93c5fd' }}>Actividad reciente</h2>
                    </div>
                    <button
                        onClick={() => onNavigate('historial')}
                        className="flex items-center gap-1 text-xs transition-colors"
                        style={{ color: '#3b82f6' }}
                        onMouseEnter={e => e.currentTarget.style.color = '#60a5fa'}
                        onMouseLeave={e => e.currentTarget.style.color = '#3b82f6'}
                    >
                        Ver todo <ArrowRight className="w-3 h-3" />
                    </button>
                </div>

                {recent.length === 0 ? (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex flex-col items-center justify-center py-14 gap-3"
                    >
                        <div
                            className="w-14 h-14 rounded-2xl flex items-center justify-center"
                            style={{ backgroundColor: 'rgba(30,45,80,0.4)' }}
                        >
                            <Zap className="w-6 h-6" style={{ color: '#334155' }} />
                        </div>
                        <p className="text-sm" style={{ color: '#475569' }}>Sin comprobantes procesados aún</p>
                        <button
                            onClick={() => onNavigate('carga')}
                            className="text-xs px-4 py-2 rounded-lg font-medium transition-all"
                            style={{
                                background: 'linear-gradient(135deg, #2563eb, #7c3aed)',
                                color: '#fff',
                            }}
                        >
                            Cargar primera factura
                        </button>
                    </motion.div>
                ) : (
                    <div className="p-2">
                        {recent.map((item, i) => (
                            <RecentRow key={item.id} item={item} index={i} />
                        ))}
                    </div>
                )}
            </motion.div>
        </div>
    );
}
