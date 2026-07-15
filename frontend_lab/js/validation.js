/**
 * validation.js
 * -----------------------------------------------------------------------
 * Responsabilidad única: aplicar las reglas de negocio del reglamento
 * institucional sobre el formulario de "Dictamen Rápido". No conoce el
 * DOM ni la interfaz; solo recibe datos y devuelve un resultado.
 * -----------------------------------------------------------------------
 */

/**
 * Valida el dictamen antes de enviarlo.
 * @param {{resultado: string, nota: string, observacion: string}} datos
 * @returns {{valido: boolean, errores: Object}} errores por campo
 */
function validarDictamen(datos) {
  const errores = {};

  if (!datos.resultado) {
    errores.resultado = "Selecciona un resultado de evaluación.";
    return { valido: false, errores };
  }

  if (datos.resultado === "aprobado") {
    const nota = Number(datos.nota);

    if (datos.nota === "" || datos.nota === null || Number.isNaN(nota)) {
      errores.nota = "Ingresa la nota final (0–20).";
    } else if (nota < 0 || nota > 20) {
      errores.nota = "La nota debe estar entre 0 y 20.";
    } else if (nota < NOTA_MINIMA_APROBATORIA) {
      errores.nota = `No puedes marcar "Aprobado" con una nota menor a ${NOTA_MINIMA_APROBATORIA} (reglamento institucional).`;
    }
  }

  if (datos.resultado === "observado") {
    const texto = (datos.observacion || "").trim();
    if (texto.length < 15) {
      errores.observacion =
        "Describe la corrección solicitada (mínimo 15 caracteres) para que el estudiante sepa qué subsanar.";
    }
  }

  return { valido: Object.keys(errores).length === 0, errores };
}
