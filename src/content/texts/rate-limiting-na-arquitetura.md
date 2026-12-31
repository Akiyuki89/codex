> [!definicao]
>
> ***Rate limiting*** é combinar quantos pedidos cada cliente pode fazer em um intervalo. Passou, recebe um "espere um pouco", o código **429**.

> [!analogia] A amostra grátis do mercado
>
> Tem queijo para todo mundo, **um palito por pessoa**. Sem a regra, o primeiro da fila come a bandeja inteira, e quem veio atrás fica olhando. A moça não está brava com ninguém: ela só quer que o queijo dure até as seis.

```animacao
amostra-gratis-arq
```

## Para que serve

| Situação | Sem limite |
| --- | --- |
| Um cliente com defeito em um laço | Derruba a API para todos |
| Alguém testando senhas em série | Tem tentativas à vontade |
| Uma integração que baixa tudo às 9h | A manhã inteira lenta |
| Um serviço pago por chamada | Uma surpresa na fatura |

## O balde de fichas

É o jeito mais usado. Cada cliente tem um balde. Entra uma ficha a cada tanto; cada pedido gasta uma; balde vazio, espera.

```js balde.mjs
export class Balde {
  constructor({ tamanho, porSegundo, agora }) { Object.assign(this, { tamanho, porSegundo, fichas: tamanho, visto: agora }); }
  pede(agora) {
    this.fichas = Math.min(this.tamanho, this.fichas + ((agora - this.visto) / 1000) * this.porSegundo);
    this.visto = agora;
    if (this.fichas >= 1) { this.fichas -= 1; return { status: 200 }; }
    return { status: 429, retryAfter: Math.ceil((1 - this.fichas) / this.porSegundo) };
  }
}

const b = new Balde({ tamanho: 5, porSegundo: 1, agora: 0 });
const linha = (quando, vezes) => console.log(quando.padEnd(22), Array.from({ length: vezes }, () => b.pede(parseFloat(quando) * 1000).status).join(" "));
linha("0 s: 7 de uma vez", 7);
linha("2 s: mais 3", 3);
linha("10 s: 6 de uma vez", 6);
console.log(b.pede(10_000));
```

O resultado:

```text saída
0 s: 7 de uma vez      200 200 200 200 200 429 429
2 s: mais 3            200 200 429
10 s: 6 de uma vez     200 200 200 200 200 429
{ status: 429, retryAfter: 1 }
```

Dois números, dois sentidos. O **tamanho** do balde é o pico que você aceita: abrir uma página dispara vários pedidos juntos, e isso é normal. A **velocidade** é a média que você aguenta.

## A pegadinha da janela fixa

Contar "100 por minuto" e zerar na virada parece igual. Não é:

```js virada.mjs
const conta = {};
const janelaFixa = (seg) => { const min = Math.floor(seg / 60); conta[min] = (conta[min] ?? 0) + 1; return conta[min] <= 100; };
let passou = 0;
for (let i = 0; i < 100; i++) if (janelaFixa(59)) passou++;  // último segundo do minuto
for (let i = 0; i < 100; i++) if (janelaFixa(60)) passou++;  // primeiro segundo do próximo
console.log(`limite de 100 por minuto, e passaram ${passou} em 2 segundos`);
```

O resultado:

```text saída
limite de 100 por minuto, e passaram 200 em 2 segundos
```

O balde não tem virada, e por isso não tem esse buraco.

## Onde colocar

```ramos
Quem conta os pedidos?
O gateway, na entrada -> O melhor começo: barra antes de gastar o seu servidor
O próprio serviço -> Para regras do negócio, como 3 cupons por dia
Várias cópias do serviço -> A conta precisa ficar em um lugar só, como o Redis
```

O último galho é o esquecimento comum: com dez cópias contando cada uma por si, o limite de 100 vira **1.000**.

> [!sim] Diga a regra antes
>
> Mande em toda resposta quantos pedidos restam. Cliente que sabe do limite se organiza sozinho.

> [!nao] Limitar só pelo endereço IP
>
> Uma faculdade inteira sai pela mesma internet. Use a conta ou a chave, e deixe o IP para quem ainda não se identificou.

> [!atencao] Limite ou descarte?
>
> Aqui, a regra é **por cliente** e vale todo dia. Quando o problema é o total, mesmo com todos comportados, é caso de [load shedding](/conceitos/load-shedding).
