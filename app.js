const $ = id => document.getElementById(id);
const video = $("video");
let stream = null, camaras = [], indice = -1, foto = null;

const estado = t => $("estado").textContent = t;
function decir(texto, yo) {
  const p = document.createElement("p");
  p.textContent = texto;
  if (yo) p.className = "yo";
  $("chat").append(p);
  $("chat").scrollTop = $("chat").scrollHeight;
}
function activar(si) {
  ["cambiar", "pausar", "capturar"].forEach(id => $(id).disabled = !si);
  $("iniciar").textContent = si ? "Detener cámara" : "Iniciar cámara";
  $("aviso").hidden = si;
  $("pausar").textContent = "Pausar";
}
function detener() {
  stream?.getTracks().forEach(t => t.stop());
  stream = video.srcObject = null;
  activar(false);
  estado("Cámara apagada");
}
async function iniciar(deviceId) {
  if (!navigator.mediaDevices?.getUserMedia)
    return decir("Tu navegador no permite la cámara aquí. Abre la app con https en Chrome.");
  detener();
  estado("Abriendo cámara…");
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: deviceId ? { deviceId: { exact: deviceId } } : { facingMode: { ideal: "environment" } },
      audio: false
    });
    video.srcObject = stream;
    await video.play();
    activar(true);
    estado("Cámara activa · IA no conectada");
    camaras = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === "videoinput");
    const actual = stream.getVideoTracks()[0].getSettings().deviceId;
    indice = camaras.findIndex(c => c.deviceId === actual);
    $("cambiar").disabled = camaras.length < 2;
  } catch (e) {
    detener();
    decir(e.name === "NotAllowedError"
      ? "Permiso denegado. Toca el candado junto a la dirección, permite la cámara y recarga."
      : "No pude abrir la cámara (" + e.name + "). Cierra otras apps que la usen.");
  }
}

$("iniciar").onclick = () => stream ? detener() : iniciar();
$("cambiar").onclick = () => iniciar(camaras[(indice + 1) % camaras.length].deviceId);
$("pausar").onclick = () => {
  const pausado = video.paused;
  pausado ? video.play() : video.pause();
  $("pausar").textContent = pausado ? "Pausar" : "Reanudar";
};
$("capturar").onclick = () => {
  if (!video.videoWidth) return;
  const c = document.createElement("canvas");
  c.width = video.videoWidth;
  c.height = video.videoHeight;
  c.getContext("2d").drawImage(video, 0, 0);
  foto = c.toDataURL("image/jpeg", 0.9);
  $("foto").src = $("descargar").href = foto;
  $("galeria").hidden = false;
  $("analizar").disabled = false;
  decir("Foto capturada.");
};
$("analizar").onclick = async () => {
  const resultado = await analizarImagen(foto);
  if (!resultado) decir("Todavía no puedo reconocer piezas: no hay un modelo de IA conectado. Elige la pieza en la lista.");
};

for (const [id, p] of Object.entries(PIEZAS)) $("pieza").add(new Option(p.nombre, id));
$("pieza").onchange = () => {
  const p = PIEZAS[$("pieza").value];
  $("ficha").innerText = p
    ? `Elegida por ti (no detectada por IA)\n\n${p.funcion}\n\nSistema: ${p.sistema}\n\nRiesgos: ${p.riesgo}`
    : "Sin pieza seleccionada.";
};
$("form").onsubmit = e => {
  e.preventDefault();
  const q = $("texto").value.trim();
  if (!q) return;
  decir(q, true);
  decir(responder(q, $("pieza").value));
  $("texto").value = "";
};
decir("Hola. Soy una guía básica sin IA. Conozco batería, bujía y alternador.");
