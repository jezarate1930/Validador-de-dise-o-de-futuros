// Vercel Serverless Function para generar escenarios usando OpenAI
export default async function handler(req, res) {
  // Habilitar CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Manejar CORS preflight
  if (req.method === 'OPTIONS') {
    console.log('🔵 Respondiendo a OPTIONS (CORS preflight)');
    return res.status(200).end();
  }

  // Solo permitir POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    console.log('🔵 Función generate-scenarios ejecutada');
    console.log('🔵 Método HTTP:', req.method);
    console.log('🔵 Parseando body de la petición...');
    
    const { prompt } = req.body;
    console.log('🔵 Prompt recibido, longitud:', prompt?.length || 0);

    if (!prompt) {
      console.error('🔴 Error: Prompt no proporcionado');
      return res.status(400).json({ error: 'Prompt is required' });
    }

    // Verificar que existe la API key
    console.log('🔵 Verificando API key...');
    const apiKey = process.env.OPENAI_API_KEY;
    const hasApiKey = !!apiKey;
    const apiKeyLength = apiKey ? apiKey.length : 0;
    const apiKeyPrefix = apiKey ? apiKey.substring(0, 7) + '...' : 'no existe';
    
    console.log('🔵 API Key existe:', hasApiKey);
    console.log('🔵 API Key longitud:', apiKeyLength);
    console.log('🔵 API Key prefijo:', apiKeyPrefix);
    
    if (!apiKey) {
      console.error('🔴 ERROR: OPENAI_API_KEY no está configurada');
      return res.status(500).json({ 
        error: 'OpenAI API key no configurada. Por favor configura OPENAI_API_KEY en las variables de entorno de Vercel.',
        debug: {
          hasApiKey: false,
          envKeys: Object.keys(process.env).filter(key => key.includes('OPENAI') || key.includes('VERCEL'))
        }
      });
    }
    
    console.log('✅ API Key encontrada');

    // Verificar que el prompt no sea demasiado largo
    const promptLength = prompt.length;
    const estimatedTokens = Math.ceil(promptLength / 4);
    
    if (estimatedTokens > 8000) {
      console.warn(`Prompt muy largo: ${estimatedTokens} tokens estimados`);
    }

    // Llamar a OpenAI API con timeout interno
    console.log('🔵 Llamando a OpenAI API...');
    console.log('🔵 Tamaño del prompt:', prompt.length, 'caracteres');
    
    // Crear un timeout de 9 segundos para la petición a OpenAI
    // Vercel en producción (plan gratuito) tiene timeout de 10s por defecto
    // Plan Pro puede tener hasta 60s, pero usamos 9s para funcionar en plan Gratuito
    const timeoutMs = 9000; // 9 segundos para funcionar con plan Gratuito (10s límite, 1s margen)
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
    
    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini', // Modelo más rápido para reducir tiempo de respuesta
          messages: [
            {
              role: 'system',
              content: 'Eres un asistente experto en Diseño de Futuros y validación de productos. Generas análisis detallados y estructurados de escenarios futuros para productos SaaS. Responde de forma concisa y directa. IMPORTANTE: Siempre genera los 3 escenarios completos (A, B y C) sin omitir ninguno.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          temperature: 0.7,
          max_tokens: 800, // Reducido para cumplir timeout de 9s (~267 tokens por escenario)
          stream: false
        }),
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);

      console.log('🔵 Respuesta de OpenAI recibida, status:', response.status);
      
      if (!response.ok) {
        let errorData;
        try {
          errorData = await response.json();
        } catch (e) {
          errorData = { message: await response.text() };
        }
        console.error('🔴 Error de OpenAI:', errorData);
        console.error('🔴 Status:', response.status, response.statusText);
        return res.status(response.status).json({ 
          error: 'Error al generar escenarios',
          details: errorData,
          status: response.status,
          statusText: response.statusText
        });
      }

      const data = await response.json();
      
      if (!data.choices || !data.choices[0] || !data.choices[0].message) {
        console.error('Respuesta de OpenAI sin formato esperado:', data);
        return res.status(500).json({ 
          error: 'Respuesta de OpenAI sin formato esperado',
          details: data
        });
      }
      
      const content = data.choices[0].message.content;
      console.log('✅ Contenido recibido de OpenAI, longitud:', content?.length || 0);
      
      if (!content) {
        console.error('🔴 Error: Respuesta de OpenAI sin contenido:', data);
        return res.status(500).json({ 
          error: 'Respuesta de OpenAI sin contenido',
          details: data
        });
      }

      console.log('✅ Función completada exitosamente');
      return res.status(200).json({ 
        content,
        usage: data.usage 
      });
    } catch (fetchError) {
      clearTimeout(timeoutId);
      
      // Si el error es por timeout o abort, retornar error específico
      if (fetchError.name === 'AbortError' || fetchError.name === 'TimeoutError') {
        console.warn('⚠️ Timeout en petición a OpenAI (9 segundos). OpenAI tardó demasiado.');
        return res.status(504).json({ 
          error: 'OpenAI timeout',
          message: 'La petición a OpenAI excedió el tiempo límite de 9 segundos. El sistema usará el método local como fallback.',
          timeout: true
        });
      }
      
      // Para otros errores, relanzar el error para que se maneje en el catch externo
      throw fetchError;
    }

  } catch (error) {
    console.error('🔴 Error en la función:', error);
    console.error('🔴 Error stack:', error.stack);
    console.error('🔴 Error message:', error.message);
    return res.status(500).json({ 
      error: 'Error interno del servidor',
      message: error.message 
    });
  }
}

