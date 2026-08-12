/**
 * roteiro.js — as 3 cenas do jogo narrativo (Fase 2).
 *
 * Este roteiro é fixo, escrito por quem monta o presente — não é editável
 * pelo app nem passa pelo IndexedDB. Só os "marcos futuros" (Fase 3) ficam
 * salvos no banco.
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
    data: "Julho de 2017",
    titulo: "Aniversário de Thalya",
    texto:
      "A festa que tanto esperávamos, 2 anos de Thalya, foi realmente marcante, meu amor.",
    escolhas: [
      { texto: "Continuar", proxima: "castelo-ratimbum", estilo: "principal" },
    ],
  },
  {
    id: "castelo-ratimbum",
    foto: "fotos/03-castelo-ratimbum.jpg",
    data: "Outubro de 2017",
    titulo: "Passeio Castelo Ratimbum",
    texto:
      "Um dia comum, você não estava legal, ainda sim fomos todos juntos e foi incrível, ainda lembro do seu sorriso.",
    escolhas: [
      { texto: "Continuar", proxima: "final", estilo: "principal" },
    ],
  },
  {
    id: "final",
    foto: null,
    data: null,
    titulo: "Chegando em Hoje",
    texto:
      "Nem sempre lembramos o quão incrível é nossa vida e com você tudo é especial. Agora é com você, continue guardando nossa história",
    escolhas: [
      // proxima: null encerra o jogo e leva pros marcos futuros (Fase 3)
      { texto: "Continuar", proxima: null, estilo: "principal" },
    ],
  },
];
