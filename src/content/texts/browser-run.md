> [!definicao]
>
> O **Browser Run** (antes chamado Browser Rendering) liga um **Chrome sem tela** na Cloudflare. Ele abre a página como uma pessoa abriria, roda o JavaScript e devolve o que você pedir: uma imagem, um PDF, o texto. Serve para recibos, prévias de links e testes.

> [!analogia] O fotógrafo de plantão
>
> Você não precisa ter câmera, tripé nem estúdio. Liga, diz "fotografe esta vitrine às 15h, de frente", e recebe a foto. Ele cobra **pelo tempo que ficou lá**. Se você o deixa esperando na calçada enquanto decide o ângulo, paga a espera.

```animacao
fotografo-de-plantao-cloudflare
```

## Dois modos de usar

| | Ações rápidas (*Quick Actions*) | Sessões |
| --- | --- | --- |
| Como | Um pedido com o que você quer | Código com Playwright ou Puppeteer |
| Bom para | Imagem, PDF, texto, links | Entrar com login, clicar, preencher |
| Cobrança | Horas de navegador | Horas e quantidade ao mesmo tempo |

## Um recibo em PDF

Este exemplo segue a documentação e **não foi executado aqui**: até no computador, o Wrangler baixa um Chrome inteiro.

```js trecho do Worker
export default {
  async fetch(request, env) {
    const html = montarRecibo({ numero: 87, itens: [["Caneca azul", 2, 3990]] });
    return env.NAVEGADOR.quickAction("pdf", { html });
  },
};
```

```json trecho do wrangler.jsonc
{ "browser": { "binding": "NAVEGADOR" } }
```

Mandar o `html` pronto é melhor do que mandar uma `url`: não há página pública com o recibo de alguém. A parte que monta o HTML roda em qualquer lugar, e nela mora o cuidado principal:

```js recibo.mjs
const limpar = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const reais = (c) => (c / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
export function montarRecibo({ numero, itens }) {
  const linhas = itens.map(([nome, n, preco]) => `<tr><td>${limpar(nome)}<td>${n}<td>${reais(n * preco)}`).join("\n");
  const total = itens.reduce((s, [, n, p]) => s + n * p, 0);
  return `<h1>Recibo ${numero}</h1>\n<table>\n${linhas}\n</table>\n<p>Total: ${reais(total)}`;
}
console.log(montarRecibo({ numero: 87, itens: [["Caneca azul", 2, 3990], ["<img src=x>", 1, 100]] }));
```

```text o segundo item tem um nome malicioso
<h1>Recibo 87</h1>
<table>
<tr><td>Caneca azul<td>2<td>R$ 79,80
<tr><td>&#60;img src=x&#62;<td>1<td>R$ 1,00
</table>
<p>Total: R$ 80,80
```

O nome estranho virou texto comum. Sem o `limpar`, o Chrome buscaria endereços escolhidos por outra pessoa.

## O que cada ação devolve

| Ação | Devolve |
| --- | --- |
| `screenshot` | Imagem da página |
| `pdf` | Documento |
| `content` | O HTML depois do JavaScript |
| `markdown` | O texto limpo, bom para IA |
| `links` | Lista de endereços |
| `crawl` | Várias páginas de um site |

## Controlar os cliques

```js trecho com o Playwright da Cloudflare
import { launch } from "@cloudflare/playwright";

const navegador = await launch(env.NAVEGADOR);
try {
  const pagina = await navegador.newPage();
  await pagina.goto("https://exemplo.com.br/");
  await pagina.getByRole("link", { name: "Contato" }).click();
  await pagina.getByText("Fale com a gente").waitFor();
} finally {
  await navegador.close();                                    // esquecer isto é pagar a espera
}
```

Um teste assim, num [Cron](/conceitos/cron-em-workers), avisa quando o formulário quebra antes do cliente avisar.

## Preço e limites

De **dezembro de 2026**:

| | Grátis | Pago |
| --- | --- | --- |
| Tempo | 10 minutos por dia | 10 horas por mês, depois US$ 0,09 por hora |
| Sessões ao mesmo tempo | 3 | 10 na média, depois US$ 2,00 cada; teto de 200 |
| Ações rápidas | 1 a cada 10 segundos | 30 por segundo |
| Fecha se ficar parado | 60 segundos | 60 segundos, até 20 minutos |

```ramos
Preciso de um navegador?
Pense no que há na página
O dado já vem numa API -> não: chame a API
O HTML já traz o texto -> não: fetch e HTMLRewriter
O texto só aparece depois do JavaScript -> sim
Quero imagem ou PDF idênticos à tela -> sim
```

> [!nao] Respeite a casa dos outros
>
> O navegador da Cloudflare **se identifica** como robô, com cabeçalhos que não podem ser trocados. Leia o `robots.txt` e os termos do site antes de coletar qualquer coisa. Para o seu próprio site, crie uma regra que o deixe passar pela [proteção contra robôs](/conceitos/robos-bons-e-ruins).

> [!atencao] Guarde o resultado
>
> Gerar o mesmo PDF a cada clique gasta tempo de navegador à toa. Gere uma vez, grave no [R2](/conceitos/r2-da-cloudflare) com o número do recibo no nome e entregue o arquivo nas próximas.
