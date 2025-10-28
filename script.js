
const KEY = "gestor_metas_v1";
let metas = JSON.parse(localStorage.getItem(KEY)) || [];

const listaEl = document.getElementById("listaMetas");
const emptyHint = document.getElementById("emptyHint");
const btnAdd = document.getElementById("btnAdd");
const inputTexto = document.getElementById("metaTexto");
const inputTipo = document.getElementById("metaTipo");
const inputInitProg = document.getElementById("metaInitialProgress");
const filters = document.querySelectorAll(".btn.filter");

const totalMetasEl = document.getElementById("totalMetas");
const completedMetasEl = document.getElementById("completedMetas");
const avgProgressEl = document.getElementById("avgProgress");

let activeFilter = "All";

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2,8);
}

function guardar() {
  localStorage.setItem(KEY, JSON.stringify(metas));
  render();
}

function agregarMeta() {
  const texto = inputTexto.value.trim();
  const tipo = inputTipo.value;
  let progreso = Number(inputInitProg.value) || 0;
  progreso = Math.min(100, Math.max(0, progreso));

  if (!texto) {
    alert("Escribe una meta antes de agregar.");
    return;
  }

  metas.unshift({
    id: uid(),
    texto,
    tipo,
    progreso,
    createdAt: new Date().toISOString()
  });

  inputTexto.value = "";
  inputInitProg.value = 0;

  guardar();
}

btnAdd.addEventListener("click", agregarMeta);

filters.forEach(btn => {
  btn.addEventListener("click", () => {
    filters.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    activeFilter = btn.dataset.filter;
    render();
  });
});

function actualizarProgreso(id, valor) {
  const i = metas.findIndex(m => m.id === id);
  if (i === -1) return;
  metas[i].progreso = Number(valor);
  guardar();
}

function eliminarMeta(id) {
  if (!confirm("¿Eliminar esta meta?")) return;
  metas = metas.filter(m => m.id !== id);
  guardar();
}

function crearCard(meta) {
  const card = document.createElement("article");
  card.className = "meta";
  card.setAttribute("role", "listitem");
 
  const completed = meta.progreso >= 100;

  card.innerHTML = `
    <div class="meta-head">
      <h3>${escapeHTML(meta.texto)}</h3>
      <small>${meta.tipo} · ${new Date(meta.createdAt).toLocaleDateString()}</small>
    </div>

    <div class="progreso">
      <input type="range" min="0" max="100" value="${meta.progreso}" data-id="${meta.id}">
      <span>${meta.progreso}%</span>
    </div>

    <div class="meta-actions">
      <button class="action-btn ghost" data-action="edit" data-id="${meta.id}">Editar</button>
      <button class="action-btn" data-action="duplicate" data-id="${meta.id}">Duplicar</button>
      <button class="action-btn danger" data-action="delete" data-id="${meta.id}">Eliminar</button>
    </div>
  `;

  if (completed) {
  
    card.style.opacity = "0.95";
    card.style.filter = "saturate(0.95)";
  }

  const range = card.querySelector('input[type="range"]');
  const pct = card.querySelector("span");
  range.addEventListener("input", (e) => {
    pct.textContent = `${e.target.value}%`;
    actualizarProgreso(meta.id, e.target.value);
  });

  card.querySelectorAll("[data-action]").forEach(btn => {
    btn.addEventListener("click", (e) => {
      const action = btn.dataset.action;
      const id = btn.dataset.id;
      if (action === "delete") eliminarMeta(id);
      if (action === "duplicate") duplicarMeta(id);
      if (action === "edit") editarMeta(id);
    });
  });

  return card;
}

function escapeHTML(s) {
  return s.replace(/[&<>"']/g, (m) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[m]);
}

function duplicarMeta(id) {
  const m = metas.find(x => x.id === id);
  if (!m) return;
  const copia = {...m, id: uid(), createdAt: new Date().toISOString()};
  metas.unshift(copia);
  guardar();
}

function editarMeta(id) {
  const i = metas.findIndex(m => m.id === id);
  if (i === -1) return;
  const nuevo = prompt("Editar texto de la meta:", metas[i].texto);
  if (nuevo === null) return; 
  const txt = nuevo.trim();
  if (!txt) return alert("El texto no puede quedar vacío.");
  metas[i].texto = txt;
  guardar();
}


function actualizarStats() {
  const total = metas.length;
  const completadas = metas.filter(m => m.progreso >= 100).length;
  const avg = total === 0 ? 0 : Math.round(metas.reduce((s,m)=>s+m.progreso,0)/total);

  totalMetasEl.textContent = total;
  completedMetasEl.textContent = completadas;
  avgProgressEl.textContent = `${avg}%`;
}


function render() {
  listaEl.innerHTML = "";
  const visibles = metas.filter(m => activeFilter === "All" ? true : m.tipo === activeFilter);

  if (visibles.length === 0) {
    emptyHint.style.display = "block";
  } else {
    emptyHint.style.display = "none";
    visibles.forEach(m => {
      const card = crearCard(m);
      listaEl.appendChild(card);
    });
  }

  actualizarStats();
}
render();


window.addEventListener("beforeunload", guardar);


inputTexto.addEventListener("keydown", (e) => {
  if (e.key === "Enter") agregarMeta();
});
