> [!definicao]
>
> No ***Blue/Green***, há dois ambientes completos. O **azul** está no ar. A versão nova sobe no **verde**, que ninguém usa, e é testada lá. Quando está boa, a entrada passa a apontar para o verde.

> [!analogia] Dois palcos
>
> No festival, enquanto uma banda toca no palco azul, a equipe monta o **palco verde** com calma e passa o som. Acabou o show, acendem-se as luzes do outro, e o público só vira o pescoço. Se o som do verde falhar, o azul ainda está montado.

```animacao
dois-palcos-arq
```

## A chave

```js chave.mjs
import http from "node:http";
const sobe = (nome, saudavel = true) => new Promise((ok) => { const s = http.createServer((q, r) => { if (q.url === "/pronto") { r.statusCode = saudavel ? 200 : 503; return r.end(); } r.end(nome); }); s.listen(0, "127.0.0.1", () => ok({ nome, url: `http://127.0.0.1:${s.address().port}`, fecha: () => { s.closeAllConnections(); s.close(); } })); });

const azul = await sobe("azul v1"), quebrado = await sobe("verde v2 com defeito", false), verde = await sobe("verde v3");
let noAr = azul;                                             // a chave
const pessoa = async () => (await fetch(noAr.url)).text();

async function vira(para) {
  const { status } = await fetch(para.url + "/pronto");      // só vira se estiver bom
  if (status !== 200) return console.log(`não virei: ${para.nome} respondeu ${status}`);
  const antes = noAr; noAr = para; console.log(`virei de ${antes.nome} para ${para.nome}`);
}
console.log("a pessoa vê:", await pessoa());
await vira(quebrado); console.log("a pessoa vê:", await pessoa());
await vira(verde);    console.log("a pessoa vê:", await pessoa());
await vira(azul);     console.log("a pessoa vê:", await pessoa());
[azul, quebrado, verde].forEach((s) => s.fecha());
```

O resultado:

```text saída
a pessoa vê: azul v1
não virei: verde v2 com defeito respondeu 503
a pessoa vê: azul v1
virei de azul v1 para verde v3
a pessoa vê: verde v3
virei de verde v3 para azul v1
a pessoa vê: azul v1
```

A versão com defeito nunca chegou a ninguém. E a volta para o azul levou o tempo de um clique, porque ele **continuava ligado**.

## O roteiro

**Um lançamento azul e verde**

```fluxo
Suba a versão nova no verde
Teste o verde por um endereço que só a equipe conhece
Aqueça: abra as páginas mais pesadas
Vire a chave
Olhe os painéis por meia hora, com o azul ligado
Tudo bem? O azul vira a reserva do próximo
```

## O banco no meio

Os dois ambientes usam o **mesmo** banco. Então as duas versões precisam funcionar com o mesmo formato, e a mudança entra em etapas, com [expandir e contrair](/conceitos/expandir-e-contrair).

Um banco para cada cor parece resolver, e cria outro problema: os pedidos feitos no verde não existem no azul. Voltar significa **perdê-los**.

## O que a chave não vira na hora

| Coisa | O que acontece | Cuidado |
| --- | --- | --- |
| Pedidos em andamento | Ainda estão no azul | Espere terminarem |
| DNS | Alguns veem o antigo por horas | Troque no balanceador, e não no DNS |
| Conexões longas (chat) | Seguem presas ao azul | Feche aos poucos |
| Tarefas agendadas | Rodam nos **dois** | Só a cor do ar pode rodar |

A última linha é uma armadilha: duas cores ligadas, e a cobrança mensal sai duas vezes.

## É para mim?

```ramos
Azul e verde ou canário?
Quero volta imediata, e posso pagar o dobro por um tempo -> Azul e verde
Quero que o defeito atinja só 1% -> Canário
Não posso ter duas versões atendendo juntas -> Azul e verde
Tenho pouco movimento -> Azul e verde: 1% de quase nada não mostra nada
```

> [!sim] Vire em horário calmo, com gente
>
> Terça às 10h costuma ser melhor que sábado à meia-noite: a equipe está acordada e quem pode ajudar também.

> [!nao] Desligar o azul no mesmo minuto
>
> Foi-se a volta rápida. Mantenha ligado até passar o horário de maior movimento.

> [!atencao] Todos de uma vez
>
> Se o defeito escapar dos testes, **100%** das pessoas o encontram juntas. Se isso assusta, use a chave aos poucos: vira [canário](/conceitos/canary-deployments).
