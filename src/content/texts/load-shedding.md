> [!definicao]
>
> ***Load shedding*** é **soltar carga**: acima da capacidade, o serviço recusa uma parte dos pedidos imediatamente, em vez de aceitar todos e não cumprir nenhum.

> [!analogia] O bote salva-vidas
>
> Cabem 20. Entram 20, e os 20 chegam à praia. Entram 40, e o bote afunda com os **40**. O marinheiro que diz "neste não cabe mais, espere o próximo" é quem salva mais gente, mesmo sendo quem diz não.

```animacao
bote-salva-vidas-arq
```

## A conta que assusta

O serviço atende 100 por segundo. Quem pede desiste depois de 2 segundos. Chegam **150** por segundo, durante um minuto:

```js bote.mjs
function minuto({ recusaAcimaDe }) {
  let fila = [], uteis = 0, inuteis = 0, recusados = 0;
  for (let t = 0; t < 60_000; t += 10) {              // passos de 10 ms
    for (let i = 0; i < (t % 20 ? 1 : 2); i++)        // 150 por segundo
      if (fila.length >= recusaAcimaDe) recusados++; else fila.push(t);
    const chegou = fila.shift();                      // 100 por segundo
    if (chegou === undefined) continue;
    if (t - chegou <= 2000) uteis++; else inuteis++;  // a pessoa ainda está lá?
  }
  return `${uteis} atendidos a tempo, ${inuteis} feitos para ninguém, ${recusados} recusados na hora`;
}
console.log("aceita tudo:        ", minuto({ recusaAcimaDe: Infinity }));
console.log("recusa fila de 50+: ", minuto({ recusaAcimaDe: 50 }));
```

O resultado:

```text saída
aceita tudo:         601 atendidos a tempo, 5399 feitos para ninguém, 0 recusados na hora
recusa fila de 50+:  6000 atendidos a tempo, 0 feitos para ninguém, 2951 recusados na hora
```

Leia a primeira linha com calma. O serviço trabalhou **o minuto inteiro**, a 100%, e quase tudo foi para o lixo: quando chegava a vez da pessoa, ela já tinha ido embora. Dizendo não a um terço, os outros dois terços foram atendidos.

## Quem fica de fora

Nem todo pedido vale o mesmo:

| Ordem de saída | Exemplo |
| --- | --- |
| 1. Trabalho de robô | Relatório, sincronização |
| 2. Enfeite | Sugestões, avaliações |
| 3. Navegação | Ver o cardápio |
| 4. Só em último caso | Pagar o que está no carrinho |

```js prioridade.mjs
const limites = { robo: 0.6, enfeite: 0.75, navegar: 0.9, pagar: 1 }; // até que lotação cada um entra
const aceita = (tipo, lotacao) => lotacao < limites[tipo];
for (const lotacao of [0.5, 0.7, 0.8, 0.95])
  console.log(`${lotacao * 100}% cheio: entram ${Object.keys(limites).filter((t) => aceita(t, lotacao)).join(", ")}`);
```

O resultado:

```text saída
50% cheio: entram robo, enfeite, navegar, pagar
70% cheio: entram enfeite, navegar, pagar
80% cheio: entram navegar, pagar
95% cheio: entram pagar
```

## Como saber que lotou

```ramos
Que medida olhar?
Quantos pedidos em andamento -> O mais direto: passou do número testado, recuse
Quanto tempo o pedido esperou na fila -> O mais honesto: mostra o que a pessoa sente
Uso do processador -> Engana: quem espera o banco usa pouco processador
```

## Barato de verdade

A recusa precisa vir **antes** do trabalho: antes de abrir o banco, antes de ler o corpo do pedido. Se dizer não custa metade de dizer sim, com o dobro de gente o serviço passa o dia só dizendo não.

> [!sim] Responda 503 com `Retry-After`
>
> Assim o cliente sabe que foi lotação e quando vale voltar. E o [retry dele](/conceitos/retry-com-backoff) se comporta.

> [!nao] Recusar as sondas de saúde
>
> Se o serviço lotado diz não ao verificador, ele é dado como morto e reiniciado. As outras cópias herdam a carga, lotam, e começa a [cascata](/conceitos/falha-em-cascata).

> [!atencao] Aumentar a máquina ajuda, mais tarde
>
> A escala automática leva minutos. O descarte age em milésimos e segura a casa até as cópias novas chegarem.
