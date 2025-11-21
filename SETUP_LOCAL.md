# 🚀 Configuración Local Rápida

Guía para configurar el entorno local y probar sin hacer deploys.

## 📋 Requisitos previos

1. **Node.js** instalado (versión 16 o superior)
   - Verifica: `node --version`
   - Si no lo tienes, descárgalo de: https://nodejs.org/

2. **Netlify CLI** instalado globalmente
   ```bash
   npm install -g netlify-cli
   ```

3. **API Key de OpenAI**
   - Obtén tu API key en: https://platform.openai.com/api-keys

## ⚡ Setup rápido (5 minutos)

### Paso 1: Crear archivo .env

En la raíz del proyecto (junto a `index.html`), crea un archivo llamado `.env` con este contenido:

```bash
OPENAI_API_KEY=sk-tu-api-key-completa-aqui
```

**Importante:**
- Reemplaza `sk-tu-api-key-completa-aqui` con tu API key real de OpenAI
- Debe empezar con `sk-`
- No dejes espacios alrededor del `=`

### Paso 2: Instalar dependencias (solo una vez)

```bash
npm install
```

### Paso 3: Iniciar servidor local

```bash
npm run dev
```

O si prefieres que se abra automáticamente en el navegador:

```bash
npm run dev:open
```

Esto iniciará el servidor en: **http://localhost:8888**

## ✅ Verificar que funciona

1. Abre http://localhost:8888 en tu navegador
2. Completa el formulario con una idea de prueba
3. Haz clic en "Validar ideas"
4. Revisa la consola del navegador (F12):
   - Deberías ver `🔵 Entorno detectado: localhost`
   - Deberías ver `✅ Respuesta de OpenAI recibida`

## 🔍 Solución de problemas

### Error: "OPENAI_API_KEY no está configurada"

**Solución:**
1. Verifica que el archivo `.env` exista en la raíz del proyecto
2. Verifica que tenga exactamente: `OPENAI_API_KEY=sk-...`
3. Reinicia `npm run dev` después de crear/modificar el `.env`

### Error: "netlify: command not found"

**Solución:**
```bash
npm install -g netlify-cli
```

### Error: "Cannot find module"

**Solución:**
```bash
npm install
```

### El servidor no inicia

**Solución:**
1. Verifica que el puerto 8888 no esté en uso:
   ```bash
   lsof -ti:8888 | xargs kill -9
   ```
2. Reinicia el servidor:
   ```bash
   npm run dev
   ```

## 📝 Flujo de desarrollo

1. **Edita el código** (HTML, CSS, JavaScript)
2. **Guarda los archivos** (los cambios se recargan automáticamente)
3. **Prueba en el navegador** (http://localhost:8888)
4. **Revisa la consola** para ver logs y errores
5. **Repite** hasta que todo funcione

## 🎯 Ventajas del desarrollo local

- ✅ **Cambios instantáneos**: No necesitas deployar para ver cambios
- ✅ **Debugging fácil**: Puedes usar `console.log` y ver los resultados inmediatamente
- ✅ **Sin límites**: Prueba tantas veces como quieras sin preocuparte por límites de API
- ✅ **Rápido**: Las respuestas son más rápidas sin pasar por Netlify
- ✅ **Offline**: Puedes trabajar sin conexión (excepto para llamar a OpenAI)

## 🔐 Seguridad

- El archivo `.env` está en `.gitignore` y **NO se subirá a Git**
- Tu API key solo existe en tu máquina local
- Las llamadas a OpenAI pasan por la función serverless local (igual que en producción)

## 📚 Más información

- Ver `DESARROLLO_LOCAL.md` para más detalles
- Ver `CONFIGURACION_OPENAI.md` para configuración de producción

