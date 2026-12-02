// Marco del muro de fotos: se guarda en configPlantilla del evento
// (muroMarco) y el muro lo lee en cada ciclo de polling (15 s), así el
// cambio desde el panel se ve en la TV sin recargar ni redesplegar.
export type MuroMarco = "vidrio" | "polaroid";

export const MURO_MARCO_DEFAULT: MuroMarco = "vidrio";

export function leerMuroMarco(configPlantilla: unknown): MuroMarco {
  const v = (configPlantilla as any)?.muroMarco;
  return v === "polaroid" ? "polaroid" : "vidrio";
}
