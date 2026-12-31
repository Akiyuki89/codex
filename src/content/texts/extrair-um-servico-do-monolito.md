> [!definicao]
>
> **Extrair um serviço** é pegar um módulo que já tem porta própria e colocá-lo em outro programa, com o próprio banco e o próprio deploy.

> [!analogia] O filho que vai morar sozinho
>
> Ele já tem quarto, roupa lavada por ele e as próprias contas. Mudar é **trocar o endereço**. Quem sai sem saber lavar um prato liga para a mãe três vezes por dia. E, depois da mudança, pedir o sal deixa de ser esticar o braço: é uma viagem.

```animacao
morar-sozinho-arq
```

## A viagem até o sal

```js viagem.mjs
import http from "node:http";
const calcula = (km) => 5 + km * 1.5;
const s = http.createServer((q, r) => r.end(String(calcula(8))));
await new Promise((ok) => s.listen(0, "127.0.0.1", ok));
const url = `http://127.0.0.1:${s.address().port}`;

async function mede(vezes, f) { const t = performance.now(); for (let i = 0; i < vezes; i++) await f(); return (performance.now() - t) / vezes; }
await mede(500, async () => (await fetch(url)).text()); // aquecimento
const funcao = await mede(100_000, () => calcula(8));
const rede = await mede(1000, async () => (await fetch(url)).text());
console.log("função no mesmo programa: menos de um milésimo de ms?", funcao < 0.001);
console.log("pela rede, na mesma máquina: mais de 100 vezes mais lento?", rede / funcao > 100);
s.closeAllConnections(); s.close();
```

O resultado:

```text saída
função no mesmo programa: menos de um milésimo de ms? true
pela rede, na mesma máquina: mais de 100 vezes mais lento? true
```

E isso sem sair da máquina. Entre servidores, some meio milissegundo ou mais por ida e volta. Um laço que chama o frete 200 vezes, inofensivo hoje, vira um décimo de segundo amanhã. Antes de extrair, troque por **uma** chamada que leva a lista toda.

## O caminho

**Sete passos, cada um publicado sozinho**

```fluxo
O módulo tem uma porta só
As tabelas dele são só dele
O programa novo nasce, com deploy, painel e alarme
Os dados são copiados e ficam em dia
Uma parte das chamadas vai pela rede
Todas vão, e o novo vira o dono dos dados
O código e as tabelas velhas são apagados
```

Entre dois passos podem passar dias. A loja está aberta em todos.

## O que se perde no caminho

| Antes, de graça | Agora |
| --- | --- |
| Uma transação para tudo | [Outbox](/conceitos/outbox-pattern) e [sagas](/conceitos/sagas) |
| Juntar tabelas com `JOIN` | Pedir ao serviço, ou guardar uma cópia |
| A função sempre responde | [Prazo, repetição, plano B](/conceitos/juntar-as-protecoes) |
| Um log só | [Rastro entre serviços](/conceitos/logs-metricas-e-traces) |
| Mudar os dois lados juntos | Combinar versões |

A tabela é o **preço**. Se o módulo não ganha algo à altura, deixe-o onde está.

## O laço da chave estrangeira

O pedido aponta para a tabela `frete_regiao`, que vai embora. Não dá para ter essa ligação entre dois bancos:

```ramos
O que fazer com a ligação?
Preciso do valor daquele dia -> Copie para o pedido: frete_cobrado = 17
Preciso só do nome -> Guarde o código e pergunte ao serviço
Uso em relatório -> Uma cópia de leitura, atualizada por recados
```

O primeiro galho é quase sempre uma melhora: o preço cobrado em março **não deve** mudar quando a tabela muda em junho.

> [!sim] Extraia primeiro algo que só lê
>
> Um serviço que calcula, sem gravar, testa todo o caminho (deploy, rede, alarmes) sem arriscar dado nenhum.

> [!nao] Dois serviços no mesmo banco
>
> Parece um atalho, e é o pior dos dois mundos: a rede no meio **e** as tabelas amarradas. Quem muda uma coluna quebra o outro.

> [!atencao] Se os dois sempre sobem juntos
>
> Você não tem dois serviços; tem um, partido ao meio. Junte de volta sem vergonha.
