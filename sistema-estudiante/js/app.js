const STORAGE_KEY_REGISTROS = "agrosmart.registros";
const STORAGE_KEY_TEMA = "agrosmart.temaOscuro";

const formRegistro = document.querySelector("#formRegistro");
const tablaRegistros = document.querySelector("#tablaRegistros");
const mensaje = document.querySelector("#mensaje");
const reporteTexto = document.querySelector("#reporteTexto");
const diagnosticoLista = document.querySelector("#diagnosticoLista");
const canvas = document.querySelector("#grafico");
const ctx = canvas.getContext("2d");
const btnTema = document.querySelector("#btnTema");
const btnDemo = document.querySelector("#btnDemo");
const btnExportCSV = document.querySelector("#btnExportCSV");
const btnExportJSON = document.querySelector("#btnExportJSON");
const btnLimpiar = document.querySelector("#btnLimpiar");
const inputFecha = document.querySelector("#fecha");

let registros = cargarRegistros();
let temaOscuro = cargarPreferenciaTema();

establecerFechaActualPorDefecto();
aplicarTema(temaOscuro);
renderizar();
actualizarTextoTema();

formRegistro.addEventListener("submit", function (evento) {
  evento.preventDefault();

  const fecha = inputFecha.value;
  const leche = Number(document.querySelector("#leche").value);
  const maiz = Number(document.querySelector("#maiz").value);
  const animales = Number(document.querySelector("#animales").value);
  const nota = document.querySelector("#nota").value.trim();

  if (!fecha || !Number.isFinite(leche) || !Number.isFinite(maiz) || !Number.isFinite(animales)) {
    mensaje.textContent = "Revisa los datos: falta informacion o hay valores invalidos.";
    return;
  }

  if (leche < 0 || maiz < 0 || animales <= 0) {
    mensaje.textContent = "Los valores deben ser positivos y el numero de animales mayor que cero.";
    return;
  }

  registros.push({
    fecha,
    leche,
    maiz,
    animales,
    nota
  });

  guardarRegistros();
  mensaje.textContent = "Registro agregado correctamente.";
  formRegistro.reset();
  establecerFechaActualPorDefecto();
  agregarDiagnostico(`Se registro informacion del ${fecha}.`);
  renderizar();
});

btnDemo.addEventListener("click", function () {
  registros = [
    { fecha: "2026-05-01", leche: 18, maiz: 42, animales: 6, nota: "Dia normal" },
    { fecha: "2026-05-02", leche: 4, maiz: 25, animales: 6, nota: "Baja produccion" },
    { fecha: "2026-05-03", leche: 21, maiz: 48, animales: 7, nota: "Mejoro el pasto" }
  ];
  guardarRegistros();
  mensaje.textContent = "Datos de demostracion cargados.";
  agregarDiagnostico("Se cargaron datos de demostracion.");
  renderizar();
});

btnLimpiar.addEventListener("click", function () {
  if (!confirm("Deseas eliminar todos los registros guardados?")) {
    return;
  }

  registros = [];
  guardarRegistros();
  mensaje.textContent = "Todos los registros fueron eliminados.";
  agregarDiagnostico("Se limpiaron los registros.");
  renderizar();
});

btnTema.addEventListener("click", function () {
  temaOscuro = !temaOscuro;
  aplicarTema(temaOscuro);
  guardarPreferenciaTema();
  actualizarTextoTema();
  agregarDiagnostico(temaOscuro ? "Se activo el tema oscuro." : "Se activo el tema claro.");
});

btnExportCSV.addEventListener("click", function () {
  if (registros.length === 0) {
    mensaje.textContent = "No hay registros para exportar.";
    return;
  }

  descargarArchivo(
    "agrosmart-registros.csv",
    convertirRegistrosCSV(),
    "text/csv;charset=utf-8;"
  );
  mensaje.textContent = "Exportacion CSV generada correctamente.";
  agregarDiagnostico("Se exportaron los registros en CSV.");
});

btnExportJSON.addEventListener("click", function () {
  if (registros.length === 0) {
    mensaje.textContent = "No hay registros para exportar.";
    return;
  }

  descargarArchivo(
    "agrosmart-registros.json",
    JSON.stringify(registros, null, 2),
    "application/json;charset=utf-8;"
  );
  mensaje.textContent = "Exportacion JSON generada correctamente.";
  agregarDiagnostico("Se exportaron los registros en JSON.");
});

function renderizar() {
  renderizarTabla();
  renderizarIndicadores();
  renderizarReporte();
  renderizarGrafico();
  guardarRegistros();
}

function renderizarTabla() {
  if (registros.length === 0) {
    tablaRegistros.innerHTML = '<tr><td colspan="7">Sin registros.</td></tr>';
    return;
  }

  tablaRegistros.innerHTML = registros
    .map(function (registro, indice) {
      const lecheAnimal = registro.leche / registro.animales;
      const estado = registro.leche < 5 || registro.maiz < 10 ? "Revisar" : "Normal";

      return `
        <tr>
          <td>${registro.fecha}</td>
          <td>${registro.leche.toFixed(1)} L</td>
          <td>${registro.maiz.toFixed(1)} kg</td>
          <td>${registro.animales}</td>
          <td>${lecheAnimal.toFixed(1)} L</td>
          <td>${estado}</td>
          <td><button type="button" data-indice="${indice}">Eliminar</button></td>
        </tr>
      `;
    })
    .join("");
}

function renderizarIndicadores() {
  const totalLeche = registros.reduce((suma, item) => suma + item.leche, 0);
  const totalMaiz = registros.reduce((suma, item) => suma + item.maiz, 0);
  const promedio = registros.length ? totalLeche / registros.length : 0;
  const alertas = registros.filter((item) => item.leche < 5 || item.maiz < 10).length;

  document.querySelector("#kpiLeche").textContent = `${totalLeche.toFixed(1)} L`;
  document.querySelector("#kpiMaiz").textContent = `${totalMaiz.toFixed(1)} kg`;
  document.querySelector("#kpiPromedio").textContent = `${promedio.toFixed(1)} L`;
  document.querySelector("#kpiAlertas").textContent = alertas;
}

function renderizarReporte() {
  if (registros.length === 0) {
    reporteTexto.textContent = "Aun no hay informacion suficiente para generar recomendaciones.";
    return;
  }

  const totalLeche = registros.reduce((suma, item) => suma + item.leche, 0);
  const alertas = registros.filter((item) => item.leche < 5 || item.maiz < 10).length;
  const promedioPorAnimal = registros.reduce((suma, item) => suma + item.leche / item.animales, 0) / registros.length;

  if (alertas > 0) {
    reporteTexto.textContent = `Hay ${alertas} registro(s) que requieren revision. Revisa alimentacion, agua y sanidad.`;
    return;
  }

  reporteTexto.textContent = `Produccion estable. Total leche: ${totalLeche.toFixed(1)} L y promedio por animal: ${promedioPorAnimal.toFixed(1)} L.`;
}

function renderizarGrafico() {
  const ancho = canvas.width;
  const alto = canvas.height;
  const colorTexto = getComputedStyle(document.documentElement).getPropertyValue("--text").trim();
  const colorMuted = getComputedStyle(document.documentElement).getPropertyValue("--muted").trim();
  const esTemaOscuro = document.body.classList.contains("tema-oscuro");

  ctx.clearRect(0, 0, ancho, alto);
  dibujarFondoGrafico(ancho, alto, esTemaOscuro);

  if (registros.length === 0) {
    ctx.fillStyle = colorMuted;
    ctx.font = "16px Arial";
    ctx.fillText("Sin datos para graficar", 24, alto / 2);
    return;
  }

  const margen = 32;
  const areaAncho = ancho - margen * 2;
  const areaAlto = alto - margen * 2;
  const maxValor = Math.max(
    10,
    ...registros.flatMap((registro) => [registro.leche, registro.maiz])
  );
  const espacio = areaAncho / registros.length;
  const anchoBarra = Math.max(18, Math.min(40, espacio * 0.22));
  const colorLeche = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim();
  const colorMaiz = getComputedStyle(document.documentElement).getPropertyValue("--warning").trim();

  ctx.strokeStyle = "#c7d5c7";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(margen, margen + areaAlto);
  ctx.lineTo(margen + areaAncho, margen + areaAlto);
  ctx.stroke();

  registros.forEach(function (registro, indice) {
    const xCentro = margen + espacio * indice + espacio / 2;
    const lecheAlto = (registro.leche / maxValor) * (areaAlto - 30);
    const maizAlto = (registro.maiz / maxValor) * (areaAlto - 30);
    const baseY = margen + areaAlto;

    ctx.fillStyle = colorLeche;
    ctx.fillRect(xCentro - anchoBarra - 4, baseY - lecheAlto, anchoBarra, lecheAlto);

    ctx.fillStyle = colorMaiz;
    ctx.fillRect(xCentro + 4, baseY - maizAlto, anchoBarra, maizAlto);

    ctx.fillStyle = colorTexto;
    ctx.font = "12px Arial";
    ctx.textAlign = "center";
    ctx.fillText(registro.fecha.slice(5), xCentro, baseY + 16);
  });

  ctx.fillStyle = colorTexto;
  ctx.font = "12px Arial";
  ctx.textAlign = "left";
  ctx.fillText("Leche", margen, 18);
  ctx.fillStyle = colorLeche;
  ctx.fillRect(margen + 44, 9, 14, 14);
  ctx.fillStyle = colorTexto;
  ctx.fillText("Maiz", margen + 76, 18);
  ctx.fillStyle = colorMaiz;
  ctx.fillRect(margen + 112, 9, 14, 14);
}

function dibujarFondoGrafico(ancho, alto, esTemaOscuro) {
  const gradiente = ctx.createLinearGradient(0, 0, 0, alto);
  if (esTemaOscuro) {
    gradiente.addColorStop(0, "#152019");
    gradiente.addColorStop(1, "#101713");
  } else {
    gradiente.addColorStop(0, "#f9fbf7");
    gradiente.addColorStop(1, "#eef4ec");
  }
  ctx.fillStyle = gradiente;
  ctx.fillRect(0, 0, ancho, alto);
}

function eliminarRegistro(indice) {
  registros.splice(indice, 1);
  guardarRegistros();
  agregarDiagnostico("Se elimino un registro manualmente.");
  renderizar();
}

function agregarDiagnostico(texto) {
  const li = document.createElement("li");
  li.textContent = texto;
  diagnosticoLista.prepend(li);
}

function aplicarTema(habilitarOscuro) {
  document.body.classList.toggle("tema-oscuro", habilitarOscuro);
}

function actualizarTextoTema() {
  btnTema.textContent = temaOscuro ? "Tema claro" : "Tema oscuro";
}

function guardarRegistros() {
  localStorage.setItem(STORAGE_KEY_REGISTROS, JSON.stringify(registros));
}

function cargarRegistros() {
  try {
    const guardado = localStorage.getItem(STORAGE_KEY_REGISTROS);
    const datos = guardado ? JSON.parse(guardado) : [];
    return Array.isArray(datos) ? datos : [];
  } catch {
    return [];
  }
}

function guardarPreferenciaTema() {
  localStorage.setItem(STORAGE_KEY_TEMA, JSON.stringify(temaOscuro));
}

function cargarPreferenciaTema() {
  try {
    const guardado = localStorage.getItem(STORAGE_KEY_TEMA);
    return guardado ? JSON.parse(guardado) : false;
  } catch {
    return false;
  }
}

function establecerFechaActualPorDefecto() {
  if (!inputFecha.value) {
    inputFecha.value = new Date().toISOString().slice(0, 10);
  }
}

function convertirRegistrosCSV() {
  const encabezados = ["fecha", "leche", "maiz", "animales", "nota"];
  const filas = registros.map(function (registro) {
    return [
      registro.fecha,
      registro.leche,
      registro.maiz,
      registro.animales,
      registro.nota || ""
    ].map(escaparCSV).join(",");
  });

  return [encabezados.join(","), ...filas].join("\n");
}

function escaparCSV(valor) {
  const texto = String(valor ?? "");
  return `"${texto.replaceAll('"', '""')}"`;
}

function descargarArchivo(nombreArchivo, contenido, tipoMime) {
  const blob = new Blob([contenido], { type: tipoMime });
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement("a");

  enlace.href = url;
  enlace.download = nombreArchivo;
  enlace.click();

  setTimeout(function () {
    URL.revokeObjectURL(url);
  }, 0);
}

tablaRegistros.addEventListener("click", function (evento) {
  const boton = evento.target.closest("button[data-indice]");
  if (!boton) {
    return;
  }

  eliminarRegistro(Number(boton.dataset.indice));
});
