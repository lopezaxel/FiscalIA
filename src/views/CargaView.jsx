import { useState, useCallback, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles, RefreshCw, AlertTriangle, Upload } from 'lucide-react';
import FileUpload from '../components/FileUpload';
import SkeletonLoader from '../components/SkeletonLoader';
import ResultsTable from '../components/ResultsTable';
import { analizarComprobante, validarComprobante, fileToBase64 } from '../services/geminiService';

export default function CargaView({ apiKey, modelId, activeClient, onSaveToHistorial }) {
    const [selectedFile, setSelectedFile] = useState(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [result, setResult] = useState(null);
    const [validacion, setValidacion] = useState(null);
    const [error, setError] = useState(null);
    const [isShaking, setIsShaking] = useState(false);
    const resultsRef = useRef(null);

    const handleFileSelect = useCallback((file) => {
        setSelectedFile(file);
        setResult(null);
        setError(null);
        setValidacion(null);
    }, []);

    const triggerShake = () => {
        setIsShaking(true);
        setTimeout(() => setIsShaking(false), 600);
    };

    const handleAnalizar = useCallback(async () => {
        if (!selectedFile || !apiKey) return;

        setIsProcessing(true);
        setError(null);
        setResult(null);
        setValidacion(null);

        try {
            const base64 = await fileToBase64(selectedFile);
            const data = await analizarComprobante(apiKey, base64, selectedFile.type, modelId);
            const val = validarComprobante(data.importes);

            data.id = Date.now();
            data.clientId = activeClient?.id;
            data.clientName = activeClient?.name || 'Sin cliente';
            data.validacion = val;

            setResult(data);
            setValidacion(val);

            if (!val.es_valido) {
                triggerShake();
            } else {
                onSaveToHistorial(data);
            }

            setTimeout(() => {
                resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 200);
        } catch (err) {
            setError(err.message || 'Error inesperado al procesar el comprobante.');
        } finally {
            setIsProcessing(false);
        }
    }, [selectedFile, apiKey, modelId, activeClient, onSaveToHistorial]);

    const handleConfirmSave = () => {
        if (result) {
            onSaveToHistorial(result);
        }
    };

    const handleReset = useCallback(() => {
        setSelectedFile(null);
        setResult(null);
        setError(null);
        setValidacion(null);
        setIsShaking(false);
    }, []);

    return (
        <div className="px-8 py-8 max-w-3xl mx-auto">
            {/* Header */}
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
                <div className="flex items-center gap-2 mb-1">
                    <Upload className="w-4 h-4" style={{ color: '#3b82f6' }} />
                    <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: '#3b82f6' }}>
                        Carga de comprobantes
                    </span>
                </div>
                <h1 className="text-2xl font-bold" style={{ color: '#f1f5f9' }}>
                    Analizar Factura
                </h1>
                <p className="text-sm mt-1" style={{ color: '#64748b' }}>
                    {activeClient
                        ? `Cliente: ${activeClient.name} · ${activeClient.cuit}`
                        : 'Seleccioná un cliente en el sidebar para asociar el comprobante'}
                </p>
            </motion.div>

            {/* Upload card */}
            <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08 }}
                className="rounded-2xl p-6 mb-5"
                style={{ backgroundColor: '#111d35', border: '1px solid rgba(30,45,80,0.7)' }}
            >
                <FileUpload onFileSelect={handleFileSelect} isProcessing={isProcessing} />

                <AnimatePresence>
                    {selectedFile && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="flex gap-3 mt-5"
                        >
                            <button
                                onClick={handleReset}
                                disabled={isProcessing}
                                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all border"
                                style={{ borderColor: 'rgba(30,45,80,0.8)', color: '#64748b', backgroundColor: 'transparent' }}
                                onMouseEnter={e => e.currentTarget.style.borderColor = '#3b82f6'}
                                onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(30,45,80,0.8)'}
                            >
                                <RefreshCw className="w-4 h-4" /> Limpiar
                            </button>

                            <motion.button
                                onClick={handleAnalizar}
                                disabled={isProcessing || !apiKey}
                                whileHover={!isProcessing && apiKey ? { scale: 1.02 } : {}}
                                whileTap={!isProcessing && apiKey ? { scale: 0.98 } : {}}
                                className="flex-1 flex items-center justify-center gap-2.5 px-5 py-2.5 rounded-xl text-sm font-semibold text-white"
                                style={{
                                    background: (isProcessing || !apiKey) ? 'rgba(30,45,80,0.5)' : 'linear-gradient(135deg, #2563eb, #7c3aed)',
                                    boxShadow: (!isProcessing && apiKey) ? '0 0 25px rgba(59,130,246,0.35)' : 'none',
                                    cursor: (isProcessing || !apiKey) ? 'not-allowed' : 'pointer',
                                }}
                                title={!apiKey ? 'Configurá la API Key en la sección Configuración ARCA' : ''}
                            >
                                {isProcessing ? (
                                    <>
                                        <motion.div
                                            className="w-4 h-4 rounded-full border-2 border-white border-t-transparent"
                                            animate={{ rotate: 360 }}
                                            transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
                                        />
                                        Analizando con Gemini...
                                    </>
                                ) : (
                                    <>
                                        <Sparkles className="w-4 h-4" />
                                        {!apiKey ? 'Configurar API Key primero' : 'Analizar con Gemini IA'}
                                    </>
                                )}
                            </motion.button>
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>

            {/* Error */}
            <AnimatePresence>
                {error && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="flex items-start gap-3 p-4 rounded-2xl mb-5"
                        style={{ backgroundColor: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.35)' }}
                    >
                        <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: '#ef4444' }} />
                        <div>
                            <p className="text-sm font-semibold mb-0.5" style={{ color: '#fca5a5' }}>Error al procesar</p>
                            <p className="text-sm" style={{ color: '#f87171' }}>{error}</p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Skeleton */}
            <AnimatePresence>
                {isProcessing && <SkeletonLoader />}
            </AnimatePresence>

            {/* Results */}
            <div ref={resultsRef}>
                <AnimatePresence>
                    {result && !isProcessing && (
                        <>
                            <ResultsTable data={result} validacion={validacion} isShaking={isShaking} />

                            {/* Save to historial button (only if valid and not already saved) */}
                            {!validacion?.es_valido && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="mt-4"
                                >
                                    <button
                                        onClick={handleConfirmSave}
                                        className="w-full py-3 rounded-xl text-sm font-medium border transition-all"
                                        style={{
                                            borderColor: 'rgba(245,158,11,0.4)',
                                            color: '#fcd34d',
                                            backgroundColor: 'rgba(245,158,11,0.08)',
                                        }}
                                    >
                                        Guardar en historial de todas formas (con advertencia)
                                    </button>
                                </motion.div>
                            )}
                        </>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}
