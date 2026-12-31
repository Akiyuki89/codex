> [!definicao]
>
> ***Bulkhead*** é a parede que divide o porão de um navio em compartimentos. Em software, é **separar os recursos** (conexões, threads, filas) por destino ou por cliente, para que o esgotamento de um não alcance os outros.

> [!analogia] O porão do navio
>
> Um navio de porão único fura e afunda inteiro. Com o porão dividido em **oito salas fechadas**, a água enche uma. O navio fica torto, os marinheiros reclamam, e todos chegam ao porto.

```animacao
porao-do-navio-arq
```

## Com e sem parede

O mesmo site da [falha em cascata](/conceitos/falha-em-cascata): 10 vagas, e as avaliações travadas em 5 segundos. Agora, avaliações só pode ocupar **2** delas:

```js paredes.mjs
function simula(limiteAvaliacoes) {
  const vagas = []; // { fim, tipo }
  const conta = { "página comum": [0, 0], "com avaliações": [0, 0] };
  for (let n = 0; n < 1000; n++) {
    const agora = n * 10, tipo = n % 5 === 0 ? "com avaliações" : "página comum";
    for (let i = vagas.length; i--; ) if (vagas[i].fim <= agora) vagas.splice(i, 1);
    const minhas = vagas.filter((v) => v.tipo === "com avaliações").length;
    const cheio = vagas.length >= 10 || (tipo === "com avaliações" && minhas >= limiteAvaliacoes);
    conta[tipo][cheio ? 1 : 0]++;
    if (!cheio) vagas.push({ tipo, fim: agora + (tipo === "com avaliações" ? 5020 : 20) });
  }
  for (const [t, [ok, nao]] of Object.entries(conta)) console.log(`  ${t.padEnd(15)} ${String(ok).padStart(3)} atendidas, ${nao} recusadas`);
}
console.log("sem parede:"); simula(10);
console.log("avaliações com no máximo 2 vagas:"); simula(2);
```

O resultado:

```text saída
sem parede:
  página comum     74 atendidas, 726 recusadas
  com avaliações   20 atendidas, 180 recusadas
avaliações com no máximo 2 vagas:
  página comum    800 atendidas, 0 recusadas
  com avaliações    4 atendidas, 196 recusadas
```

As avaliações continuam péssimas. A diferença é que **todas** as páginas comuns foram atendidas.

## No código de verdade

Um contador de vagas por destino já é um compartimento:

```js vagas.mjs
export function compartimento(nome, vagas) {
  let ocupadas = 0;
  return async (acao) => {
    if (ocupadas >= vagas) throw new Error(`${nome}: sem vaga`);
    ocupadas++;
    try { return await acao(); } finally { ocupadas--; }
  };
}

const avaliacoes = compartimento("avaliações", 2);
const lenta = () => new Promise((r) => setTimeout(() => r("5 estrelas"), 200));
const r = await Promise.allSettled([1, 2, 3, 4].map(() => avaliacoes(lenta)));
console.log(r.map((x) => x.value ?? x.reason.message).join(" | "));
```

O resultado:

```text saída
5 estrelas | 5 estrelas | avaliações: sem vaga | avaliações: sem vaga
```

## O que dá para separar

| Recurso | Compartimentos |
| --- | --- |
| Conexões com o banco | Um grupo para o site, outro para relatórios |
| Filas | Uma para clientes grandes, outra para o resto |
| Servidores | Um conjunto para a API pública, outro para o painel |
| Contas de nuvem | Teste separado de produção |
| Regiões ou *células* | Cada grupo de clientes em uma cópia completa |

A última linha é a ideia levada ao fim: em vez de um sistema para um milhão de pessoas, **dez sistemas iguais** com cem mil cada. Um defeito alcança um décimo.

## Quantas vagas?

**A conta por compartimento**

```fluxo
Meça quantas chamadas por segundo vão para aquele destino
Multiplique pelo tempo de cada uma, em segundos
Dobre, para aguentar um pico
Confira: a soma dos compartimentos cabe na máquina?
```

Avaliações: 20 por segundo × 0,02 s = 0,4 vaga. Duas sobram.

> [!sim] Comece pelo relatório
>
> Relatório pesado e venda no mesmo grupo de conexões é o vazamento mais comum. Separe os dois e ganhe a semana.

> [!nao] Parede para cada coisinha
>
> Trinta compartimentos de uma vaga deixam a casa cheia de salas vazias e pedidos recusados. Separe o que é **lento**, **arriscado** ou **importante demais**.

> [!atencao] Junte com o prazo
>
> A parede limita quantos ficam presos. O [prazo](/conceitos/timeout-na-arquitetura) limita por quanto tempo. Um sem o outro resolve metade.
