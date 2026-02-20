import { useCallback, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FileText, Image, X, Sparkles, AlertCircle } from 'lucide-react';

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
const MAX_SIZE_MB = 10;

export default function FileUpload({ onFileSelect, isProcessing }) {
    const [isDragging, setIsDragging] = useState(false);
    const [error, setError] = useState(null);
    const [selectedFile, setSelectedFile] = useState(null);
    const [preview, setPreview] = useState(null);

    const validateAndSetFile = useCallback((file) => {
        setError(null);
        if (!ACCEPTED_TYPES.includes(file.type)) {
            setError('Formato no soportado. Subí PDF, JPG, PNG o WEBP.');
            return;
        }
        if (file.size > MAX_SIZE_MB * 1024 * 1024) {
            setError(`El archivo supera el límite de ${MAX_SIZE_MB}MB.`);
            return;
        }
        setSelectedFile(file);
        if (file.type.startsWith('image/')) {
            const url = URL.createObjectURL(file);
            setPreview(url);
        } else {
            setPreview(null);
        }
        onFileSelect(file);
    }, [onFileSelect]);

    const handleDragOver = useCallback((e) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback(() => setIsDragging(false), []);

    const handleDrop = useCallback((e) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files[0];
        if (file) validateAndSetFile(file);
    }, [validateAndSetFile]);

    const handleInputChange = useCallback((e) => {
        const file = e.target.files[0];
        if (file) validateAndSetFile(file);
    }, [validateAndSetFile]);

    const clearFile = useCallback(() => {
        setSelectedFile(null);
        setPreview(null);
        setError(null);
        if (preview) URL.revokeObjectURL(preview);
    }, [preview]);

    return (
        <div className="w-full">
            <AnimatePresence mode="wait">
                {!selectedFile ? (
                    <motion.label
                        key="dropzone"
                        htmlFor="file-input"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.3 }}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        className="relative flex flex-col items-center justify-center w-full cursor-pointer rounded-2xl border-2 border-dashed transition-all duration-300"
                        style={{
                            minHeight: '260px',
                            borderColor: isDragging ? '#3b82f6' : '#1e2d50',
                            backgroundColor: isDragging ? 'rgba(59,130,246,0.06)' : 'rgba(13,21,38,0.8)',
                        }}
                        whileHover={{
                            borderColor: '#3b82f6',
                            backgroundColor: 'rgba(59,130,246,0.04)',
                            transition: { duration: 0.2 }
                        }}
                    >
                        {/* Animated center ring */}
                        <motion.div
                            className="relative flex items-center justify-center w-20 h-20 rounded-full mb-5"
                            style={{ backgroundColor: 'rgba(59,130,246,0.1)' }}
                            animate={isDragging ? {
                                scale: [1, 1.12, 1],
                                transition: { duration: 0.6, repeat: Infinity }
                            } : {}}
                        >
                            <motion.div
                                className="absolute inset-0 rounded-full pulse-ring"
                                style={{ borderColor: 'rgba(59,130,246,0.3)' }}
                            />
                            <motion.div
                                animate={{ rotate: isDragging ? 180 : 0 }}
                                transition={{ duration: 0.4 }}
                            >
                                <Upload className="w-8 h-8" style={{ color: '#3b82f6' }} />
                            </motion.div>
                        </motion.div>

                        <p className="text-lg font-semibold mb-1" style={{ color: '#e2e8f0' }}>
                            {isDragging ? '¡Soltá el archivo aquí!' : 'Arrastrar y soltar factura'}
                        </p>
                        <p className="text-sm mb-4" style={{ color: '#64748b' }}>
                            o hacé clic para seleccionar un archivo
                        </p>

                        <div className="flex gap-3">
                            {['PDF', 'JPG', 'PNG', 'WEBP'].map((fmt) => (
                                <span
                                    key={fmt}
                                    className="px-2.5 py-1 rounded-md text-xs font-medium"
                                    style={{
                                        backgroundColor: 'rgba(30,45,80,0.6)',
                                        color: '#94a3b8',
                                        border: '1px solid rgba(30,45,80,0.8)',
                                    }}
                                >
                                    {fmt}
                                </span>
                            ))}
                        </div>
                        <p className="text-xs mt-3" style={{ color: '#475569' }}>Tamaño máximo: {MAX_SIZE_MB}MB</p>

                        <input
                            id="file-input"
                            type="file"
                            className="hidden"
                            accept=".pdf,.jpg,.jpeg,.png,.webp"
                            onChange={handleInputChange}
                        />
                    </motion.label>
                ) : (
                    <motion.div
                        key="file-preview"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.3 }}
                        className="relative w-full rounded-2xl p-5 glass-card"
                        style={{ border: '1px solid rgba(59,130,246,0.3)' }}
                    >
                        <div className="flex items-center gap-4">
                            {/* Preview or Icon */}
                            <div
                                className="flex-shrink-0 w-16 h-16 rounded-xl overflow-hidden flex items-center justify-center"
                                style={{ backgroundColor: 'rgba(13,21,38,0.8)' }}
                            >
                                {preview ? (
                                    <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                                ) : (
                                    <FileText className="w-7 h-7" style={{ color: '#3b82f6' }} />
                                )}
                            </div>

                            <div className="flex-1 min-w-0">
                                <p className="font-medium truncate" style={{ color: '#e2e8f0' }}>
                                    {selectedFile.name}
                                </p>
                                <p className="text-sm mt-0.5" style={{ color: '#64748b' }}>
                                    {(selectedFile.size / 1024 / 1024).toFixed(2)} MB · {selectedFile.type}
                                </p>
                                <div className="flex items-center gap-2 mt-2">
                                    <span
                                        className="flex items-center gap-1.5 text-xs px-2 py-0.5 rounded-full"
                                        style={{ backgroundColor: 'rgba(16,185,129,0.15)', color: '#10b981', border: '1px solid rgba(16,185,129,0.3)' }}
                                    >
                                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                                        Listo para analizar
                                    </span>
                                </div>
                            </div>

                            {!isProcessing && (
                                <button
                                    onClick={clearFile}
                                    className="flex-shrink-0 p-2 rounded-lg transition-colors"
                                    style={{ color: '#64748b' }}
                                    onMouseEnter={e => e.currentTarget.style.color = '#ef4444'}
                                    onMouseLeave={e => e.currentTarget.style.color = '#64748b'}
                                    title="Eliminar archivo"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            )}
                        </div>

                        {/* Animated scanning line when processing */}
                        {isProcessing && (
                            <motion.div
                                className="absolute bottom-0 left-0 h-0.5 rounded-b-2xl"
                                style={{ backgroundColor: '#3b82f6' }}
                                initial={{ width: '0%' }}
                                animate={{ width: '100%' }}
                                transition={{ duration: 2.5, ease: 'easeInOut', repeat: Infinity }}
                            />
                        )}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Error feedback */}
            <AnimatePresence>
                {error && (
                    <motion.div
                        initial={{ opacity: 0, y: -8, height: 0 }}
                        animate={{ opacity: 1, y: 0, height: 'auto' }}
                        exit={{ opacity: 0, y: -8, height: 0 }}
                        className="flex items-center gap-2.5 mt-3 p-3 rounded-xl"
                        style={{
                            backgroundColor: 'rgba(239,68,68,0.1)',
                            border: '1px solid rgba(239,68,68,0.3)',
                            color: '#fca5a5',
                        }}
                    >
                        <AlertCircle className="w-4 h-4 flex-shrink-0" style={{ color: '#ef4444' }} />
                        <span className="text-sm">{error}</span>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
