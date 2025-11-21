#!/bin/bash

echo "📝 Creando archivo .env..."
echo ""

# Ir a la carpeta del proyecto
cd "$(dirname "$0")"

# Crear el archivo .env con contenido básico
cat > .env << 'EOF'
# Archivo .env - API Key de OpenAI
# Reemplaza 'sk-tu-api-key-aqui' con tu API key real de OpenAI

OPENAI_API_KEY=sk-tu-api-key-aqui
EOF

echo "✅ Archivo .env creado exitosamente!"
echo ""
echo "📝 Ahora edita el archivo .env y reemplaza 'sk-tu-api-key-aqui' con tu API key real de OpenAI"
echo ""
echo "Para editar, puedes:"
echo "  1. Abrir el archivo .env en Cursor"
echo "  2. O ejecutar: open -a TextEdit .env"
echo ""

