> [!definicao]
>
> Um serviço pode **cair**, ficar **lento**, responder **errado** ou responder **às vezes**. Cada jeito pede um remédio, e usar o remédio trocado piora a doença.

> [!analogia] O amigo que ia trazer o bolo
>
> Se ele liga e diz "não vou", você compra outro. Se ele **não atende**, você espera, e a festa atrasa. Se ele diz "estou chegando" há duas horas, é pior ainda. E se chega com um bolo de **sal**, você só descobre na primeira garfada.

```animacao
amigo-do-bolo-arq
```

## Quatro serviços, quatro jeitos

```js jeitos.mjs
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const frete = {
  caido: async () => { throw new Error("conexão recusada"); },
  lento: async () => { await espera(900); return 12; },
  errado: async () => -1,
  asVezes: async (n) => { if (n % 3 === 0) throw new Error("erro 503"); return 12; },
};

for (const [nome, chama] of Object.entries(frete)) {
  const inicio = performance.now();
  const r = await chama(3).catch((e) => e.message);
  const ms = Math.round((performance.now() - inicio) / 100) * 100;
  console.log(`${nome.padEnd(8)} ${String(r).padEnd(18)} soube em ~${ms} ms`);
}
```

O resultado:

```text saída
caido    conexão recusada   soube em ~0 ms
lento    12                 soube em ~900 ms
errado   -1                 soube em ~0 ms
asVezes  erro 503           soube em ~0 ms
```

O caído avisou na hora. O lento ocupou quem chamou por quase um segundo. O errado respondeu rápido, com um frete de **menos um real**, e nenhum alarme tocou.

## O remédio de cada um

| Jeito | Como aparece | Remédio |
| --- | --- | --- |
| Caído | Erro imediato | Plano B, outra cópia |
| Lento | Tela girando | [Prazo](/conceitos/timeout-na-arquitetura) |
| Às vezes | Um erro a cada tantos | [Tentar de novo](/conceitos/retry-com-backoff) |
| Sempre | Todo pedido falha | [Parar de insistir](/conceitos/circuit-breaker) |
| Errado | Número estranho | Conferir a resposta antes de usar |

## Passa sozinho ou não passa?

```ramos
O erro vai sumir se eu esperar?
503, conexão cortada, troca de servidor -> Transitória: tente de novo daqui a pouco
400, campo faltando, CPF inválido -> Permanente: repetir dá o mesmo erro
401, senha vencida -> Permanente até alguém trocar a senha
Não chegou resposta nenhuma -> Não se sabe: leia abaixo
```

## O pior caso: não saber

O site mandou cobrar R$ 32 e a resposta não veio. Três histórias cabem aí:

**Onde o pedido pode ter se perdido**

```fluxo
O pedido não chegou ao banco: nada foi cobrado
O banco cobrou e travou antes de responder
O banco cobrou, respondeu, e a resposta se perdeu na volta
```

De fora, as três são **iguais**. Se você repetir, pode cobrar duas vezes. Se não repetir, pode não cobrar nenhuma. A saída é dar um número a cada cobrança, para que repetir seja seguro: é a [idempotência](/conceitos/idempotencia).

> [!nao] Tratar "sem resposta" como "não aconteceu"
>
> Esse engano é a origem clássica da cobrança dupla.

> [!sim] Desconfie do que chega
>
> Frete negativo, preço zero, lista vazia onde sempre há itens: confira a resposta na entrada e trate o absurdo como falha.

> [!atencao] Falha cinza
>
> O serviço responde "estou bem" ao monitor e atende mal as pessoas. Meça pelo lado de quem usa, e não só perguntando ao serviço se ele está vivo.
