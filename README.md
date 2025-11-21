# 🎯 Validador de Diseño de Futuros

Herramienta para validar ideas de producto usando metodología de Diseño de Futuros para UBITS.

## 🚀 Inicio Rápido (Desarrollo Local)

### Opción 1: Setup Automático

```bash
# Ejecuta el script de configuración
bash setup-local.sh
```

### Opción 2: Setup Manual

1. **Instala Netlify CLI** (solo una vez):
   ```bash
   npm install -g netlify-cli
   ```

2. **Instala dependencias**:
   ```bash
   npm install
   ```

3. **Crea archivo `.env`** en la raíz del proyecto:
   ```
   OPENAI_API_KEY=sk-tu-api-key-aqui
   ```

4. **Inicia el servidor local**:
   ```bash
   npm run dev
   ```

5. **Abre en el navegador**: http://localhost:8888

## 📝 Scripts Disponibles

- `npm run dev` - Inicia servidor local (http://localhost:8888)
- `npm run dev:open` - Inicia servidor y abre en el navegador automáticamente
- `npm start` - Alias para `npm run dev`

## 🔧 Configuración

### Variables de Entorno

Crea un archivo `.env` en la raíz del proyecto:

```
OPENAI_API_KEY=sk-tu-api-key-completa-de-openai
```

**Nota:** El archivo `.env` está en `.gitignore` y no se subirá a Git.

## 📚 Documentación

- **`SETUP_LOCAL.md`** - Guía completa para desarrollo local
- **`DESARROLLO_LOCAL.md`** - Detalles sobre desarrollo local
- **`CONFIGURACION_OPENAI.md`** - Configuración de OpenAI para producción

## 🏗️ Estructura del Proyecto

```
├── index.html          # Página principal
├── js/
│   ├── app.js         # Lógica principal de la aplicación
│   ├── rules.js       # Lógica de validación y generación de prompts
│   └── renderer.js    # Renderizado de resultados
├── netlify/
│   └── functions/
│       └── generate-scenarios.js  # Función serverless para OpenAI
├── components/        # Componentes UBITS
└── styles.css        # Estilos personalizados
```

## 🔍 Desarrollo Local vs Producción

### Desarrollo Local
- **URL**: http://localhost:8888
- **API Key**: Lee de archivo `.env` local
- **Ventaja**: Cambios instantáneos, sin deploys

### Producción
- **URL**: https://validadordefuturos.netlify.app
- **API Key**: Lee de variables de entorno de Netlify
- **Ventaja**: Disponible públicamente

## 🆘 Solución de Problemas

### El servidor no inicia

```bash
# Verifica que el puerto 8888 no esté en uso
lsof -ti:8888 | xargs kill -9

# Reinicia
npm run dev
```

### Error: "OPENAI_API_KEY no está configurada"

1. Verifica que el archivo `.env` exista
2. Verifica que tenga exactamente: `OPENAI_API_KEY=sk-...`
3. Reinicia `npm run dev`

### Error: "netlify: command not found"

```bash
npm install -g netlify-cli
```

## 📖 Más Información

Para más detalles, consulta:
- `SETUP_LOCAL.md` - Setup completo
- `DESARROLLO_LOCAL.md` - Guía de desarrollo
- `CONFIGURACION_OPENAI.md` - Configuración de producción

