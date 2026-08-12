/**
 * roteiro.js — as 3 cenas do jogo narrativo (Fase 2).
 *
 * Este roteiro é fixo, escrito por quem monta o presente — não é editável
 * pelo app nem passa pelo IndexedDB. Só os "marcos futuros" (Fase 3) ficam
 * salvos no banco.
 *
 * TEXTO REAL AINDA NÃO FORNECIDO PRAS CENAS 2 E 3: os campos "titulo" e
 * "texto" delas estão com placeholders. Troque pelo texto de verdade antes
 * de entregar o presente. Os campos marcados com "// PREENCHER:" são os
 * que precisam de atenção.
 *
 * Cada cena tem:
 *   id       — identificador único da cena
 *   foto     — caminho da foto em fotos/ (ou null se a cena não tiver foto)
 *   data     — selo de data mostrado sobre a foto (ex: "Agosto de 2015"),
 *              ou null pra não mostrar selo nenhum
 *   titulo   — título da cena
 *   texto    — o texto narrado nessa cena (pode ter várias linhas, use \n)
 *   escolhas — lista de botões; cada um tem:
 *                texto    — rótulo do botão
 *                proxima  — id da cena seguinte (null encerra o jogo)
 *                estilo   — "principal" (destaque dourado) ou "neutro"
 */

const ROTEIRO = [
  {
    id: "chegada",
    foto: "fotos/01-chegada.jpg",
    // PREENCHER: selo de data real da Cena 1, se quiser mostrar (ex: "Setembro de 2014").
    data: null,
    titulo: "A chegada",
    texto:
      "Eu não pude acreditar, era real o início da nossa família, começava, todos juntos na mesma casa, um lar.",
    escolhas: [
      { texto: "Continuar", proxima: "aniversario-thalya", estilo: "principal" },
      {
        texto: "Minha mente não processava, eu era apenas sentimentos",
        proxima: "aniversario-thalya",
        estilo: "neutro",
      },
    ],
  },
  {
    id: "aniversario-thalya",
    foto: "fotos/02-aniversario-thalya.jpg",
    // PREENCHER: selo de data real da Cena 2, se quiser mostrar.
    data: null,
    // PREENCHER: título real da Cena 2 — o aniversário da Thalya.
    titulo: "[Placeholder — título da Cena 2]",
    // PREENCHER: texto real da Cena 2 — o aniversário da Thalya.
    texto:
      "[Placeholder — Cena 2: aniversário da Thalya]\n\nEscreva aqui o texto dessa lembrança.",
    escolhas: [
      { texto: "Continuar", proxima: "castelo-ratimbum", estilo: "principal" },
    ],
  },
  {
    id: "castelo-ratimbum",
    foto: "fotos/03-castelo-ratimbum.jpg",
    // PREENCHER: selo de data real da Cena 3, se quiser mostrar.
    data: null,
    // PREENCHER: título real da Cena 3 (final) — o Castelo Ratimbum.
    titulo: "[Placeholder — título da Cena 3]",
    // PREENCHER: texto real da Cena 3 (final) — o Castelo Ratimbum.
    texto:
      "[Placeholder — Cena 3: Castelo Ratimbum]\n\nEscreva aqui o texto final, o fechamento dessa cena.",
    escolhas: [
      // proxima: null encerra o jogo e leva pros marcos futuros (Fase 3)
      { texto: "Continuar", proxima: null, estilo: "principal" },
    ],
  },
];
