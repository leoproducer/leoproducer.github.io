// Cada vídeo usa videos/<id>.mp4 (player com som), videos/<id>-previa.mp4 (loop sem som) e videos/<id>.jpg (capa).
// A ordem alterna pessoas e trilhas diferentes; nenhum vídeo se repete na página.
const HERO = [
  { id: "autoral-03",  nome: "Autoral", semNome: true },
  { id: "mt-04",       nome: "Market Tattu", semNome: true },
  { id: "autoral-02",  nome: "Autoral", semNome: true },
];
const TRABALHOS = [
  { id: "mt-02",       nome: "Market Tattu" },
  { id: "nao-desista", nome: "Autoral" },
  { id: "elite-02",    nome: "Elite Solar" },
  { id: "energ-07",    nome: "Energ Marketing" },
  { id: "craque",      nome: "Autoral" },
  { id: "autoral-01",  nome: "Autoral" },
];
const COMPARAR = [
  { id: "elite-01-antes",  nome: "Bruto", selo: "Antes" },
  { id: "elite-01-depois", nome: "Elite Solar", selo: "Depois" },
];

const WHATS = "https://wa.me/5543999547630?text=" +
  encodeURIComponent("Oi Leo, vi seu portfólio e quero conversar sobre edição de vídeos");
document.querySelectorAll("[data-whats]").forEach((a) => (a.href = WHATS));
document.getElementById("ano").textContent = new Date().getFullYear();

const semMovimento = matchMedia("(prefers-reduced-motion: reduce)").matches;

const card = (v) => `
  <li class="card" data-id="${v.id}">
    <button type="button" aria-label="Assistir com som: ${v.selo ? v.selo + ", " : ""}${v.nome}">
      <div class="tela">
        ${v.selo ? `<span class="selo ${v.selo === "Depois" ? "depois" : ""}">${v.selo}</span>` : ""}
        <img src="videos/${v.id}.jpg" alt="" ${v.semNome ? 'fetchpriority="high"' : ""} decoding="async" width="1080" height="1920">
        <video muted loop playsinline preload="none" data-src="videos/${v.id}-previa.mp4" aria-hidden="true"></video>
        <span class="play" aria-hidden="true"><svg class="ico" viewBox="0 0 24 24"><use href="#i-play"/></svg></span>
      </div>
      ${v.semNome ? "" : `<span class="nome">${v.nome}</span>`}
    </button>
  </li>`;

document.getElementById("hero").innerHTML = HERO.map(card).join("");
document.getElementById("grade").innerHTML = TRABALHOS.map(card).join("");
document.getElementById("comparar").innerHTML = COMPARAR.map(card).join("");

// Prévias tocam sem som enquanto estão na tela
if (!semMovimento) {
  const io = new IntersectionObserver((entradas) => entradas.forEach((e) => {
    const el = e.target;
    const vid = el.querySelector("video");
    if (e.isIntersecting) {
      if (!vid.src) vid.src = vid.dataset.src;
      // só mostra a prévia depois que o primeiro quadro foi pintado (evita o flash preto sobre a capa)
      const mostrar = () => el.classList.add("tocando");
      vid.play().then(() => {
        if (el.classList.contains("tocando")) return;
        if ("requestVideoFrameCallback" in vid) vid.requestVideoFrameCallback(mostrar);
        else vid.addEventListener("timeupdate", mostrar, { once: true });
      }).catch(() => {});
    } else {
      vid.pause();
    }
  }), { threshold: 0.35 });
  document.querySelectorAll(".card").forEach((c) => io.observe(c));
}

// Player em tela cheia com som
const dlg = document.getElementById("player");
const dlgVideo = dlg.querySelector("video");
let origem = null;

function abrir(id, botao) {
  origem = botao;
  document.querySelectorAll(".card video").forEach((v) => v.pause());
  dlgVideo.poster = `videos/${id}.jpg`;
  dlgVideo.src = `videos/${id}.mp4`;
  dlg.showModal();
  dlgVideo.play().catch(() => {});
}
function fechar() {
  dlgVideo.pause();
  dlgVideo.removeAttribute("src");
  dlgVideo.load();
  dlg.close();
  if (origem) origem.focus();
  if (!semMovimento) document.querySelectorAll(".card.tocando video").forEach((v) => v.play().catch(() => {}));
}

document.querySelectorAll(".card button").forEach((b) =>
  b.addEventListener("click", () => abrir(b.closest(".card").dataset.id, b)));
dlg.querySelector(".fechar").addEventListener("click", fechar);
dlg.addEventListener("click", (e) => { if (e.target === dlg) fechar(); });
dlg.addEventListener("cancel", (e) => { e.preventDefault(); fechar(); });

// Barra fixa: borda ao rolar + aba da seção visível marcada
const barra = document.querySelector(".barra");
const abas = [...document.querySelectorAll(".abas a")];
const secoes = abas.map((a) => document.getElementById(a.dataset.aba));

function atualizarBarra() {
  barra.classList.toggle("rolou", scrollY > 8);
  const linha = barra.offsetHeight + innerHeight * 0.3;
  let atual = null;
  for (const s of secoes) if (s.getBoundingClientRect().top <= linha) atual = s.id;
  // no fim da página, a última seção fica ativa
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) atual = secoes.at(-1).id;
  abas.forEach((a) => {
    if (a.dataset.aba === atual) a.setAttribute("aria-current", "true");
    else a.removeAttribute("aria-current");
  });
}
addEventListener("scroll", atualizarBarra, { passive: true });
addEventListener("resize", atualizarBarra);
atualizarBarra();
