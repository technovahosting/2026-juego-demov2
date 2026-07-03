import Phaser from 'phaser';
import { CAMPANA } from '../data/campaign.js';

// Campaña de rol paralela: cada situación se resuelve seleccionando una opción,
// ESCRIBIENDO la acción, o HABLANDO (Web Speech API si el navegador la soporta).
// Se usa un elemento DOM de Phaser para tener un <input> de verdad.
export class CampaignScene extends Phaser.Scene {
  constructor() { super('CampaignScene'); }

  create() {
    const { width: w, height: h } = this.scale;
    this.stats = { logica: 0, caos: 0, carisma: 0 };
    this.nodoId = CAMPANA.inicio;

    this.dom = this.add.dom(w / 2, h / 2).createFromHTML(`
      <div id="camp" style="width:${w - 120}px; max-height:${h - 80}px; overflow-y:auto;
        background:#111a2b; border:2px solid #9b59b6; border-radius:10px; padding:22px 26px;
        font-family:Consolas, monospace; color:#e8eef5;"></div>
    `);
    this.raiz = this.dom.node.querySelector('#camp');

    this.prepararVoz();
    this.render();
  }

  nodo() { return CAMPANA.nodos[this.nodoId]; }

  render(mensajeNarrador = '') {
    const n = this.nodo();
    const esFinal = Boolean(n.fin);

    const opcionesHtml = (n.opciones || []).map((o, i) => `
      <button data-op="${i}" style="display:block; width:100%; text-align:left; margin:6px 0;
        padding:10px 14px; background:#1a2436; color:#e8eef5; border:1px solid #9b59b6;
        border-radius:6px; cursor:pointer; font-family:inherit; font-size:14px;">
        ${i + 1}. ${o.etiqueta}
      </button>`).join('');

    const statsHtml = `
      <div style="display:flex; gap:18px; font-size:12px; color:#8fa3bd; margin-top:10px;">
        <span>🧠 Lógica: ${this.stats.logica}</span>
        <span>🌀 Caos: ${this.stats.caos}</span>
        <span>🎭 Carisma: ${this.stats.carisma}</span>
      </div>`;

    const entradaHtml = esFinal ? `
      <div style="margin-top:16px; display:flex; gap:10px;">
        <button id="reiniciar" style="flex:1; padding:10px; background:#9b59b6; color:#fff;
          border:none; border-radius:6px; cursor:pointer; font-family:inherit;">↻ Otra partida</button>
        <button id="mapa" style="flex:1; padding:10px; background:#1a2436; color:#e8eef5;
          border:1px solid #3fa7ff; border-radius:6px; cursor:pointer; font-family:inherit;">🗺 Volver al mapa</button>
      </div>` : `
      <div style="margin-top:14px; display:flex; gap:8px;">
        <input id="accion" type="text" placeholder="…o escribe lo que quieres hacer y pulsa Enter"
          autocomplete="off" style="flex:1; padding:10px 12px; background:#0d1117; color:#e8eef5;
          border:1px solid #3fa7ff; border-radius:6px; font-family:inherit; font-size:14px;" />
        <button id="voz" title="Hablar" style="padding:10px 14px; background:#1a2436; color:#e8eef5;
          border:1px solid #3fa7ff; border-radius:6px; cursor:pointer; font-size:16px;">🎤</button>
        <button id="mapa" title="Volver al mapa" style="padding:10px 14px; background:#1a2436;
          color:#e8eef5; border:1px solid #3fa7ff; border-radius:6px; cursor:pointer;">🗺</button>
      </div>`;

    this.raiz.innerHTML = `
      <div style="color:#f1c40f; font-size:13px; letter-spacing:2px;">📜 CAMPAÑA DE ROL — ${esFinal ? n.fin : n.lugar}</div>
      <p style="font-size:16px; line-height:1.55; margin:14px 0;">${n.texto}</p>
      ${mensajeNarrador ? `<p style="color:#3fa7ff; font-size:13px; font-style:italic;">${mensajeNarrador}</p>` : ''}
      ${opcionesHtml}
      ${entradaHtml}
      ${statsHtml}
    `;

    this.raiz.querySelectorAll('button[data-op]').forEach((btn) => {
      btn.addEventListener('click', () => this.elegir(Number(btn.dataset.op)));
    });
    this.raiz.querySelector('#mapa')?.addEventListener('click', () => this.scene.start('WorldMapScene'));
    this.raiz.querySelector('#reiniciar')?.addEventListener('click', () => this.scene.restart());

    const input = this.raiz.querySelector('#accion');
    if (input) {
      input.addEventListener('keydown', (ev) => {
        ev.stopPropagation(); // que Phaser no capture lo que se teclea
        if (ev.key === 'Enter' && input.value.trim()) {
          this.procesarTexto(input.value);
          // el nodo puede haber cambiado y el input ya no existir: no tocarlo después
        }
      });
      input.focus();
    }

    const btnVoz = this.raiz.querySelector('#voz');
    if (btnVoz) {
      if (this.reconocimiento) {
        btnVoz.addEventListener('click', () => this.escuchar(btnVoz));
      } else {
        btnVoz.disabled = true;
        btnVoz.title = 'Tu navegador no soporta reconocimiento de voz';
        btnVoz.style.opacity = '0.35';
      }
    }
  }

  elegir(indice) {
    const opcion = this.nodo().opciones[indice];
    if (!opcion) return;
    Object.entries(opcion.efecto || {}).forEach(([k, v]) => { this.stats[k] += v; });
    this.nodoId = opcion.goto;
    this.render();
  }

  // Texto libre (teclado o voz): busca palabras clave en las opciones del nodo,
  // luego en los secretos globales; si no entiende, el narrador improvisa.
  procesarTexto(texto) {
    const limpio = texto.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

    const opciones = this.nodo().opciones || [];
    for (let i = 0; i < opciones.length; i++) {
      if ((opciones[i].palabras || []).some((p) => limpio.includes(p))) {
        return this.elegir(i);
      }
    }
    // números escritos ("1", "dos"…) también valen
    const numeros = ['1', '2', '3', 'uno', 'dos', 'tres'];
    const idx = numeros.findIndex((num) => limpio.trim() === num);
    if (idx >= 0 && opciones[idx % 3]) return this.elegir(idx % 3);

    for (const secreto of CAMPANA.secretos) {
      if (secreto.palabras.some((p) => limpio.includes(p))) {
        this.nodoId = secreto.goto;
        this.stats.caos += 1;
        return this.render();
      }
    }

    const fallback = Phaser.Utils.Array.GetRandom(CAMPANA.fallbacks);
    this.render(`Escribiste: «${texto}». ${fallback}`);
  }

  prepararVoz() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { this.reconocimiento = null; return; }
    this.reconocimiento = new SR();
    this.reconocimiento.lang = 'es-ES';
    this.reconocimiento.interimResults = false;
    this.reconocimiento.maxAlternatives = 1;
  }

  escuchar(boton) {
    boton.textContent = '👂';
    this.reconocimiento.onresult = (ev) => {
      const frase = ev.results[0][0].transcript;
      this.procesarTexto(frase);
    };
    this.reconocimiento.onerror = () => this.render('El narrador no logró oírte. Prueba a escribir.');
    this.reconocimiento.onend = () => {
      const b = this.raiz.querySelector('#voz');
      if (b) b.textContent = '🎤';
    };
    try { this.reconocimiento.start(); } catch { /* ya estaba escuchando */ }
  }
}
