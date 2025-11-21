// Netlify Function para generar escenarios usando OpenAI
exports.handler = async (event, context) => {
  // Log de inicio de la función
  console.log('🔵 Función generate-scenarios ejecutada');
  console.log('🔵 Método HTTP:', event.httpMethod);
  console.log('🔵 Path:', event.path);
  
  // Manejar CORS preflight
  if (event.httpMethod === 'OPTIONS') {
    console.log('🔵 Respondiendo a OPTIONS (CORS preflight)');
    return {
      statusCode: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'POST, OPTIONS'
      },
      body: ''
    };
  }

  // Solo permitir POST
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Method not allowed' })
    };
  }

  try {
    console.log('🔵 Parseando body de la petición...');
    const { prompt } = JSON.parse(event.body);
    console.log('🔵 Prompt recibido, longitud:', prompt?.length || 0);

    if (!prompt) {
      console.error('🔴 Error: Prompt no proporcionado');
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Prompt is required' })
      };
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
      console.error('🔴 Variables de entorno disponibles:', Object.keys(process.env).filter(key => key.includes('OPENAI') || key.includes('NETLIFY')));
      return {
        statusCode: 500,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Headers': 'Content-Type',
          'Access-Control-Allow-Methods': 'POST, OPTIONS'
        },
        body: JSON.stringify({ 
          error: 'OpenAI API key no configurada. Por favor configura OPENAI_API_KEY en las variables de entorno de Netlify.',
          debug: {
            hasApiKey: false,
            envKeys: Object.keys(process.env).filter(key => key.includes('OPENAI') || key.includes('NETLIFY'))
          }
        })
      };
    }
    
    console.log('✅ API Key encontrada');

    // Verificar que el prompt no sea demasiado largo
    const promptLength = prompt.length;
    const estimatedTokens = Math.ceil(promptLength / 4); // Estimación aproximada
    
    if (estimatedTokens > 8000) {
      console.warn(`Prompt muy largo: ${estimatedTokens} tokens estimados`);
    }

    // Llamar a OpenAI API con timeout interno
    console.log('🔵 Llamando a OpenAI API...');
    console.log('🔵 Tamaño del prompt:', prompt.length, 'caracteres');
    
    // Crear un timeout de 9 segundos para la petición a OpenAI
    // Netlify en producción (plan gratuito) tiene timeout de 10s por defecto
    // Plan Pro puede tener hasta 26s, pero usamos 9s para funcionar en plan Gratuito
    // En local (Netlify Dev) el límite es 30s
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
        return {
          statusCode: response.status,
          headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Headers': 'Content-Type',
            'Access-Control-Allow-Methods': 'POST, OPTIONS'
          },
          body: JSON.stringify({ 
            error: 'Error al generar escenarios',
            details: errorData,
            status: response.status,
            statusText: response.statusText
          })
        };
      }

      const data = await response.json();
      
      if (!data.choices || !data.choices[0] || !data.choices[0].message) {
        console.error('Respuesta de OpenAI sin formato esperado:', data);
        return {
          statusCode: 500,
          headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Headers': 'Content-Type',
            'Access-Control-Allow-Methods': 'POST, OPTIONS'
          },
          body: JSON.stringify({ 
            error: 'Respuesta de OpenAI sin formato esperado',
            details: data
          })
        };
      }
      
      const content = data.choices[0].message.content;
      console.log('✅ Contenido recibido de OpenAI, longitud:', content?.length || 0);
      
      if (!content) {
        console.error('🔴 Error: Respuesta de OpenAI sin contenido:', data);
        return {
          statusCode: 500,
          headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Headers': 'Content-Type',
            'Access-Control-Allow-Methods': 'POST, OPTIONS'
          },
          body: JSON.stringify({ 
            error: 'Respuesta de OpenAI sin contenido',
            details: data
          })
        };
      }

      console.log('✅ Función completada exitosamente');
      return {
        statusCode: 200,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Headers': 'Content-Type',
          'Access-Control-Allow-Methods': 'POST, OPTIONS'
        },
        body: JSON.stringify({ 
          content,
          usage: data.usage 
        })
      };
    } catch (fetchError) {
      clearTimeout(timeoutId);
      
      // Si el error es por timeout o abort, retornar error específico
      if (fetchError.name === 'AbortError' || fetchError.name === 'TimeoutError') {
        console.warn('⚠️ Timeout en petición a OpenAI (22 segundos). OpenAI tardó demasiado.');
        return {
          statusCode: 504,
          headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Headers': 'Content-Type',
            'Access-Control-Allow-Methods': 'POST, OPTIONS'
          },
          body: JSON.stringify({ 
            error: 'OpenAI timeout',
            message: 'La petición a OpenAI excedió el tiempo límite de 22 segundos. El sistema usará el método local como fallback.',
            timeout: true
          })
        };
      }
      
      // Para otros errores, relanzar el error para que se maneje en el catch externo
      throw fetchError;
    }

  } catch (error) {
    console.error('🔴 Error en la función:', error);
    console.error('🔴 Error stack:', error.stack);
    console.error('🔴 Error message:', error.message);
    return {
      statusCode: 500,
      body: JSON.stringify({ 
        error: 'Error interno del servidor',
        message: error.message 
      })
    };
  }
};

