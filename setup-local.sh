#!/bin/bash

# Script de configuración rápida para desarrollo local
# Ejecuta: bash setup-local.sh

echo "🚀 Configurando entorno local para el Validador de Diseño de Futuros"
echo ""

# Verificar Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js no está instalado. Por favor instálalo desde: https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js encontrado: $(node --version)"

# Verificar Netlify CLI
if ! command -v netlify &> /dev/null; then
    echo "📦 Instalando Netlify CLI..."
    npm install -g netlify-cli
else
    echo "✅ Netlify CLI encontrado: $(netlify --version)"
fi

# Instalar dependencias locales
echo ""
echo "📦 Instalando dependencias..."
npm install

# Verificar si existe .env
if [ ! -f .env ]; then
    echo ""
    echo "⚠️  No se encontró archivo .env"
    echo ""
    echo "Por favor crea un archivo .env en la raíz del proyecto con:"
    echo "OPENAI_API_KEY=sk-tu-api-key-aqui"
    echo ""
    read -p "¿Quieres crear el archivo .env ahora? (s/n): " -n 1 -r
    echo ""
    if [[ $REPLY =~ ^[Ss]$ ]]; then
        read -p "Ingresa tu API key de OpenAI: " api_key
        echo "OPENAI_API_KEY=$api_key" > .env
        echo "✅ Archivo .env creado"
    else
        echo "ℹ️  Puedes crear el archivo .env manualmente más tarde"
    fi
else
    echo "✅ Archivo .env encontrado"
fi

echo ""
echo "✅ Configuración completada!"
echo ""
echo "Para iniciar el servidor local, ejecuta:"
echo "  npm run dev"
echo ""
echo "O para abrirlo automáticamente en el navegador:"
echo "  npm run dev:open"
echo ""

