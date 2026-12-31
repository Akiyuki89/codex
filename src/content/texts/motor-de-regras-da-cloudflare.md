> [!definicao]
>
> As **Rules** da Cloudflare mudam o tráfego **sem mexer no seu servidor**. Um mesmo motor lê todas elas, em **etapas** com ordem fixa. Cada regra diz **quando** agir e **o que** fazer.

> [!analogia] O embarque no aeroporto
>
> Primeiro o balcão, depois o raio-X, depois o portão. Ninguém passa no portão antes do raio-X. Se te mandam para **outro terminal** logo no balcão, você nem chega ao raio-X. A ordem é sempre essa, e ajuda saber em que fila você está.

```animacao
filas-do-aeroporto-cloudflare
```

## A ordem das etapas

Esta é a parte da fila que interessa a quem cuida de um site, segundo a documentação de dezembro de 2026:

| Ordem | Etapa | O que faz |
| --- | --- | --- |
| 1 | [Redirect Rules](/conceitos/redirecionamentos-na-cloudflare) | Manda o visitante para outro endereço |
| 2 | [URL Rewrite Rules](/conceitos/reescrever-enderecos-na-cloudflare) | Troca o caminho por dentro |
| 3 | [Configuration Rules](/conceitos/configuration-rules) | Liga e desliga recursos |
| 4 | [Origin Rules](/conceitos/origin-rules) | Escolhe porta e servidor |
| 5 | [WAF](/conceitos/waf-da-cloudflare) e limite de pedidos | Bloqueia ou desafia |
| 6 | [Bulk Redirects](/conceitos/redirecionar-em-massa) | Redireciona a partir de listas |
| 7 | [Cabeçalhos do pedido](/conceitos/mudar-cabecalhos-na-cloudflare) | Muda o que a origem recebe |
| 8 | [Cache Rules](/conceitos/cache-rules) | Decide o que guardar |
| 9 | [Snippets](/conceitos/snippets-da-cloudflare) | Roda um pouco de código |

Depois disso o pedido vai ao cache e à origem. Na **volta**, há outra fila: páginas de erro, cabeçalhos da resposta e compressão, nessa ordem.

## Duas famílias de ação

**As que encerram.** Redirecionar e bloquear param tudo ali. Entre várias que combinam, vale a **primeira**.

**As que se somam.** Reescrever, configurar, guardar em cache. Todas as que combinam são aplicadas. Se duas mudam a mesma coisa, vale a **última**.

Este programa imita as duas famílias. É um desenho do comportamento, e não o código da Cloudflare:

```js motor.mjs
const redirecionamentos = [
  { se: (p) => p === "/blog/antigo", vai: "/blog/novo" },
  { se: (p) => p.startsWith("/blog/"), vai: "/noticias" },
];
const cache = [
  { se: (p) => p.startsWith("/"), poe: { guardar: true, horas: 2 } },
  { se: (p) => p.endsWith(".png"), poe: { horas: 720 } },
  { se: (p) => p.startsWith("/conta"), poe: { guardar: false } },
];

function atender(caminho) {
  const r = redirecionamentos.find((regra) => regra.se(caminho)); // a primeira encerra
  if (r) return `vai para ${r.vai}`;
  let ajustes = {};
  for (const regra of cache) if (regra.se(caminho)) ajustes = { ...ajustes, ...regra.poe }; // somam
  return ajustes.guardar ? `guarda por ${ajustes.horas} h` : "não guarda";
}

for (const c of ["/blog/antigo", "/blog/outro", "/foto.png", "/conta/foto.png"])
  console.log(c.padEnd(16), atender(c));
```

O resultado:

```text saída
/blog/antigo     vai para /blog/novo
/blog/outro      vai para /noticias
/foto.png        guarda por 720 h
/conta/foto.png  não guarda
```

Olhe a última linha: três regras de cache combinaram, e a última decidiu.

Daí sai uma regra prática de organização. Em redirecionamentos, a mais **específica** vem primeiro. Nas que se somam, a mais específica vem **por último**.

## Quantas cabem

Por domínio, em dezembro de 2026, os tipos mais usados têm o mesmo limite: **10** no Free, **25** no Pro, **50** no Business e **300** no Enterprise. Cada tipo tem a sua conta separada. As exceções:

| Tipo | Free | Pro | Business | Enterprise |
| --- | --- | --- | --- | --- |
| Regras próprias do WAF | 5 | 20 | 100 | 1.000 |
| Limite de pedidos | 1 | 2 | 5 | 100 |
| Snippets | 0 | 25 | 50 | 300 |
| Páginas de erro por regra | 0 | 25 | 50 | 300 |

## No painel

O caminho é **Rules > Overview**. Lá estão todas as regras do domínio, o botão **Create rule** e a aba **Templates**, com modelos prontos para os casos comuns. Comece pelos modelos e ajuste: é o melhor jeito de aprender a linguagem.

Cada regra pode ser salva como rascunho, com **Save as Draft**, ou desligada sem ser apagada.

## Quando a regra não pega

```ramos
A regra não funcionou
O que conferir primeiro?
O nome está na nuvem cinza -> nenhuma regra age ali
Uma etapa anterior redirecionou -> a sua nem foi lida
Outra regra do mesmo tipo vem depois -> ela pode ter vencido
O endereço foi reescrito antes -> compare com o caminho novo
O cache do navegador guardou o redirecionamento -> teste com curl
```

O painel tem o **Rules simulator**, ainda em beta: você descreve um pedido e ele mostra quais regras combinam. É simulação, não toca nos visitantes. Só administradores o enxergam.

> [!nao] Bloquear no WAF um endereço que já redireciona
>
> O redirecionamento simples vem **antes** do WAF. O pedido vai embora sem passar pelo bloqueio. Já os redirecionamentos em massa vêm depois dele.

> [!atencao] Dê nome e motivo
>
> "Regra 3" não diz nada daqui a seis meses. Escreva "Blog antigo para /noticias, migração de março". Quem for apagar vai saber se pode.
