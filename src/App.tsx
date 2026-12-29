import { useState } from "react";
import { TextToSpeech } from "@capacitor-community/text-to-speech";

interface PagoYape {
       id: number;
       created_at: string;
       remitente: string;
       monto: number;
       codigo_seguridad?: string;
       texto_completo: string;
}

const NOMBRES_CON_CODIGO = [
       "Sofía Gó*",
       "Lucía Men*",
       "Diego Torres*",
       "Valeria Qui*",
       "Mateo Sal*",
];

const NOMBRES_SIN_CODIGO = [
       "Carlos Paredes",
       "Ana María Rojas",
       "Jorge Luis Chávez",
       "Fernanda López",
];

const PAGOS_INICIALES: PagoYape[] = [
       {
              id: 2,
              created_at: new Date(Date.now() - 1000 * 60 * 3).toISOString(),
              remitente: "Lucía Men*",
              monto: 15.0,
              codigo_seguridad: "482",
              texto_completo: "Yape recibido de Lucía Men* por S/ 15.00",
       },
       {
              id: 1,
              created_at: new Date(Date.now() - 1000 * 60 * 14).toISOString(),
              remitente: "Carlos Paredes",
              monto: 40.5,
              codigo_seguridad: "---",
              texto_completo: "Yape recibido de Carlos Paredes por S/ 40.50",
       },
];

export default function App() {
       const [pagos, setPagos] = useState<PagoYape[]>(PAGOS_INICIALES);
       const [vozActiva, setVozActiva] = useState(true);

       const anunciarPago = async (
              remitente: string,
              monto: number,
              codigoSeguridad?: string,
       ) => {
              if (!vozActiva) return;
              const limpio = remitente.replace("*", "");

              const tieneCodigo = codigoSeguridad && codigoSeguridad !== "---";
              const textoCodigo = tieneCodigo
                     ? `. Código de seguridad: ${codigoSeguridad.split("").join(" ")}`
                     : "";

              const texto = `Yape recibido de ${limpio.toLowerCase()}, por ${monto.toFixed(2)} soles${textoCodigo}`;

              try {
                     await TextToSpeech.stop();
                     await TextToSpeech.speak({
                            text: texto,
                            lang: "es-PE",
                            rate: 0.95,
                            pitch: 1.0,
                            volume: 1.0,
                     });
              } catch {
                     if ("speechSynthesis" in window) {
                            window.speechSynthesis.cancel();
                            const mensaje = new SpeechSynthesisUtterance(texto);
                            mensaje.lang = "es-PE";
                            mensaje.rate = 0.95;
                            window.speechSynthesis.speak(mensaje);
                     }
              }
       };

       const registrarPagoSimulado = (nuevoPago: PagoYape) => {
              setPagos((prev) => [nuevoPago, ...prev]);
              anunciarPago(
                     nuevoPago.remitente,
                     nuevoPago.monto,
                     nuevoPago.codigo_seguridad,
              );
       };

       const simularPago = (conCodigo: boolean) => {
              const lista = conCodigo ? NOMBRES_CON_CODIGO : NOMBRES_SIN_CODIGO;
              const remitente = lista[Math.floor(Math.random() * lista.length)];
              const monto = Number((Math.random() * 80 + 5).toFixed(2));
              const codigo_seguridad = conCodigo
                     ? String(Math.floor(100 + Math.random() * 900))
                     : "---";

              registrarPagoSimulado({
                     id: Date.now(),
                     created_at: new Date().toISOString(),
                     remitente,
                     monto,
                     codigo_seguridad,
                     texto_completo: `Yape recibido de ${remitente} por S/ ${monto.toFixed(2)}`,
              });
       };

       const ultimoPago = pagos[0];
       const totalHoy = pagos.reduce((acc, p) => acc + Number(p.monto), 0);

       const formatearHora = (iso: string) =>
              new Date(iso).toLocaleTimeString("es-PE", {
                     hour: "2-digit",
                     minute: "2-digit",
                     second: "2-digit",
                     hour12: true,
              });

       return (
              <div className="min-h-dvh bg-[#F8F5FA] text-stone-900 font-sans antialiased">
                     <div className="max-w-lg lg:max-w-5xl mx-auto px-3.5 py-4 pb-8 sm:p-6 lg:px-8 lg:py-8">
                            {/* Banner demo */}
                            <div className="mb-3 rounded-xl bg-purple-100/80 border border-purple-200 px-3 py-2 text-[11px] font-medium text-[#4A1259] flex items-center justify-between gap-2">
                                   <span>
                                          Modo Demo — Datos simulados localmente
                                   </span>
                            </div>

                            {/* Header */}
                            <header className="flex items-center justify-between gap-3 mb-4 lg:mb-6">
                                   <div className="min-w-0">
                                          <h1 className="text-3xl font-bold tracking-tight text-[#4A1259]">
                                                 Alerta Yape
                                          </h1>
                                          <p className="text-xs text-stone-500 flex items-center gap-1.5 mt-0.5">
                                                 <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500 animate-pulse" />
                                                 <span className="truncate">
                                                        Simulador en tiempo real
                                                 </span>
                                          </p>
                                   </div>

                                   <button
                                          type="button"
                                          onClick={() =>
                                                 setVozActiva(!vozActiva)
                                          }
                                          aria-pressed={vozActiva}
                                          className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition active:scale-95 shrink-0 ${
                                                 vozActiva
                                                        ? "bg-[#742384] text-white border-[#742384] hover:bg-[#9117A0] shadow-xs"
                                                        : "bg-white text-stone-600 border-stone-300"
                                          }`}
                                   >
                                          {vozActiva
                                                 ? "Voz: ENCENDIDO"
                                                 : "Voz: APAGADO"}
                                   </button>
                            </header>

                            {}
                            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6 lg:items-stretch">
                                   {/* Columna izquierda: simulador + resumen + último yapeo */}
                                   <div className="flex flex-col gap-6 lg:col-span-5">
                                          {/* Simulador */}
                                          <section className="bg-white border border-purple-200/80 rounded-2xl p-3.5 shadow-xs space-y-2.5">
                                                 <div className="flex items-center justify-between">
                                                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#742384]">
                                                               Simular
                                                               notificación
                                                        </span>
                                                        {pagos.length > 0 && (
                                                               <button
                                                                      type="button"
                                                                      onClick={() =>
                                                                             setPagos(
                                                                                    [],
                                                                             )
                                                                      }
                                                                      className="text-[11px] text-stone-400 hover:text-stone-600 transition"
                                                               >
                                                                      Limpiar
                                                                      lista
                                                               </button>
                                                        )}
                                                 </div>

                                                 <div className="grid grid-cols-2 gap-2">
                                                        <button
                                                               type="button"
                                                               onClick={() =>
                                                                      simularPago(
                                                                             true,
                                                                      )
                                                               }
                                                               className="py-2 px-3 rounded-xl bg-[#742384] hover:bg-[#9117A0] text-white text-xs font-semibold transition active:scale-95"
                                                        >
                                                               + Yape con código
                                                        </button>
                                                        <button
                                                               type="button"
                                                               onClick={() =>
                                                                      simularPago(
                                                                             false,
                                                                      )
                                                               }
                                                               className="py-2 px-3 rounded-xl bg-purple-50 hover:bg-purple-100 text-[#4A1259] border border-purple-200 text-xs font-semibold transition active:scale-95"
                                                        >
                                                               + Yape sin código
                                                        </button>
                                                 </div>
                                          </section>

                                          {/* Resumen diario */}
                                          <div className="grid grid-cols-2 gap-2.5">
                                                 <div className="bg-white border border-purple-200/70 rounded-2xl p-3.5 shadow-xs">
                                                        <span className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                                                               Total hoy
                                                        </span>
                                                        <span className="mt-1 block text-xl sm:text-2xl font-extrabold text-[#742384] tabular-nums">
                                                               S/{" "}
                                                               {totalHoy.toFixed(
                                                                      2,
                                                               )}
                                                        </span>
                                                 </div>
                                                 <div className="bg-white border border-purple-200/70 rounded-2xl p-3.5 shadow-xs">
                                                        <span className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                                                               Yapeos hoy
                                                        </span>
                                                        <span className="mt-1 block text-xl sm:text-2xl font-extrabold text-stone-800 tabular-nums">
                                                               {pagos.length}
                                                        </span>
                                                 </div>
                                          </div>

                                          {/* Último yapeo */}
                                          {ultimoPago ? (
                                                 <section className="bg-gradient-to-br from-[#742384] to-[#9117A0] text-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-md lg:flex-1 flex flex-col justify-between">
                                                        <div className="flex justify-between items-center gap-2 text-purple-100 text-[11px] uppercase tracking-wider font-semibold mb-1.5">
                                                               <span>
                                                                      Último
                                                                      yapeo
                                                               </span>
                                                               <span className="tabular-nums">
                                                                      {formatearHora(
                                                                             ultimoPago.created_at,
                                                                      )}
                                                               </span>
                                                        </div>

                                                        <div className="text-4xl sm:text-5xl font-black tracking-tight my-1.5 tabular-nums">
                                                               S/{" "}
                                                               {Number(
                                                                      ultimoPago.monto,
                                                               ).toFixed(2)}
                                                        </div>

                                                        <div className="text-base sm:text-lg font-semibold text-purple-50 mt-1.5 truncate">
                                                               {
                                                                      ultimoPago.remitente
                                                               }
                                                        </div>

                                                        {ultimoPago.codigo_seguridad && (
                                                               <div className="mt-3.5 pt-3 border-t border-white/20 flex justify-between items-center gap-2">
                                                                      <span className="text-xs text-purple-100">
                                                                             Cód.
                                                                             seguridad
                                                                      </span>
                                                                      <span className="text-lg sm:text-2xl font-mono font-bold tracking-widest bg-[#5A1868]/80 px-3 py-1 rounded-lg tabular-nums">
                                                                             {
                                                                                    ultimoPago.codigo_seguridad
                                                                             }
                                                                      </span>
                                                               </div>
                                                        )}
                                                 </section>
                                          ) : (
                                                 <div className="bg-white border border-dashed border-stone-300 rounded-2xl p-6 text-center text-sm text-stone-500">
                                                        Aún no hay pagos
                                                        registrados hoy.
                                                 </div>
                                          )}
                                   </div>

                                   {/* Columna derecha: historial */}
                                   <section className="lg:col-span-7">
                                          <div className="flex items-center justify-between mb-2.5 px-0.5">
                                                 <h2 className="text-xs font-bold text-stone-600 uppercase tracking-wider">
                                                        Historial de hoy (
                                                        {pagos.length})
                                                 </h2>
                                          </div>

                                          {pagos.length > 0 ? (
                                                 <div className="bg-white border border-purple-200/70 rounded-2xl shadow-xs overflow-hidden">
                                                        <div className="overflow-x-auto lg:max-h-[520px] lg:overflow-y-auto">
                                                               <table className="w-full text-left border-collapse">
                                                                      <thead className="sticky top-0 z-10">
                                                                             <tr className="border-b border-purple-100 bg-purple-50 text-[11px] font-semibold uppercase tracking-wider text-[#742384]/80">
                                                                                    <th className="py-2.5 pl-3.5 pr-2">
                                                                                           Remitente
                                                                                    </th>
                                                                                    <th className="py-2.5 px-2 whitespace-nowrap">
                                                                                           Hora
                                                                                    </th>
                                                                                    <th className="py-2.5 px-2 text-center whitespace-nowrap">
                                                                                           Código
                                                                                    </th>
                                                                                    <th className="py-2.5 pl-2 pr-3.5 text-right whitespace-nowrap">
                                                                                           Monto
                                                                                    </th>
                                                                             </tr>
                                                                      </thead>
                                                                      <tbody className="divide-y divide-stone-100 text-sm">
                                                                             {pagos.map(
                                                                                    (
                                                                                           pago,
                                                                                           index,
                                                                                    ) => (
                                                                                           <tr
                                                                                                  key={
                                                                                                         pago.id
                                                                                                  }
                                                                                                  className={
                                                                                                         index ===
                                                                                                         0
                                                                                                                ? "bg-purple-50/70"
                                                                                                                : "hover:bg-purple-50/40"
                                                                                                  }
                                                                                           >
                                                                                                  <td className="py-3 pl-3.5 pr-2 max-w-[120px] sm:max-w-[220px]">
                                                                                                         <div className="font-semibold text-stone-800 truncate">
                                                                                                                {
                                                                                                                       pago.remitente
                                                                                                                }
                                                                                                         </div>
                                                                                                  </td>
                                                                                                  <td className="py-3 px-2 whitespace-nowrap text-xs text-stone-500 tabular-nums">
                                                                                                         {formatearHora(
                                                                                                                pago.created_at,
                                                                                                         )}
                                                                                                  </td>
                                                                                                  <td className="py-3 px-2 whitespace-nowrap text-center">
                                                                                                         {pago.codigo_seguridad &&
                                                                                                         pago.codigo_seguridad !==
                                                                                                                "---" ? (
                                                                                                                <span className="inline-block text-xs font-mono font-bold tracking-wider text-[#742384] bg-purple-50 border border-purple-200/80 px-2 py-0.5 rounded-md tabular-nums">
                                                                                                                       {
                                                                                                                              pago.codigo_seguridad
                                                                                                                       }
                                                                                                                </span>
                                                                                                         ) : (
                                                                                                                <span className="text-xs text-stone-300">
                                                                                                                       —
                                                                                                                </span>
                                                                                                         )}
                                                                                                  </td>
                                                                                                  <td className="py-3 pl-2 pr-3.5 text-right whitespace-nowrap font-bold text-[#742384] tabular-nums">
                                                                                                         +
                                                                                                         S/{" "}
                                                                                                         {Number(
                                                                                                                pago.monto,
                                                                                                         ).toFixed(
                                                                                                                2,
                                                                                                         )}
                                                                                                  </td>
                                                                                           </tr>
                                                                                    ),
                                                                             )}
                                                                      </tbody>
                                                               </table>
                                                        </div>
                                                 </div>
                                          ) : (
                                                 <div className="bg-white border border-stone-200/90 rounded-2xl p-6 text-center text-xs text-stone-400">
                                                        Los yapeos aparecerán
                                                        aquí en orden.
                                                 </div>
                                          )}
                                   </section>
                            </div>
                     </div>
              </div>
       );
}
