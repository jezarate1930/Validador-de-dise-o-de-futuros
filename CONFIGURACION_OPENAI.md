# Configuración de OpenAI

Este documento explica cómo configurar la integración con OpenAI para que el validador genere escenarios usando IA.

## Requisitos

1. **Cuenta de OpenAI** con acceso a la API
2. **API Key de OpenAI** (obtener en: https://platform.openai.com/api-keys)
3. **Proyecto desplegado en Netlify** (o servidor con funciones serverless)

## Pasos de configuración

### 1. Obtener API Key de OpenAI

1. Ve a https://platform.openai.com/
2. Inicia sesión o crea una cuenta
3. Ve a https://platform.openai.com/api-keys
4. Haz clic en "Create new secret key"
5. Copia la clave (solo se muestra una vez)

### 2. Configurar en Netlify

#### Opción A: Usando la interfaz de Netlify

1. Ve a tu dashboard de Netlify: https://app.netlify.com
2. Selecciona tu sitio
3. Ve a **Site settings** → **Environment variables**
4. Agrega una nueva variable:
   - **Key**: `OPENAI_API_KEY` ⚠️ **IMPORTANTE**: Debe ser exactamente `OPENAI_API_KEY` (con "AI", no "IA")
   - **Value**: Tu API key de OpenAI (debe empezar con `sk-`)
5. Haz clic en **Save**

#### Opción B: Usando Netlify CLI

```bash
netlify env:set OPENAI_API_KEY "sk-..."
```

### 3. Verificar configuración

1. Ve a tu sitio en Netlify
2. Haz clic en **Functions** en el menú lateral
3. Deberías ver `generate-scenarios` listada
4. Prueba el validador - debería usar OpenAI para generar los escenarios

## Desarrollo local

Para probar localmente con Netlify Dev:

### Opción 1: Usar archivo .env local (Recomendado)

1. Crea un archivo `.env` en la raíz del proyecto:
   ```bash
   # En la raíz del proyecto
   touch .env
   ```

2. Agrega tu API key en el archivo `.env`:
   ```
   OPENAI_API_KEY=sk-tu-api-key-completa-aqui
   ```
   
   ⚠️ **Importante**: 
   - El archivo `.env` ya está en `.gitignore` y NO se subirá a Git
   - Reemplaza `sk-tu-api-key-completa-aqui` con tu API key real de OpenAI
   - No dejes espacios alrededor del `=`

3. Instala Netlify CLI (si no lo tienes):
   ```bash
   npm install -g netlify-cli
   ```

4. Inicia Netlify Dev:
   ```bash
   netlify dev
   ```
   
   Netlify Dev automáticamente leerá el archivo `.env` y usará esas variables.

5. Abre http://localhost:8888

### Opción 2: Usar variables de Netlify en desarrollo local

Si ya tienes la API key configurada en Netlify:

1. Instala Netlify CLI:
   ```bash
   npm install -g netlify-cli
   ```

2. Inicia sesión en Netlify:
   ```bash
   netlify login
   ```

3. Conecta tu proyecto a Netlify:
   ```bash
   netlify link
   ```

4. Inicia Netlify Dev:
   ```bash
   netlify dev
   ```
   
   Netlify Dev automáticamente descargará las variables de entorno de tu sitio en Netlify.

### Verificar que funciona

Cuando ejecutes `netlify dev`, deberías ver en la consola:
```
◈ Netlify Dev ◈
   Server now ready on http://localhost:8888
```

Luego, cuando uses el validador, revisa la consola del navegador:
- Si ves `✅ Respuesta de OpenAI recibida` = Funcionó ✅
- Si ves errores de API key = Verifica que tu `.env` tenga la API key correcta

## Modelos de OpenAI

El código está configurado para usar `gpt-4o` por defecto. Puedes cambiar el modelo en:

`netlify/functions/generate-scenarios.js` (línea ~35)

Modelos disponibles:
- `gpt-4o` (recomendado, mejor calidad)
- `gpt-4-turbo` (alternativa más rápida)
- `gpt-4` (versión estándar)
- `gpt-3.5-turbo` (más económico pero menos preciso)

## Costos

OpenAI cobra por uso de la API:
- **gpt-4o**: ~$2.50 por millón de tokens de entrada, ~$10 por millón de tokens de salida
- **gpt-4-turbo**: ~$10 por millón de tokens de entrada, ~$30 por millón de tokens de salida
- **gpt-3.5-turbo**: ~$0.50 por millón de tokens de entrada, ~$1.50 por millón de tokens de salida

Una validación típica consume aproximadamente 3,000-5,000 tokens.

## Troubleshooting

### Error: "OpenAI API key no configurada"

- Verifica que la variable `OPENAI_API_KEY` esté configurada en Netlify
- Asegúrate de haber hecho deploy después de configurar la variable
- Reinicia el sitio si es necesario

### Error: "Error al generar escenarios"

- Verifica que tu API key sea válida
- Verifica que tengas créditos en tu cuenta de OpenAI
- Revisa los logs de la función en Netlify (Site → Functions → generate-scenarios → Logs)

### El validador usa método local (fallback)

- Esto significa que OpenAI no está disponible o hubo un error
- Revisa la consola del navegador para ver el error específico
- Verifica que la función serverless esté desplegada correctamente

## Seguridad

⚠️ **Importante**: Nunca expongas tu API key en el código del frontend. La función serverless mantiene la API key segura en el servidor.

- La API key solo existe en las variables de entorno de Netlify
- El frontend nunca tiene acceso directo a la API key
- Todas las llamadas pasan por la función serverless

