# 📝 Cómo Crear el Archivo .env (Súper Simple)

## ¿Qué es el archivo .env?

Es un archivo de texto simple donde guardas tu API key de OpenAI para que funcione en tu computadora.

**Piénsalo así:**
- Es como un post-it digital donde escribes tu contraseña de OpenAI
- Solo existe en tu computadora
- No se sube a internet ni a Git

---

## 🎯 Paso a Paso: Crear el Archivo .env

### Paso 1: Ve a la carpeta del proyecto

Abre la carpeta del proyecto:
```
/Users/ub-col-pro-5y2/Desktop/Validador de diseño de futuros
```

### Paso 2: Crea un archivo nuevo

**Opción A: Con el Finder (Mac)**

1. Abre Finder
2. Ve a: `Desktop` → `Validador de diseño de futuros`
3. Presiona `Cmd + Shift + .` (punto) para ver archivos ocultos
4. Haz clic derecho → "Nuevo documento" → "Documento de texto"
5. Nómbralo exactamente: `.env` (con el punto al inicio)
6. Cuando te pregunte si estás seguro, di que sí

**Opción B: Con Cursor/VS Code**

1. Abre Cursor
2. Ve a la carpeta del proyecto
3. Haz clic derecho en la raíz del proyecto (donde está `index.html`)
4. Selecciona "Nuevo archivo"
5. Nómbralo exactamente: `.env` (con el punto al inicio)

**Opción C: Con la Terminal**

1. Abre la Terminal
2. Escribe estos comandos:
   ```bash
   cd ~/Desktop/"Validador de diseño de futuros"
   touch .env
   ```

### Paso 3: Abre el archivo .env

Doble clic en el archivo `.env` para abrirlo con un editor de texto (TextEdit, Notas, o Cursor).

### Paso 4: Escribe esto dentro del archivo

Copia y pega exactamente esto (reemplaza con tu API key real):

```
OPENAI_API_KEY=sk-tu-api-key-completa-aqui
```

**Ejemplo real** (tu API key será diferente):
```
OPENAI_API_KEY=sk-proj-abc123def456ghi789jkl012mno345pqr678stu901vwx234yz
```

### Paso 5: Guarda el archivo

- `Cmd + S` (Mac)
- O menú: Archivo → Guardar

### Paso 6: Verifica que se vea así

El archivo `.env` debe tener **SOLO UNA LÍNEA** que diga:

```
OPENAI_API_KEY=sk-abc123...tu-api-key-completa...
```

---

## ❌ Errores Comunes

### ❌ Error 1: "No veo el archivo .env"

**Solución:**
- Los archivos que empiezan con `.` están ocultos
- En Finder, presiona `Cmd + Shift + .` (punto) para verlos
- En Cursor, el archivo debería aparecer normalmente

### ❌ Error 2: "El archivo se llama .env.txt"

**Solución:**
- El archivo debe llamarse EXACTAMENTE `.env` (sin .txt)
- Si tienes `.env.txt`, renómbralo a `.env`
- Asegúrate de que no tenga extensión .txt

### ❌ Error 3: "No sé cuál es mi API key"

**Solución:**
1. Ve a: https://platform.openai.com/api-keys
2. Inicia sesión en tu cuenta de OpenAI
3. Haz clic en "Create new secret key" (o usa una existente)
4. Copia la API key (empieza con `sk-`)
5. Pégala en tu archivo `.env`

### ❌ Error 4: "Tengo espacios antes o después del ="

**Solución:**
- ❌ Malo: `OPENAI_API_KEY = sk-abc123` (tiene espacios)
- ✅ Bueno: `OPENAI_API_KEY=sk-abc123` (sin espacios)

### ❌ Error 5: "Tengo más de una línea"

**Solución:**
- El archivo debe tener **SOLO UNA LÍNEA**
- No dejes líneas vacías arriba o abajo
- No pongas comentarios ni texto extra

---

## ✅ Verificar que Funcionó

### Verificación Visual

Tu archivo `.env` debe verse así:

```
OPENAI_API_KEY=sk-proj-abc123def456ghi789jkl012mno345pqr678stu901vwx234yz
```

Nada más. Una sola línea.

### Verificación al Ejecutar

1. Abre la Terminal
2. Ve a la carpeta del proyecto:
   ```bash
   cd ~/Desktop/"Validador de diseño de futuros"
   ```
3. Inicia el servidor:
   ```bash
   npm run dev
   ```
4. Si aparece algún error sobre la API key, revisa tu archivo `.env`

---

## 📸 Ubicación del Archivo

Tu archivo `.env` debe estar **exactamente aquí**:

```
Desktop/
  └── Validador de diseño de futuros/
      ├── .env          ← AQUÍ (en la raíz, junto a index.html)
      ├── index.html
      ├── package.json
      ├── js/
      ├── netlify/
      └── ...
```

**NO aquí:**
- ❌ Dentro de la carpeta `js/`
- ❌ Dentro de la carpeta `netlify/`
- ❌ En otra carpeta

**SÍ aquí:**
- ✅ En la raíz del proyecto (mismo nivel que `index.html`)

---

## 🔒 Seguridad

- ✅ El archivo `.env` está protegido (en `.gitignore`)
- ✅ No se subirá a Git ni a internet
- ✅ Solo existe en tu computadora
- ✅ Tu API key está segura

---

## 💡 Resumen Súper Simple

1. **Crea** un archivo llamado `.env` (con el punto)
2. **Escribe** dentro: `OPENAI_API_KEY=sk-tu-api-key-aqui`
3. **Guarda** el archivo
4. **Listo** ✅

¿Listo? ¡Ahora prueba ejecutar `npm run dev` y debería funcionar!

