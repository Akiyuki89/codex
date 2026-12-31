> [!definicao]
>
> **Zaraz** é um gerenciador de **ferramentas de terceiros**, como Google Analytics e pixel de anúncio. Ele as executa **na Cloudflare**, e não no navegador de quem visita.

> [!analogia] O garoto de recados
>
> Sem ele, cinco empresas mandam **um funcionário cada** para dentro da sua loja, atrapalhando o corredor. Com ele, há **uma pessoa** na porta, que anota o que aconteceu e **liga para as cinco**, lá de fora.

```animacao
garoto-de-recados-cloudflare
```

## O peso que ninguém vê

Uma página de receita pode ter 60 KB de receita e 900 KB de ferramentas de marketing. Cada uma abre conexão com outro site, baixa código, executa e disputa o processador do celular. O dono do site nem sempre sabe que elas estão lá.

E há a segurança: um script de terceiro enxerga **tudo** o que está na página, inclusive o que a pessoa digita.

Conte as suas. Este programa lista os terceiros de um HTML:

```html pagina.html
<script src="/menu.js"></script>
<script async src="https://www.googletagmanager.com/gtag/js?id=G-EXEMPLO"></script>
<script async src="https://connect.facebook.net/pt_BR/fbevents.js"></script>
<script src="https://chat.exemplo.net/janela.js"></script>
<script async src="https://www.googletagmanager.com/gtag/js?id=AW-EXEMPLO"></script>
```

```js terceiros.mjs
import { readFileSync } from "node:fs";
const conta = {};
for (const [, src] of readFileSync("pagina.html", "utf8").matchAll(/<script[^>]*src="([^"]+)"/g)) {
  const dono = src.startsWith("http") ? new URL(src).host : "(meu site)";
  conta[dono] = (conta[dono] ?? 0) + 1;
}
for (const [dono, n] of Object.entries(conta)) console.log(String(n).padStart(2), dono);
```

O resultado:

```text saída
 1 (meu site)
 2 www.googletagmanager.com
 1 connect.facebook.net
 1 chat.exemplo.net
```

## Como ele trabalha

**Um clique em Comprar**

```fluxo
A página avisa o Zaraz, em um pedido só
A borda recebe o evento
Ela confere os gatilhos e o consentimento
Monta a mensagem de cada ferramenta
Envia para todas, longe do navegador
```

No navegador fica um script pequeno. Nem toda ferramenta cabe nesse modelo: um chat precisa desenhar uma janela na tela e continua tendo uma parte ali.

## As três palavras

| Palavra | O que é | Exemplo |
| --- | --- | --- |
| **Evento** | Algo que aconteceu | Página vista, compra |
| **Gatilho** | A condição | O evento se chama `compra` |
| **Ação** | O que a ferramenta faz | Mandar a conversão ao anúncio |

A página vista é automática. Para o resto, uma linha de JavaScript:

```js comprar.js
document.querySelector("#comprar").addEventListener("click", () => {
  zaraz.track("compra", { valor: 89.9, moeda: "BRL" });
});
```

No painel, crie um gatilho em que **Event Name** seja igual a `compra` e ligue-o às ferramentas.

## Preço

Em dezembro de 2026, todas as funções estão em todos os planos. O que conta são os **eventos**, somados na conta inteira:

```js conta.mjs
function custo(visitas, paginasPorVisita, eventosPorVisita) {
  const eventos = visitas * (paginasPorVisita + eventosPorVisita);
  const extras = Math.max(0, Math.ceil((eventos - 1_000_000) / 1_000_000));
  return `${(eventos / 1e6).toFixed(1)} milhões de eventos: US$ ${extras * 5}`;
}
console.log("blog:", custo(120_000, 2, 1));
console.log("loja:", custo(600_000, 5, 2));
```

O resultado:

```text saída
blog: 0.4 milhões de eventos: US$ 0
loja: 4.2 milhões de eventos: US$ 20
```

O primeiro milhão é grátis e cada milhão a mais custa **US$ 5**. Sem o plano pago ligado, o Zaraz **para** ao passar de um milhão, até o próximo mês. Chegam e-mails de aviso em 50%, 80% e 90%.

## Consentimento

A LGPD pede base legal para medir pessoas, e ferramentas de anúncio costumam depender de **consentimento**. O Zaraz traz uma janela pronta para isso, com finalidades: medição, anúncios, personalização.

O cuidado: ao adicionar uma ferramenta, ela **não tem finalidade nenhuma**. Sem finalidade, ela roda **sem perguntar**. Volte à tela de consentimento a cada ferramenta nova.

## Começando

Em **Tag Setup**, clique em **Add new tool**, escolha no catálogo, preencha o código da ferramenta e salve. Depois **tire o script antigo do HTML**. O domínio deve estar na nuvem laranja; há um caminho manual para os outros.

> [!nao] Esquecer o script antigo na página
>
> Com o Google Analytics no HTML **e** no Zaraz, cada visita conta duas vezes. Os números dobram, e alguém comemora. Tire um antes de ligar o outro.

> [!atencao] Faça a faxina antes da mudança
>
> Pergunte à equipe quem usa cada ferramenta. É comum achar um pixel de uma campanha de três anos atrás. Mover para a borda é bom; apagar é melhor.
