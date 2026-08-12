/**
 * script.js — lógica principal do Presente.
 *
 * Organizado em seções: banco (IndexedDB), contador, navegação entre fases,
 * jogo narrativo (Fase 2), marcos futuros (Fase 3) e backup (Fase 4).
 */

const DATA_INICIO_PADRAO = "2014-09-25T00:00:00";
const ID_CONFIG = "config";

let bancoPromise = null;

/* ================= Banco (IndexedDB) ================= */

function abrirBanco() {
  if (bancoPromise) return bancoPromise;

  bancoPromise = new Promise((resolve, reject) => {
    const pedido = indexedDB.open("presente-db", 1);

    pedido.onupgradeneeded = () => {
      const db = pedido.result;
      if (!db.objectStoreNames.contains("config")) {
        db.createObjectStore("config", { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains("marcos")) {
        db.createObjectStore("marcos", { keyPath: "id", autoIncrement: true });
      }
    };

    pedido.onsuccess = () => resolve(pedido.result);
    pedido.onerror = () => reject(pedido.error);
  });

  return bancoPromise;
}

function comLoja(db, loja, modo, executar) {
  return new Promise((resolve, reject) => {
    const transacao = db.transaction(loja, modo);
    const objectStore = transacao.objectStore(loja);
    const resultado = executar(objectStore);
    transacao.oncomplete = () => resolve(resultado && resultado.result !== undefined ? resultado.result : resultado);
    transacao.onerror = () => reject(transacao.error);
  });
}

async function obterConfig() {
  const db = await abrirBanco();
  return new Promise((resolve, reject) => {
    const transacao = db.transaction("config", "readonly");
    const pedido = transacao.objectStore("config").get(ID_CONFIG);
    pedido.onsuccess = () => resolve(pedido.result || null);
    pedido.onerror = () => reject(pedido.error);
  });
}

async function salvarConfig(config) {
  const db = await abrirBanco();
  return new Promise((resolve, reject) => {
    const transacao = db.transaction("config", "readwrite");
    transacao.objectStore("config").put({ ...config, id: ID_CONFIG });
    transacao.oncomplete = () => resolve();
    transacao.onerror = () => reject(transacao.error);
  });
}

async function garantirConfig() {
  let config = await obterConfig();
  if (!config) {
    config = {
      id: ID_CONFIG,
      data_inicio: DATA_INICIO_PADRAO,
      jogo_completo: false,
    };
    await salvarConfig(config);
  }
  return config;
}

async function listarMarcos() {
  const db = await abrirBanco();
  return new Promise((resolve, reject) => {
    const transacao = db.transaction("marcos", "readonly");
    const pedido = transacao.objectStore("marcos").getAll();
    pedido.onsuccess = () => resolve(pedido.result || []);
    pedido.onerror = () => reject(pedido.error);
  });
}

async function salvarMarco(marco) {
  const db = await abrirBanco();
  return new Promise((resolve, reject) => {
    const transacao = db.transaction("marcos", "readwrite");
    transacao.objectStore("marcos").add(marco);
    transacao.oncomplete = () => resolve();
    transacao.onerror = () => reject(transacao.error);
  });
}

async function restaurarTudo({ config, marcos }) {
  const db = await abrirBanco();
  return new Promise((resolve, reject) => {
    const transacao = db.transaction(["config", "marcos"], "readwrite");
    const lojaConfig = transacao.objectStore("config");
    const lojaMarcos = transacao.objectStore("marcos");

    lojaConfig.clear();
    lojaMarcos.clear();
    if (config) lojaConfig.put({ ...config, id: ID_CONFIG });
    (marcos || []).forEach((marco) => lojaMarcos.put(marco));

    transacao.oncomplete = () => resolve();
    transacao.onerror = () => reject(transacao.error);
  });
}

/* ================= Navegação entre fases ================= */

function trocarFase(idFase) {
  document.querySelectorAll(".fase").forEach((secao) => {
    secao.classList.toggle("oculto", secao.id !== idFase);
  });
}

function abrirSobreposicao(id) {
  document.getElementById(id).classList.remove("oculto");
}

function fecharSobreposicao(id) {
  document.getElementById(id).classList.add("oculto");
}

/* ================= Fase 1: Capa + contador ================= */

let intervaloContador = null;

function iniciarContador(dataInicioISO) {
  const inicio = new Date(dataInicioISO).getTime();

  const elDias = document.getElementById("contador-dias");
  const elHoras = document.getElementById("contador-horas");
  const elMinutos = document.getElementById("contador-minutos");
  const elSegundos = document.getElementById("contador-segundos");

  function atualizar() {
    const diffMs = Math.max(0, Date.now() - inicio);
    const totalSegundos = Math.floor(diffMs / 1000);

    const dias = Math.floor(totalSegundos / 86400);
    const horas = Math.floor((totalSegundos % 86400) / 3600);
    const minutos = Math.floor((totalSegundos % 3600) / 60);
    const segundos = totalSegundos % 60;

    elDias.textContent = dias;
    elHoras.textContent = String(horas).padStart(2, "0");
    elMinutos.textContent = String(minutos).padStart(2, "0");
    elSegundos.textContent = String(segundos).padStart(2, "0");
  }

  atualizar();
  if (intervaloContador) clearInterval(intervaloContador);
  intervaloContador = setInterval(atualizar, 1000);
}

/* ================= Fase 2: Jogo narrativo ================= */

function buscarCena(id) {
  return ROTEIRO.find((cena) => cena.id === id) || null;
}

function renderCena(id) {
  const cena = buscarCena(id);
  if (!cena) {
    finalizarJogo();
    return;
  }

  const container = document.getElementById("cena-foto-container");
  const img = document.getElementById("cena-foto");
  const seloData = document.getElementById("cena-selo-data");
  const progresso = document.getElementById("cena-progresso");
  const titulo = document.getElementById("cena-titulo");
  const texto = document.getElementById("cena-texto");
  const escolhas = document.getElementById("cena-escolhas");

  container.classList.remove("sem-imagem");
  if (cena.foto) {
    img.onerror = () => container.classList.add("sem-imagem");
    img.src = cena.foto;
    img.alt = cena.id;
  } else {
    container.classList.add("sem-imagem");
    img.removeAttribute("src");
    img.alt = "";
  }

  if (cena.data) {
    seloData.textContent = cena.data;
    seloData.classList.remove("oculto");
  } else {
    seloData.classList.add("oculto");
  }

  progresso.innerHTML = "";
  const indiceAtual = ROTEIRO.findIndex((c) => c.id === cena.id);
  ROTEIRO.forEach((_, indice) => {
    const ponto = document.createElement("span");
    ponto.className = "ponto" + (indice === indiceAtual ? " ativo" : "");
    progresso.appendChild(ponto);
  });

  titulo.textContent = cena.titulo;
  texto.textContent = cena.texto;

  escolhas.innerHTML = "";
  cena.escolhas.forEach((escolha) => {
    const botao = document.createElement("button");
    botao.className = "botao cena__escolha" + (escolha.estilo === "principal" ? " cena__escolha--principal" : "");
    botao.textContent = escolha.texto;
    botao.addEventListener("click", () => renderCena(escolha.proxima));
    escolhas.appendChild(botao);
  });
}

function iniciarJogo() {
  renderCena(ROTEIRO[0].id);
}

async function finalizarJogo() {
  const config = await garantirConfig();
  config.jogo_completo = true;
  await salvarConfig(config);
  trocarFase("fase-marcos");
  await renderMarcos();
}

/* ================= Fase 3: Marcos futuros ================= */

function formatarDataBR(dataISO) {
  const [ano, mes, dia] = dataISO.split("-");
  return `${dia}/${mes}/${ano}`;
}

function hojeISO() {
  const agora = new Date();
  const ano = agora.getFullYear();
  const mes = String(agora.getMonth() + 1).padStart(2, "0");
  const dia = String(agora.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

async function renderMarcos() {
  const lista = document.getElementById("marcos-lista");
  const marcos = await listarMarcos();
  marcos.sort((a, b) => (a.data < b.data ? -1 : a.data > b.data ? 1 : 0));

  lista.innerHTML = "";

  if (marcos.length === 0) {
    const vazio = document.createElement("li");
    vazio.className = "marcos__vazio";
    vazio.textContent = "Nenhum momento por aqui ainda.";
    lista.appendChild(vazio);
    return;
  }

  const hoje = hojeISO();
  const TEXTO_OFUSCADO = "•••••••••••••••••";

  marcos.forEach((marco) => {
    const desbloqueado = marco.data <= hoje;

    const item = document.createElement("li");
    item.className = "marco " + (desbloqueado ? "marco--desbloqueado" : "marco--bloqueado");

    const selo = document.createElement("span");
    selo.className = "marco__selo";
    selo.textContent = desbloqueado ? "✓" : "🔒";
    item.appendChild(selo);

    const corpo = document.createElement("div");
    corpo.className = "marco__corpo";

    const data = document.createElement("p");
    data.className = "marco__data";
    data.textContent = formatarDataBR(marco.data);
    corpo.appendChild(data);

    const texto = document.createElement("p");
    texto.className = "marco__texto";
    texto.textContent = desbloqueado ? marco.texto : TEXTO_OFUSCADO;
    corpo.appendChild(texto);

    item.appendChild(corpo);

    if (desbloqueado && marco.foto) {
      const img = document.createElement("img");
      img.className = "marco__foto";
      img.src = marco.foto;
      img.alt = "";
      img.onerror = () => img.remove();
      corpo.appendChild(img);
    }

    lista.appendChild(item);
  });
}

function lerArquivoComoBase64(arquivo) {
  return new Promise((resolve, reject) => {
    const leitor = new FileReader();
    leitor.onload = () => resolve(leitor.result);
    leitor.onerror = () => reject(leitor.error);
    leitor.readAsDataURL(arquivo);
  });
}

async function salvarNovoMarco() {
  const data = document.getElementById("marco-data").value;
  const texto = document.getElementById("marco-texto").value.trim();
  const arquivoFoto = document.getElementById("marco-foto").files[0];

  if (!data || !texto) {
    alert("Preencha a data e o texto do momento.");
    return;
  }

  const foto = arquivoFoto ? await lerArquivoComoBase64(arquivoFoto) : null;

  await salvarMarco({
    data,
    texto,
    foto,
    criado_em: new Date().toISOString(),
  });

  document.getElementById("marco-data").value = "";
  document.getElementById("marco-texto").value = "";
  document.getElementById("marco-foto").value = "";

  fecharSobreposicao("marco-formulario");
  await renderMarcos();
}

/* ================= Nova tela: Ver nossa história ================= */

function criarBlocoFoto(foto, dataLabel, altTexto) {
  const container = document.createElement("div");
  container.className = "cena__foto-container";

  const img = document.createElement("img");
  img.className = "cena__foto";
  img.alt = altTexto || "";
  container.appendChild(img);

  if (foto) {
    img.onerror = () => container.classList.add("sem-imagem");
    img.src = foto;
  } else {
    container.classList.add("sem-imagem");
  }

  if (dataLabel) {
    const selo = document.createElement("span");
    selo.className = "cena__selo-data";
    selo.textContent = dataLabel;
    container.appendChild(selo);
  }

  return container;
}

async function renderHistoria() {
  const lista = document.getElementById("historia-lista");
  lista.innerHTML = "";

  ROTEIRO.forEach((cena) => {
    const item = document.createElement("div");
    item.className = "historia__item";
    item.appendChild(criarBlocoFoto(cena.foto, cena.data, cena.titulo));

    const titulo = document.createElement("h3");
    titulo.className = "cena__titulo";
    titulo.textContent = cena.titulo;
    item.appendChild(titulo);

    const texto = document.createElement("p");
    texto.className = "cena__texto";
    texto.textContent = cena.texto;
    item.appendChild(texto);

    lista.appendChild(item);
  });

  const marcos = await listarMarcos();
  const hoje = hojeISO();
  const desbloqueados = marcos
    .filter((marco) => marco.data <= hoje)
    .sort((a, b) => (a.data < b.data ? -1 : a.data > b.data ? 1 : 0));

  desbloqueados.forEach((marco) => {
    const item = document.createElement("div");
    item.className = "historia__item";
    item.appendChild(criarBlocoFoto(marco.foto, formatarDataBR(marco.data), ""));

    const texto = document.createElement("p");
    texto.className = "cena__texto";
    texto.textContent = marco.texto;
    item.appendChild(texto);

    lista.appendChild(item);
  });
}

function tocarMusicaHistoria() {
  const audio = document.getElementById("historia-audio");
  audio.currentTime = 0;
  audio.volume = 0.6;
  audio.play().catch(() => {});
}

function pararMusicaHistoria() {
  const audio = document.getElementById("historia-audio");
  audio.pause();
  audio.currentTime = 0;
}

/* ================= Fase 4: Backup ================= */

function baixarArquivo(nome, conteudo) {
  const blob = new Blob([conteudo], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = nome;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

async function exportarBackup() {
  const config = await obterConfig();
  const marcos = await listarMarcos();
  const dados = { config, marcos, exportado_em: new Date().toISOString() };
  baixarArquivo(`presente-backup-${hojeISO()}.json`, JSON.stringify(dados, null, 2));
}

async function importarBackup(arquivo) {
  const texto = await arquivo.text();
  let dados;
  try {
    dados = JSON.parse(texto);
  } catch (erro) {
    alert("Esse arquivo não é um backup válido.");
    return;
  }

  const confirmado = confirm("Isso vai substituir tudo o que está salvo neste aparelho pelo conteúdo do backup. Continuar?");
  if (!confirmado) return;

  await restaurarTudo(dados);
  const config = await garantirConfig();
  iniciarContador(config.data_inicio);
  await renderMarcos();
  alert("Backup restaurado.");
}

function configurarAcessoEscondidoBackup() {
  const titulo = document.getElementById("capa-titulo");
  let temporizador = null;

  const iniciar = () => {
    temporizador = setTimeout(() => abrirSobreposicao("fase-backup"), 700);
  };
  const cancelar = () => {
    if (temporizador) clearTimeout(temporizador);
  };

  titulo.addEventListener("pointerdown", iniciar);
  titulo.addEventListener("pointerup", cancelar);
  titulo.addEventListener("pointerleave", cancelar);
  titulo.addEventListener("pointercancel", cancelar);
}

/* ================= Inicialização ================= */

document.addEventListener("DOMContentLoaded", async () => {
  const config = await garantirConfig();
  iniciarContador(config.data_inicio);

  document.getElementById("botao-vida").addEventListener("click", async () => {
    const configAtual = await garantirConfig();
    if (configAtual.jogo_completo) {
      trocarFase("fase-marcos");
      await renderMarcos();
    } else {
      trocarFase("fase-jogo");
      iniciarJogo();
    }
  });

  document.getElementById("botao-novo-marco").addEventListener("click", () => {
    abrirSobreposicao("marco-formulario");
  });
  document.getElementById("marco-cancelar").addEventListener("click", () => {
    fecharSobreposicao("marco-formulario");
  });
  document.getElementById("marco-salvar").addEventListener("click", salvarNovoMarco);

  document.getElementById("botao-reiniciar-jogo").addEventListener("click", () => {
    iniciarJogo();
  });

  document.getElementById("botao-ver-historia").addEventListener("click", async () => {
    // Toca a música já aqui, sincronamente no clique, pra não esbarrar no
    // bloqueio de autoplay do navegador (que exige um gesto do usuário).
    tocarMusicaHistoria();
    await renderHistoria();
    trocarFase("fase-historia");
  });
  document.getElementById("historia-voltar").addEventListener("click", () => {
    pararMusicaHistoria();
    trocarFase("fase-marcos");
  });

  document.getElementById("backup-exportar").addEventListener("click", exportarBackup);
  document.getElementById("backup-importar").addEventListener("change", (evento) => {
    const arquivo = evento.target.files[0];
    if (arquivo) importarBackup(arquivo);
    evento.target.value = "";
  });
  document.getElementById("backup-fechar").addEventListener("click", () => {
    fecharSobreposicao("fase-backup");
  });

  configurarAcessoEscondidoBackup();

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
});
