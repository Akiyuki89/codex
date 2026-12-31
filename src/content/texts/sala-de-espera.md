> [!definicao]
>
> A **sala de espera** (*Waiting Room*) segura as visitas que **não cabem** no seu site e as deixa entrar aos poucos, em ordem de chegada. Quem espera vê uma página com o tempo estimado. Quem já entrou navega num site que **continua de pé**.

> [!analogia] O elevador do prédio alto
>
> O elevador leva oito. Se entrarem trinta, ele trava com todos dentro. O ascensorista conta oito, fecha a porta e diz: "os próximos em dois minutos". A fila no saguão é chata, mas **todo mundo sobe**.

```animacao
elevador-cheio-cloudflare
```

## Bloqueio e fila são coisas diferentes

| | Limite de pedidos | Sala de espera |
| --- | --- | --- |
| Contra | Um visitante que exagera | Muitos visitantes **honestos** de uma vez |
| O que a pessoa vê | Erro 429 | "Sua vez em cerca de 4 minutos" |
| Depois | Tenta de novo | Entra sozinha |

## Os três números

| Campo | O que é | Como escolher |
| --- | --- | --- |
| **Total active users** | Quantas pessoas ao mesmo tempo | A documentação sugere **75%** do que o servidor aguenta |
| **New users per minute** | Quantas entram por minuto | Menor ou igual ao de cima |
| **Session duration** | Quanto tempo a vaga fica guardada para quem sai | 1 a 30 minutos |

Os dois primeiros precisam ser de pelo menos **200**. A sala é para tráfego grande.

## A fila funcionando

Esta simulação tem capacidade para 100 pessoas e recebe 400 de uma vez. Cada uma fica 5 minutos:

```js fila.mjs
const CABEM = 100, POR_MINUTO = 40, FICA = 5;
const chegadas = [400, 50, 20, 0, 0, 0, 0, 0];
let fila = 0;
const saidas = {};
let dentro = 0;
console.log("min | dentro | na fila | espera de quem chega");
for (let min = 0; min < chegadas.length; min++) {
  dentro -= saidas[min] ?? 0;
  fila += chegadas[min];
  const entram = Math.min(fila, POR_MINUTO, CABEM - dentro);
  fila -= entram; dentro += entram;
  saidas[min + FICA] = entram;
  const ritmo = Math.min(POR_MINUTO, CABEM / FICA);
  console.log(String(min).padStart(3), "|", String(dentro).padStart(6), "|", String(fila).padStart(7), "|", Math.ceil(fila / ritmo), "min");
}
```

O resultado:

```text saída
min | dentro | na fila | espera de quem chega
  0 |     40 |     360 | 18 min
  1 |     80 |     370 | 19 min
  2 |    100 |     370 | 19 min
  3 |    100 |     370 | 19 min
  4 |    100 |     370 | 19 min
  5 |    100 |     330 | 17 min
  6 |    100 |     290 | 15 min
  7 |    100 |     270 | 14 min
```

O número de dentro **nunca passa de 100**. Sem a fila, os 400 entrariam juntos e o site cairia para todos.

## O lugar guardado

Ao chegar na fila, a pessoa recebe um cookie que começa com `_cfwaitingroom`, com a hora da chegada. A página se atualiza sozinha a cada **20 segundos**. Se ela fechar e voltar, o lugar continua dela. Se apagar os cookies, volta para o fim.

Por isso, se você tem uma [regra de limite](/conceitos/limite-de-pedidos-na-cloudflare), garanta que ela permita pelo menos um pedido a cada 20 segundos.

## O que há em cada plano

Em dezembro de 2026:

| | Business | Enterprise com adicional |
| --- | --- | --- |
| Salas | 1 | Quantas contratar |
| Ordem | Chegada | Chegada, sorteio, passar tudo, recusar tudo |
| Página com a sua cara | Não | Sim |
| Evento com hora marcada | Não | Sim |
| Resposta em JSON para aplicativo | Não | Sim |

Free e Pro não têm. Uma versão feita em casa, com [Durable Objects](/conceitos/durable-objects), aparece no [projeto dos ingressos](/conceitos/ingressos-robos-e-sala-de-espera).

## Onde pôr a porta

```ramos
Que página cobrir?
A sala vale para o caminho e tudo abaixo dele
O site inteiro -> só se tudo pesa igual; a página institucional não precisa de fila
A página da promoção -> bom, é onde a multidão chega
Só o pagamento -> ruim: a pessoa espera depois de encher o carrinho
```

> [!nao] Sorteio pode ser mais justo
>
> Na ordem de chegada, ganha quem tem internet rápida e robô. No sorteio entre todos que chegaram antes da abertura, a vantagem some. É recurso do Enterprise, com evento marcado.

> [!atencao] Fila não aumenta o estoque
>
> Se há 500 ingressos e 40 mil pessoas, avise **na própria página de espera** que pode acabar antes. Quem espera uma hora e encontra "esgotado" sem aviso não volta.
