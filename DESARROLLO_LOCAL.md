# Desarrollo Local

Esta guía explica cómo configurar el proyecto para desarrollo local.

## Configuración rápida

### 1. Crear archivo .env

Crea un archivo llamado `.env` en la raíz del proyecto (junto a `index.html`).

**Estructura del archivo .env:**
```
OPENAI_API_KEY=sk-tu-api-key-completa-de-openai-aqui
```

**Ejemplo:**
```
OPENAI_API_KEY=sk-proj-abc123def456ghi789jkl012mno345pqr678stu901vwx234yz
```

### 2. Obtener tu API key de OpenAI

1. Ve a https://platform.openai.com/api-keys
2. Inicia sesión en tu cuenta
3. Haz clic en "Create new secret key"
4. Copia la API key completa
5. Pégala en tu archivo `.env` después de `OPENAI_API_KEY=`

### 3. Verificar que .env está protegido

El archivo `.env` ya está en `.gitignore`, así que:
- ✅ NO se subirá a Git
- ✅ NO se subirá a Netlify
- ✅ Solo existe en tu máquina local

### 4. Ejecutar localmente

**Opción A: Con Netlify Dev (Recomendado)**

```bash
# 1. Instalar Netlify CLI (solo una vez)
npm install -g netlify-cli

# 2. Iniciar servidor local
netlify dev
```

Esto iniciará el servidor en `http://localhost:8888` y usará tu archivo `.env` automáticamente.

**Opción B: Con Python (solo para probar HTML/CSS/JS básico)**

```bash
# Desde la raíz del proyecto
python3 -m http.server 8000
```

⚠️ **Nota**: Esta opción NO ejecutará las funciones serverless de Netlify. Solo usa esta opción para probar la interfaz visual.

## Verificar que funciona

1. Abre http://localhost:8888
2. Abre la consola del navegador (F12)
3. Completa el formulario y haz clic en "Validar ideas"
4. En la consola deberías ver:
   - `🔵 Entorno detectado: localhost`
   - `🔵 Llamando a OpenAI en: http://localhost:8888/.netlify/functions/generate-scenarios`
   - `✅ Respuesta de OpenAI recibida`

## Solución de problemas

### El archivo .env no se lee

1. Verifica que el archivo se llame exactamente `.env` (con el punto al inicio)
2. Verifica que esté en la raíz del proyecto (mismo nivel que `index.html`)
3. Verifica que no tenga espacios alrededor del `=`
4. Verifica que la API key esté completa (debe empezar con `sk-` y ser larga)

### Error: "OPENAI_API_KEY no está configurada"

- Verifica que el archivo `.env` exista
- Verifica que tenga el formato correcto: `OPENAI_API_KEY=sk-...`
- Reinicia `netlify dev` después de crear/modificar el `.env`

### Error: "Incorrect API key provided"

- Verifica que tu API key sea válida en https://platform.openai.com/api-keys
- Verifica que tengas créditos en tu cuenta de OpenAI
- Verifica que hayas copiado la API key completa (sin espacios antes o después)

## Archivos importantes

- `.env` - Tu archivo local con la API key (NO se sube a Git)
- `.env.example` - Plantilla de ejemplo (sí se sube a Git)
- `.gitignore` - Lista de archivos que NO se suben a Git (incluye `.env`)

