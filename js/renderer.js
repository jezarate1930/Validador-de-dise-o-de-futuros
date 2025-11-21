(function (global) {
  const loader = document.getElementById("loader");
  const resultsPanel = document.getElementById("results-panel");
  const promptsOutput = document.getElementById("prompts-output");
  const alertContainer = document.getElementById("alert-container");
  // Sección "Información asumida" eliminada - ya no se usa
  // const assumptionsSection = document.getElementById("assumptions-section");

  function toggleLoading(isLoading) {
    if (loader) {
      loader.classList.toggle("loader--visible", isLoading);
    }
  }

  function resetOutputs() {
    if (promptsOutput) promptsOutput.innerHTML = "";
    // Sección "Información asumida" eliminada - ya no se usa
    // if (assumptionsSection) assumptionsSection.innerHTML = "";
    if (resultsPanel) resultsPanel.classList.add("results--empty");
    clearAlert();
  }

  function organizeAssumptions(camposFaltantes) {
    if (!camposFaltantes || !Array.isArray(camposFaltantes) || camposFaltantes.length === 0) {
      return null;
    }

    // Mapeo de campos a categorías (usando nombres exactos y variaciones)
    const campoToCategoria = {
      // Información básica
      "producto_equipo": "Información básica",
      "responsable": "Información básica",
      "fecha_iso": "Información básica",
      
      // Contexto técnico
      "tech_stack": "Contexto técnico",
      "restricciones": "Contexto técnico",
      
      // Usuarios y mercado
      "usuarios_segmentos": "Usuarios y mercado",
      "dolores_tareas": "Usuarios y mercado",
      "mercados": "Usuarios y mercado",
      
      // Propuesta y métricas
      "problema": "Propuesta y métricas",
      "propuesta_valor_ux": "Propuesta y métricas",
      "supuestos_criticos": "Propuesta y métricas",
      "metricas_objetivo": "Propuesta y métricas",
      
      // Evidencias y referencias
      "evidencias": "Evidencias y referencias",
      "benchmarks": "Evidencias y referencias",
      
      // Permisos y datos
      "permisos_ui": "Permisos y datos",
      "datos_personales_y_base_legal": "Permisos y datos",
      "lineamientos_roles_permisos": "Permisos y datos",
      
      // Configuración
      "detalle": "Configuración",
      "horizonte_preferido": "Configuración",
      "tono": "Configuración",
      "principios_producto": "Configuración",
      "metricas_nsms_y_guardrails": "Configuración"
    };

    // Inicializar categorías
    const categorias = {
      "Información básica": [],
      "Contexto técnico": [],
      "Usuarios y mercado": [],
      "Propuesta y métricas": [],
      "Evidencias y referencias": [],
      "Permisos y datos": [],
      "Configuración": []
    };

    // Organizar campos por categoría
    camposFaltantes.forEach(campo => {
      if (typeof campo !== 'string') return;
      
      // Extraer el nombre del campo (antes de " (asumido:")
      const match = campo.match(/^(.+?)\s*\(asumido:\s*(.+?)\)$/);
      if (!match) return;
      
      const nombreCampoLabel = match[1].trim();
      const nombreCampoKey = nombreCampoLabel.toLowerCase().replace(/\s+/g, '_');
      const valor = match[2].trim();
      
      // Buscar la categoría usando el mapeo
      let categoriaEncontrada = null;
      
      // Buscar por clave exacta
      if (campoToCategoria[nombreCampoKey]) {
        categoriaEncontrada = campoToCategoria[nombreCampoKey];
      } else {
        // Buscar por coincidencia parcial en las claves
        for (const [key, categoria] of Object.entries(campoToCategoria)) {
          if (nombreCampoKey.includes(key) || key.includes(nombreCampoKey)) {
            categoriaEncontrada = categoria;
            break;
          }
        }
      }
      
      // Si no se encontró, usar "Información básica" por defecto
      if (!categoriaEncontrada) {
        categoriaEncontrada = "Información básica";
      }
      
      categorias[categoriaEncontrada].push({ nombre: nombreCampoLabel, valor });
    });

    // Filtrar categorías vacías
    const categoriasConItems = {};
    for (const [nombre, items] of Object.entries(categorias)) {
      if (items.length > 0) {
        categoriasConItems[nombre] = items;
      }
    }

    return categoriasConItems;
  }

  function renderAssumptions(camposFaltantes) {
    if (!assumptionsSection) return;
    
    const categorias = organizeAssumptions(camposFaltantes);
    
    if (!categorias || Object.keys(categorias).length === 0) {
      assumptionsSection.innerHTML = "";
      return;
    }

    let html = '<div class="assumptions-card">';
    html += '<div class="assumptions-card__header">';
    html += '<h3 class="ubits-body-md-bold assumptions-card__title">Información asumida</h3>';
    html += '<p class="ubits-body-sm-regular assumptions-card__description">Estos son los datos que asumimos para generar la validación, organizados por tema:</p>';
    html += '</div>';
    
    html += '<div class="assumptions-accordion">';
    
    let index = 0;
    for (const [categoriaNombre, items] of Object.entries(categorias)) {
      const accordionId = `accordion-${index}`;
      const isExpanded = index === 0; // Primera categoría expandida por defecto
      
      html += `<div class="assumptions-accordion__item ${isExpanded ? 'assumptions-accordion__item--expanded' : ''}">`;
      html += `<button type="button" class="assumptions-accordion__header" aria-expanded="${isExpanded}" aria-controls="${accordionId}">`;
      html += `<div class="assumptions-accordion__header-content">`;
      html += `<h4 class="ubits-body-sm-bold assumptions-accordion__title">${categoriaNombre}</h4>`;
      html += `<span class="assumptions-accordion__count">${items.length} ${items.length === 1 ? 'campo' : 'campos'}</span>`;
      html += `</div>`;
      html += `<i class="far fa-chevron-down assumptions-accordion__icon" style="transform: ${isExpanded ? 'rotate(180deg)' : 'rotate(0deg)'};" aria-hidden="true"></i>`;
      html += `</button>`;
      
      html += `<div id="${accordionId}" class="assumptions-accordion__content ${isExpanded ? 'assumptions-accordion__content--expanded' : ''}" ${isExpanded ? 'style="max-height: 2000px; opacity: 1;"' : ''}>`;
      html += `<div class="assumptions-accordion__body">`;
      html += `<ul class="assumptions-accordion__list">`;
      
      items.forEach(item => {
        html += `<li class="assumptions-accordion__item-field">`;
        html += `<span class="assumptions-accordion__label">${item.nombre}:</span> `;
        html += `<span class="assumptions-accordion__value">${item.valor}</span>`;
        html += `</li>`;
      });
      
      html += `</ul>`;
      html += `</div>`;
      html += `</div>`;
      html += `</div>`;
      
      index++;
    }
    
    html += '</div>'; // .assumptions-accordion
    html += '</div>'; // .assumptions-card
    
    assumptionsSection.innerHTML = html;
    
    // Inicializar event listeners para los acordeones
    initAccordions();
  }

  function initAccordions() {
    const accordionItems = assumptionsSection?.querySelectorAll('.assumptions-accordion__item');
    
    if (!accordionItems) return;
    
    accordionItems.forEach(item => {
      const header = item.querySelector('.assumptions-accordion__header');
      const content = item.querySelector('.assumptions-accordion__content');
      const icon = item.querySelector('.assumptions-accordion__icon');
      
      if (!header || !content || !icon) return;
      
      header.addEventListener('click', function() {
        const isExpanded = item.classList.contains('assumptions-accordion__item--expanded');
        
        if (isExpanded) {
          // Colapsar
          item.classList.remove('assumptions-accordion__item--expanded');
          content.classList.remove('assumptions-accordion__content--expanded');
          content.style.maxHeight = '0';
          content.style.opacity = '0';
          header.setAttribute('aria-expanded', 'false');
          icon.style.transform = 'rotate(0deg)';
        } else {
          // Expandir
          item.classList.add('assumptions-accordion__item--expanded');
          content.classList.add('assumptions-accordion__content--expanded');
          content.style.maxHeight = '2000px';
          content.style.opacity = '1';
          header.setAttribute('aria-expanded', 'true');
          icon.style.transform = 'rotate(180deg)';
        }
      });
    });
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  function clearAlert() {
    if (alertContainer) {
      alertContainer.innerHTML = "";
    }
  }

  function displayAlert(type, message) {
    clearAlert();
    if (alertContainer && message && typeof showAlert === 'function') {
      showAlert(type, message, { 
        containerId: 'alert-container', 
        noClose: false 
      });
    }
  }

  function showMissing(fields) {
    if (!fields || !Array.isArray(fields)) return;
    const lista = fields.join(" • ");
    displayAlert("error", `Faltan campos obligatorios: ${lista}`);
    resetOutputs();
  }

  function showError(message) {
    if (!message) return;
    displayAlert("error", message);
    resetOutputs();
  }

  function setStatus(message, type = "info") {
    if (!message) {
      clearAlert();
      return;
    }
    
    // Mapear tipos a tipos de alert de UBITS
    let alertType = "info";
    if (type === "error") alertType = "error";
    else if (type === "success") alertType = "success";
    else if (type === "warning") alertType = "warning";
    
    displayAlert(alertType, message);
  }

  function getScenarioDescription(scenarioId) {
    const descriptions = {
      A: "📊 Growth — Futuro probable basado en tendencias actuales. Horizonte: 6–12 meses. Las tendencias actuales continúan sin cambios significativos.",
      B: "🚀 Transformation — Futuro donde las señales positivas se aceleran. Horizonte: 12–24 meses. Adopción masiva de IA, integraciones avanzadas y demanda creciente.",
      C: "⚡ Discipline — Futuro con restricciones y limitaciones significativas. Horizonte: 12–18 meses. Restricciones regulatorias, presupuestos limitados y resistencia al cambio.",
      // Escenario D eliminado - solo usamos A, B y C
    };
    return descriptions[scenarioId] || "";
  }

  function renderPrompts(prompts) {
    if (!promptsOutput || !prompts || !Array.isArray(prompts)) return;
    
    // Mapeo de IDs a nombres teóricos de escenarios
    const scenarioNames = {
      'A': 'Growth',
      'B': 'Transformation',
      'C': 'Discipline',
      // 'D': 'Collapse/Disruption' - eliminado
    };
    
    promptsOutput.innerHTML = prompts
      .map(
        (prompt, index) => {
          const promptId = `prompt-${prompt.id || index}`;
          const scenarioId = prompt.id || String.fromCharCode(65 + index); // A, B, C, D
          const scenarioName = scenarioNames[scenarioId] || prompt.titulo || 'Prompt de diseño';
          const description = getScenarioDescription(scenarioId);
          
          // Si hay contenido parseado de OpenAI, mostrarlo completo, si no mostrar solo el prompt
          let contentHTML = '';
          
          if (prompt.contenido && typeof prompt.contenido === 'object' && Object.keys(prompt.contenido).length > 0) {
            try {
              // Construir HTML con todas las secciones
              const secciones = [
                'Resumen del escenario',
                'En qué me estoy basando',
                'Diferencias clave en diseño',
                'Diferencias clave en negocio',
                'Impacto en la proyección del producto',
                'Recomendaciones para este escenario',
                'Implicaciones de ejecutar esta idea'
              ];
              
              contentHTML = secciones.map(seccion => {
                try {
                  // Buscar la sección en el contenido
                  const seccionKey = Object.keys(prompt.contenido).find(key => 
                    key.toLowerCase().includes(seccion.toLowerCase().split('(')[0].trim().toLowerCase())
                  );
                  
                  if (!seccionKey || !prompt.contenido[seccionKey]) return '';
                  
                  const contenido = Array.isArray(prompt.contenido[seccionKey]) 
                    ? prompt.contenido[seccionKey] 
                    : [prompt.contenido[seccionKey]];
                  
                  if (!contenido || contenido.length === 0) return '';
                  
                  const titulo = seccionKey.replace(/\*\*/g, '').replace(/•/g, '').trim();
                  const items = contenido
                    .filter(item => item && typeof item === 'string' && item.trim())
                    .map(item => `  - ${item.trim()}`)
                    .join('\n');
                  
                  if (!items) return '';
                  
                  return `**${titulo}:**\n${items}`;
                } catch (e) {
                  console.warn('Error procesando sección:', e);
                  return '';
                }
              }).filter(html => html && html.trim()).join('\n\n');
              
              // Si no se generó contenido parseado, usar el prompt por defecto
              if (!contentHTML || contentHTML.trim().length === 0) {
                contentHTML = prompt.cuerpo || '';
              }
            } catch (e) {
              console.warn('Error procesando contenido parseado:', e);
              contentHTML = prompt.cuerpo || '';
            }
          } else {
            // Si no hay contenido parseado, mostrar solo el prompt
            contentHTML = prompt.cuerpo || '';
          }
          
          return `
        <section class="prompt-card">
          <div class="prompt-card__header">
            <div class="prompt-card__title-section">
              <h4 class="ubits-body-md-bold">${scenarioName}</h4>
              <p class="prompt-card__description ubits-body-sm-regular">${description}</p>
            </div>
            <button 
              type="button" 
              class="prompt-card__copy" 
              data-prompt-id="${promptId}"
              aria-label="Copiar prompt al portapapeles"
              title="Copiar prompt al portapapeles">
              <i class="far fa-copy"></i>
              <span>Copiar</span>
            </button>
          </div>
          <pre id="${promptId}" class="prompt-card__content">${escapeHtml(contentHTML)}</pre>
        </section>
      `;
        }
      )
      .join("");
    
    // Agregar event listeners para copiar
    promptsOutput.querySelectorAll('.prompt-card__copy').forEach(btn => {
      btn.addEventListener('click', function() {
        const promptId = this.getAttribute('data-prompt-id');
        const promptContent = document.getElementById(promptId);
        if (promptContent) {
          const text = promptContent.textContent;
          navigator.clipboard.writeText(text).then(() => {
            const originalText = this.innerHTML;
            this.innerHTML = '<i class="far fa-check"></i><span>Copiado</span>';
            this.classList.add('prompt-card__copy--copied');
            setTimeout(() => {
              this.innerHTML = originalText;
              this.classList.remove('prompt-card__copy--copied');
            }, 2000);
          }).catch(err => {
            console.error('Error al copiar:', err);
          });
        }
      });
    });
  }

  function renderResults(result) {
    if (!result) {
      resetOutputs();
      return;
    }
    
    // Sección "Información asumida" eliminada por solicitud del usuario
    // Ya no se renderiza esta sección
    
    renderPrompts(result.prompts || []);
    
    if (resultsPanel) {
      resultsPanel.classList.remove("results--empty");
      // Hacer scroll suave a los resultados
      setTimeout(() => {
        resultsPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    }
  }

  global.validatorRenderer = {
    toggleLoading,
    showMissing,
    showError,
    renderResults,
    setStatus,
    clearStatus: () => clearAlert(),
    resetOutputs,
  };
})(window);