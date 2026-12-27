> [!definicao]
>
> **Medir o desempenho** é mandar muitos pedidos ao servidor e anotar quantos ele atende e quanto cada um demora. A ferramenta mais usada com o Fastify é o **autocannon**. Difícil não é rodar: é não se enganar com o número.

> [!analogia] A corrida cronometrada
>
> Para saber qual tênis é melhor, corra na **mesma pista**, com o **mesmo vento**, várias vezes com cada um. Uma volta só, um de manhã e outro à noite, não prova nada. E a pista vazia do treino não diz como será no meio da multidão. Medir servidor é igual.

```animacao
corrida-cronometrada-fastify
```

## Uma medição

```ts servidor.ts
import Fastify from 'fastify'

const app = Fastify({
  serializerOpts: process.argv[2] === 'native' ? { objectMechanism: 'native' } : {},
})

const produtos = Array.from({ length: 100 }, (_, i) => ({ id: i, nome: 'Sonho de creme', centavos: 650, custo: 210 }))
const response = {
  200: {
    type: 'array',
    items: {
      type: 'object',
      properties: { id: { type: 'integer' }, nome: { type: 'string' }, centavos: { type: 'integer' } },
    },
  },
}

app.get('/sem-schema', async () => produtos)
app.get('/com-schema', { schema: { response } }, async () => produtos)
app.get('/pesada', async () => {
  let soma = 0
  for (let i = 0; i < 1_500_000_000; i++) soma += i
  return { soma }
})

await app.listen({ port: 3000 })
```

```bash
npx autocannon -c 10 -d 5 http://localhost:3000/com-schema
```

```text
┌─────────┬──────┬──────┬───────┬──────┬─────────┬─────────┬──────┐
│ Stat    │ 2.5% │ 50%  │ 97.5% │ 99%  │ Avg     │ Stdev   │ Max  │
├─────────┼──────┼──────┼───────┼──────┼─────────┼─────────┼──────┤
│ Latency │ 0 ms │ 0 ms │ 0 ms  │ 0 ms │ 0.01 ms │ 0.12 ms │ 9 ms │
└─────────┴──────┴──────┴───────┴──────┴─────────┴─────────┴──────┘
```

O `-c 10` são dez clientes ao mesmo tempo, e o `-d 5`, cinco segundos. Há uma segunda tabela, com os pedidos por segundo. A mais útil é esta, do tempo de cada um:

| Coluna | Quer dizer |
| --- | --- |
| 50% | Metade dos pedidos foi mais rápida que isso |
| 97.5% e 99% | O que sentiram os mais azarados |
| Avg | A média, que esconde os azarados |
| Max | O pior de todos |

Se o p99 é um segundo, um em cada cem espera isso. Numa página que faz dez pedidos, quase um visitante em dez encontra essa lentidão.

## Comparar de verdade

Vale a pena descrever a resposta com um [schema](/conceitos/serializacao-no-fastify)? Este roteiro alterna as rotas e repete, para a sorte não decidir:

```bash
npm install -D autocannon @types/autocannon
```

```ts comparar.ts
import autocannon from 'autocannon'

for (const rodada of [1, 2, 3]) {
  for (const rota of ['/sem-schema', '/com-schema']) {
    const r = await autocannon({ url: `http://localhost:3000${rota}`, connections: 10, duration: 3 })
    console.log(rodada, rota, Math.round(r.requests.average), 'pedidos/s, erros:', r.errors + r.non2xx)
  }
}
```

```bash
node comparar.ts
```

```text
1 /sem-schema 43109 pedidos/s, erros: 0
1 /com-schema 34928 pedidos/s, erros: 0
2 /sem-schema 44763 pedidos/s, erros: 0
2 /com-schema 37264 pedidos/s, erros: 0
3 /sem-schema 43995 pedidos/s, erros: 0
3 /com-schema 38043 pedidos/s, erros: 0
```

E com `objectMechanism: 'native'`, a opção que usa o `JSON.stringify` novo do Node:

```bash
node comparar.ts
```

```text
1 /sem-schema 42181 pedidos/s, erros: 0
1 /com-schema 43109 pedidos/s, erros: 0
2 /sem-schema 43760 pedidos/s, erros: 0
2 /com-schema 45157 pedidos/s, erros: 0
3 /sem-schema 46085 pedidos/s, erros: 0
3 /com-schema 43909 pedidos/s, erros: 0
```

As condições: Node 26.13 num Linux dentro do Windows, cliente e servidor na mesma máquina, cem objetos por resposta e nada mais. No padrão, o schema **custou** velocidade. Com a opção, a diferença ficou do tamanho da variação entre rodadas. E veja a `/sem-schema`: o código dela não mudou, e o número mudou entre uma bateria e outra. Em outra versão do Node ou com outros dados, o resultado pode virar. Por isso se mede **o seu** caso.

O schema continua valendo a pena nos dois: é ele que impede o campo `custo` de sair.

> [!nao] Números de propaganda
>
> O Fastify publica medições em que responde um texto mínimo, sem banco. Elas comparam a parte do framework, em condições iguais. O seu pedido passa quase todo o tempo no banco. Trocar de framework raramente muda o que o usuário sente.

## A conta que trava todos

O Node atende os pedidos em **uma linha só**, o [event loop](/conceitos/event-loop). A rota `/pesada` faz uma conta longa. Peça as duas juntas:

```bash
curl -s -o /dev/null http://localhost:3000/pesada &
sleep 0.1
curl -s -o /dev/null -w 'a rota leve levou %{time_total}s\n' http://localhost:3000/sem-schema
```

```text
a rota leve levou 0.836030s
```

Sozinha, ela leva alguns milissegundos. Uma conta assim vai para uma [worker thread](/conceitos/worker-threads) ou para uma [fila](/conceitos/filas-no-node).

## Onde procurar, nesta ordem

1. **Banco**: consulta sem índice, ou uma consulta por item da lista.
2. **Chamadas a outros sistemas**, uma depois da outra, quando podiam ir juntas com `Promise.all`.
3. **Resposta enorme**: pagine e devolva só o que a tela usa.
4. **Conta pesada** no event loop.
5. **Pool pequeno demais**: pedidos esperando [conexão](/conceitos/tamanho-do-pool).
6. O framework, por último.

Para ver em que função o tempo foi gasto, ligue com `node --cpu-prof servidor.ts`, mande carga e abra o arquivo gerado na aba *Performance* do navegador.

> [!sim] Meça como em produção
>
> Ligue o log que você usa de verdade, com o mesmo Node e um banco com muitos dados. Uma tabela de dez linhas responde bem até sem índice.

> [!atencao] Não tenho número, e agora?
>
> Antes do teste de carga, olhe o `responseTime` que o Fastify já escreve no [log](/conceitos/logs-no-fastify). As rotas lentas de verdade estão ali, com usuários de verdade.
