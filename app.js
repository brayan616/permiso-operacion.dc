const EJEMPLOS = {
  grupo1: {
    tipoSolicitante: "Persona natural",
    nombreSolicitante: "Karla Sofía Mejía",
    identidad: "0801-1996-04128",
    rtn: "08011996041284",
    correo: "karla.mejia@ejemplo.hn",
    telefono: "9845-2210",
    gestor: false,
    nombreNegocio: "Librería y Papelería El Saber",
    actividad: "grupo1",
    direccion: "Col. Palmira, 2da avenida, local #14",
    ventas: 420000,
    rotulos: 1,
    compatibilidad: true,
    alquilado: true,
    mype: true
  },
  grupo2: {
    tipoSolicitante: "Sociedad mercantil",
    nombreSolicitante: "Inversiones del Valle S. de R.L.",
    identidad: "0801-1989-11205",
    rtn: "08019024118902",
    correo: "administracion@valleejemplo.hn",
    telefono: "9712-6640",
    gestor: false,
    nombreNegocio: "Cafetería Aroma Central",
    actividad: "grupo2",
    direccion: "Boulevard Morazán, Plaza Centro, local 5",
    ventas: 1350000,
    rotulos: 2,
    compatibilidad: true,
    alquilado: false,
    mype: false
  },
  grupo3: {
    tipoSolicitante: "Sociedad mercantil",
    nombreSolicitante: "Taller y Servicios Técnicos Norte S.A.",
    identidad: "0801-1985-00981",
    rtn: "08019019884510",
    correo: "gerencia@tallernorteejemplo.hn",
    telefono: "9530-8812",
    gestor: true,
    nombreNegocio: "Taller Automotriz y Pintura El Roble",
    actividad: "grupo3",
    direccion: "Col. Kennedy, calle principal, lote 28",
    ventas: 2800000,
    rotulos: 2,
    compatibilidad: true,
    alquilado: false,
    mype: false
  }
};

const state = {
  darkMode: false,
  pasoActual: 1,
  documentos: {
    identidad: null,
    escritura: null,
    poder: null,
    mype: null
  },
  expedientes: [
    {
      codigo: "EXP-2026-1001",
      codigoVerif: "AMDC-1001-OK",
      solicitante: "Comercial Los Pinos S. de R.L.",
      negocio: "Cafetería El Mirador",
      actividadClave: "grupo2",
      grupo: "Grupo II — Control sanitario y bajo impacto",
      direccion: "Col. Palmira, Tegucigalpa",
      total: "L 2,740.00",
      metodoPago: "Tarjeta •••• 4512",
      emitido: true,
      observacion: "",
      avisos: [
        { hora: "10:15 a. m.", texto: "Solicitud recibida y pago validado." },
        { hora: "10:16 a. m.", texto: "Grupo II: continúa sin inspección previa. Permiso emitido (AMDC-1001-OK)." },
        { hora: "10:16 a. m.", texto: "Programado para inspección posterior de control sanitario." }
      ]
    }
  ],
  expedienteActivo: "EXP-2026-1001"
};

let toastTimer = null;

function mostrarToast(mensaje) {
  const banner = document.getElementById("toast-banner");
  const texto = document.getElementById("toast-mensaje");
  texto.textContent = mensaje;
  banner.style.display = "flex";
  clearTimeout(toastTimer);
  toastTimer = setTimeout(ocultarToast, 4500);
}

function ocultarToast() {
  document.getElementById("toast-banner").style.display = "none";
}

function horaActual() {
  return new Date().toLocaleTimeString("es-HN", {
    hour: "2-digit",
    minute: "2-digit"
  });
}

/* Generador visual de matriz QR en SVG (21x21 con esquinas Finder) */
function dibujarQR(svgId, semillaTexto) {
  const svg = document.getElementById(svgId);
  if (!svg) return;

  const size = 21;
  let hash = 2166136261;
  for (let i = 0; i < semillaTexto.length; i++) {
    hash ^= semillaTexto.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  function esFinder(r, c) {
    const topLeft = r < 7 && c < 7;
    const topRight = r < 7 && c >= size - 7;
    const bottomLeft = r >= size - 7 && c < 7;
    return topLeft || topRight || bottomLeft;
  }

  function valorFinder(r, c) {
    const localR = r >= size - 7 ? r - (size - 7) : r;
    const localC = c >= size - 7 ? c - (size - 7) : c;
    if (localR === 0 || localR === 6 || localC === 0 || localC === 6) return 1;
    if (localR >= 2 && localR <= 4 && localC >= 2 && localC <= 4) return 1;
    return 0;
  }

  let rects = "";
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      let dark = false;
      if (esFinder(r, c)) {
        dark = valorFinder(r, c) === 1;
      } else {
        hash = Math.imul(hash ^ (r * 31 + c * 17), 16777619);
        dark = ((hash >>> 0) % 100) < 46;
      }
      if (dark) {
        rects += `<rect x="${c}" y="${r}" width="1" height="1" fill="#111827"/>`;
      }
    }
  }
  svg.innerHTML = `<rect x="0" y="0" width="${size}" height="${size}" fill="#ffffff"/>${rects}`;
}

/* Navegación */
function activarVista(vistaId) {
  document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
  document.getElementById(vistaId).classList.add("active");

  document.querySelectorAll(".nav-link[data-view]").forEach((link) => {
    link.classList.toggle("active", link.dataset.view === vistaId);
  });

  if (vistaId === "vista-seguimiento") {
    renderSeguimiento();
  }
  if (vistaId === "vista-verificador") {
    renderChipsVerificador();
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function irAAyuda() {
  activarVista("vista-inicio");
  setTimeout(() => {
    const seccion = document.getElementById("seccion-ayuda-grupos");
    if (seccion) seccion.scrollIntoView({ behavior: "smooth" });
  }, 60);
}

document.querySelectorAll(".nav-link[data-view]").forEach((link) => {
  link.addEventListener("click", () => activarVista(link.dataset.view));
});

/* Tema claro / oscuro con switch */
function alternarTema(isDark) {
  state.darkMode = Boolean(isDark);
  document.body.classList.toggle("dark-mode", state.darkMode);
}

/* Inicio y nueva solicitud */
function iniciarNuevaSolicitud() {
  irAPaso(1);
  activarVista("vista-tramite");
}

function cargarDesdeGrupo(claveGrupo) {
  irAPaso(1);
  activarVista("vista-tramite");
  llenarEjemplo(claveGrupo);
}

function hacerNuevaSolicitudLimpia() {
  limpiarFormulario();
  irAPaso(1);
  activarVista("vista-tramite");
  mostrarToast("Formulario listo para una nueva solicitud.");
}

function consultarExpedientePorCodigo() {
  const input = document.getElementById("input-consulta-exp");
  const codigo = input.value.trim().toUpperCase();
  if (!codigo) {
    mostrarToast("Escriba un número de expediente para consultar.");
    return;
  }
  const encontrado = state.expedientes.find((e) => e.codigo.toUpperCase() === codigo);
  if (!encontrado) {
    mostrarToast(`No se encontró el expediente ${codigo}. Pruebe con EXP-2026-1001.`);
    return;
  }
  state.expedienteActivo = encontrado.codigo;
  activarVista("vista-seguimiento");
}

function renderChipsInicio() {
  const cont = document.getElementById("chips-expedientes-inicio");
  cont.innerHTML = "";
  state.expedientes.forEach((exp) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "chip-btn";
    btn.textContent = `${exp.codigo} • ${exp.negocio}`;
    btn.onclick = () => {
      document.getElementById("input-consulta-exp").value = exp.codigo;
      state.expedienteActivo = exp.codigo;
      activarVista("vista-seguimiento");
    };
    cont.appendChild(btn);
  });
}

/* Wizard de 5 pasos */
function irAPaso(paso) {
  if (paso === 2 && !validarPaso1()) return;
  if (paso === 3 && !validarPaso2()) return;
  if (paso === 4) renderRevision();
  if (paso === 5) {
    actualizarCalculo();
    actualizarCamposPago();
  }

  state.pasoActual = paso;

  document.querySelectorAll(".wizard-pane").forEach((pane, idx) => {
    pane.classList.toggle("active", idx + 1 === paso);
  });

  document.querySelectorAll(".step-item").forEach((item) => {
    const n = Number(item.dataset.step);
    item.classList.toggle("active", n === paso);
    item.classList.toggle("done", n < paso);
  });

  sincronizarCamposDocumentos();
}

function validarPaso1() {
  const nombre = document.getElementById("nombre-solicitante").value.trim();
  const identidad = document.getElementById("identidad").value.trim();
  const correo = document.getElementById("correo").value.trim();

  if (!nombre || !identidad || !correo) {
    mostrarToast("Complete nombre, identidad y correo antes de continuar.");
    return false;
  }
  return true;
}

function validarPaso2() {
  const negocio = document.getElementById("nombre-negocio").value.trim();
  const actividad = document.getElementById("actividad").value;
  const direccion = document.getElementById("direccion").value.trim();
  const ventas = Number(document.getElementById("ventas").value);

  if (!negocio || !actividad || !direccion || ventas <= 0) {
    mostrarToast("Complete nombre del negocio, actividad, dirección e ingresos estimados.");
    return false;
  }
  return true;
}

/* Ejemplos y limpieza (solo al hacer clic) */
function llenarEjemplo(clave) {
  const data = EJEMPLOS[clave];
  if (!data) return;

  document.getElementById("tipo-solicitante").value = data.tipoSolicitante;
  document.getElementById("nombre-solicitante").value = data.nombreSolicitante;
  document.getElementById("identidad").value = data.identidad;
  document.getElementById("rtn").value = data.rtn;
  document.getElementById("correo").value = data.correo;
  document.getElementById("telefono").value = data.telefono;
  document.getElementById("chk-gestor").checked = data.gestor;

  document.getElementById("nombre-negocio").value = data.nombreNegocio;
  document.getElementById("actividad").value = data.actividad;
  document.getElementById("direccion").value = data.direccion;
  document.getElementById("ventas").value = data.ventas;
  document.getElementById("rotulos").value = data.rotulos;
  document.getElementById("chk-compatibilidad").checked = data.compatibilidad;
  document.getElementById("chk-alquilado").checked = data.alquilado;
  document.getElementById("chk-mype").checked = data.mype;

  sincronizarCamposDocumentos();
  actualizarCalculo();
  mostrarToast(`Ejemplo cargado: ${data.nombreNegocio}.`);
}

function limpiarFormulario() {
  document
    .querySelectorAll(
      "#vista-tramite input[type='text'], #vista-tramite input[type='email'], #vista-tramite input[type='tel'], #vista-tramite input[type='number'], #vista-tramite input[type='file']"
    )
    .forEach((el) => {
      el.value = "";
    });
  document.querySelectorAll("#vista-tramite input[type='checkbox']").forEach((chk) => {
    chk.checked = false;
  });
  document.getElementById("tipo-solicitante").value = "Persona natural";
  document.getElementById("actividad").value = "";
  document.getElementById("forma-pago").value = "tarjeta";
  document.getElementById("transf-banco").value = "";
  document.getElementById("boleta-punto").value = "";
  document.getElementById("preview-clasificacion").style.display = "none";

  state.documentos = { identidad: null, escritura: null, poder: null, mype: null };
  ["badge-identidad", "badge-escritura", "badge-poder", "badge-mype"].forEach((id) => {
    const badge = document.getElementById(id);
    if (badge) {
      badge.textContent = "Pendiente";
      badge.className = "doc-badge waiting";
    }
  });

  sincronizarCamposDocumentos();
  actualizarCalculo();
  actualizarCamposPago();
}

/* Documentos */
function sincronizarCamposDocumentos() {
  const esGestor = document.getElementById("chk-gestor").checked;
  const esMype = document.getElementById("chk-mype").checked;
  document.getElementById("doc-row-poder").style.display = esGestor ? "flex" : "none";
  document.getElementById("doc-row-mype").style.display = esMype ? "flex" : "none";
}

function marcarDocumento(input, badgeId) {
  const badge = document.getElementById(badgeId);
  if (input.files && input.files.length > 0) {
    const nombreArchivo = input.files[0].name;
    state.documentos[badgeId.replace("badge-", "")] = nombreArchivo;
    badge.textContent = `Adjunto: ${nombreArchivo}`;
    badge.className = "doc-badge ready";
  } else {
    state.documentos[badgeId.replace("badge-", "")] = null;
    badge.textContent = "Pendiente";
    badge.className = "doc-badge waiting";
  }
}

function cargarArchivosEjemplo() {
  state.documentos.identidad = "identidad_y_croquis.pdf";
  state.documentos.escritura = "escritura_registro_mercantil.pdf";

  const b1 = document.getElementById("badge-identidad");
  b1.textContent = "Adjunto: identidad_y_croquis.pdf";
  b1.className = "doc-badge ready";

  const b2 = document.getElementById("badge-escritura");
  b2.textContent = "Adjunto: escritura_registro_mercantil.pdf";
  b2.className = "doc-badge ready";

  if (document.getElementById("chk-gestor").checked) {
    state.documentos.poder = "carta_poder_autenticada.pdf";
    const bp = document.getElementById("badge-poder");
    bp.textContent = "Adjunto: carta_poder_autenticada.pdf";
    bp.className = "doc-badge ready";
  }

  if (document.getElementById("chk-mype").checked) {
    state.documentos.mype = "certificado_senprende_mype.pdf";
    const bm = document.getElementById("badge-mype");
    bm.textContent = "Adjunto: certificado_senprende_mype.pdf";
    bm.className = "doc-badge ready";
  }

  mostrarToast("Archivos de ejemplo cargados.");
}

/* Clasificación y cálculo */
function obtenerEtiquetaGrupo(actividad) {
  if (actividad === "grupo1") return "Grupo I — Impacto nulo (emisión inmediata)";
  if (actividad === "grupo2") return "Grupo II — Control sanitario y bajo impacto";
  if (actividad === "grupo3") return "Grupo III — Control ambiental y seguridad";
  return "Pendiente de clasificar";
}

function calcularMontos() {
  const actividad = document.getElementById("actividad").value;
  const ventas = Math.max(0, Number(document.getElementById("ventas").value) || 0);
  const rotulos = Math.max(0, Math.floor(Number(document.getElementById("rotulos").value) || 0));
  const compatibilidad = document.getElementById("chk-compatibilidad").checked;
  const mype = document.getElementById("chk-mype").checked;

  let tasaBase = actividad === "grupo3" ? 1800 : actividad === "grupo2" ? 1100 : 500;
  let ics = Math.round(ventas * 0.0015 + tasaBase);
  if (mype && ics > 300) {
    ics = Math.round(ics * 0.7);
  }
  const costoRotulos = rotulos * 250;
  const costoCompat = compatibilidad ? 200 : 0;
  const total = ics + costoRotulos + costoCompat;

  return { ics, rotulos, costoRotulos, total };
}

function actualizarCalculo() {
  const actividad = document.getElementById("actividad").value;
  const preview = document.getElementById("preview-clasificacion");

  if (actividad) {
    preview.style.display = "block";
    const flujoTexto =
      actividad === "grupo3"
        ? "Requiere inspección previa favorable antes de emitir el permiso."
        : "Continúa sin inspección previa (emisión inmediata e inspección posterior).";
    preview.textContent = `Clasificación preliminar: ${obtenerEtiquetaGrupo(actividad)}. ${flujoTexto}`;
  } else {
    preview.style.display = "none";
  }

  const { ics, rotulos, costoRotulos, total } = calcularMontos();
  document.getElementById("pago-ics").textContent = `L ${ics.toLocaleString("en-US", { minimumFractionDigits: 2 })}`;
  document.getElementById("pago-cant-rotulos").textContent = rotulos;
  document.getElementById("pago-rotulos").textContent = `L ${costoRotulos.toLocaleString("en-US", { minimumFractionDigits: 2 })}`;
  document.getElementById("pago-total").textContent = `L ${total.toLocaleString("en-US", { minimumFractionDigits: 2 })}`;
}

/* Pago dinámico y validación */
function actualizarCamposPago() {
  const metodo = document.getElementById("forma-pago").value;
  document.getElementById("pago-panel-tarjeta").style.display = metodo === "tarjeta" ? "block" : "none";
  document.getElementById("pago-panel-transferencia").style.display = metodo === "transferencia" ? "block" : "none";
  document.getElementById("pago-panel-boleta").style.display = metodo === "boleta" ? "block" : "none";
}

function formatearNumeroTarjeta(input) {
  const digitos = input.value.replace(/\D/g, "").slice(0, 16);
  input.value = digitos.replace(/(\d{4})(?=\d)/g, "$1 ").trim();
}

function formatearVencimiento(input) {
  const digitos = input.value.replace(/\D/g, "").slice(0, 4);
  if (digitos.length > 2) {
    input.value = `${digitos.slice(0, 2)}/${digitos.slice(2)}`;
  } else {
    input.value = digitos;
  }
}

function validarDatosPago() {
  const metodo = document.getElementById("forma-pago").value;

  if (metodo === "tarjeta") {
    const digitos = document.getElementById("card-numero").value.replace(/\D/g, "");
    const vence = document.getElementById("card-vence").value.trim();
    const cvv = document.getElementById("card-cvv").value.replace(/\D/g, "");

    if (digitos.length < 13) {
      mostrarToast("Ingrese un número de tarjeta válido para continuar.");
      return { ok: false, etiqueta: "" };
    }
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(vence)) {
      mostrarToast("Ingrese una fecha de vencimiento válida (MM/AA).");
      return { ok: false, etiqueta: "" };
    }
    if (cvv.length < 3) {
      mostrarToast("Ingrese el código CVV de la tarjeta.");
      return { ok: false, etiqueta: "" };
    }
    return { ok: true, etiqueta: `Tarjeta •••• ${digitos.slice(-4)}` };
  }

  if (metodo === "transferencia") {
    const banco = document.getElementById("transf-banco").value;
    const codigo = document.getElementById("transf-codigo").value.trim();
    if (!banco || !codigo) {
      mostrarToast("Seleccione el banco y escriba el número de transferencia.");
      return { ok: false, etiqueta: "" };
    }
    return { ok: true, etiqueta: `Transferencia (${banco} • ${codigo})` };
  }

  const punto = document.getElementById("boleta-punto").value;
  const folio = document.getElementById("boleta-folio").value.trim();
  if (!punto || !folio) {
    mostrarToast("Seleccione el punto de pago e ingrese el número de boleta.");
    return { ok: false, etiqueta: "" };
  }
  return { ok: true, etiqueta: `Boleta (${punto} • ${folio})` };
}

/* Revisión previa */
function renderRevision() {
  const tipo = document.getElementById("tipo-solicitante").value;
  const nombre = document.getElementById("nombre-solicitante").value.trim() || "No indicado";
  const identidad = document.getElementById("identidad").value.trim() || "—";
  const correo = document.getElementById("correo").value.trim() || "—";
  const telefono = document.getElementById("telefono").value.trim() || "—";

  const negocio = document.getElementById("nombre-negocio").value.trim() || "No indicado";
  const actividad = document.getElementById("actividad").value;
  const direccion = document.getElementById("direccion").value.trim() || "No indicada";
  const ventas = Number(document.getElementById("ventas").value) || 0;

  const cond = [];
  if (document.getElementById("chk-compatibilidad").checked) cond.push("Compatibilidad de uso integrada");
  if (document.getElementById("chk-alquilado").checked) cond.push("Local alquilado");
  if (document.getElementById("chk-mype").checked) cond.push("Ley MYPE");

  const adjuntos = Object.values(state.documentos).filter(Boolean).length;

  document.getElementById("rev-solicitante").textContent = `${nombre} (${tipo})`;
  document.getElementById("rev-contacto").textContent = `ID: ${identidad} • ${correo} • ${telefono}`;
  document.getElementById("rev-negocio").textContent = negocio;
  document.getElementById("rev-grupo").textContent = obtenerEtiquetaGrupo(actividad);
  document.getElementById("rev-direccion").textContent = direccion;
  document.getElementById("rev-condiciones").textContent = cond.length ? cond.join(" • ") : "Condiciones estándar";
  document.getElementById("rev-declaracion").textContent = `Ingresos estimados: L ${ventas.toLocaleString("en-US")}`;
  document.getElementById("rev-docs").textContent = `${adjuntos} documento(s) adjunto(s) • Solvencia e inmueble verificados internamente`;
}

/* Envío y seguimiento conforme al diagrama de flujo */
function enviarSolicitud() {
  if (!validarPaso1() || !validarPaso2()) {
    irAPaso(1);
    return;
  }

  const validacionPago = validarDatosPago();
  if (!validacionPago.ok) return;

  const { total } = calcularMontos();
  const num = 1000 + state.expedientes.length + 1;
  const codigo = `EXP-2026-${num}`;
  const codigoVerif = `AMDC-${num}-OK`;
  const actividad = document.getElementById("actividad").value;
  const refExtra = document.getElementById("ref-pago").value.trim();

  // Según diagrama: Grupos I y II emiten directo sin inspección previa; Grupo III agenda inspección previa
  const esGrupo3 = actividad === "grupo3";
  const avisosIniciales = [
    { hora: horaActual(), texto: `Solicitud recibida y pago validado (${validacionPago.etiqueta}).` }
  ];

  if (esGrupo3) {
    avisosIniciales.unshift({
      hora: horaActual(),
      texto: "Grupo III: inspección previa agendada antes de la emisión del permiso."
    });
  } else {
    avisosIniciales.unshift({
      hora: horaActual(),
      texto: "Programado para inspección posterior (Grupos I y II)."
    });
    avisosIniciales.unshift({
      hora: horaActual(),
      texto: `Continúa sin inspección previa: permiso verificable emitido (${codigoVerif}).`
    });
  }

  const nuevoExpediente = {
    codigo,
    codigoVerif,
    solicitante: document.getElementById("nombre-solicitante").value.trim(),
    negocio: document.getElementById("nombre-negocio").value.trim(),
    actividadClave: actividad,
    grupo: obtenerEtiquetaGrupo(actividad),
    direccion: document.getElementById("direccion").value.trim(),
    total: `L ${total.toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
    metodoPago: refExtra ? `${validacionPago.etiqueta} • Ref: ${refExtra}` : validacionPago.etiqueta,
    emitido: !esGrupo3,
    observacion: "",
    avisos: avisosIniciales
  };

  state.expedientes.unshift(nuevoExpediente);
  state.expedienteActivo = codigo;
  renderChipsInicio();
  mostrarToast(
    esGrupo3
      ? `Solicitud enviada (${codigo}). Inspección previa agendada por tratarse de Grupo III.`
      : `Solicitud enviada (${codigo}). Permiso emitido inmediatamente sin inspección previa.`
  );
  activarVista("vista-seguimiento");
}

function seleccionarExpediente(codigo) {
  state.expedienteActivo = codigo;
  renderSeguimiento();
}

function construirPasosDiagrama(exp) {
  if (exp.actividadClave === "grupo3") {
    return [
      { titulo: "Carga, validación documental y pago en línea", estado: "done", badge: "Completado" },
      {
        titulo: "Inspección previa agendada (Grupo III)",
        estado: exp.emitido ? "done" : "current",
        badge: exp.emitido ? "Favorable" : "En curso"
      },
      {
        titulo: "Emisión y descarga del permiso verificable",
        estado: exp.emitido ? "done" : "pending",
        badge: exp.emitido ? "Emitido" : "Pendiente"
      },
      {
        titulo: "Notificaciones y seguimiento",
        estado: exp.emitido ? "current" : "pending",
        badge: exp.emitido ? "Activo" : ""
      }
    ];
  }

  return [
    { titulo: "Carga, validación documental y pago en línea", estado: "done", badge: "Completado" },
    { titulo: "Continúa sin inspección previa (Grupos I y II)", estado: "done", badge: "Aplicado" },
    { titulo: "Emisión y descarga del permiso verificable", estado: "done", badge: "Emitido" },
    { titulo: "Inspección posterior para Grupos I y II", estado: "current", badge: "Programada" }
  ];
}

function renderSeguimiento() {
  const select = document.getElementById("select-seg-expediente");
  select.innerHTML = "";
  state.expedientes.forEach((exp) => {
    const opt = document.createElement("option");
    opt.value = exp.codigo;
    opt.textContent = `${exp.codigo} — ${exp.negocio}`;
    opt.selected = exp.codigo === state.expedienteActivo;
    select.appendChild(opt);
  });

  const exp = state.expedientes.find((e) => e.codigo === state.expedienteActivo) || state.expedientes[0];
  if (!exp) return;

  const estadoTexto = exp.emitido
    ? "Permiso emitido"
    : exp.observacion
    ? "Con observaciones registradas"
    : "Inspección previa agendada";

  document.getElementById("contador-avisos").textContent = exp.avisos.length;
  document.getElementById("seg-titulo").textContent = exp.codigo;
  document.getElementById("seg-subtitulo").textContent = `${exp.negocio} • ${exp.grupo} • Total: ${exp.total}`;

  const reglaDiv = document.getElementById("seg-regla-grupo");
  const panelG3 = document.getElementById("panel-inspeccion-g3");

  if (exp.actividadClave === "grupo3") {
    reglaDiv.textContent =
      "Ruta Grupo III: requiere inspección previa favorable antes de emitir el permiso. Si no es favorable, se registran observaciones.";
    panelG3.style.display = exp.emitido ? "none" : "flex";
  } else {
    reglaDiv.textContent =
      "Ruta Grupos I y II: continúa sin inspección previa, emite el permiso verificable al instante y queda sujeto a inspección posterior.";
    panelG3.style.display = "none";
  }

  document.getElementById("rec-exp-codigo").textContent = exp.codigo;
  document.getElementById("rec-negocio").textContent = exp.negocio;
  document.getElementById("rec-grupo").textContent = exp.grupo;
  document.getElementById("rec-total").textContent = `${exp.total} (${exp.metodoPago})`;
  document.getElementById("rec-estado").textContent = estadoTexto;
  document.getElementById("qr-texto-recibo").textContent = exp.codigoVerif;
  dibujarQR("qr-svg-recibo", `${exp.codigo}|${exp.codigoVerif}|${exp.negocio}`);

  const timeline = document.getElementById("seg-timeline");
  timeline.innerHTML = "";
  construirPasosDiagrama(exp).forEach((paso) => {
    const li = document.createElement("li");
    li.className = "timeline-step";
    if (paso.estado === "done") li.classList.add("done");
    if (paso.estado === "current") li.classList.add("current");

    const badge = paso.badge
      ? ` <span class="pill ${paso.estado === "done" ? "pill-green" : "pill-yellow"}">${paso.badge}</span>`
      : "";

    li.innerHTML = `<span class="timeline-dot"></span><div><strong>${paso.titulo}</strong>${badge}</div>`;
    timeline.appendChild(li);
  });

  const avisosUl = document.getElementById("seg-avisos");
  avisosUl.innerHTML = "";
  exp.avisos.forEach((av) => {
    const li = document.createElement("li");
    li.textContent = `${av.hora} — ${av.texto}`;
    avisosUl.appendChild(li);
  });

  const permisoBox = document.getElementById("permiso-entregable");
  if (exp.emitido) {
    permisoBox.style.display = "block";
    document.getElementById("perm-codigo-verif").textContent = exp.codigoVerif;
    document.getElementById("perm-exp").textContent = exp.codigo;
    document.getElementById("perm-negocio").textContent = exp.negocio;
    document.getElementById("perm-titular").textContent = exp.solicitante;
    document.getElementById("perm-grupo").textContent = exp.grupo;
    document.getElementById("perm-direccion").textContent = exp.direccion;
    document.getElementById("perm-control").textContent =
      exp.actividadClave === "grupo3"
        ? "Inspección previa favorable aprobada"
        : "Inspección posterior programada (Grupos I y II)";
    dibujarQR("qr-svg-permiso", `${exp.codigoVerif}|${exp.codigo}|${exp.solicitante}`);
  } else {
    permisoBox.style.display = "none";
  }
}

function registrarObservacionDemo() {
  const exp = state.expedientes.find((e) => e.codigo === state.expedienteActivo);
  if (!exp) return;

  const obs = "Inspección previa no favorable: corregir señalización y medidas de seguridad antes de reevaluar.";
  exp.observacion = obs;
  exp.avisos.unshift({ hora: horaActual(), texto: `Observación registrada: ${obs}` });
  renderSeguimiento();
  mostrarToast("Observación registrada y correcciones solicitadas.");
}

function emitirPermisoDemo() {
  const exp = state.expedientes.find((e) => e.codigo === state.expedienteActivo);
  if (!exp) return;

  exp.emitido = true;
  exp.observacion = "";
  exp.avisos.unshift({
    hora: horaActual(),
    texto: `Inspección previa favorable: permiso verificable emitido (${exp.codigoVerif}).`
  });
  renderSeguimiento();
  mostrarToast(`Permiso emitido para ${exp.negocio}.`);
}

function irAVerificadorConCodigo() {
  const exp = state.expedientes.find((e) => e.codigo === state.expedienteActivo);
  if (!exp) return;
  document.getElementById("input-verificar-codigo").value = exp.codigoVerif;
  activarVista("vista-verificador");
  verificarCodigo();
}

/* Verificador */
function renderChipsVerificador() {
  const cont = document.getElementById("chips-verificador");
  cont.innerHTML = "";
  state.expedientes.forEach((exp) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "chip-btn";
    btn.textContent = exp.codigoVerif;
    btn.onclick = () => {
      document.getElementById("input-verificar-codigo").value = exp.codigoVerif;
      verificarCodigo();
    };
    cont.appendChild(btn);
  });
}

function verificarCodigo() {
  const codigo = document.getElementById("input-verificar-codigo").value.trim().toUpperCase();
  const resDiv = document.getElementById("resultado-verificacion");

  if (!codigo) {
    resDiv.innerHTML = `<div class="info-strip">Ingrese un código de expediente o verificación.</div>`;
    return;
  }

  const exp = state.expedientes.find(
    (e) => e.codigo.toUpperCase() === codigo || e.codigoVerif.toUpperCase() === codigo
  );

  if (!exp) {
    resDiv.innerHTML = `<div class="info-strip">No se encontró ningún registro con el código <strong>${codigo}</strong>.</div>`;
    return;
  }

  resDiv.innerHTML = `
    <div class="verified-card">
      <strong>${exp.emitido ? "Permiso emitido y vigente" : "Expediente en inspección previa (Grupo III)"}</strong>
      <p class="mt-1"><strong>Establecimiento:</strong> ${exp.negocio}</p>
      <p><strong>Expediente:</strong> ${exp.codigo} • <strong>Código:</strong> ${exp.codigoVerif}</p>
      <p><strong>Clasificación:</strong> ${exp.grupo}</p>
      <p><strong>Estado actual:</strong> ${exp.emitido ? "Permiso emitido" : "Pendiente de inspección previa favorable"}</p>
    </div>
  `;
}

/* Inicialización */
renderChipsInicio();
renderSeguimiento();
actualizarCamposPago();