import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Plus, Trash2, FileText, Building2, Search } from 'lucide-react';
import { formatearCUIT } from '../services/geminiService';

function getInitials(name) {
    if (!name) return '?';
    return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
}

const AVATAR_COLORS = [
    ['#3b82f6', '#1d4ed8'], ['#8b5cf6', '#6d28d9'],
    ['#10b981', '#059669'], ['#f59e0b', '#d97706'],
];

export default function ClientesView({ clients, historial, onAddClient, onRemoveClient }) {
    const [search, setSearch] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [newName, setNewName] = useState('');
    const [newCuit, setNewCuit] = useState('');
    const [confirmDelete, setConfirmDelete] = useState(null);

    const filtered = clients.filter(c =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.cuit.includes(search)
    );

    const getClientStats = (clientId) => ({
        total: historial.filter(h => h.clientId === clientId).length,
        validos: historial.filter(h => h.clientId === clientId && h.validacion?.es_valido).length,
    });

    const handleAdd = () => {
        if (!newName.trim()) return;
        onAddClient({ name: newName.trim(), cuit: newCuit.trim() });
        setNewName(''); setNewCuit(''); setShowForm(false);
    };

    return (
        <div className="px-8 py-8 max-w-4xl mx-auto">
            {/* Header */}
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
                <div className="flex items-center gap-2 mb-1">
                    <Users className="w-4 h-4" style={{ color: '#3b82f6' }} />
                    <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: '#3b82f6' }}>
                        Estudio contable
                    </span>
                </div>
                <div className="flex items-end justify-between">
                    <div>
                        <h1 className="text-2xl font-bold" style={{ color: '#f1f5f9' }}>Mis Clientes</h1>
                        <p className="text-sm mt-1" style={{ color: '#64748b' }}>
                            {clients.length} cliente{clients.length !== 1 ? 's' : ''} en cartera
                        </p>
                    </div>
                    <motion.button
                        onClick={() => setShowForm(!showForm)}
                        whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white"
                        style={{ background: 'linear-gradient(135deg, #2563eb, #7c3aed)', boxShadow: '0 0 20px rgba(59,130,246,0.3)' }}
                    >
                        <Plus className="w-4 h-4" />
                        Nuevo cliente
                    </motion.button>
                </div>
            </motion.div>

            {/* Add form */}
            <AnimatePresence>
                {showForm && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="rounded-2xl p-5 mb-5"
                        style={{ backgroundColor: '#111d35', border: '1px solid rgba(59,130,246,0.3)' }}
                    >
                        <h3 className="text-sm font-semibold mb-4" style={{ color: '#93c5fd' }}>Agregar cliente</h3>
                        <div className="grid grid-cols-2 gap-3 mb-4">
                            <div>
                                <label className="block text-xs mb-1.5" style={{ color: '#64748b' }}>Razón social *</label>
                                <input
                                    autoFocus type="text" placeholder="Empresa SA"
                                    value={newName} onChange={e => setNewName(e.target.value)}
                                    className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                                    style={{ backgroundColor: 'rgba(8,12,20,0.8)', border: '1px solid rgba(30,45,80,0.8)', color: '#e2e8f0' }}
                                    onFocus={e => e.target.style.borderColor = '#3b82f6'}
                                    onBlur={e => e.target.style.borderColor = 'rgba(30,45,80,0.8)'}
                                />
                            </div>
                            <div>
                                <label className="block text-xs mb-1.5" style={{ color: '#64748b' }}>CUIT</label>
                                <input
                                    type="text" placeholder="20-12345678-9"
                                    value={newCuit} onChange={e => setNewCuit(e.target.value)}
                                    onKeyDown={e => e.key === 'Enter' && handleAdd()}
                                    className="w-full px-3 py-2.5 rounded-xl text-sm outline-none font-mono"
                                    style={{ backgroundColor: 'rgba(8,12,20,0.8)', border: '1px solid rgba(30,45,80,0.8)', color: '#e2e8f0' }}
                                    onFocus={e => e.target.style.borderColor = '#3b82f6'}
                                    onBlur={e => e.target.style.borderColor = 'rgba(30,45,80,0.8)'}
                                />
                            </div>
                        </div>
                        <div className="flex gap-3 justify-end">
                            <button onClick={() => setShowForm(false)} className="px-4 py-2 rounded-xl text-sm" style={{ backgroundColor: 'rgba(30,45,80,0.4)', color: '#64748b' }}>Cancelar</button>
                            <button onClick={handleAdd} className="px-4 py-2 rounded-xl text-sm font-semibold text-white" style={{ background: 'linear-gradient(135deg, #2563eb, #7c3aed)' }}>Guardar</button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Search */}
            <div className="relative mb-5">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: '#475569' }} />
                <input
                    type="text" placeholder="Buscar por nombre o CUIT..."
                    value={search} onChange={e => setSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm outline-none"
                    style={{ backgroundColor: '#111d35', border: '1px solid rgba(30,45,80,0.7)', color: '#e2e8f0' }}
                    onFocus={e => e.target.style.borderColor = '#3b82f6'}
                    onBlur={e => e.target.style.borderColor = 'rgba(30,45,80,0.7)'}
                />
            </div>

            {/* Client cards */}
            {filtered.length === 0 ? (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16">
                    <Building2 className="w-12 h-12 mx-auto mb-3" style={{ color: '#1e3a5f' }} />
                    <p style={{ color: '#475569' }}>No hay clientes que coincidan</p>
                </motion.div>
            ) : (
                <div className="space-y-3">
                    {filtered.map((client, i) => {
                        const [c1, c2] = AVATAR_COLORS[client.id % AVATAR_COLORS.length];
                        const stats = getClientStats(client.id);
                        return (
                            <motion.div
                                key={client.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.05 }}
                                className="flex items-center gap-4 p-4 rounded-2xl transition-all"
                                style={{ backgroundColor: '#111d35', border: '1px solid rgba(30,45,80,0.7)' }}
                                onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(59,130,246,0.3)'}
                                onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(30,45,80,0.7)'}
                            >
                                <div className="w-11 h-11 rounded-xl flex items-center justify-center text-base font-bold text-white flex-shrink-0"
                                    style={{ background: `linear-gradient(135deg, ${c1}, ${c2})` }}>
                                    {getInitials(client.name)}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="font-semibold text-sm" style={{ color: '#e2e8f0' }}>{client.name}</p>
                                    <p className="text-xs font-mono mt-0.5" style={{ color: '#64748b' }}>{formatearCUIT(client.cuit) || '—'}</p>
                                </div>
                                <div className="flex items-center gap-6 flex-shrink-0">
                                    <div className="text-center">
                                        <p className="text-lg font-bold" style={{ color: '#60a5fa' }}>{stats.total}</p>
                                        <p className="text-xs" style={{ color: '#475569' }}>Facturas</p>
                                    </div>
                                    <div className="text-center">
                                        <p className="text-lg font-bold" style={{ color: '#34d399' }}>{stats.validos}</p>
                                        <p className="text-xs" style={{ color: '#475569' }}>Válidas</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setConfirmDelete(client.id)}
                                    className="p-2 rounded-xl transition-colors flex-shrink-0"
                                    style={{ color: '#475569' }}
                                    onMouseEnter={e => { e.currentTarget.style.color = '#ef4444'; e.currentTarget.style.backgroundColor = 'rgba(239,68,68,0.1)'; }}
                                    onMouseLeave={e => { e.currentTarget.style.color = '#475569'; e.currentTarget.style.backgroundColor = 'transparent'; }}
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </motion.div>
                        );
                    })}
                </div>
            )}

            {/* Delete confirmation */}
            <AnimatePresence>
                {confirmDelete && (
                    <>
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            className="fixed inset-0 z-40" style={{ backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
                            onClick={() => setConfirmDelete(null)} />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
                            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-80 p-6 rounded-2xl"
                            style={{ backgroundColor: '#0d1526', border: '1px solid rgba(239,68,68,0.4)' }}
                        >
                            <p className="font-semibold mb-2" style={{ color: '#fca5a5' }}>¿Eliminar cliente?</p>
                            <p className="text-sm mb-5" style={{ color: '#64748b' }}>Esta acción no se puede deshacer. El historial asociado se mantendrá.</p>
                            <div className="flex gap-3">
                                <button onClick={() => setConfirmDelete(null)} className="flex-1 py-2 rounded-xl text-sm" style={{ backgroundColor: 'rgba(30,45,80,0.5)', color: '#94a3b8' }}>Cancelar</button>
                                <button onClick={() => { onRemoveClient(confirmDelete); setConfirmDelete(null); }}
                                    className="flex-1 py-2 rounded-xl text-sm font-semibold text-white"
                                    style={{ backgroundColor: '#dc2626' }}>Eliminar</button>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
}
