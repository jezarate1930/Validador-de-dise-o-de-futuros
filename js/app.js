(function () {
  const form = document.getElementById("idea-form");
  const renderer = window.validatorRenderer;
  const rules = window.validatorRules;
  
  // Referencias a los inputs de UBITS
  let ideaInput, usuarioInput, contextoInput;

  // Mínimos y máximos de caracteres para validación
  const MIN_LENGTHS = {
    idea: 200,
    tipo_usuario: 40,
    contexto_producto: 200
  };
  
  const MAX_LENGTHS = {
    idea: 1000,      // Máximo 1000 caracteres
    tipo_usuario: 300,  // Máximo 300 caracteres
    contexto_producto: 800  // Máximo 800 caracteres
  };

  // Mensajes de error por campo
  const ERROR_MESSAGES = {
    idea: "Por favor escribe un poco más sobre tu idea (mínimo 200 caracteres).",
    tipo_usuario: "Describe mejor el tipo de usuario (mínimo 40 caracteres).",
    contexto_producto: "Agrega más contexto del producto (mínimo 200 caracteres)."
  };

  // Inicializar inputs de UBITS
  function initInputs() {
    // Input para Contexto del producto (primero)
    contextoInput = createInput({
      containerId: 'input-contexto-container',
      type: 'textarea',
      label: 'Contexto del producto',
      placeholder: 'Explica brevemente cómo está hoy el producto: módulos relevantes, integraciones, restricciones técnicas, de negocio o de experiencia.',
      mandatory: true,
      mandatoryType: 'obligatorio',
      helperText: 'Mínimo 200, máximo 800 caracteres',
      showHelper: true,
      rows: 4,
      maxLength: MAX_LENGTHS.contexto_producto
    });
    
    // Input para Usuario (segundo)
    usuarioInput = createInput({
      containerId: 'input-usuario-container',
      type: 'textarea',
      label: 'Tipo de usuario',
      placeholder: 'Describe quién la usaría o a quién está dirigida (rol, contexto, si es Blue/White Collar, etc.).',
      mandatory: true,
      mandatoryType: 'obligatorio',
      helperText: 'Mínimo 40, máximo 300 caracteres',
      showHelper: true,
      rows: 3,
      maxLength: MAX_LENGTHS.tipo_usuario
    });
    
    // Input para Idea (tercero)
    ideaInput = createInput({
      containerId: 'input-idea-container',
      type: 'textarea',
      label: 'Idea a validar',
      placeholder: 'Describe la propuesta o funcionalidad que quieres validar. No basta con una frase; explica qué hace, para quién y por qué.',
      mandatory: true,
      mandatoryType: 'obligatorio',
      helperText: 'Mínimo 200, máximo 1000 caracteres',
      showHelper: true,
      rows: 8,
      maxLength: MAX_LENGTHS.idea
    });

    // Input para Archivos (cuarto, opcional)
    // Se inicializa después desde init() para evitar problemas de timing
  }

  // Función para validar un campo individual
  function validateField(fieldKey, value) {
    const minLength = MIN_LENGTHS[fieldKey];
    const trimmedValue = (value || "").trim();
    
    if (!trimmedValue) {
      return { isValid: false, error: ERROR_MESSAGES[fieldKey] };
    }
    
    if (trimmedValue.length < minLength) {
      return { isValid: false, error: ERROR_MESSAGES[fieldKey] };
    }
    
    return { isValid: true, error: null };
  }

  // Función para obtener el valor de un input
  function getInputValue(inputRef, containerId) {
    // Primero intentar obtener directamente del DOM
    const container = document.getElementById(containerId);
    const textarea = container?.querySelector('textarea');
    if (textarea) {
      return textarea.value || "";
    }
    // Fallback: usar la referencia del input si está disponible
    if (inputRef && typeof inputRef.getValue === 'function') {
      return inputRef.getValue() || "";
    }
    return "";
  }

  // Función para validar todos los campos
  function validateAllFields() {
    // Obtener valores directamente del DOM
    const ideaContainer = document.getElementById('input-idea-container');
    const usuarioContainer = document.getElementById('input-usuario-container');
    const contextoContainer = document.getElementById('input-contexto-container');
    
    const ideaElement = ideaContainer?.querySelector('textarea');
    const usuarioElement = usuarioContainer?.querySelector('textarea');
    const contextoElement = contextoContainer?.querySelector('textarea');
    
    const ideaValue = ideaElement ? (ideaElement.value || "").trim() : "";
    const usuarioValue = usuarioElement ? (usuarioElement.value || "").trim() : "";
    const contextoValue = contextoElement ? (contextoElement.value || "").trim() : "";
    
    // Debug: mostrar longitudes en consola con mensajes más claros
    const ideaValid = ideaValue.length >= MIN_LENGTHS.idea;
    const usuarioValid = usuarioValue.length >= MIN_LENGTHS.tipo_usuario;
    const contextoValid = contextoValue.length >= MIN_LENGTHS.contexto_producto;
    
    console.log('=== VALIDACIÓN DE CAMPOS ===');
    console.log(`Idea: ${ideaValue.length} / ${MIN_LENGTHS.idea} caracteres - ${ideaValid ? '✓ VÁLIDO' : '✗ INVÁLIDO'}`);
    console.log(`Usuario: ${usuarioValue.length} / ${MIN_LENGTHS.tipo_usuario} caracteres - ${usuarioValid ? '✓ VÁLIDO' : '✗ INVÁLIDO'}`);
    console.log(`Contexto: ${contextoValue.length} / ${MIN_LENGTHS.contexto_producto} caracteres - ${contextoValid ? '✓ VÁLIDO' : '✗ INVÁLIDO'}`);
    
    const ideaValidation = validateField("idea", ideaValue);
    const usuarioValidation = validateField("tipo_usuario", usuarioValue);
    const contextoValidation = validateField("contexto_producto", contextoValue);
    
    const isValid = ideaValidation.isValid && usuarioValidation.isValid && contextoValidation.isValid;
    
    console.log('=== RESULTADO DE VALIDACIÓN ===');
    console.log(`Validación completa: ${isValid ? '✓ TODOS LOS CAMPOS VÁLIDOS' : '✗ HAY CAMPOS INVÁLIDOS'}`);
    if (!isValid) {
      console.log('Errores:');
      if (ideaValidation.error) console.log(`  - Idea: ${ideaValidation.error}`);
      if (usuarioValidation.error) console.log(`  - Usuario: ${usuarioValidation.error}`);
      if (contextoValidation.error) console.log(`  - Contexto: ${contextoValidation.error}`);
    }
    
    return {
      isValid: isValid,
      errors: {
        idea: ideaValidation.error,
        tipo_usuario: usuarioValidation.error,
        contexto_producto: contextoValidation.error
      }
    };
  }

  // Función para mostrar/ocultar mensajes de error
  function showFieldError(containerId, error) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    // Remover mensaje de error existente
    const existingError = container.querySelector('.field-error-message');
    if (existingError) {
      existingError.remove();
    }
    
    // Agregar nuevo mensaje de error si existe
    if (error) {
      const errorElement = document.createElement('p');
      errorElement.className = 'field-error-message';
      errorElement.textContent = error;
      errorElement.style.color = 'var(--ubits-error-500)';
      errorElement.style.fontSize = '0.875rem';
      errorElement.style.marginTop = '8px';
      errorElement.style.marginBottom = '0';
      container.appendChild(errorElement);
    }
    
    // Actualizar el estado del input (agregar clase de error)
    const inputWrapper = container.querySelector('.ubits-input-wrapper');
    const textarea = container.querySelector('textarea');
    if (inputWrapper && textarea) {
      if (error) {
        textarea.classList.add('ubits-input--error');
      } else {
        textarea.classList.remove('ubits-input--error');
      }
    }
  }

  // Función para actualizar el estado del botón
  function updateSubmitButton(validation) {
    const submitButton = form?.querySelector('button[type="submit"]');
    if (!submitButton) {
      console.warn('Botón de submit no encontrado');
      return;
    }
    
    if (!validation) {
      console.warn('Validación no recibida');
      validation = validateAllFields();
    }
    
    console.log('=== ACTUALIZANDO BOTÓN ===');
    console.log(`isValid: ${validation.isValid}`);
    
    if (validation && validation.isValid === true) {
      submitButton.disabled = false;
      submitButton.removeAttribute('disabled');
      submitButton.classList.remove('ubits-button--disabled');
      console.log('✅ BOTÓN HABILITADO - El botón ahora debería estar clickeable');
    } else {
      submitButton.disabled = true;
      submitButton.setAttribute('disabled', 'disabled');
      submitButton.classList.add('ubits-button--disabled');
      console.log('❌ BOTÓN DESHABILITADO - Verifica que todos los campos cumplan los mínimos');
    }
  }

  // Función para configurar validación en tiempo real
  function setupValidation() {
    console.log('Configurando validación en tiempo real...');
    
    // Obtener elementos del DOM directamente
    const ideaContainer = document.getElementById('input-idea-container');
    const usuarioContainer = document.getElementById('input-usuario-container');
    const contextoContainer = document.getElementById('input-contexto-container');
    
    console.log('Contenedores encontrados:', {
      idea: !!ideaContainer,
      usuario: !!usuarioContainer,
      contexto: !!contextoContainer
    });
    
    const ideaElement = ideaContainer?.querySelector('textarea');
    const usuarioElement = usuarioContainer?.querySelector('textarea');
    const contextoElement = contextoContainer?.querySelector('textarea');
    
    console.log('Elementos textarea encontrados:', {
      idea: !!ideaElement,
      usuario: !!usuarioElement,
      contexto: !!contextoElement
    });
    
    // Función para actualizar validación completa
    function updateValidation() {
      const validation = validateAllFields();
      updateSubmitButton(validation);
    }
    
    // Función helper para crear event listener
    function createInputListener(fieldKey, containerId) {
      return function(e) {
        const value = (this.value || "").trim();
        console.log(`Evento input en ${fieldKey}:`, { length: value.length, min: MIN_LENGTHS[fieldKey] });
        const validation = validateField(fieldKey, value);
        showFieldError(containerId, validation.error);
        
        // Forzar actualización después de un pequeño delay para asegurar que los valores estén actualizados
        setTimeout(() => {
          const validation = validateAllFields();
          console.log('Validación completa después de input:', validation);
          updateSubmitButton(validation);
        }, 10);
      };
    }
    
    // Event listeners para idea
    if (ideaElement) {
      ideaElement.addEventListener('input', createInputListener("idea", 'input-idea-container'));
      ideaElement.addEventListener('blur', function() {
        const validation = validateField("idea", this.value);
        showFieldError('input-idea-container', validation.error);
      });
      console.log('Event listeners agregados para idea');
    } else {
      console.warn('No se encontró el elemento textarea para idea');
    }
    
    // Event listeners para usuario
    if (usuarioElement) {
      usuarioElement.addEventListener('input', createInputListener("tipo_usuario", 'input-usuario-container'));
      usuarioElement.addEventListener('blur', function() {
        const validation = validateField("tipo_usuario", this.value);
        showFieldError('input-usuario-container', validation.error);
      });
      console.log('Event listeners agregados para usuario');
    } else {
      console.warn('No se encontró el elemento textarea para usuario');
    }
    
    // Event listeners para contexto
    if (contextoElement) {
      contextoElement.addEventListener('input', createInputListener("contexto_producto", 'input-contexto-container'));
      contextoElement.addEventListener('blur', function() {
        const validation = validateField("contexto_producto", this.value);
        showFieldError('input-contexto-container', validation.error);
      });
      console.log('Event listeners agregados para contexto');
    } else {
      console.warn('No se encontró el elemento textarea para contexto');
    }
    
    // Validación inicial para deshabilitar el botón si es necesario
    console.log('Ejecutando validación inicial...');
    updateValidation();
  }


  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }


  function collectPayload() {
    const payload = {
      idea: getInputValue(ideaInput, 'input-idea-container'),
      tipo_usuario: getInputValue(usuarioInput, 'input-usuario-container'),
      contexto_producto: getInputValue(contextoInput, 'input-contexto-container')
    };
    
    // Limpiar valores vacíos
    Object.keys(payload).forEach(key => {
      payload[key] = typeof payload[key] === 'string' ? payload[key].trim() : payload[key];
    });

    
    return payload;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    renderer.clearStatus();
    
    // Validar antes de enviar
    const validation = validateAllFields();
    if (!validation.isValid) {
      // Mostrar errores en cada campo
      showFieldError('input-idea-container', validation.errors.idea);
      showFieldError('input-usuario-container', validation.errors.tipo_usuario);
      showFieldError('input-contexto-container', validation.errors.contexto_producto);
      
      // Mostrar mensaje general de error
      const errorMessage = "Entrada incompleta:\n" + 
        Object.values(validation.errors)
          .filter(err => err !== null)
          .map(err => `• ${err}`)
          .join("\n") +
        "\n\nPor favor completa o amplía estos campos y vuelve a intentar.";
      
      renderer.showError(errorMessage);
      return;
    }

    renderer.toggleLoading(true);

    try {
      const payload = collectPayload();
      
      // evaluate ahora es async, usar await
      const result = await rules.evaluate(payload);

      // Verificar si hay errores de validación del backend
      if (result.blocking && result.validation_errors && result.validation_errors.length > 0) {
        // Mostrar errores del backend
        const errorMessage = "Entrada incompleta:\n" + 
          result.validation_errors.map(err => `• ${err}`).join("\n") +
          "\n\nPor favor completa o amplía estos campos y vuelve a intentar.";
        
        renderer.showError(errorMessage);
        
        // Limpiar resultados si había alguno
        renderer.resetOutputs();
        return;
      }

      if (result.blocking) {
        renderer.showMissing(result.campos_faltantes);
        return;
      }

      renderer.renderResults(result);

      // Mostrar mensaje según la fuente
      if (result.source === 'openai') {
        renderer.setStatus("✅ Validación generada con OpenAI.", "success");
      } else if (result.fallback) {
        let errorMsg = result.error || 'Error desconocido';
        // Si el error es muy largo, truncarlo
        if (errorMsg.length > 100) {
          errorMsg = errorMsg.substring(0, 100) + '...';
        }
        renderer.setStatus(`⚠️ OpenAI falló, usando método local. Error: ${errorMsg}`, "warning");
        console.warn('⚠️ Detalles del error:', result.error);
      } else {
        renderer.setStatus("Validación generada correctamente.", "success");
      }
    } catch (error) {
      console.error("Error generando validación", error);
      renderer.showError(`Ocurrió un error generando la validación: ${error.message}. Revisa la consola para más detalles.`);
    } finally {
      renderer.toggleLoading(false);
    }
  }

  // Inicializar dropdowns de características
  function initDropdowns() {
    const featureItems = document.querySelectorAll('.feature-item');
    
    featureItems.forEach(item => {
      const header = item.querySelector('.feature-item__header');
      if (header) {
        header.addEventListener('click', function() {
          const isActive = item.classList.contains('feature-item--active');
          
          // Cerrar todos los demás
          featureItems.forEach(otherItem => {
            if (otherItem !== item) {
              otherItem.classList.remove('feature-item--active');
            }
          });
          
          // Toggle del actual
          if (isActive) {
            item.classList.remove('feature-item--active');
          } else {
            item.classList.add('feature-item--active');
          }
        });
      }
    });
  }

  // Esperar a que el DOM esté listo y los scripts de input estén cargados
  function init() {
    // Esperar a que todos los módulos estén disponibles
    if (typeof createInput === 'function' && renderer && rules && form) {
      initInputs();
      initDropdowns();
      renderer.resetOutputs();
      form.addEventListener("submit", handleSubmit);
      
      
      // Deshabilitar botón inicialmente
      const submitButton = form.querySelector('button[type="submit"]');
      if (submitButton) {
        submitButton.disabled = true;
        submitButton.setAttribute('disabled', 'disabled');
        submitButton.classList.add('ubits-button--disabled');
      }
      
      // Configurar validación en tiempo real después de que los inputs estén inicializados
      // Usar múltiples intentos para asegurar que los elementos estén listos
      let attempts = 0;
      const maxAttempts = 10;
      
      function trySetupValidation() {
        attempts++;
        const ideaElement = document.getElementById('input-idea-container')?.querySelector('textarea');
        const usuarioElement = document.getElementById('input-usuario-container')?.querySelector('textarea');
        const contextoElement = document.getElementById('input-contexto-container')?.querySelector('textarea');
        
        if (ideaElement && usuarioElement && contextoElement) {
          console.log('Elementos encontrados, configurando validación...');
          setupValidation();
        } else if (attempts < maxAttempts) {
          console.log(`Intento ${attempts}: Esperando elementos...`);
          setTimeout(trySetupValidation, 100);
        } else {
          console.error('No se pudieron encontrar los elementos después de múltiples intentos');
        }
      }
      
      setTimeout(trySetupValidation, 100);
    } else {
      // Si algún módulo no está disponible, esperar un poco más
      setTimeout(init, 50);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();