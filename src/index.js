// Bootstrap
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

// Font Awesome
import '@fortawesome/fontawesome-free/css/all.min.css';

// CSS propio
import './css/main.css';
import fotoTbxImg from './img/foto-tbx.webp';
import grupoTbxImg from './img/grupo-tbx.jpeg';

const imgPortada = document.getElementById('fotoPortadaTbx');
if (imgPortada) {
  imgPortada.src = fotoTbxImg;
}

const imgGrupo = document.getElementById('imgGrupoTbx');
if (imgGrupo) {
  imgGrupo.src = grupoTbxImg;
}

// Chart.js y datos
import Chart from 'chart.js/auto';
import datosClima from './data/climaLaboral.json';

// Colores TBX
const AZUL_TBX = '#1B56B3';
const NARANJA_TBX = '#EA6A1A';
const GRIS_DESFAVORABLE = '#475569';

// 1. Gráfica de Pastel Global (Participación)
const ctxGlobal = document.getElementById('graficaParticipacionGlobal');
if (ctxGlobal) {
  new Chart(ctxGlobal, {
    type: 'pie',
    data: {
      labels: ['Favorable (20)', 'Neutral (12)', 'Desfavorable (8)'],
      datasets: [{
        data: datosClima.global.valores,
        backgroundColor: [AZUL_TBX, NARANJA_TBX, GRIS_DESFAVORABLE],
        borderWidth: 2,
        borderColor: '#ffffff'
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { position: 'bottom' },
        tooltip: {
          callbacks: {
            label: (ctx) => ` ${ctx.raw} personas (${((ctx.raw / 40) * 100).toFixed(1)}%)`
          }
        }
      }
    }
  });
}

// 2. Gráfica de Pastel por Dimensión
let graficaDimension = null;
const ctxDim = document.getElementById('graficaPastelDimension');

if (ctxDim) {
  graficaDimension = new Chart(ctxDim, {
    type: 'pie',
    data: {
      labels: ['Favorable', 'Neutral', 'Desfavorable'],
      datasets: [{
        data: [0, 0, 0],
        backgroundColor: [AZUL_TBX, NARANJA_TBX, GRIS_DESFAVORABLE],
        borderWidth: 2,
        borderColor: '#ffffff'
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { position: 'bottom' },
        tooltip: {
          callbacks: {
            label: (ctx) => ` ${ctx.raw} personas (${((ctx.raw / 40) * 100).toFixed(1)}%)`
          }
        }
      }
    }
  });
}

function mostrarDetalleDimension(claveDim) {
  const info = datosClima.dimensiones[claveDim];
  if (!info) return;

  document.getElementById('dimTitulo').textContent = info.nombre;
  document.getElementById('dimAporte').textContent = `Aporte Global: ${info.aporte}`;
  document.getElementById('dimResumen').textContent = info.resumen;
  document.getElementById('dimInterpretacion').textContent = info.interpretacion;

  const badge = document.getElementById('dimBadgePuntaje');
  badge.textContent = `${info.puntaje} — ${info.clasificacion}`;
  badge.style.backgroundColor = info.clasificacion === 'Bueno' ? AZUL_TBX : NARANJA_TBX;

  const tbody = document.getElementById('dimTablaReactivos');
  tbody.innerHTML = info.reactivos.map(r => {
    const colorBadge = r.nivel === 'Bueno' ? `background-color: ${AZUL_TBX};` : `background-color: ${NARANJA_TBX};`;
    return `
      <tr>
        <td>${r.pregunta}</td>
        <td class="text-center fw-semibold">${r.promedio}</td>
        <td class="text-center fw-bold">${r.pts}</td>
        <td class="text-center"><span class="badge text-white" style="${colorBadge}">${r.nivel}</span></td>
      </tr>
    `;
  }).join('');

  if (graficaDimension) {
    graficaDimension.data.labels = [
      `Favorable (${info.valores[0]})`,
      `Neutral (${info.valores[1]})`,
      `Desfavorable (${info.valores[2]})`
    ];
    graficaDimension.data.datasets[0].data = info.valores;
    graficaDimension.update();
  }
}

// 3. Controlador de Recomendaciones por Área Funcional y Hoja de Ruta
const contenedorDetalleRec = document.getElementById('detalleAreaRecomendacion');
const botonesAreaRec = document.querySelectorAll('.btn-area-rec');

function mostrarRecomendacionArea(claveArea) {
  if (!contenedorDetalleRec) return;

  if (claveArea === 'ruta') {
    const fasesHTML = datosClima.hojaRuta.map((f, index) => {
      const colorBorde = index % 2 === 0 ? NARANJA_TBX : AZUL_TBX;
      const listaEntregables = f.entregables.map(ent => `
        <li class="mb-2 d-flex align-items-start gap-2">
          <i class="fas fa-check-circle mt-1" style="color: ${colorBorde};"></i>
          <span>${ent}</span>
        </li>
      `).join('');

      return `
        <div class="col-md-4">
          <div class="card h-100 border bg-light" style="border-top: 4px solid ${colorBorde} !important;">
            <div class="card-body">
              <h6 class="fw-bold mb-2" style="color: ${AZUL_TBX};">${f.fase}</h6>
              <p class="small text-muted mb-3"><strong>Objetivo:</strong> ${f.objetivo}</p>
              <ul class="list-unstyled small text-dark mb-0">
                ${listaEntregables}
              </ul>
            </div>
          </div>
        </div>
      `;
    }).join('');

    contenedorDetalleRec.innerHTML = `
      <div class="row g-3">
        ${fasesHTML}
      </div>
      <div class="alert mt-4 mb-0 small" style="background-color: #FFF4ED; border-left: 4px solid ${NARANJA_TBX};">
        <strong style="color: ${NARANJA_TBX};"><i class="fas fa-bullseye me-1"></i> ¿Por qué la meta es 65.00 puntos?</strong>
        Subir +4.31 pts lleva a Turbo-mex a 60.00 exactos (el límite mínimo de nivel Bueno). Apuntar a <strong>65.00 pts (+9.31 pts)</strong> crea un margen sólido para consolidar las 4 dimensiones en Regular sin riesgo de retroceso.
      </div>
    `;
    return;
  }

  const areaInfo = datosClima.areasRecomendacion[claveArea];
  if (!areaInfo) return;

  const tarjetasAcciones = areaInfo.acciones.map((acc, i) => `
    <div class="col-md-6">
      <div class="p-3 border rounded bg-light h-100" style="border-left: 4px solid ${i % 2 === 0 ? NARANJA_TBX : AZUL_TBX} !important;">
        <h6 class="fw-bold small mb-2" style="color: ${AZUL_TBX};">
          <span class="badge text-white me-1" style="background-color: ${NARANJA_TBX};">${i + 1}</span>
          ${acc.titulo}
        </h6>
        <p class="small text-dark mb-0">${acc.detalle}</p>
      </div>
    </div>
  `).join('');

  contenedorDetalleRec.innerHTML = `
    <div class="p-3 rounded mb-3 text-white d-flex flex-wrap align-items-center justify-content-between gap-2" style="background-color: ${AZUL_TBX};">
      <div>
        <h5 class="fw-bold mb-1"><i class="fas ${areaInfo.icono} me-2"></i>${areaInfo.titulo}</h5>
        <small class="opacity-75"><strong>Foco estratégico:</strong> ${areaInfo.foco}</small>
      </div>
    </div>
    <div class="row g-3">
      ${tarjetasAcciones}
    </div>
  `;
}

// Cargar Dirección General por defecto
mostrarRecomendacionArea('direccion');

botonesAreaRec.forEach(btn => {
  btn.addEventListener('click', () => {
    botonesAreaRec.forEach(b => {
      b.classList.remove('active', 'text-white');
      b.classList.add('btn-outline-secondary');
      b.style.backgroundColor = '';
    });

    btn.classList.add('active', 'text-white');
    btn.classList.remove('btn-outline-secondary');
    btn.style.backgroundColor = AZUL_TBX;

    mostrarRecomendacionArea(btn.getAttribute('data-area'));
  });
});

// 4. Control de Navegación por Vistas
const botonesNav = document.querySelectorAll('.btn-nav');
const paneles = document.querySelectorAll('.vista-panel');

botonesNav.forEach(boton => {
  boton.addEventListener('click', () => {
    paneles.forEach(panel => panel.classList.add('d-none'));

    const idDestino = boton.getAttribute('data-target');
    const vistaActiva = document.getElementById(idDestino);
    if (vistaActiva) vistaActiva.classList.remove('d-none');

    const claveDim = boton.getAttribute('data-dim');
    if (claveDim) {
      mostrarDetalleDimension(claveDim);
    }

    botonesNav.forEach(b => {
      b.classList.remove('active', 'text-white');
      b.classList.add('text-dark');
      b.style.backgroundColor = '';
    });

    boton.classList.add('active', 'text-white');
    boton.classList.remove('text-dark');
    boton.style.backgroundColor = claveDim ? NARANJA_TBX : AZUL_TBX;
  });
});