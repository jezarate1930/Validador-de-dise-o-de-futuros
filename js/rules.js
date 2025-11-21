(function (global) {
  const REQUIRED_FIELDS = ["idea", "tipo_usuario", "contexto_producto"];

  const MINIMAL_PROMPT_TEMPLATE = `Validar idea con Diseño de Futuros:

idea: {{idea}}
tipo_usuario: {{tipo_usuario}}
contexto_producto: {{contexto_producto}}
`;

  const CONTEXT_PROMPT = `Validador de ideas UBITS usando Diseño de Futuros. Genera EXACTAMENTE 3 escenarios: A (Base/Esperado), B (Acelerado/Optimista), C (Constricto/Limitado).

IMPORTANTE: Debes generar los 3 escenarios completos (A, B y C). No omitas ninguno.

Si la info es insuficiente, responde: "Entrada incompleta: [lo que falta]". Si es suficiente, genera los 3 escenarios completos.

ESTRUCTURA (aplicar a A, B y C):
Escenario [LETRA] — [NOMBRE]
• Resumen: 2-3 líneas
• En qué me baso: 2-3 bullets supuestos
• Diferencias en diseño: 2-3 bullets
• Diferencias en negocio: 2-3 bullets
• Impacto: 1 estrategia, 1 diseño
• Recomendaciones: 2 bullets acciones
• Implicaciones de ejecutar esta idea: 3 bullets como consejero/asesor sobre qué considerar, riesgos, oportunidades, dependencias y decisiones clave antes de ejecutar

IMPORTANTE: La sección "Implicaciones de ejecutar esta idea" es OBLIGATORIA. Debes incluirla en cada escenario con 3 bullets que actúen como consejero/asesor.
`;

  const SCENARIOS = [
    { 
      id: "A", 
      nombre: "Escenario A — Base / Esperado", 
      tipo: "Base / Esperado", 
      horizonte: "6–12 meses", 
      arquetipo: "Growth", 
      descripcionCorta: "Futuro probable basado en tendencias actuales"
    },
    {
      id: "B",
      nombre: "Escenario B — Acelerado / Optimista",
      tipo: "Acelerado / Optimista",
      horizonte: "12–24 meses",
      arquetipo: "Transformation",
      descripcionCorta: "Futuro donde las señales positivas se aceleran"
    },
    {
      id: "C",
      nombre: "Escenario C — Constricto / Limitado",
      tipo: "Constricto / Limitado",
      horizonte: "12–18 meses",
      arquetipo: "Discipline",
      descripcionCorta: "Futuro con restricciones y limitaciones significativas"
    }
  ];

  const BASE_DEFAULTS = {
    idea: "Copiloto de IA para talento que automatiza planes de upskilling y comunicaciones clave.",
    tipo_usuario: "HR Admins y líderes de talento en empresas medianas latinoamericanas.",
    contexto_producto: "Suite HR SaaS de UBITS con módulos activos de aprendizaje, desempeño, tareas y comunicaciones integradas con ERPs.",
  };

  const FIELD_LABELS = {
    idea: "Idea",
    tipo_usuario: "Tipo de usuario",
    contexto_producto: "Contexto del producto",
    producto_equipo: "producto_equipo",
    responsable: "responsable",
    fecha_iso: "fecha_iso",
    tech_stack: "tech_stack",
    restricciones: "restricciones",
    usuarios_segmentos: "usuarios_segmentos",
    dolores_tareas: "dolores_tareas",
    mercados: "mercados",
    problema: "problema",
    propuesta_valor_ux: "propuesta_valor_ux",
    supuestos_criticos: "supuestos_criticos",
    metricas_objetivo: "metricas_objetivo",
    evidencias: "evidencias",
    benchmarks: "benchmarks",
    permisos_ui: "permisos_ui",
    datos_personales_y_base_legal: "datos_personales_y_base_legal",
    detalle: "detalle",
    horizonte_preferido: "horizonte_preferido",
    tono: "tono",
    principios_producto: "principios_producto",
    metricas_nsms_y_guardrails: "metricas_nsms_y_guardrails",
    lineamientos_roles_permisos: "lineamientos_roles_permisos",
  };

  function ensure(value, fallback = "Sin información declarada") {
    return value && value.trim().length ? value.trim() : fallback;
  }

  function isAmbiguous(value) {
    const normalized = value.trim().toLowerCase();
    return !normalized || normalized.length < 12 || /(tbd|por definir|pendiente|no sé|na)/.test(normalized);
  }

  // Validación de longitud mínima y máxima para campos obligatorios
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

  function validateInput(raw) {
    const errors = [];

    function validateField(key, label, minLength, maxLength) {
      const value = typeof raw[key] === "string" ? raw[key].trim() : "";
      const currentLength = value.length;

      if (!value) {
        errors.push(`El campo '${label}' es obligatorio y debe tener al menos ${minLength} caracteres. Ahora tiene: ${currentLength}.`);
        return false;
      }

      if (currentLength < minLength) {
        errors.push(`El campo '${label}' es obligatorio y debe tener al menos ${minLength} caracteres. Ahora tiene: ${currentLength}.`);
        return false;
      }

      if (maxLength && currentLength > maxLength) {
        errors.push(`El campo '${label}' excede el máximo de ${maxLength} caracteres. Ahora tiene: ${currentLength}. Por favor, reduce el texto.`);
        return false;
      }

      return true;
    }

    const ideaValid = validateField("idea", FIELD_LABELS.idea, MIN_LENGTHS.idea, MAX_LENGTHS.idea);
    const usuarioValid = validateField("tipo_usuario", FIELD_LABELS.tipo_usuario, MIN_LENGTHS.tipo_usuario, MAX_LENGTHS.tipo_usuario);
    const contextoValid = validateField("contexto_producto", FIELD_LABELS.contexto_producto, MIN_LENGTHS.contexto_producto, MAX_LENGTHS.contexto_producto);

    return {
      isValid: ideaValid && usuarioValid && contextoValid,
      errors: errors
    };
  }

  function normalisePayload(raw) {
    // Primero validar los campos obligatorios
    const validation = validateInput(raw);
    
    if (!validation.isValid) {
      return {
        blocking: true,
        validation_errors: validation.errors,
        campos_faltantes: [],
        data: null
      };
    }

    const campos = [];
    let blocking = false;

    function processField(key, label, defaultValue) {
      const value = typeof raw[key] === "string" ? raw[key].trim() : "";
      if (!value) {
        campos.push(`${label} (Obligatorio)`);
        blocking = true;
        return defaultValue;
      }
      if (isAmbiguous(value)) {
        campos.push(`${label} (asumido: ${defaultValue})`);
        return defaultValue;
      }
      return value;
    }

    const baseIdea = processField("idea", FIELD_LABELS.idea, BASE_DEFAULTS.idea);
    const baseUser = processField("tipo_usuario", FIELD_LABELS.tipo_usuario, BASE_DEFAULTS.tipo_usuario);
    const baseContext = processField("contexto_producto", FIELD_LABELS.contexto_producto, BASE_DEFAULTS.contexto_producto);

    const defaults = buildDefaults({
      idea: baseIdea,
      tipo_usuario: baseUser,
      contexto_producto: baseContext,
    });

    const data = {
      idea: baseIdea,
      tipo_usuario: baseUser,
      contexto_producto: baseContext,
      ...defaults.values,
    };

    const allCampos = blocking ? campos : campos.concat(defaults.assumptions);
    return { blocking, campos_faltantes: allCampos, data, validation_errors: null };
  }

  function buildDefaults(base) {
    const assumptions = [];
    const now = new Date().toISOString().slice(0, 10);

    function assume(key, value) {
      assumptions.push(`${FIELD_LABELS[key]} (asumido: ${value})`);
      return value;
    }

    const productoNombre = base.idea.length > 80 ? `${base.idea.slice(0, 77)}...` : base.idea;
    const usuarioLower = base.tipo_usuario.toLowerCase();
    const contextoLower = base.contexto_producto.toLowerCase();

    const values = {
      producto_equipo: assume("producto_equipo", productoNombre),
      responsable: assume("responsable", "Equipo de Producto UBITS"),
      fecha_iso: assume("fecha_iso", now),
      tech_stack: assume("tech_stack", "Frontend React + TypeScript, Backend Node/Nest, Data Lake Snowflake, Auth RBAC con SSO."),
      restricciones: assume("restricciones", "Cumplimiento laboral multi-país, privacidad (GDPR/CCPA), seguridad SOC2, presupuesto controlado."),
      usuarios_segmentos: assume("usuarios_segmentos", `Líderes y colaboradores ${usuarioLower}`),
      dolores_tareas: assume("dolores_tareas", "Necesitan orquestar aprendizaje, desempeño y comunicaciones sin procesos manuales."),
      mercados: assume("mercados", "México, Colombia, Chile y Perú (empresas medianas/grandes)."),
      problema: assume("problema", "La experiencia de talento es fragmentada, manual y sin inteligencia accionable."),
      propuesta_valor_ux: assume("propuesta_valor_ux", `Copiloto de IA que asiste a ${usuarioLower} con recomendaciones y automatización contextual.`),
      supuestos_criticos: assume(
        "supuestos_criticos",
        "Adopción inicial >60%, datos históricos limpios, apoyo ejecutivo y cumplimiento normativo."
      ),
      metricas_objetivo: assume(
        "metricas_objetivo",
        "Retención neta de clientes 80%, expansiones 15%, eficiencia operativa +20%, NPS >45."
      ),
      evidencias: assume("evidencias", "Pilotos con 3 clientes enterprise, entrevistas JTBD y análisis de uso actual."),
      benchmarks: assume("benchmarks", "Gloat, BetterUp, Degreed, Factorial, CultureAmp."),
      permisos_ui: assume(
        "permisos_ui",
        "Side-menu dinámico por rol (HR Admin, Manager, Colaborador) + widgets específicos; auditoría completa."
      ),
      datos_personales_y_base_legal: assume(
        "datos_personales_y_base_legal",
        "Datos laborales, desempeño, preferencias y feedback; base legal: ejecución contractual + consentimiento explícito."
      ),
      detalle: assume("detalle", "estandar"),
      horizonte_preferido: assume("horizonte_preferido", "12-24 meses"),
      tono: assume("tono", "ejecutivo"),
      principios_producto: assume(
        "principios_producto",
        "Build with simplicity; Seamless connections; High-performance team; Outcomes-obsessed; Ownership for all."
      ),
      metricas_nsms_y_guardrails: assume(
        "metricas_nsms_y_guardrails",
        "NSM: Retención neta 80%; Sub: adopción activa, NPS, Costo/empleado; Guardrails: cumplimiento, experiencia accesible AA."
      ),
      lineamientos_roles_permisos: assume(
        "lineamientos_roles_permisos",
        "Roles: HR Admin, Manager, Colaborador; permisos escalonados; flujos aprobatorios; auditoría continua."
      ),
    };

    // contextual tweaks
    values.contexto_producto = base.contexto_producto;
    values.idea = base.idea;
    values.tipo_usuario = base.tipo_usuario;

    return { values, assumptions };
  }

  function buildPrompt(data) {
    // Truncar campos si exceden los límites máximos para optimizar el prompt
    const truncate = (text, maxLength) => {
      if (!text || text.length <= maxLength) return text || 'Sin especificar';
      return text.substring(0, maxLength - 3) + '...';
    };
    
    const ideaTruncated = truncate(data.idea, MAX_LENGTHS.idea);
    const usuarioTruncated = truncate(data.tipo_usuario, MAX_LENGTHS.tipo_usuario);
    const contextTruncated = truncate(data.contexto_producto, MAX_LENGTHS.contexto_producto);
    
    // Reemplazar los placeholders en el template mínimo con versiones truncadas
    const minimal = MINIMAL_PROMPT_TEMPLATE
      .replace(/{{idea}}/g, ideaTruncated)
      .replace(/{{tipo_usuario}}/g, usuarioTruncated)
      .replace(/{{contexto_producto}}/g, contextTruncated);
    
    return `${minimal}\n\n${CONTEXT_PROMPT}`;
  }
  
  function buildScenarioNarrative(meta, data, signals) {
    const ideaResumida = data.idea.length > 80 ? `${data.idea.slice(0, 77)}...` : data.idea;
    const usuarioLower = (data.tipo_usuario || "").toLowerCase();
    const contextLower = (data.contexto_producto || "").toLowerCase();
    
    // Detectar señales para personalizar escenarios
    const hasIA = signals && signals.automation;
    const hasCompliance = signals && signals.compliance;
    const hasRisk = signals && signals.risk;
    
    // Descripción
    let descripcion = "";
    // Diseño
    let diseno = "";
    // Negocio
    let negocio = "";
    // Recomendaciones
    let recomendaciones = "";
    // Prompt
    let prompt = "";
    
    if (meta.id === "A") {
      // Escenario A: Base / Esperado (Growth)
      descripcion = `En este escenario, ${ideaResumida} se despliega dentro del contexto actual de ${contextLower}. Las tendencias actuales continúan sin cambios significativos. Horizonte: ${meta.horizonte}.`;
      
      diseno = `La interfaz sigue patrones UBITS existentes con mejoras incrementales. Flujos lineales y claros, sin cambios disruptivos en la experiencia. ${hasIA ? "IA asistencial básica integrada," : ""} accesibilidad AA estándar. Componentes reutilizables del design system.`;
      
      negocio = `Costos moderados, adopción gradual (60-70% en 6 meses). Retención se mantiene en línea con NSMs actuales (80%). Permisos y roles sin cambios mayores. Estrategia alineada con roadmap 2026.`;
      
      recomendaciones = `**Go** — Priorizar desarrollo e iteración rápida. Validar con usuarios actuales. Enfocarse en métricas de adopción y satisfacción.`;
      
      prompt = `Diseña la experiencia de "${ideaResumida}" para ${usuarioLower} en el contexto de ${contextLower}. Usa componentes UBITS existentes, mantén flujos simples y lineales${hasIA ? ", incluye IA asistencial básica" : ""}. Prioriza accesibilidad AA y estados claros (vacío, loading, error, éxito). Define eventos de instrumentación para métricas de adopción.`;
    } else if (meta.id === "B") {
      // Escenario B: Acelerado / Optimista (Transformation)
      descripcion = `Las señales positivas se aceleran: adopción masiva de IA, integraciones avanzadas y demanda creciente. ${ideaResumida} se convierte en diferenciador clave. Horizonte: ${meta.horizonte}.`;
      
      diseno = `Interfaz con IA generativa prominente, personalización avanzada y automatizaciones inteligentes. Flujos adaptativos según contexto de usuario. Accesibilidad mejorada con opciones de alto contraste y navegación por voz. Dashboard de insights en tiempo real.`;
      
      negocio = `Costos iniciales más altos por infraestructura IA, pero ROI positivo por mayor adopción (80-90%) y retención mejorada (>85%). Expansiones más frecuentes (20%+). Permisos más granulares. Estrategia alineada con visión HR OS AI-first.`;
      
      recomendaciones = `**Go** — Invertir en capacidades IA desde el inicio. Priorizar integraciones avanzadas. Preparar infraestructura escalable. Validar con clientes enterprise.`;
      
      prompt = `Diseña la experiencia de "${ideaResumida}" con IA generativa integrada para ${usuarioLower}. Incluye personalización avanzada, automatizaciones inteligentes y dashboard de insights. Usa componentes UBITS con variantes para IA, prioriza accesibilidad mejorada (AA+) y define eventos para métricas de adopción y retención.`;
    } else if (meta.id === "C") {
      // Escenario C: Constricto / Limitado (Discipline)
      descripcion = `Restricciones ${hasCompliance ? "regulatorias estrictas," : ""} presupuestos limitados y resistencia al cambio limitan la adopción. ${ideaResumida} debe funcionar con recursos mínimos. Horizonte: ${meta.horizonte}.`;
      
      diseno = `Interfaz minimalista y eficiente, sin características avanzadas. Flujos simplificados al máximo, sin dependencias de IA costosas. Accesibilidad básica AA. Componentes ligeros y reutilizables. Modo offline cuando sea posible.`;
      
      negocio = `Costos muy controlados, adopción lenta (40-50% en 12 meses). Retención puede verse afectada por limitaciones (70-75%). Permisos básicos. Estrategia enfocada en MVP y validación constante.`;
      
      recomendaciones = `**Ajustar** — Construir MVP mínimo viable. Priorizar funcionalidades core. Validar constantemente con usuarios. ${hasCompliance ? "Considerar implicaciones regulatorias desde el inicio." : ""} Considerar pivot si adopción <40% después de 6 meses.`;
      
      prompt = `Diseña un MVP minimalista de "${ideaResumida}" para ${usuarioLower}. Enfócate solo en funcionalidades core, sin características avanzadas. Usa componentes UBITS básicos, mantén flujos ultra-simples, prioriza modo offline cuando sea posible${hasCompliance ? ", considera cumplimiento regulatorio desde el diseño" : ""}. Define eventos mínimos para métricas de adopción.`;
    }
    // Escenario D eliminado - solo usamos A, B y C
    
    return {
      id: meta.id,
      nombre: meta.nombre,
      tipo: meta.tipo,
      horizonte: meta.horizonte,
      arquetipo: meta.arquetipo,
      descripcion,
      diseno,
      negocio,
      recomendaciones,
      prompt
    };
  }

  function lowerJoin(data) {
    return Object.values(data).join(" ").toLowerCase();
  }

  function analyseSignals(data) {
    const text = lowerJoin(data);
    const contains = (regex) => regex.test(text);
    const density = text.split(/\s+/).length;
    return {
      automation: contains(/automat|ia|copilot|inteligencia|machine learning|generativa/),
      compliance: contains(/legal|compliance|regulaci|privacidad|ley|auditor/),
      costFocus: contains(/costo|coste|ahorro|eficiencia|optimiza/),
      adoption: contains(/adopci|engagement|retenci|expansi|onboarding/),
      risk: contains(/riesg|supuesto|incertidumbre|dependenc/),
      evidenceLevel: contains(/experimento|dato|metric|prueba|analytics|entrevista/),
      density,
    };
  }

  function buildScenario(meta, data, signals) {
    const baseScore = meta.id === "A" ? 3.2 : meta.id === "D" ? 3.8 : 3.4;
    let score = baseScore;
    if (signals.automation) score += 0.3;
    if (signals.compliance && meta.id === "B") score -= 0.2;
    if (!signals.evidenceLevel) score -= 0.4;
    if (signals.risk && meta.id === "C") score -= 0.3;
    score = Math.max(1.5, Math.min(4.8, Number(score.toFixed(1))));

    const steep = buildSteep(meta, data, signals);
    const cla = buildCla(meta, data);
    const horizons = buildHorizons(meta, data);
    const backcasting = buildBackcasting(meta);
    const implicaciones = buildImplicaciones(meta, data);
    const evaluacion = buildEvaluacion(meta, data, signals, score);
    const experimentos = buildExperimentos(meta, data, evaluacion.score_total);
    const insights = buildInsights(meta, data, signals, evaluacion.score_total);
    const recomendaciones = buildRecomendacionesFormales(meta, data, signals, evaluacion.score_total);
    const sugerencias_diseno = buildSugerenciasDiseno(meta, data, signals);
    const playground_prompt = buildPlaygroundPrompt(meta, data, steep, implicaciones);

    return {
      id: meta.id,
      nombre: meta.nombre,
      tipo_futuro: meta.tipo,
      horizonte: meta.horizonte,
      arquetipo_dator: meta.arquetipo,
      capa_horizonte: meta.horizonLayer,
      narrativa: `Escenario ${meta.id}: "${data.idea}" se despliega sobre ${data.contexto_producto.toLowerCase()} para ${data.tipo_usuario.toLowerCase()}.`,
      supuestos: [data.supuestos_criticos],
      riesgos_segundo_orden: buildRiesgosSegundoOrden(meta, data, signals),
      implicaciones_blue_white: {
        blue: implicaciones.blue,
        white: implicaciones.white
      },
      signposts: steep.flatMap(s => s.signposts),
      evaluacion,
      experimentos,
      insights,
      recomendaciones,
      sugerencias_diseno,
      playground_prompt,
      steep,
      cla,
      three_horizons: horizons,
      backcasting
    };
  }

  function buildSteep(meta, data, signals) {
    const baseDrivers = {
      A: [
        { driver: "Social", evidencia: data.dolores_tareas, impacto: "Medio" },
        { driver: "Tecnológico", evidencia: signals.automation ? "Adopción de IA aplicada a HR en curso." : "Digitalización incremental de procesos HR.", impacto: "Alto" },
        { driver: "Económico", evidencia: data.metricas_objetivo, impacto: "Alto" },
        { driver: "Político", evidencia: data.restricciones, impacto: "Medio" },
        { driver: "Ambiental", evidencia: "Cultura híbrida y bienestar digital.", impacto: "Bajo" },
      ],
      B: [
        { driver: "Social", evidencia: "Trabajo híbrido colaborativo como norma.", impacto: "Alto" },
        { driver: "Tecnológico", evidencia: "Copilotos y agentes especializados para HR ganan adopción regional.", impacto: "Alto" },
        { driver: "Económico", evidencia: "Presión por eficiencia vs retención de talento.", impacto: "Medio" },
        { driver: "Legal", evidencia: signals.compliance ? data.restricciones : "Regulación emergente en evaluación.", impacto: "Alto" },
        { driver: "Político", evidencia: "Programas gubernamentales pro digitalización laboral.", impacto: "Medio" },
      ],
      C: [
        { driver: "Social", evidencia: "Equipos híbridos humano+IA y trabajadores sintéticos.", impacto: "Alto" },
        { driver: "Tecnológico", evidencia: "Evaluación continua con IA generativa multimodal.", impacto: "Muy alto" },
        { driver: "Económico", evidencia: "Modelos de revenue share basados en performance real-time.", impacto: "Alto" },
        { driver: "Legal", evidencia: "Regulación estricta: auditorías, explainability obligatoria.", impacto: "Muy alto" },
        { driver: "Ambiental", evidencia: "Enfoque en bienestar mental y sostenibilidad de talento.", impacto: "Medio" },
      ],
      D: [
        { driver: "Social", evidencia: "HR OS AI-first como estándar regional.", impacto: "Muy alto" },
        { driver: "Tecnológico", evidencia: "Plataforma orquestadora con IA ética y control humano granular.", impacto: "Muy alto" },
        { driver: "Económico", evidencia: "Suite UBITS conecta bundles y ecosistema de partners.", impacto: "Alto" },
        { driver: "Político", evidencia: "UBITS lidera cumplimiento regional y gobernanza de datos.", impacto: "Alto" },
        { driver: "Legal", evidencia: data.datos_personales_y_base_legal, impacto: "Alto" },
      ],
    };

    return baseDrivers[meta.id].map((item) => ({
      ...item,
      signposts: buildSignposts(meta, item.driver),
    }));
  }

  function buildSignposts(meta, driver) {
    const seed = `${meta.id}-${driver}`;
    return [
      `Signpost ${seed} · piloto controlado`,
      `Signpost ${seed} · métrica adelantada`,
      `Signpost ${seed} · cambio regulatorio`,
      `Signpost ${seed} · señal de mercado`,
      `Signpost ${seed} · feedback usuarios`,
    ];
  }

  function buildCla(meta, data) {
    const propuesta = data.propuesta_valor_ux;
    const problema = data.problema;
    const supuestos = data.supuestos_criticos;
    return {
      litany: `${meta.nombre}: la narrativa actual refleja que ${problema.toLowerCase()}.`,
      causas: `Causas visibles: ${propuesta.toLowerCase()} soportado por ${data.tech_stack.toLowerCase()}.`,
      cosmovision: `Cosmovisión: UBITS como HR OS AI-first que conecta ${data.usuarios_segmentos.toLowerCase()} con decisiones basadas en datos.`,
      metafora: `Metáfora: "${supuestos.split(".")[0] || supuestos}" como brújula.`,
    };
  }

  function buildHorizons(meta, data) {
    return {
      h1: `Aterrizar ${data.propuesta_valor_ux.toLowerCase()} para impactar ${data.metricas_objetivo.toLowerCase()}.`,
      h2: "Escalar automatizaciones, integraciones y personalización asistida por IA.",
      h3: "Consolidar HR OS AI-first como plataforma de confianza regional.",
    };
  }

  function buildBackcasting(meta) {
    if (meta.id !== "D") return [];
    return [
      "Definir playbook de IA ética y gobernanza multirol.",
      "Lanzar beta controlada con clientes enterprise (copilots + permisos).",
      "Escalar integraciones con ERPs/Payroll vía Super API bidireccional.",
      "Medir impacto en retención y expansiones > 15% con dashboards C-level.",
    ];
  }

  function buildImplicaciones(meta, data) {
    return {
      blue: [
        "Interfaces móviles simples, micro-learning contextual y soporte offline.",
        `Capacitación y acompañamiento en campo para ${data.tipo_usuario.toLowerCase()}.`,
      ],
      white: [
        "Paneles de control, simulaciones de escenarios y explicaciones de IA.",
        `Opciones de override manual alineadas a ${data.permisos_ui.toLowerCase()}.`,
      ],
    };
  }

  function buildExperimentos(meta, data, scoreTotal) {
    const nombreBase = meta.nombre.replace("Escenario ", "");
    return [
      {
        nombre: `${nombreBase} · Experimento 1`,
        hipotesis: `Si lanzamos la propuesta para ${data.usuarios_segmentos}, entonces veremos mejora en ${data.metricas_objetivo}.`,
        experimento: "Wizard of Oz + prototipo clickable con cohortes representativas.",
        metrica_primaria: data.metricas_objetivo,
        guardrails: ["Satisfacción > 4/5", "Sin incidentes de datos personales"],
        criterio: scoreTotal >= 4.0 ? "Seguir si adopción >70% en 8 semanas." : scoreTotal < 2.5 ? "Matar si adopción <50% en la cohorte piloto." : "Iterar y re-evaluar si adopción entre 50-70% en 8 semanas.",
      },
    ];
  }

  function buildEvaluacion(meta, data, signals, baseScore) {
    const criterios = [
      {
        nombre: "Estrategia 2026",
        puntaje: meta.id === "D" ? 5 : meta.id === "A" ? 4 : meta.id === "B" ? 3 : 2,
        comentario: meta.id === "D" ? "Alineado con visión HR OS AI-first" : meta.id === "A" ? "Alineado con objetivos actuales" : "Requiere ajustes estratégicos"
      },
      {
        nombre: "Valor usuario",
        puntaje: signals.automation ? 4 : 3,
        comentario: signals.automation ? "Alto valor percibido con automatización" : "Valor moderado, requiere validación"
      },
      {
        nombre: "Viabilidad técnica",
        puntaje: signals.evidenceLevel ? 4 : 2,
        comentario: signals.evidenceLevel ? "Tech stack maduro y disponible" : "Requiere investigación técnica"
      },
      {
        nombre: "Regulación/privacidad",
        puntaje: signals.compliance ? (meta.id === "C" ? 2 : 4) : 3,
        comentario: signals.compliance ? (meta.id === "C" ? "Riesgo regulatorio alto" : "Cumplimiento adecuado") : "Requiere revisión legal"
      },
      {
        nombre: "Diferenciación",
        puntaje: meta.id === "D" ? 5 : meta.id === "A" ? 3 : 4,
        comentario: meta.id === "D" ? "Diferenciación clara en el mercado" : "Competencia existente, requiere innovación"
      },
      {
        nombre: "Impacto NSM/ARR/NDR",
        puntaje: baseScore >= 3.5 ? 4 : 3,
        comentario: baseScore >= 3.5 ? "Impacto positivo esperado en métricas clave" : "Impacto moderado, requiere optimización"
      },
      {
        nombre: "Complejidad org",
        puntaje: signals.risk ? 2 : 4,
        comentario: signals.risk ? "Alta complejidad organizacional" : "Complejidad manejable"
      }
    ];
    
    const scoreTotal = criterios.reduce((sum, c) => sum + c.puntaje, 0) / criterios.length;
    
    return {
      criterios,
      score_total: Math.round(scoreTotal * 10) / 10
    };
  }

  function buildInsights(meta, data, signals, score) {
    const insights = [];
    
    // Insights específicos por escenario
    if (meta.id === "A") {
      insights.push(`Escenario Probable: ${data.idea} se alinea con tendencias actuales de automatización HR.`);
      insights.push(`Oportunidad: Aprovechar datos históricos existentes para personalización temprana.`);
      insights.push(`Riesgo: Competencia incremental puede limitar diferenciación si no se ejecuta rápido.`);
    } else if (meta.id === "B") {
      insights.push(`Escenario Plausible: Aceleración de IA colaborativa requiere inversión en infraestructura.`);
      insights.push(`Oportunidad: Posicionamiento temprano como líder en HR AI-first para la región.`);
      insights.push(`Riesgo: Regulación emergente puede requerir ajustes significativos en gobernanza.`);
    } else if (meta.id === "C") {
      insights.push(`Escenario Plausible Extremo: Transformación radical requiere cambio organizacional profundo.`);
      insights.push(`Oportunidad: Diferenciación máxima si se ejecuta correctamente con trabajadores sintéticos.`);
      insights.push(`Riesgo: Alta complejidad técnica y regulatoria puede retrasar lanzamiento.`);
    } else if (meta.id === "D") {
      insights.push(`Escenario Preferible: Visión HR OS AI-first alineada con estrategia 2026.`);
      insights.push(`Oportunidad: Liderazgo regional en plataforma orquestadora con IA ética.`);
      insights.push(`Riesgo: Requiere inversión significativa y apoyo ejecutivo continuo.`);
    }
    
    // Insights adicionales basados en señales
    if (signals.automation) {
      insights.push(`Implicación: Automatización reduce fricción pero requiere diseño de confianza y transparencia.`);
    }
    if (signals.compliance) {
      insights.push(`Implicación: Cumplimiento regulatorio debe ser prioridad desde diseño inicial (Privacy by Design).`);
    }
    if (!signals.evidenceLevel) {
      insights.push(`Advertencia: Faltan evidencias cuantitativas; reforzar discovery antes de escalar.`);
    }
    if (score >= 4.0) {
      insights.push(`Recomendación: Escenario de alta prioridad, considerar acelerar roadmap.`);
    } else if (score < 3.0) {
      insights.push(`Recomendación: Escenario de baja prioridad, validar supuestos críticos antes de invertir.`);
    }
    
    return insights.slice(0, 6); // Máximo 6 insights
  }

  function buildRecomendacionesFormales(meta, data, signals, score) {
    const recomendaciones = [];
    
    // Decisión Go/No-Go/Condicional
    let decision = "Condicional";
    if (score >= 4.0) {
      decision = "Go";
      recomendaciones.push(`**Decisión: Go** - Score ${score.toFixed(1)}/5.0 indica alta viabilidad y alineación estratégica.`);
    } else if (score < 2.5) {
      decision = "No-Go";
      recomendaciones.push(`**Decisión: No-Go** - Score ${score.toFixed(1)}/5.0 indica riesgos significativos o falta de alineación.`);
    } else {
      recomendaciones.push(`**Decisión: Condicional** - Score ${score.toFixed(1)}/5.0 requiere validación adicional antes de proceder.`);
    }
    
    // Próximos pasos concretos
    if (decision === "Go") {
      recomendaciones.push(`Próximo paso: Definir MVP y lanzar experimento piloto con métricas ${data.metricas_objetivo}.`);
      recomendaciones.push(`Timeline sugerido: Iniciar desarrollo en ${meta.horizonte.split("–")[0].trim()} meses.`);
    } else if (decision === "Condicional") {
      recomendaciones.push(`Próximo paso: Validar supuestos críticos (${data.supuestos_criticos.split(".")[0] || data.supuestos_criticos}) mediante investigación.`);
      recomendaciones.push(`Timeline sugerido: Re-evaluar en 3-6 meses después de validación.`);
    } else {
      recomendaciones.push(`Próximo paso: Documentar lecciones aprendidas y considerar pivot o pausa indefinida.`);
      recomendaciones.push(`Alternativa: Explorar variaciones del concepto con menor complejidad.`);
    }
    
    // Recomendaciones específicas por área
    recomendaciones.push(`Negocio: Vincular ${data.metricas_objetivo} con ARR y expansiones para justificar inversión.`);
    recomendaciones.push(`Diseño: Prototipar flujos críticos de "${data.propuesta_valor_ux}" incluyendo estados vacíos y edge cases.`);
    recomendaciones.push(`Tech: Asegurar backlog técnico alineado a ${data.tech_stack} y capacidad del equipo.`);
    
    if (signals.compliance) {
      recomendaciones.push(`Compliance: Documentar Privacy by Design, consentimiento y auditorías desde el Day-0.`);
    }
    
    return recomendaciones;
  }

  function buildSugerenciasDiseno(meta, data, signals) {
    const sugerencias = [];
    
    // Sugerencias de componentes
    sugerencias.push(`Componentes: Usar componentes UBITS existentes (Input, Button, Alert) para consistencia visual.`);
    if (signals.automation) {
      sugerencias.push(`Componentes IA: Incluir indicadores de confianza, explicabilidad y controles de override manual.`);
    }
    
    // Sugerencias de estados
    sugerencias.push(`Estados: Diseñar estados vacíos, loading, error y éxito para cada flujo principal.`);
    sugerencias.push(`Estados Blue/White: Considerar variaciones de UI para ${data.tipo_usuario.toLowerCase()} según contexto de uso.`);
    
    // Sugerencias de microcopy
    sugerencias.push(`Microcopy: Usar lenguaje claro y accionable, evitando jerga técnica. Incluir tooltips para conceptos complejos.`);
    if (signals.compliance) {
      sugerencias.push(`Microcopy Compliance: Explicar claramente uso de datos personales y base legal (${data.datos_personales_y_base_legal.split(".")[0] || data.datos_personales_y_base_legal}).`);
    }
    
    // Sugerencias de accesibilidad
    sugerencias.push(`Accesibilidad: Cumplir WCAG 2.2 AA (contraste 3:1 mínimo, foco visible, tamaño táctil mínimo 44x44px).`);
    sugerencias.push(`Accesibilidad: Probar con lectores de pantalla y navegación por teclado en todos los flujos.`);
    
    // Sugerencias de instrumentación
    sugerencias.push(`Instrumentación: Definir eventos clave (name, trigger, payload) para métricas ${data.metricas_objetivo}.`);
    sugerencias.push(`Instrumentación: Implementar experimento A/B con métrica primaria y guardrails desde el lanzamiento.`);
    
    return sugerencias;
  }

  function buildRiesgosSegundoOrden(meta, data, signals) {
    const riesgos = [];
    if (signals.compliance && meta.id === "C") {
      riesgos.push("Regulación estricta puede limitar adopción si no se anticipa correctamente.");
    }
    if (signals.automation && !signals.evidenceLevel) {
      riesgos.push("Automatización prematura puede generar resistencia organizacional sin evidencia de valor.");
    }
    if (meta.id === "D") {
      riesgos.push("Inversión significativa en plataforma puede desviar recursos de otros módulos críticos.");
    }
    if (signals.risk) {
      riesgos.push("Alta complejidad técnica puede retrasar lanzamiento y afectar métricas de adopción.");
    }
    return riesgos.length > 0 ? riesgos : ["Ningún riesgo de segundo orden identificado en este escenario."];
  }

  function buildPlaygroundPrompt(meta, data, steep, implicaciones) {
    const ideaResumida = data.idea.length > 100 ? `${data.idea.slice(0, 97)}...` : data.idea;
    const driversClave = steep && steep.length > 0 ? steep.slice(0, 3).map(d => d.driver).join(", ") : "Social, Tecnológico, Económico";
    const supuestosClave = data.supuestos_criticos.split(".").slice(0, 2).join(". ");
    const resumenEscenario = `Escenario ${meta.id} (${meta.tipo}): "${data.idea}" se despliega sobre ${data.contexto_producto.toLowerCase()} para ${data.tipo_usuario.toLowerCase()}.`;
    
    const variacionesBlueWhite = implicaciones && implicaciones.blue && implicaciones.white ? 
      `Variaciones Blue: ${implicaciones.blue[0] || "Interfaces móviles simples"}. Variaciones White: ${implicaciones.white[0] || "Paneles de control"}.` : 
      "";
    
    return `Eres diseñador de producto en UBITS.
Idea a diseñar: "${ideaResumida}"
Escenario: ${meta.id} — ${meta.tipo}, horizonte ${meta.horizonte}, arquetipo ${meta.arquetipo_dator}
Contexto: ${resumenEscenario}. Drivers clave: ${driversClave}. Supuestos: ${supuestosClave}
Usuario objetivo: ${data.tipo_usuario} ${variacionesBlueWhite ? `(${variacionesBlueWhite})` : ""}

Diseña:
1) Flujos mínimos: [Crear X], [Ejecutar Y], [Revisar/Resolver errores], [Estados vacíos]
2) Reglas de permisos/roles y datos personales (PbD)
3) Accesibilidad AA (foco visible, tamaño táctil, contraste 3:1 min en superficies informativas)
4) Instrumentación (eventos: name, trigger, payload) y experimento A/B mínimo
Criterios de aceptación (Given/When/Then) por flujo y métricas de éxito alineadas a NSM.
Entregables: wireframes low-fi, mocks hi-fi (Blue/White si cambia), prototipo clicable.`;
  }

  function generarJustificacion(meta, signals, restricciones, evidencias) {
    const partes = [];
    partes.push(`Escenario ${meta.tipo.toLowerCase()} (${meta.arquetipo}) en horizonte ${meta.horizonte}.`);
    if (signals.automation) partes.push("Aprovecha automatización/IA relevante.");
    if (signals.compliance) partes.push("Requiere foco en compliance y privacidad.");
    if (!signals.evidenceLevel) partes.push("Faltan evidencias declaradas; reforzar discovery.");
    partes.push(`Restricciones: ${restricciones.toLowerCase()}.`);
    partes.push(`Evidencias: ${evidencias.toLowerCase()}.`);
    return partes.join(" ");
  }

  function buildMarkdown(data, escenarios, campos_faltantes) {
    // Resumen ejecutivo (semáforo por escenario)
    const semaforo = escenarios.map(esc => {
      const score = esc.evaluacion.score_total;
      let estado = "🟡";
      if (score >= 4.0) estado = "🟢";
      else if (score < 2.5) estado = "🔴";
      return `- ${estado} **Escenario ${esc.id}**: ${score.toFixed(1)}/5.0 - ${esc.tipo_futuro}`;
    }).join("\n");

    // Drivers STEEP consolidados
    const allDrivers = {};
    escenarios.forEach(esc => {
      esc.steep.forEach(driver => {
        if (!allDrivers[driver.driver]) {
          allDrivers[driver.driver] = { evidencia: driver.evidencia, impacto: driver.impacto, signposts: driver.signposts };
        }
      });
    });
    const driversTable = Object.entries(allDrivers)
      .map(([driver, info]) => `| ${driver} | ${info.evidencia} | ${info.impacto} | ${info.signposts.slice(0, 3).join(", ")} |`)
      .join("\n");

    // Escenarios detallados
    const escenariosMarkdown = escenarios.map(escenario => {
      const steepTable = escenario.steep
        .map((item) => `| ${item.driver} | ${item.evidencia} | ${item.impacto} | ${item.signposts.slice(0, 3).join(", ")} |`)
        .join("\n");

      return `### Escenario ${escenario.id}: ${escenario.nombre}

**Narrativa breve**: ${escenario.narrativa}

**Tipo de futuro**: ${escenario.tipo_futuro} · **Horizonte**: ${escenario.horizonte} · **Arquetipo Dator**: ${escenario.arquetipo_dator}

#### Supuestos críticos y efectos de 2º orden
${escenario.supuestos.map(s => `- ${s}`).join("\n")}
${escenario.riesgos_segundo_orden.length > 0 ? `\n**Riesgos de 2º orden**:\n${escenario.riesgos_segundo_orden.map(r => `- ${r}`).join("\n")}` : ""}

#### Implicaciones Blue vs White
- **Blue Collar**: ${escenario.implicaciones_blue_white.blue.join(" / ")}
- **White Collar**: ${escenario.implicaciones_blue_white.white.join(" / ")}

#### Indicadores líderes (Signposts)
${escenario.signposts.slice(0, 7).map(s => `- ${s}`).join("\n")}

#### STEEP Drivers
| Driver | Evidencia | Impacto | Signposts |
| --- | --- | --- | --- |
${steepTable}

#### Mini-CLA
- **Litany**: ${escenario.cla.litany}
- **Causas**: ${escenario.cla.causas}
- **Cosmovisión**: ${escenario.cla.cosmovision}
- **Metáfora**: ${escenario.cla.metafora}

#### Three Horizons
- **H1**: ${escenario.three_horizons.h1}
- **H2**: ${escenario.three_horizons.h2}
- **H3**: ${escenario.three_horizons.h3}

${escenario.backcasting.length > 0 ? `#### Backcasting\n${escenario.backcasting.map(h => `- ${h}`).join("\n")}` : ""}

#### Insights
${escenario.insights.map(i => `- ${i}`).join("\n")}

#### Recomendaciones
${escenario.recomendaciones.map(r => `- ${r}`).join("\n")}

#### Sugerencias de diseño
${escenario.sugerencias_diseno.map(s => `- ${s}`).join("\n")}

#### Playground Prompt
\`\`\`
${escenario.playground_prompt}
\`\`\`

#### Experimentos
${escenario.experimentos.map(exp => 
  `- **${exp.nombre}**\n  - Hipótesis: ${exp.hipotesis}\n  - Métrica primaria: ${exp.metrica_primaria}\n  - Guardrails: ${exp.guardrails.join(", ")}\n  - Criterio: ${exp.criterio}`
).join("\n\n")}

---
`;
    }).join("\n");

    // Evaluación comparativa
    const ranking = [...escenarios].sort((a, b) => b.evaluacion.score_total - a.evaluacion.score_total);
    const evaluacionTable = `| Criterio | Escenario A | Escenario B | Escenario C |
| --- | --- | --- | --- |
${escenarios[0].evaluacion.criterios.map((criterio, idx) => {
  const scores = escenarios.map(esc => esc.evaluacion.criterios[idx].puntaje);
  return `| ${criterio.nombre} | ${scores[0]} | ${scores[1]} | ${scores[2]} |`;
}).join("\n")}
| **Score Total** | **${escenarios[0].evaluacion.score_total.toFixed(1)}** | **${escenarios[1].evaluacion.score_total.toFixed(1)}** | **${escenarios[2].evaluacion.score_total.toFixed(1)}** |`;

    const rankingList = ranking.map((esc, idx) => `${idx + 1}. **Escenario ${esc.id}**: ${esc.evaluacion.score_total.toFixed(1)}/5.0 - ${esc.tipo_futuro}`).join("\n");

    // Roadmap sugerido
    const roadmap = {
      ahora: ranking.filter(esc => esc.evaluacion.score_total >= 4.0).map(esc => `Escenario ${esc.id}: ${esc.tipo_futuro}`),
      next: ranking.filter(esc => esc.evaluacion.score_total >= 3.0 && esc.evaluacion.score_total < 4.0).map(esc => `Escenario ${esc.id}: ${esc.tipo_futuro}`),
      later: ranking.filter(esc => esc.evaluacion.score_total < 3.0).map(esc => `Escenario ${esc.id}: ${esc.tipo_futuro}`)
    };

    return `# Validador Futures-aware · ${data.producto_equipo}

## Resumen ejecutivo

${semaforo}

## Drivers STEEP (consolidados)

| Driver | Evidencia | Impacto | Signposts |
| --- | --- | --- | --- |
${driversTable}

## Escenarios A/B/C/D

${escenariosMarkdown}

## Evaluación comparativa

### Tabla de puntajes

${evaluacionTable}

### Ranking

${rankingList}

### Umbrales Go/No-Go
- 🟢 **Go** (≥ 4.0): Alta viabilidad y alineación estratégica
- 🟡 **Condicional** (2.5 - 3.9): Requiere validación adicional
- 🔴 **No-Go** (< 2.5): Riesgos significativos o falta de alineación

## Experimentos priorizados

${ranking.map(esc => 
  `### Escenario ${esc.id}\n${esc.experimentos.map(exp => 
    `- **${exp.nombre}**: ${exp.hipotesis}\n  - Métrica: ${exp.metrica_primaria}\n  - Guardrails: ${exp.guardrails.join(", ")}\n  - Decisión: ${exp.criterio}`
  ).join("\n\n")}`
).join("\n\n")}

## Roadmap sugerido

### Ahora (alta prioridad)
${roadmap.ahora.length > 0 ? roadmap.ahora.map(item => `- ${item}`).join("\n") : "- Ningún escenario con prioridad alta"}

### Next (prioridad media)
${roadmap.next.length > 0 ? roadmap.next.map(item => `- ${item}`).join("\n") : "- Ningún escenario con prioridad media"}

### Later (prioridad baja)
${roadmap.later.length > 0 ? roadmap.later.map(item => `- ${item}`).join("\n") : "- Ningún escenario con prioridad baja"}

## Campos faltantes / Supuestos usados

${campos_faltantes.length > 0 ? campos_faltantes.map((item) => `- ${item}`).join("\n") : "- Ningún campo faltante, todos los valores fueron proporcionados por el usuario"}
`;
  }

  function buildJson(data, escenarios, campos_faltantes) {
    const ranking = [...escenarios].sort((a, b) => b.evaluacion.score_total - a.evaluacion.score_total);
    const roadmap = {
      ahora: ranking.filter(esc => esc.evaluacion.score_total >= 4.0).map(esc => `Escenario ${esc.id}: ${esc.tipo_futuro}`),
      next: ranking.filter(esc => esc.evaluacion.score_total >= 3.0 && esc.evaluacion.score_total < 4.0).map(esc => `Escenario ${esc.id}: ${esc.tipo_futuro}`),
      later: ranking.filter(esc => esc.evaluacion.score_total < 3.0).map(esc => `Escenario ${esc.id}: ${esc.tipo_futuro}`)
    };

    return {
      meta: {
        producto_equipo: data.producto_equipo,
        responsable: data.responsable,
        fecha_iso: data.fecha_iso,
        horizonte_preferido: data.horizonte_preferido,
        detalle: data.detalle,
        idea: data.idea,
        tipo_usuario: data.tipo_usuario,
        contexto_producto: data.contexto_producto
      },
      drivers: (() => {
        const allDrivers = {};
        escenarios.forEach(esc => {
          esc.steep.forEach(driver => {
            if (!allDrivers[driver.driver]) {
              allDrivers[driver.driver] = {
                driver: driver.driver,
                evidencia: driver.evidencia,
                impacto: driver.impacto,
                signposts: driver.signposts
              };
            }
          });
        });
        return Object.values(allDrivers);
      })(),
      escenarios: escenarios.map((esc) => ({
        id: esc.id,
        tipo_futuro: esc.tipo_futuro.toLowerCase(),
        horizonte: esc.horizonte,
        arquetipo_dator: esc.arquetipo_dator,
        narrativa: esc.narrativa,
        supuestos: esc.supuestos,
        riesgos_segundo_orden: esc.riesgos_segundo_orden,
        implicaciones_blue_white: esc.implicaciones_blue_white,
        signposts: esc.signposts,
        evaluacion: {
          criterios: esc.evaluacion.criterios,
          score_total: esc.evaluacion.score_total
        },
        experimento: esc.experimentos.length > 0 ? {
          hipotesis: esc.experimentos[0].hipotesis,
          diseno: esc.experimentos[0].experimento,
          metrica: esc.experimentos[0].metrica_primaria,
          umbral_exito: esc.experimentos[0].criterio,
          guardrails: esc.experimentos[0].guardrails,
          decision: esc.evaluacion.score_total >= 4.0 ? "seguir" : esc.evaluacion.score_total < 2.5 ? "matar" : "iterar"
        } : null,
        insights: esc.insights,
        recomendaciones: esc.recomendaciones,
        sugerencias_diseno: esc.sugerencias_diseno,
        playground_prompt: esc.playground_prompt
      })),
      ranking_escenarios: ranking.map(esc => ({
        id: esc.id,
        score_total: esc.evaluacion.score_total
      })),
      roadmap_sugerido: roadmap,
      campos_faltantes: campos_faltantes
    };
  }

  // Parser para procesar la respuesta de OpenAI
  function parseOpenAIResponse(content) {
    const escenarios = [];
    const escenarioRegex = /Escenario\s+([A-C])\s*—\s*([^\n]+)/gi;
    const secciones = ['Resumen del escenario', 'En qué me estoy basando', 'Diferencias clave en diseño', 
                       'Diferencias clave en negocio', 'Impacto en la proyección del producto', 
                       'Recomendaciones para este escenario', 'Prompt para ejecutar esta idea en el Playground'];
    
    let match;
    let currentEscenario = null;
    let currentSection = null;
    
    const lines = content.split('\n');
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      
      // Detectar nuevo escenario
      const escMatch = line.match(/Escenario\s+([A-D])\s*[—–-]\s*(.+)/i);
      if (escMatch) {
        if (currentEscenario) {
          escenarios.push(currentEscenario);
        }
        currentEscenario = {
          id: escMatch[1].toUpperCase(),
          nombre: line,
          tipo: escMatch[2].trim(),
          contenido: {}
        };
        continue;
      }
      
      // Detectar secciones (más flexible para capturar variaciones)
      // Busca líneas que empiecen con • o - seguido de texto (con o sin **)
      if (currentEscenario && line.match(/^[•\-]\s*(.+?)(:|\s*$)/)) {
        const sectionMatch = line.match(/^[•\-]\s*(.+?)(:|\s*$)/);
        if (sectionMatch) {
          let sectionName = sectionMatch[1].trim();
          // Limpiar markdown si existe
          sectionName = sectionName.replace(/\*\*/g, '').replace(/\*/g, '').trim();
          
          // Normalizar nombres de secciones comunes
          const sectionMap = {
            'resumen': 'Resumen del escenario',
            'resumen del escenario': 'Resumen del escenario',
            'en qué me baso': 'En qué me estoy basando',
            'en qué me estoy basando': 'En qué me estoy basando',
            'en qué me baso': 'En qué me estoy basando',
            'diferencias en diseño': 'Diferencias clave en diseño',
            'diferencias clave en diseño': 'Diferencias clave en diseño',
            'diferencias en negocio': 'Diferencias clave en negocio',
            'diferencias clave en negocio': 'Diferencias clave en negocio',
            'impacto': 'Impacto en la proyección del producto',
            'impacto en la proyección del producto': 'Impacto en la proyección del producto',
            'recomendaciones': 'Recomendaciones para este escenario',
            'recomendaciones para este escenario': 'Recomendaciones para este escenario',
            'implicaciones de ejecutar esta idea': 'Implicaciones de ejecutar esta idea',
            'implicaciones': 'Implicaciones de ejecutar esta idea'
          };
          
          const normalizedName = sectionMap[sectionName.toLowerCase()] || sectionName;
          currentSection = normalizedName;
          currentEscenario.contenido[currentSection] = [];
        }
        continue;
      }
      
      // Detectar bullets
      if (currentEscenario && currentSection && line.match(/^[-•]\s+(.+)/)) {
        const bulletMatch = line.match(/^[-•]\s+(.+)/);
        if (bulletMatch) {
          if (!currentEscenario.contenido[currentSection]) {
            currentEscenario.contenido[currentSection] = [];
          }
          currentEscenario.contenido[currentSection].push(bulletMatch[1].trim());
        }
        continue;
      }
      
      
      // Continuar contenido de la sección actual
      if (currentEscenario && currentSection && line) {
        if (!currentEscenario.contenido[currentSection]) {
          currentEscenario.contenido[currentSection] = [];
        }
        if (currentEscenario.contenido[currentSection].length > 0) {
          // Agregar a la última línea si es continuación
          const lastIndex = currentEscenario.contenido[currentSection].length - 1;
          currentEscenario.contenido[currentSection][lastIndex] += ' ' + line;
        } else {
          currentEscenario.contenido[currentSection].push(line);
        }
      }
    }
    
    if (currentEscenario) {
      escenarios.push(currentEscenario);
    }
    
    // Validar que tenemos los escenarios esperados
    const expectedIds = ['A', 'B', 'C'];
    const foundIds = escenarios.map(e => e.id);
    const missingIds = expectedIds.filter(id => !foundIds.includes(id));
    
    if (missingIds.length > 0) {
      console.warn('⚠️ Parser: Faltan escenarios:', missingIds);
      console.warn('⚠️ Parser: Solo se encontraron:', foundIds);
      console.warn('⚠️ Parser: Total de escenarios parseados:', escenarios.length);
    } else {
      console.log('✅ Parser: Todos los escenarios encontrados (A, B, C)');
    }
    
    return escenarios;
  }

  async function callOpenAI(prompt) {
    try {
      // Verificar que fetch esté disponible
      if (typeof fetch === 'undefined') {
        throw new Error('Fetch no está disponible en este entorno');
      }

      // Determinar la URL de la función serverless según el entorno
      // Detecta automáticamente si está en Vercel o Netlify
      let functionUrl;
      if (typeof window !== 'undefined') {
        const hostname = window.location.hostname;
        const protocol = window.location.protocol;
        const port = window.location.port;
        const origin = window.location.origin;
        
        // Detectar si está en Vercel (vercel.app o vercel.com)
        const isVercel = hostname.includes('vercel.app') || hostname.includes('vercel.com');
        
        // Si está en localhost o 127.0.0.1 (desarrollo)
        if (hostname === 'localhost' || hostname === '127.0.0.1') {
          // Priorizar Vercel Dev si está disponible (puerto 3000 por defecto)
          // Si no, usar Netlify Dev (puerto 8888 por defecto)
          const devPort = port || '3000'; // Vercel usa 3000, Netlify usa 8888
          // Intentar primero con Vercel, luego con Netlify
          functionUrl = `/api/generate-scenarios`; // Vercel usa /api
          // Si no funciona, se puede cambiar a: `http://localhost:${devPort}/.netlify/functions/generate-scenarios`
        } else if (isVercel) {
          // En producción (Vercel): usar ruta /api
          functionUrl = '/api/generate-scenarios';
        } else {
          // En producción (Netlify): usar ruta /.netlify/functions
          functionUrl = '/.netlify/functions/generate-scenarios';
        }
      } else {
        // Fallback: intentar detectar por variable de entorno o usar Vercel por defecto
        // Vercel es más común ahora, así que usamos /api como default
        functionUrl = '/api/generate-scenarios';
      }
      
      // Si functionUrl ya es una URL completa (empieza con http), usarla directamente
      // Si es una ruta relativa, construir la URL completa
      const fullUrl = functionUrl.startsWith('http') ? functionUrl : (typeof window !== 'undefined' ? window.location.origin + functionUrl : functionUrl);
      
      console.log('🔵 Entorno detectado:', typeof window !== 'undefined' ? window.location.hostname : 'servidor');
      console.log('🔵 Llamando a OpenAI en:', fullUrl);
      console.log('🔵 Tamaño del prompt:', prompt.length, 'caracteres');
      
      // Timeout de 8 segundos para funcionar con plan Gratuito de Netlify (10s límite)
      // Dejamos 2 segundos de margen para procesamiento de Netlify
      const timeoutMs = 9000;
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
      
      let response;
      try {
        response = await fetch(fullUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt }),
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      } catch (networkError) {
        clearTimeout(timeoutId);
        
        // Manejar timeout específicamente
        if (networkError.name === 'AbortError') {
          console.warn(`⚠️ Timeout en petición a OpenAI (${timeoutMs / 1000} segundos). OpenAI tardó demasiado.`);
          throw new Error(`OpenAI timeout: La petición excedió el tiempo límite de ${timeoutMs / 1000} segundos. Prompt: ${prompt.length} caracteres. Se usará el método local automáticamente.`);
        }
        
        console.error('🔴 Error de red al llamar a la función:', networkError);
        console.error('🔴 Tipo de error:', networkError.name);
        console.error('🔴 Mensaje:', networkError.message);
        throw new Error(`Error de red al conectar con el servidor: ${networkError.message}. Verifica que la función esté desplegada y accesible.`);
      }

      console.log('🔵 Respuesta recibida - Status:', response.status, response.statusText);
      console.log('🔵 Respuesta recibida - Headers:', Object.fromEntries(response.headers.entries()));

      if (!response.ok) {
        console.error('🔴 Error en la respuesta - Status:', response.status);
        console.error('🔴 Error en la respuesta - StatusText:', response.statusText);
        console.error('🔴 Error en la respuesta - URL:', response.url || functionUrl);
        
        // Manejar error 504 (Gateway Timeout) específicamente
        if (response.status === 504) {
          console.error('🔴 Error 504: La función excedió el tiempo límite (timeout)');
          console.error('🔴 Esto puede ocurrir si el prompt es muy largo o OpenAI tarda mucho en responder');
          console.warn('⚠️ Usando método local como fallback automático');
          throw new Error(`OpenAI timeout: La petición excedió el tiempo límite. Prompt: ${prompt.length} caracteres. Se usará el método local automáticamente.`);
        }
        
        // Clonar la respuesta antes de leerla para evitar "body stream already read"
        const responseClone = response.clone();
        
        let errorMessage = `Error ${response.status}: ${response.statusText}`;
        let errorDetails = null;
        try {
          const errorData = await response.json();
          console.error('🔴 Error detallado de OpenAI (JSON):', errorData);
          errorMessage = errorData.error || errorMessage;
          errorDetails = errorData.details || errorData;
          
          // Mostrar información de debug si está disponible
          if (errorData.debug) {
            console.error('🔴 Debug info del servidor:', errorData.debug);
            console.error('🔴 Debug info (JSON):', JSON.stringify(errorData.debug, null, 2));
            if (errorData.debug.envKeys) {
              console.error('🔴 Variables de entorno encontradas:', errorData.debug.envKeys);
            }
            if (errorData.debug.hasApiKey !== undefined) {
              console.error('🔴 API Key existe?:', errorData.debug.hasApiKey);
            }
          }
          
          // Si hay un error específico de OpenAI, mostrarlo
          if (errorDetails && errorDetails.error && errorDetails.error.message) {
            console.error('🔴 Mensaje de error de OpenAI:', errorDetails.error.message);
          }
          
          if (errorDetails && errorDetails.error) {
            const openAIError = errorDetails.error;
            if (openAIError.message) {
              errorMessage += ` - ${openAIError.message}`;
            }
          }
        } catch (e) {
          // Si no se puede parsear JSON, intentar leer como texto usando el clone
          try {
            const textResponse = await responseClone.text();
            console.error('🔴 Error en texto:', textResponse);
            if (textResponse) {
              errorMessage += ` - ${textResponse.substring(0, 200)}`;
            }
          } catch (textError) {
            console.error('🔴 No se pudo leer el cuerpo de la respuesta:', textError);
          }
        }
        
        const error = new Error(errorMessage);
        error.details = errorDetails;
        throw error;
      }

      const data = await response.json();
      console.log('✅ Respuesta de OpenAI recibida:', data);
      
      if (!data || !data.content) {
        console.error('🔴 Respuesta de OpenAI sin contenido:', data);
        throw new Error('Respuesta de OpenAI sin contenido');
      }
      
      console.log('✅ Contenido de OpenAI obtenido correctamente');
      return data.content;
    } catch (error) {
      console.error('🔴 Error llamando a OpenAI:', error);
      console.error('🔴 Stack del error:', error.stack);
      if (error.message) {
        console.error('🔴 Mensaje del error:', error.message);
      }
      throw error;
    }
  }

  async function evaluate(rawPayload) {
    const { blocking, campos_faltantes, data, validation_errors } = normalisePayload(rawPayload);
    
    // Si hay errores de validación, retornar solo los errores sin generar escenarios
    if (blocking && validation_errors && validation_errors.length > 0) {
      return {
        blocking: true,
        validation_errors: validation_errors,
        campos_faltantes: [],
        data: null,
      };
    }
    
    if (blocking) {
      return {
        blocking: true,
        campos_faltantes,
        validation_errors: null,
      };
    }

    const prompt = buildPrompt(data);
    
    // Preparar método local como fallback
    const signals = analyseSignals(data);
    const escenariosLocal = SCENARIOS.map((meta) => buildScenarioNarrative(meta, data, signals));
    const promptsLocal = escenariosLocal.map((escenario) => ({
      id: escenario.id,
      titulo: escenario.nombre,
      cuerpo: escenario.prompt,
    }));

    // SIEMPRE intentar usar OpenAI primero
    console.log('🔵 Iniciando evaluación con OpenAI...');
    try {
      const openAIResponse = await callOpenAI(prompt);
      console.log('✅ Respuesta de OpenAI recibida, longitud:', openAIResponse?.length || 0);
      
      if (openAIResponse && openAIResponse.trim()) {
        // Parsear la respuesta de OpenAI
        console.log('🔵 Parseando respuesta de OpenAI...');
        const escenariosParsed = parseOpenAIResponse(openAIResponse);
        console.log('🔵 Escenarios parseados:', escenariosParsed?.length || 0);
        console.log('🔵 IDs de escenarios encontrados:', escenariosParsed?.map(e => e.id) || []);
        
        // Verificar que se parsearon escenarios correctamente
        if (escenariosParsed && escenariosParsed.length > 0) {
          // Validar que tenemos los 3 escenarios esperados
          const expectedIds = ['A', 'B', 'C'];
          const foundIds = escenariosParsed.map(e => e.id);
          const missingIds = expectedIds.filter(id => !foundIds.includes(id));
          
          if (missingIds.length > 0) {
            console.warn('⚠️ Faltan escenarios:', missingIds);
            console.warn('⚠️ Solo se encontraron:', foundIds);
            console.warn('⚠️ Continuando con los escenarios disponibles');
          } else {
            console.log('✅ Todos los escenarios encontrados (A, B, C)');
          }
          console.log('✅ Usando resultados de OpenAI');
          console.log('🔵 Escenarios parseados:', escenariosParsed);
          // Mapear a formato esperado
          const prompts = escenariosParsed.map((esc) => {
            return {
              id: esc.id,
              titulo: esc.nombre || `Escenario ${esc.id}`,
              cuerpo: '',
              contenido: esc.contenido
            };
          });

          return {
            blocking: false,
            campos_faltantes,
            validation_errors: null,
            prompt,
            prompts,
            rawContent: openAIResponse,
            source: 'openai'
          };
        }
      }
      
      // Si llegamos aquí, el parseo falló
      console.warn('⚠️ OpenAI respondió pero el parseo falló, usando método local');
      console.error('🔴 Escenarios parseados:', escenariosParsed);
      console.error('🔴 Respuesta de OpenAI (primeros 500 caracteres):', openAIResponse?.substring(0, 500));
      throw new Error('Error parseando respuesta de OpenAI');
      
    } catch (error) {
      // Si OpenAI falla completamente, usar método local como fallback
      console.warn('⚠️ OpenAI no disponible o falló, usando método local:', error.message);
      console.error('🔴 Error completo:', error);
      console.error('🔴 Error stack:', error.stack);
      
      return {
        blocking: false,
        campos_faltantes,
        validation_errors: null,
        prompt,
        prompts: promptsLocal,
        error: error.message,
        fallback: true,
        source: 'local'
      };
    }
  }

  // Función separada para evaluar con OpenAI (opcional)
  async function evaluateWithOpenAI(rawPayload) {
    const { blocking, campos_faltantes, data, validation_errors } = normalisePayload(rawPayload);
    
    // Si hay errores de validación, retornar solo los errores sin generar escenarios
    if (blocking && validation_errors && validation_errors.length > 0) {
      return {
        blocking: true,
        validation_errors: validation_errors,
        campos_faltantes: [],
        data: null,
      };
    }
    
    if (blocking) {
      return {
        blocking: true,
        campos_faltantes,
        validation_errors: null,
      };
    }

    const prompt = buildPrompt(data);
    
    // Generar método local como fallback
    const signals = analyseSignals(data);
    const escenarios = SCENARIOS.map((meta) => buildScenarioNarrative(meta, data, signals));
    const promptsLocal = escenarios.map((escenario) => ({
      id: escenario.id,
      titulo: escenario.nombre,
      cuerpo: escenario.prompt,
    }));

    try {
      // Intentar llamar a OpenAI si está disponible
      const openAIResponse = await callOpenAI(prompt);
      
      if (openAIResponse && openAIResponse.trim()) {
        // Parsear la respuesta
        const escenariosParsed = parseOpenAIResponse(openAIResponse);
        
        // Verificar que se parsearon escenarios correctamente
        if (escenariosParsed && escenariosParsed.length > 0) {
          // Mapear a formato esperado
          const prompts = escenariosParsed.map((esc) => {
            return {
              id: esc.id,
              titulo: esc.nombre,
              cuerpo: '',
              contenido: esc.contenido
            };
          });

          return {
            blocking: false,
            campos_faltantes,
            validation_errors: null,
            prompt,
            prompts,
            rawContent: openAIResponse
          };
        }
      }
      
      // Si llegamos aquí, el parseo falló, usar método local
      console.warn('OpenAI respondió pero el parseo falló, usando método local');
      throw new Error('Error parseando respuesta de OpenAI');
      
    } catch (error) {
      // Si falla OpenAI o el parseo, usar método local como fallback
      console.warn('OpenAI no disponible o falló, usando método local:', error.message);
      
      return {
        blocking: false,
        campos_faltantes,
        validation_errors: null,
        prompt,
        prompts: promptsLocal,
        error: error.message,
        fallback: true
      };
    }
  }

  global.validatorRules = {
    evaluate,
  };
})(window);

