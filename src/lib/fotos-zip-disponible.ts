/**
 * ZIP de fotos de invitados: solo disponible cuando el día del evento ya pasó.
 *
 * Frontera: habilitado a partir del día siguiente al día de fechaEvento,
 * en hora de Los Ángeles (donde son las fiestas). Antes y durante el día
 * del evento el botón del panel sale deshabilitado y la ruta del ZIP
 * rechaza con 409. Así nadie tumba el sitio descargando el ZIP en plena
 * fiesta (el ZIP se arma entero en RAM del servidor).
 *
 * Si no hay fecha o es inválida, se permite (fail-open para el anfitrión).
 */
export function zipDisponible(fechaEvento: string | Date | null | undefined): boolean {
  if (!fechaEvento) return true;
  const d = fechaEvento instanceof Date ? fechaEvento : new Date(fechaEvento);
  if (Number.isNaN(d.getTime())) return true;
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Los_Angeles",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const hoy = fmt.format(new Date());
  const diaEvento = fmt.format(d);
  return hoy > diaEvento;
}
