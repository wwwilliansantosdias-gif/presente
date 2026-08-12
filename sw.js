/**
 * Presente — service worker.
 *
 * Cacheia o app shell (HTML/CSS/JS/ícones/roteiro) pra funcionar offline
 * depois da primeira visita. Estratégia cache-first com fallback de rede.
 *
 * Os dados da usuária (config e marcos) ficam no IndexedDB (ver script.js),
 * separado do cache do service worker — não são afetados quando o
 * CACHE_NAME muda de versão.
 *
 * Sempre que os arquivos abaixo mudarem de conteúdo, suba a versão do
 * CACHE_NAME pra forçar a atualização do cache nos aparelhos.
 */

const CACHE_NAME = "presente-v7";

const ARQUIVOS_DO_APP_SHELL = [
  "./",
  "./index.html",
  "./manifest.json",
  "./style.css",
  "./script.js",
  "./roteiro.js",
  "./icons/icon.svg",
  "./icons/icon-maskable.svg",
];

self.addEventListener("install", (evento) => {
  // Usa cache:"reload" pra ignorar o cache HTTP do navegador durante a
  // instalação — sem isso, o addAll podia reaproveitar uma resposta antiga
  // já em cache e "cristalizar" um app shell desatualizado.
  evento.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.all(
        ARQUIVOS_DO_APP_SHELL.map((url) =>
          fetch(url, { cache: "reload" }).then((resposta) => cache.put(url, resposta))
        )
      )
    )
  );
  self.skipWaiting();
});

self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    caches.keys().then((nomes) =>
      Promise.all(
        nomes
          .filter((nome) => nome !== CACHE_NAME)
          .map((nome) => caches.delete(nome))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (evento) => {
  if (evento.request.method !== "GET") return;

  evento.respondWith(
    caches.match(evento.request).then((respostaEmCache) => {
      if (respostaEmCache) return respostaEmCache;

      return fetch(evento.request)
        .then((respostaDaRede) => {
          // Só guarda respostas válidas (evita cachear 404 de fotos que
          // ainda não foram colocadas em fotos/ — senão elas nunca
          // apareceriam, mesmo depois de adicionadas).
          if (respostaDaRede.ok) {
            const copia = respostaDaRede.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(evento.request, copia));
          }
          return respostaDaRede;
        })
        .catch(() => {
          if (evento.request.mode === "navigate") {
            return caches.match("./index.html");
          }
        });
    })
  );
});
