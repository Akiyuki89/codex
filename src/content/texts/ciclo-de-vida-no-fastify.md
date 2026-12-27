> [!definicao]
>
> O **ciclo de vida** é a **sequência de etapas** por que cada pedido passa: achar a rota, ler o corpo, conferir, rodar a sua função, montar a resposta e enviar. Entre uma etapa e outra há um ponto de entrada para o seu código, o **hook**.

> [!analogia] O lava-rápido
>
> O carro entra na esteira e passa por estações: água, sabão, escova, enxágue, secagem. Sempre **na mesma ordem**. Ninguém seca antes de enxaguar. Se a antena está quebrada, o funcionário tira o carro **logo na entrada**, sem gastar água. Quem conhece a ordem sabe em que estação pedir a cera.

```animacao
lava-rapido-fastify
```

## As etapas

**Do pedido à resposta**

```fluxo
A rota é encontrada
onRequest: o pedido acabou de chegar
preParsing: antes de ler o corpo
O corpo é lido e convertido
preValidation: antes da conferência
O schema confere os dados
preHandler: tudo certo, falta só a sua função
A sua função roda
preSerialization: antes de virar JSON
A resposta vira texto
onSend: última chance de mexer
A resposta é enviada
onResponse: já foi, hora de anotar
```

Os nomes em inglês são os [hooks](/conceitos/hooks-do-fastify). As outras linhas são trabalho do Fastify.

## Ver passar

```ts servidor.ts
import Fastify from 'fastify'

const app = Fastify()

app.addHook('onRequest', async (request) => {
  console.log('onRequest      corpo:', request.body)
})
app.addHook('preParsing', async () => { console.log('preParsing') })
app.addHook('preValidation', async (request) => {
  console.log('preValidation  corpo:', request.body)
})
app.addHook('preHandler', async (request) => {
  console.log('preHandler     corpo:', request.body)
})
app.addHook('preSerialization', async (request, reply, dados) => {
  console.log('preSerialization    :', dados)
  return dados
})
app.addHook('onSend', async (request, reply, texto) => {
  console.log('onSend              :', texto)
  return texto
})
app.addHook('onResponse', async (request, reply) => {
  console.log('onResponse    status:', reply.statusCode)
})

app.post('/encomendas', {
  schema: {
    body: { type: 'object', properties: { quantidade: { type: 'integer' } } },
  },
}, async () => {
  console.log('--- a sua função ---')
  return { ok: true }
})

await app.inject({
  method: 'POST',
  url: '/encomendas',
  payload: { quantidade: '3' },
})
```

```bash
node servidor.ts
```

```text
onRequest      corpo: undefined
preParsing
preValidation  corpo: { quantidade: '3' }
preHandler     corpo: { quantidade: 3 }
--- a sua função ---
preSerialization    : { ok: true }
onSend              : {"ok":true}
onResponse    status: 200
```

Acompanhe o corpo. No `onRequest`, ele **ainda não existe**. No `preValidation`, chegou como veio, com o texto `'3'`. No `preHandler`, já passou pela conferência e virou o número `3`.

## O que dá para fazer em cada ponto

| Você quer | Entre em |
| --- | --- |
| Barrar quem não se identificou | `onRequest`, antes de gastar com o corpo |
| Descompactar ou medir o que chega | `preParsing` |
| Completar o corpo antes da conferência | `preValidation` |
| Conferir algo que depende dos dados prontos | `preHandler` |
| Embrulhar todas as respostas | `preSerialization` |
| Trocar o texto final ou um cabeçalho | `onSend` |
| Contar, medir, avisar | `onResponse` |

## Quando algo falha

Um erro em qualquer etapa **pula** as que faltam e vai para o [tratador de erros](/conceitos/formato-de-erro-no-fastify). Com um corpo fora do formato, a parte do meio some:

```bash
sed "s/quantidade: '3'/quantidade: 'tres'/" servidor.ts > falha.ts
node falha.ts
```

```text
onRequest      corpo: undefined
preParsing
preValidation  corpo: { quantidade: 'tres' }
onSend              : {"statusCode":400,"code":"FST_ERR_VALIDATION","error":"Bad Request","message":"body/quantidade must be integer"}
onResponse    status: 400
```

Nem o `preHandler` nem a sua função rodaram. O `onSend` e o `onResponse` rodaram, porque **houve** uma resposta: a de erro.

O mesmo vale para quem responde mais cedo. Se um hook envia a resposta, a esteira salta para a parte final.

> [!nao] Ler o corpo cedo demais
>
> Um hook de login no `onRequest` que procura o usuário em `request.body` encontra `undefined`. Se a informação vem do corpo, use o `preHandler`. Melhor ainda: mande a identificação em um cabeçalho.

> [!atencao] A rota já é conhecida
>
> O endereço é resolvido **antes** do primeiro hook. Por isso, no `onRequest`, já dá para ler `request.routeOptions.url` e `request.params`. Os parâmetros ainda são texto, porque a conferência vem depois.
