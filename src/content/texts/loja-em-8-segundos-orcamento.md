> [!definicao]
>
> Um **orçamento de performance** (*performance budget*) é um limite combinado para o que a página pode gastar: tempo, bytes, travamento. Como em um orçamento de casa, gastar mais em um lugar obriga a **economizar em outro** ou a discutir o limite.

> [!analogia] A balança de toda segunda
>
> Ninguém engorda dez quilos em um dia. São cem gramas por semana, e a calça só avisa em dezembro. Quem se pesa **toda segunda** percebe em janeiro, quando ainda dá para resolver trocando o lanche da tarde. E sabe que meio quilo a mais depois da feijoada é só acaso.

```animacao
balanca-de-segunda-loja
```

## Como uma loja volta a ser lenta

Ninguém decide deixar o site lento. Alguém acrescenta um *chat*. O *marketing* pede um medidor de visitas. Uma foto sobe sem passar pelo corte. Cada mudança custa 80 milésimos, e **nenhuma parece culpada**. Seis meses depois, a loja abre em cinco segundos.

## O teste que diz não

```ts testes/orcamento.test.ts
// O orçamento da página: passou daqui, a mudança não entra.
import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { ligarLoja } from "../laboratorio/ligar.ts";
import { abrirNavegador, type Medida, mediana } from "../medir/pagina.ts";

const LIMITE: Partial<Medida> = { resposta: 400, primeiraPintura: 1000, maiorPintura: 1500, travado: 200, digitar: 100, pulo: 0.05, kB: 100 };
let loja: Awaited<ReturnType<typeof ligarLoja>>;
before(async () => { loja = await ligarLoja("todos", 28920); });
after(() => loja.desligar());

test("a página cabe no orçamento", async () => {
  const navegador = await abrirNavegador();
  try {
    const medida = await mediana(navegador, loja.url, 3);
    for (const [nome, teto] of Object.entries(LIMITE)) assert.ok(medida[nome as keyof Medida] <= teto, `${nome}: ${medida[nome as keyof Medida]} passou de ${teto}`);
  } finally { await navegador.close(); }
});
test("o começo da página não espera os parceiros", async () => {
  const fria = await fetch(loja.url.replace("botoes", "fitas")); // categoria que ninguém abriu ainda
  const inicio = performance.now(), leitor = fria.body!.getReader();
  const primeiro = new TextDecoder().decode((await leitor.read()).value);
  assert.match(primeiro, /id="capa"/);
  assert.doesNotMatch(primeiro, /id="lista"/);
  assert.ok(performance.now() - inicio < 100);
  while (!(await leitor.read()).done);
  assert.ok(performance.now() - inicio > 200, "o resto veio depois, com os parceiros");
});
test("arquivo com resumo no nome fica guardado um ano, e viaja comprimido", async () => {
  const pagina = await (await fetch(loja.url)).text(), endereco = /src="(\/rapido\.[0-9a-f]{10}\.js)"/.exec(pagina)?.[1];
  assert.ok(endereco);
  const r = await fetch(loja.base + endereco, { headers: { "accept-encoding": "br" } });
  assert.match(r.headers.get("cache-control")!, /immutable/);
  assert.equal(r.headers.get("content-encoding"), "br");
});
test("nome de produto com código dentro vira texto", async () => {
  const { corpo } = await import("../src/http/html.ts");
  const html = corpo({ categoria: "botoes", recado: { entrega: "", promocao: "" }, produtos: [{ codigo: 1, nome: "<script>x</script>", preco: 1, nota: 5, avaliacoes: 1 }] }, null, { banco: true, servidor: true, rede: true, navegador: true, imagens: true });
  assert.doesNotMatch(html, /<script>/);
});
```

| Medida | Hoje | Teto | Por que essa folga |
| --- | --- | --- | --- |
| Maior pintura | 0,46 s | 1,5 s | O computador do teste pode estar ocupado |
| Travado | 0 ms | 200 ms | Cabe um pouco de código novo |
| Digitar | 16 ms | 100 ms | Acima disso, a pessoa percebe |
| Baixado | 40 kB | 100 kB | Bytes quase não variam: é o melhor alarme |

Medidas de **tempo** variam de uma rodada para outra, e um teto apertado falharia por acaso até alguém desligar o teste. Medidas de **quantidade**, como bytes, pedidos e plano da consulta, dão sempre o mesmo valor. Quando puder escolher, proteja a quantidade.

Para ver o alarme tocar, ligamos a loja sem o conserto das imagens. O teste reprovou na maior pintura:

```text
✖ a página cabe no orçamento
  maiorPintura: 8000 passou de 1500
```

```bash
npm test
```

```text
✔ a versão rápida mostra exatamente a mesma vitrine
✔ a consulta da vitrine nunca lê uma tabela inteira
✔ a página cabe no orçamento
✔ o começo da página não espera os parceiros
✔ arquivo com resumo no nome fica guardado um ano, e viaja comprimido
✔ cem pedidos juntos fazem uma busca só
✔ parceiro travado não segura a vitrine
ℹ pass 10
ℹ fail 0
```

O teste do parceiro travado é uma falha provocada: um servidor de mentira aceita o pedido e **nunca responde**. A vitrine sai em 0,8 segundo, com o recado reserva. O do banco fora do ar, no artigo do servidor, é a outra.

## Antes de publicar

- As mesmas páginas foram medidas antes e depois, no mesmo aparelho simulado.
- Os índices novos foram criados fora do horário de pico: em tabela grande, criar índice pode travar gravações.
- A resposta guardada tem prazo, e alguém sabe como limpá-la com pressa.
- O orçamento roda a cada mudança, e a medição completa, uma vez por dia.
- Há um gráfico com a espera dos **visitantes de verdade**, separado por tipo de aparelho.
- Toda ferramenta de fora tem um dono, um motivo e uma data para ser revista.

## Para ir além

1. **Medir a rua.** Faça o navegador enviar a maior pintura de cada visita para `/medida`, sem identificar ninguém, e mostre o percentil 75. Ele combina com o laboratório?
2. **A segunda visita.** Mude o medidor para abrir duas páginas seguidas na mesma sessão. Quanto o nome com resumo economiza?
3. **Mil categorias.** Visite categorias sorteadas no `k6`. Quando a resposta guardada deixa de ajudar, e quanta memória ela usa?

> [!atencao] O que ficou de fora
>
> Não há HTTPS, CDN, HTTP/2, imagens de verdade nem visitantes reais. A loja tem uma página, sem login e sem carrinho. Com HTTP/2, a disputa entre as fotos seria diferente, e os números mudariam. O roteiro continua o mesmo: medir, escolher a maior fatia, mudar uma coisa, medir de novo e **travar o ganho com um teste**.
