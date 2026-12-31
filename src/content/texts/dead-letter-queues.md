> [!definicao]
>
> ***Dead Letter Queue*** (DLQ), a **fila de cartas mortas**, é para onde vai a mensagem que falhou muitas vezes. Ela sai do caminho das outras e fica guardada, para uma pessoa entender e devolver.

> [!analogia] O correio
>
> Uma carta com endereço ilegível. O carteiro não fica parado na esquina para sempre, com a mochila cheia, tentando ler. Também não joga a carta no lixo. Ele a leva para o **setor de cartas não entregues**, com um carimbo do motivo, e segue a rota.

```animacao
carta-sem-endereco-arq
```

## A mensagem venenosa

Três marmitas na fila, e a do meio veio com o CEP vazio:

```js veneno.mjs
const entrega = (m) => { if (!m.cep) throw new Error("CEP vazio"); return `entregue ${m.id}`; };
const novas = () => [{ id: 1, cep: "01000" }, { id: 2, cep: "" }, { id: 3, cep: "02000" }];

// sem canto para os estragados: tenta a mesma até conseguir
let fila = novas(), passos = 0;
while (fila.length && passos < 1000) { passos++; try { entrega(fila[0]); fila.shift(); } catch { /* fica na frente da fila */ } }
console.log(`sem DLQ: ${passos} tentativas, e ainda esperam: ${fila.map((m) => m.id)}`);

// com DLQ: três chances, depois vai para o canto
fila = novas(); const mortas = []; const feitas = [];
while (fila.length) {
  const m = fila.shift();
  try { feitas.push(entrega(m)); }
  catch (e) {
    m.tentativas = (m.tentativas ?? 0) + 1;
    if (m.tentativas < 3) fila.push(m); else mortas.push({ ...m, motivo: e.message });
  }
}
console.log("com DLQ:", feitas.join(", "));
console.log("no canto:", mortas);
```

O resultado:

```text saída
sem DLQ: 1000 tentativas, e ainda esperam: 2,3
com DLQ: entregue 1, entregue 3
no canto: [ { id: 2, cep: '', tentativas: 3, motivo: 'CEP vazio' } ]
```

No primeiro caso, a marmita 3 estava **perfeita** e nunca saiu. Uma mensagem ruim parou o negócio.

## Quantas chances antes?

```ramos
Que erro foi?
Passageiro, como banco fora por 1 min -> Tente de novo, com espera crescente
Permanente, como campo faltando -> Direto para o canto: repetir não muda nada
Não sei qual é -> Umas 5 tentativas, e canto
```

E se **todas** as mensagens falharem? Então o problema é seu, e não delas: o banco caiu. Mandar 50 mil para o canto só aumenta o trabalho. Pare de ler a fila e espere, como um [circuit breaker](/conceitos/circuit-breaker) faria.

## A etiqueta

| Guarde junto | Para responder |
| --- | --- |
| A mensagem original, inteira | O que era? |
| O erro | Por que falhou? |
| Quando e quantas vezes | Desde quando? |
| A versão do programa | Foi depois de um deploy? |
| De que fila veio | Para onde devolver? |

## A volta

**O caminho de uma carta morta**

```fluxo
Um alarme avisa: chegou alguém no canto
Uma pessoa lê o motivo
Corrige o programa ou o dado
Devolve à fila original, poucas por vez
Confere que o canto esvaziou
```

A devolução vira **segunda entrega**. Se metade do trabalho já tinha sido feita antes do erro, ela seria feita de novo. Quem recebe precisa saber descartar repetidas: é o [Inbox Pattern](/conceitos/inbox-pattern).

> [!sim] O alarme é a chegada, e não o tamanho
>
> Uma única mensagem no canto pode ser um cliente sem almoço. Avise na primeira.

> [!nao] Canto sem dono
>
> Muitas equipes descobrem a DLQ meses depois, com 200 mil mensagens vencidas. Sem alarme e sem responsável, ela é uma lixeira com nome bonito.

> [!atencao] Cuidado com a ordem
>
> Se a mensagem 2 vai para o canto e a 3 passa, elas trocaram de ordem. Para "criou o pedido" e "cancelou o pedido", isso importa: separe por cliente, e segure só as dele. Os detalhes estão em [Dead letter queue](/conceitos/dead-letter-queue).
