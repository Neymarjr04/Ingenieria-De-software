/**
 * data.js
 * -----------------------------------------------------------------------
 * Responsabilidad única: contener los datos simulados (mock) y las
 * funciones que imitan llamadas a un backend/API real (con latencia
 * artificial). Ningún otro archivo debe manipular el DOM desde aquí.
 * -----------------------------------------------------------------------
 */

const LIMITE_LEGAL_DIAS = 15;
const NOTA_MINIMA_APROBATORIA = 11;

// Estado del trámite del estudiante autenticado (Reto A)
const estudianteState = {
  expediente: "2026-0148",
  pasos: ["Entregado", "En Comisión", "Observado", "Sustentación"],
  pasoActualIndex: 2, // 0-based -> "Observado"
  diasHabilesRestantes: 3,
  docente: "Mg. Rosa Fernández Quispe",
  correccion:
    "Falta anexar constancia de horas y corregir el formato de referencias en el capítulo III.",
  fechaLimite: "18 de julio, 2026",
};

// Bandeja de expedientes de la comisión evaluadora (Reto B)
let expedientes = [
  {
    id: "EXP-0148",
    estudiante: "Diego Alanya Mamani",
    programa: "Ing. de Sistemas",
    titulo: "Trazabilidad de expedientes académicos",
    diasRestantes: 1,
    estado: "pendiente",
  },
  {
    id: "EXP-0139",
    estudiante: "Katherine Soto Vilca",
    programa: "Ing. Ambiental",
    titulo: "Calidad de agua en la cuenca del Madre de Dios",
    diasRestantes: 2,
    estado: "pendiente",
  },
  {
    id: "EXP-0152",
    estudiante: "Jhonatan Quispe Huamán",
    programa: "Contabilidad",
    titulo: "Auditoría tributaria en mypes forestales",
    diasRestantes: 5,
    estado: "pendiente",
  },
  {
    id: "EXP-0129",
    estudiante: "Milagros Torres Pinedo",
    programa: "Enfermería",
    titulo: "Prevención de anemia infantil",
    diasRestantes: 9,
    estado: "pendiente",
  },
  {
    id: "EXP-0117",
    estudiante: "Bryan Salas Chuquipiondo",
    programa: "Ing. Forestal",
    titulo: "Reforestación con especies nativas",
    diasRestantes: 12,
    estado: "pendiente",
  },
];

/** Devuelve el nivel de urgencia según los días hábiles restantes. */
function calcularUrgencia(diasRestantes) {
  if (diasRestantes <= 2) return "urgent";
  if (diasRestantes <= 5) return "warn";
  return "ok";
}

/** Simula GET /api/expedientes (con latencia de red). */
function fetchExpedientes() {
  return new Promise((resolve) => {
    setTimeout(() => resolve([...expedientes]), 700);
  });
}

/** Simula PATCH /api/expedientes/:id (guardar dictamen). */
function guardarDictamen(expedienteId, dictamen) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const exp = expedientes.find((e) => e.id === expedienteId);
      if (!exp) {
        reject(new Error("Expediente no encontrado"));
        return;
      }
      exp.estado = dictamen.resultado === "aprobado" ? "aprobado" : "observado";
      exp.nota = dictamen.nota ?? null;
      resolve({ ...exp });
    }, 900);
  });
}
