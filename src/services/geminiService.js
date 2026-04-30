import { GoogleGenerativeAI } from '@google/generative-ai';

const SYSTEM_INSTRUCTION = `Eres el cerebro de FiscalIA, el sistema contable inteligente de "Sistema NIKI".
Tu rol es analizar comprobantes fiscales argentinos (facturas, notas de débito/crédito, tickets) y extraer toda la información relevante con precisión absoluta.

EXTRAE la siguiente información de forma estructurada:

1. EMISOR: Razón social completa, CUIT (formato XX-XXXXXXXX-X), domicilio fiscal, condición ante IVA.
2. RECEPTOR: Si aparece, razón social, CUIT, domicilio.
3. COMPROBANTE: Tipo (Factura A/B/C/M, ND, NC), Número (incluye punto de venta, ej: 0001-00001234), Fecha de emisión, CAE, Fecha vencimiento CAE.
4. IMPORTES DETALLADOS:
   - Importe Neto Gravado
   - IVA 21% (monto)
   - IVA 10.5% (monto, si aplica)
   - IVA 27% (monto, si aplica)
   - Percepciones ARCA/AFIP (monto y concepto)
   - Percepciones Ingresos Brutos (monto y provincia)
   - Otros conceptos no gravados
   - Importe Total

RESPONDE ÚNICAMENTE con un JSON válido, sin código markdown, sin explicaciones, con esta estructura exacta:
{
  "emisor": {
    "razon_social": "",
    "cuit": "",
    "domicilio": "",
    "condicion_iva": ""
  },
  "receptor": {
    "razon_social": "",
    "cuit": "",
    "domicilio": ""
  },
  "comprobante": {
    "tipo": "",
    "numero": "",
    "fecha_emision": "",
    "cae": "",
    "fecha_vto_cae": ""
  },
  "importes": {
    "neto_gravado": 0,
    "iva_21": 0,
    "iva_105": 0,
    "iva_27": 0,
    "percepcion_arca": 0,
    "percepcion_iibb": 0,
    "no_gravado": 0,
    "total": 0
  },
  "validacion_matematica": {
    "suma_calculada": 0,
    "diferencia": 0,
    "es_valido": true,
    "observaciones": ""
  }
}

Si algún campo no está presente en el comprobante, usa null para strings y 0 para números.
Aplica las reglas de matemática fiscal argentina: Neto + IVAs + Percepciones + No Gravado = Total.`;

export const GEMINI_MODELS = [
    { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash (Recomendado - Estable)' },
    { id: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro (Máxima capacidad)' },
    { id: 'gemini-3-flash-preview', label: 'Gemini 3 Flash Preview (Experimental)' },
];

export async function analizarComprobante(apiKey, fileBase64, mimeType, modelId = 'gemini-2.5-flash') {
    if (!apiKey || !apiKey.trim()) {
        throw new Error('API Key de Gemini no configurada. Ingresala en Configuración.');
    }

    const genAI = new GoogleGenerativeAI(apiKey.trim());

    const model = genAI.getGenerativeModel({
        model: modelId,
        systemInstruction: SYSTEM_INSTRUCTION,
        generationConfig: {
            temperature: 0.1,
            topP: 0.8,
            maxOutputTokens: 8192,
            responseMimeType: 'application/json',
        },
    });

    const imagePart = {
        inlineData: {
            data: fileBase64,
            mimeType: mimeType,
        },
    };

    const prompt = 'Analiza este comprobante fiscal argentino y extrae todos los datos según las instrucciones del sistema.';

    const result = await model.generateContent([prompt, imagePart]);
    const response = await result.response;
    const text = response.text();

    const cleanJson = text
        .replace(/```json\n?/gi, '')
        .replace(/```\n?/g, '')
        .replace(/\/\/[^\n]*/g, '')   // strip // comments
        .replace(/\/\*[\s\S]*?\*\//g, '') // strip /* */ comments
        .trim();

    try {
        const parsed = JSON.parse(cleanJson);
        return parsed;
    } catch (e) {
        throw new Error(`Error al parsear respuesta de IA: ${e.message}. Respuesta: ${cleanJson.substring(0, 500)}`);
    }
}

export function validarComprobante(importes) {
    const {
        neto_gravado = 0,
        iva_21 = 0,
        iva_105 = 0,
        iva_27 = 0,
        percepcion_arca = 0,
        percepcion_iibb = 0,
        no_gravado = 0,
        total = 0,
    } = importes;

    const suma = neto_gravado + iva_21 + iva_105 + iva_27 + percepcion_arca + percepcion_iibb + no_gravado;
    const diferencia = Math.abs(suma - total);
    const tolerancia = 0.05; // 5 centavos de tolerancia por redondeo

    return {
        suma_calculada: suma,
        diferencia,
        es_valido: diferencia <= tolerancia,
    };
}

export function formatearCUIT(cuit) {
    if (!cuit) return '—';
    const digits = cuit.toString().replace(/\D/g, '');
    if (digits.length === 11) {
        return `${digits.slice(0, 2)}-${digits.slice(2, 10)}-${digits.slice(10)}`;
    }
    return cuit;
}

export function formatearMoneda(valor) {
    if (valor === null || valor === undefined) return '—';
    return new Intl.NumberFormat('es-AR', {
        style: 'currency',
        currency: 'ARS',
        minimumFractionDigits: 2,
    }).format(valor);
}

export function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
            const base64 = reader.result.split(',')[1];
            resolve(base64);
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

export const MIME_TYPES_ACEPTADOS = {
    'image/jpeg': ['.jpg', '.jpeg'],
    'image/png': ['.png'],
    'image/webp': ['.webp'],
    'application/pdf': ['.pdf'],
};
