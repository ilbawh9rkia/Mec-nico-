// Base de conocimiento local. Aquí NO hay inteligencia artificial todavía.
const PIEZAS = {
  bateria: {
    nombre: "Batería de 12 V", claves: ["bateria", "borne"],
    funcion: "Entrega energía para arrancar y alimenta la electrónica con el motor apagado.",
    sistema: "Carga y arranque: la batería mueve el motor de arranque y el alternador la recarga.",
    fallas: "Arranque lento, luces débiles, bornes sulfatados. Confirma midiendo con multímetro (en reposo, cerca de 12,6 V es carga completa).",
    desmontar: ["Apaga el motor y quita la llave", "Desconecta primero el borne negativo (−)", "Desconecta el positivo (+)", "Suelta la sujeción y saca la batería sin inclinarla"],
    montar: ["Coloca y fija la batería", "Conecta primero el positivo (+)", "Conecta el negativo (−)"],
    riesgo: "Ácido y gas inflamable. No unas los bornes con herramientas. Algunos autos piden código de radio o reconfiguración."
  },
  bujia: {
    nombre: "Bujía", claves: ["bujia", "chispa"],
    funcion: "Produce la chispa que enciende la mezcla en motores a gasolina.",
    sistema: "Encendido: la bobina eleva el voltaje y la bujía lo descarga dentro del cilindro.",
    fallas: "Ralentí inestable o fallos de encendido. Pueden tener otras causas: revisa el electrodo y los códigos OBD.",
    desmontar: ["Espera a que el motor esté frío", "Retira la bobina o el cable, de a una", "Limpia alrededor", "Afloja con llave de bujías"],
    montar: ["Verifica modelo y calibración en el manual", "Enrosca a mano", "Aprieta al torque del manual", "Reconecta bobina o cable"],
    riesgo: "Alto voltaje y quemaduras. No la fuerces: puedes dañar la rosca de la culata."
  },
  alternador: {
    nombre: "Alternador", claves: ["alternador", "correa"],
    funcion: "Genera electricidad con el motor encendido y recarga la batería.",
    sistema: "Carga: una correa lo hace girar desde el cigüeñal.",
    fallas: "Testigo de batería, luces que varían. Mide en la batería con motor encendido: suele verse entre 13,5 y 14,7 V, según el vehículo.",
    desmontar: ["Desconecta el borne negativo", "Fotografía el recorrido de la correa", "Libera el tensor y retira la correa", "Desconecta cables y quita los pernos"],
    montar: ["Fija el alternador", "Conecta los cables", "Coloca la correa según tu foto y revisa la tensión", "Reconecta la batería"],
    riesgo: "Partes giratorias: nunca acerques las manos con el motor encendido."
  }
};

const limpiar = t => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const pasos = lista => lista.map((p, i) => `${i + 1}. ${p}`).join("\n");

function responder(pregunta, actual) {
  const q = limpiar(pregunta);
  const id = Object.keys(PIEZAS).find(k => PIEZAS[k].claves.some(c => q.includes(c))) || actual;
  if (!id) return "Elige una pieza o nómbrala: batería, bujía o alternador.";
  const p = PIEZAS[id];
  const aviso = `\n\n⚠️ ${p.riesgo}\nGuía general: confirma con el manual de tu vehículo.`;
  if (/desmont|quit|saca|retir/.test(q)) return `Desmontar: ${p.nombre}\n${pasos(p.desmontar)}${aviso}`;
  if (/mont|instal|colocar/.test(q)) return `Montar: ${p.nombre}\n${pasos(p.montar)}${aviso}`;
  if (/fall|problema|dana|diagn/.test(q)) return `Posibles señales (hipótesis, no diagnóstico): ${p.fallas}`;
  if (/sistema|como funciona/.test(q)) return p.sistema;
  return `${p.nombre}: ${p.funcion}\nPregúntame por su sistema, fallas, montaje o desmontaje.`;
}

// FUTURO: aquí se enviará la foto a tu servidor, que llamará a la IA.
async function analizarImagen(imagen) {
  return null; // Sin modelo conectado: no inventamos resultados.
}
