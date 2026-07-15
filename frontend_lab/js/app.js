/**
 * app.js
 * -----------------------------------------------------------------------
 * Responsabilidad única: construir el DOM y conectar los eventos de la
 * interfaz. Delega las reglas de negocio a validation.js y los datos
 * simulados a data.js. No contiene lógica de validación aquí.
 * -----------------------------------------------------------------------
 */

// -------------------- Referencias del DOM --------------------
const tabEstudiante = document.getElementById("tabEstudiante");
const tabComision = document.getElementById("tabComision");
const viewEstudiante = document.getElementById("viewEstudiante");
const viewComision = document.getElementById("viewComision");

const gridBody = document.getElementById("gridBody");
const statUrgentes = document.getElementById("statUrgentes");
const statAsignados = document.getElementById("statAsignados");

const modalDictamen = document.getElementById("modalDictamen");
const modalResumen = document.getElementById("modalResumen");
const modalEyebrow = document.getElementById("modalEyebrow");
const toggleBtns = document.querySelectorAll(".toggle-btn");
const subfieldAprobado = document.getElementById("subfieldAprobado");
const subfieldObservado = document.getElementById("subfieldObservado");
const inputNota = document.getElementById("inputNota");
const inputObservacion = document.getElementById("inputObservacion");
const errorResultado = document.getElementById("errorResultado");
const errorNota = document.getElementById("errorNota");
const errorObservacion = document.getElementById("errorObservacion");
const btnConfirmarDictamen = document.getElementById("btnConfirmarDictamen");
const confirmSpinner = document.getElementById("confirmSpinner");
const confirmLabel = document.getElementById("confirmLabel");

const modalObservaciones = document.getElementById("modalObservaciones");

const toast = document.getElementById("toast");
const toastText = document.getElementById("toastText");

// Expediente actualmente abierto en el modal de dictamen
let expedienteActivo = null;
let resultadoSeleccionado = null;

// -------------------- Navegación entre pestañas --------------------
function cambiarVista(vista) {
  const esEstudiante = vista === "estudiante";
  viewEstudiante.classList.toggle("active", esEstudiante);
  viewComision.classList.toggle("active", !esEstudiante);
  tabEstudiante.classList.toggle("active", esEstudiante);
  tabComision.classList.toggle("active", !esEstudiante);
}
tabEstudiante.addEventListener("click", () => cambiarVista("estudiante"));
tabComision.addEventListener("click", () => cambiarVista("comision"));

// -------------------- Reto A: Pantalla del estudiante --------------------
function renderStepper() {
  const container = document.getElementById("stepperContainer");
  container.innerHTML = "";
  estudianteState.pasos.forEach((nombre, i) => {
    const estado =
      i < estudianteState.pasoActualIndex ? "done" :
      i === estudianteState.pasoActualIndex ? "active" : "";
    const div = document.createElement("div");
    div.className = `step ${estado}`;
    div.innerHTML = `
      <div class="track"></div>
      <div class="node">${estado === "done" ? "✓" : estado === "active" ? "!" : i + 1}</div>
      <div class="step-name">${nombre}</div>
    `;
    container.appendChild(div);
  });
}

function renderDetalleEstudiante() {
  document.getElementById("countdownNum").textContent = estudianteState.diasHabilesRestantes;
  document.getElementById("docenteNombre").textContent = estudianteState.docente;
  document.getElementById("correccionTexto").textContent = estudianteState.correccion;
  document.getElementById("fechaLimite").textContent = estudianteState.fechaLimite;
}

document.getElementById("btnVerObservaciones").addEventListener("click", () => {
  document.getElementById("obsDocente").textContent = estudianteState.docente;
  document.getElementById("obsFecha").textContent = estudianteState.fechaLimite;
  document.getElementById("obsTexto").textContent = estudianteState.correccion;
  abrirModal(modalObservaciones);
});
document.getElementById("btnCerrarObs").addEventListener("click", () => cerrarModal(modalObservaciones));
document.getElementById("btnEntendido").addEventListener("click", () => cerrarModal(modalObservaciones));

// -------------------- Reto B: Bandeja de la comisión --------------------
function mostrarSkeleton() {
  gridBody.innerHTML = "";
  for (let i = 0; i < 4; i++) {
    const sk = document.createElement("div");
    sk.className = "skeleton-row";
    gridBody.appendChild(sk);
  }
}

function renderBandeja(lista) {
  gridBody.innerHTML = "";

  const urgentes = lista.filter((e) => e.estado === "pendiente" && calcularUrgencia(e.diasRestantes) === "urgent").length;
  const asignados = lista.filter((e) => e.estado === "pendiente").length;
  statUrgentes.textContent = urgentes;
  statAsignados.textContent = asignados;

  // Orden: primero los pendientes más urgentes (jerarquía visual del reglamento)
  const ordenados = [...lista].sort((a, b) => {
    if (a.estado !== b.estado) return a.estado === "pendiente" ? -1 : 1;
    return a.diasRestantes - b.diasRestantes;
  });

  ordenados.forEach((exp) => {
    const urgencia = calcularUrgencia(exp.diasRestantes);
    const row = document.createElement("div");
    row.className = `row ${exp.estado === "pendiente" ? urgencia : ""} ${exp.estado !== "pendiente" ? "dictaminado" : ""}`;

    const pillClass = exp.estado === "pendiente" ? urgencia : "ok";
    const accion = exp.estado === "pendiente"
      ? `<button class="btn-row" data-id="${exp.id}">Dictamen rápido</button>`
      : `<span class="badge">${exp.estado === "aprobado" ? "Aprobado ✓" : "Observado"}</span>`;

    row.innerHTML = `
      <div class="exp-code">${exp.id}</div>
      <div><div class="student-name">${exp.estudiante}</div><div class="student-sub">${exp.programa}</div></div>
      <div class="badge-status title-text">${exp.titulo}</div>
      <div><span class="days-pill ${pillClass}">${exp.diasRestantes} día${exp.diasRestantes === 1 ? "" : "s"}</span></div>
      <div>${accion}</div>
    `;
    gridBody.appendChild(row);
  });

  gridBody.querySelectorAll(".btn-row").forEach((btn) => {
    btn.addEventListener("click", () => abrirModalDictamen(btn.dataset.id));
  });
}

function cargarBandeja() {
  mostrarSkeleton();
  fetchExpedientes().then((lista) => renderBandeja(lista));
}

// -------------------- Modal: Dictamen rápido --------------------
function abrirModal(el) { el.classList.add("open"); }
function cerrarModal(el) { el.classList.remove("open"); }

function resetearFormularioDictamen() {
  resultadoSeleccionado = null;
  toggleBtns.forEach((b) => b.classList.remove("selected"));
  subfieldAprobado.classList.remove("visible");
  subfieldObservado.classList.remove("visible");
  inputNota.value = "";
  inputObservacion.value = "";
  [errorResultado, errorNota, errorObservacion].forEach((e) => {
    e.classList.remove("visible");
    e.textContent = "";
  });
}

function abrirModalDictamen(expedienteId) {
  expedienteActivo = expedientes.find((e) => e.id === expedienteId);
  if (!expedienteActivo) return;

  resetearFormularioDictamen();
  modalEyebrow.textContent = `DICTAMEN RÁPIDO · ${expedienteActivo.id}`;
  modalResumen.innerHTML = `
    <div class="es-row"><span class="es-label">Estudiante</span><span class="es-value">${expedienteActivo.estudiante}</span></div>
    <div class="es-row"><span class="es-label">Programa</span><span class="es-value">${expedienteActivo.programa}</span></div>
    <div class="es-row"><span class="es-label">Título</span><span class="es-value">${expedienteActivo.titulo}</span></div>
    <div class="es-row"><span class="es-label">Plazo restante</span><span class="es-value">${expedienteActivo.diasRestantes} días hábiles</span></div>
  `;
  abrirModal(modalDictamen);
}

document.getElementById("btnCerrarModal").addEventListener("click", () => cerrarModal(modalDictamen));
document.getElementById("btnCancelarModal").addEventListener("click", () => cerrarModal(modalDictamen));

// Alternar Aprobado / Observado (despliegue dinámico de campos)
toggleBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    resultadoSeleccionado = btn.dataset.value;
    toggleBtns.forEach((b) => b.classList.remove("selected"));
    btn.classList.add("selected");
    subfieldAprobado.classList.toggle("visible", resultadoSeleccionado === "aprobado");
    subfieldObservado.classList.toggle("visible", resultadoSeleccionado === "observado");
    errorResultado.classList.remove("visible");
  });
});

// Confirmar dictamen: valida (validation.js), simula guardado (data.js) y actualiza UI
btnConfirmarDictamen.addEventListener("click", () => {
  const datos = {
    resultado: resultadoSeleccionado,
    nota: inputNota.value,
    observacion: inputObservacion.value,
  };

  const { valido, errores } = validarDictamen(datos);

  // Limpiar errores previos
  [errorResultado, errorNota, errorObservacion].forEach((e) => {
    e.classList.remove("visible");
    e.textContent = "";
  });

  if (!valido) {
    if (errores.resultado) {
      errorResultado.textContent = errores.resultado;
      errorResultado.classList.add("visible");
    }
    if (errores.nota) {
      errorNota.textContent = errores.nota;
      errorNota.classList.add("visible");
    }
    if (errores.observacion) {
      errorObservacion.textContent = errores.observacion;
      errorObservacion.classList.add("visible");
    }
    return; // Bloquea el envío, tal como pide el reglamento
  }

  // Estado de carga en el botón principal
  btnConfirmarDictamen.disabled = true;
  confirmSpinner.classList.add("visible");
  confirmLabel.textContent = "Guardando...";

  guardarDictamen(expedienteActivo.id, {
    resultado: resultadoSeleccionado,
    nota: resultadoSeleccionado === "aprobado" ? Number(inputNota.value) : null,
  }).then(() => {
    btnConfirmarDictamen.disabled = false;
    confirmSpinner.classList.remove("visible");
    confirmLabel.textContent = "Confirmar dictamen";
    cerrarModal(modalDictamen);
    mostrarToast(`Dictamen de ${expedienteActivo.id} guardado correctamente`);
    cargarBandeja();
  });
});

// -------------------- Toast --------------------
let toastTimeout;
function mostrarToast(mensaje) {
  toastText.textContent = mensaje;
  toast.classList.add("visible");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove("visible"), 3200);
}

// -------------------- Inicialización --------------------
renderStepper();
renderDetalleEstudiante();
cargarBandeja();
