# 🚀 Deploy a Producción (Netlify)

Esta guía te ayudará a desplegar el validador a producción en Netlify, donde el timeout es más largo y debería funcionar mejor que en local.

## 📋 Requisitos Previos

1. **Cuenta de Netlify** (crea una en https://app.netlify.com)
2. **Netlify CLI instalado** (ya lo tienes)
3. **API Key de OpenAI** (ya la tienes)

## 🚀 Opción 1: Deploy desde la terminal (Recomendado)

### Paso 1: Iniciar sesión en Netlify

```bash
netlify login
```

Esto abrirá tu navegador para que inicies sesión.

### Paso 2: Crear/Seleccionar sitio

Si ya tienes un sitio en Netlify:

```bash
netlify link
```

Si NO tienes un sitio, crea uno:

```bash
netlify init
```

Sigue las instrucciones:
- ¿Qué quiere hacer? → **Create & configure a new site**
- Nombre del sitio → (opcional, Netlify generará uno automáticamente)
- Directorio a desplegar → `.` (directorio actual)

### Paso 3: Configurar variable de entorno OPENAI_API_KEY

```bash
netlify env:set OPENAI_API_KEY "sk-tu-api-key-aqui"
```

⚠️ **Nota**: Reemplaza la API key con tu propia key si es diferente.

### Paso 4: Hacer deploy a producción

```bash
netlify deploy --prod
```

Esto desplegará tu sitio a producción. Netlify te dará una URL como: `https://tu-sitio.netlify.app`

## 🌐 Opción 2: Deploy desde la interfaz web (Más fácil)

### Paso 1: Ir a Netlify

1. Ve a https://app.netlify.com
2. Inicia sesión o crea una cuenta

### Paso 2: Crear nuevo sitio

1. Haz clic en **"Add new site"** → **"Deploy manually"**
2. O conecta tu repositorio Git (si usas Git)

### Paso 3: Arrastrar y soltar

1. Si elegiste "Deploy manually", simplemente arrastra la carpeta del proyecto a Netlify
2. Netlify detectará automáticamente la configuración

### Paso 4: Configurar variable de entorno

1. Ve a **Site settings** → **Environment variables**
2. Haz clic en **"Add a variable"**
3. Agrega:
   - **Key**: `OPENAI_API_KEY` ⚠️ Exactamente así, con "AI"
   - **Value**: Tu API key de OpenAI (la que tienes en el archivo `.env`)
4. Haz clic en **"Save"**
5. **IMPORTANTE**: Ve a **Deploys** → Haz clic en **"Trigger deploy"** → **"Deploy site"** para que los cambios se apliquen

### Paso 5: Configurar timeout de función (Opcional)

Para aumentar el timeout a 60 segundos:

1. Ve a **Site settings** → **Functions**
2. Busca `generate-scenarios`
3. En la configuración, puedes aumentar el timeout si es necesario
4. **Nota**: En producción, el timeout por defecto es 10 segundos para funciones gratuitas. Puedes aumentar hasta 26 segundos en el plan gratuito.

## ✅ Verificar que funciona

1. Ve a la URL de tu sitio (ej: `https://tu-sitio.netlify.app`)
2. Completa el formulario
3. Haz clic en "Validar ideas"
4. Debería funcionar mejor que en local (timeout más largo)

## 🔧 Configuración de Timeout en Producción

En Netlify, el timeout de funciones se configura en la interfaz web:

1. Ve a **Site settings** → **Functions**
2. Configuración de timeout:
   - **Plan gratuito**: Máximo 10 segundos (puede configurarse hasta 26s en algunos casos)
   - **Plan Pro**: Hasta 26 segundos
   - **Plan Business**: Hasta 26 segundos

**Nota**: Si necesitas más de 26 segundos, necesitarías un plan Business o Enterprise.

## 🆘 Solución de Problemas

### Error: "OPENAI_API_KEY no está configurada"

1. Verifica que la variable de entorno esté configurada en Netlify
2. Asegúrate de haber hecho un nuevo deploy después de agregar la variable
3. Verifica que el nombre sea exactamente `OPENAI_API_KEY` (con "AI")

### La función sigue dando timeout

1. En producción, Netlify tiene timeouts más largos que en local
2. Si aún tienes problemas, verifica que el timeout esté configurado correctamente en **Site settings** → **Functions**

### El sitio no se actualiza

1. Después de cambiar variables de entorno, necesitas hacer un nuevo deploy
2. Ve a **Deploys** → **Trigger deploy** → **Deploy site**

## 📝 Notas Importantes

- El archivo `.env` **NO** se despliega a producción (está en `.gitignore`)
- La API key debe configurarse en Netlify como variable de entorno
- En producción, el timeout es más largo que en local, así que debería funcionar mejor
- El método local seguirá funcionando como fallback si OpenAI tarda demasiado



