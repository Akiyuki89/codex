> [!definicao]
>
> Ao ligar, o Fastify carrega os plugins **em fila**, na ordem dos `register`, e espera cada um terminar. Só quando a árvore toda está pronta é que ele abre a porta. Quem cuida dessa fila é uma biblioteca interna chamada **avvio**.

> [!analogia] O palco antes do show
>
> Primeiro montam a estrutura, depois a luz, depois o som. O técnico de som não pendura caixas numa estrutura que ainda não existe. Enquanto isso, o público espera do lado de fora. Só com tudo **montado e testado** os portões abrem. Melhor atrasar dez minutos do que começar no escuro.

```animacao
palco-antes-do-show-fastify
```

## A fila

```ts ordem.ts
import Fastify from 'fastify'

const app = Fastify()

app.register(async function banco() {
  console.log('banco')
})

app.register(async function loja(app) {
  console.log('loja começou')
  app.register(async function produtos() {
    console.log('  produtos')
  })
  console.log('loja terminou a sua função')
})

app.register(async function painel() {
  console.log('painel')
})

console.log('fim do arquivo')
await app.ready()
console.log('tudo pronto')
```

```bash
node ordem.ts
```

```text
fim do arquivo
banco
loja começou
loja terminou a sua função
  produtos
painel
tudo pronto
```

Três coisas para notar:

1. **“fim do arquivo” vem primeiro.** O `register` só põe na fila.
2. **`produtos` roda antes de `painel`.** Os filhos de um plugin terminam antes de o próximo irmão começar.
3. **`produtos` roda depois de `loja` acabar a própria função.** Ele também foi só agendado.

## await no register: precisa?

Quase nunca. Sem `await`, a fila já garante a ordem **entre plugins**. Você precisa dele quando a **linha seguinte do mesmo arquivo** usa o que o plugin trouxe:

```ts agora.ts
import Fastify from 'fastify'
import fp from 'fastify-plugin'

const app = Fastify()
const precos = fp(async (app) => { app.decorate('preco', 650) })

app.register(precos)
console.log('sem esperar:', app.hasDecorator('preco'))

await app.after()
console.log('depois do after:', app.hasDecorator('preco'))
```

```bash
node agora.ts
```

```text
sem esperar: false
depois do after: true
```

O `await app.after()` carrega o que está na fila até ali. O `await app.register(…)` faz o mesmo para um plugin só.

| Chamada | Espera |
| --- | --- |
| `await app.register(p)` | Este plugin, e o que estava na fila antes dele |
| `await app.after()` | Tudo o que foi registrado até aqui |
| `await app.ready()` | A árvore inteira, e fecha a montagem |
| `await app.listen(…)` | O `ready`, e então abre a porta |

## Depois de pronto, não mexe

```ts tarde.ts
import Fastify from 'fastify'

const app = Fastify()
await app.ready()

try {
  app.get('/atrasada', async () => 'oi')
} catch (erro) {
  console.log((erro as Error).message)
}
```

```bash
node tarde.ts
```

```text
Root plugin has already booted
```

O Fastify prepara tudo na partida: monta a árvore de rotas e gera as funções dos schemas. Uma rota que chegasse depois ficaria sem esse preparo.

## Uma sequência que funciona

**Do geral ao particular**

```fluxo
Plugins prontos: segurança, cookies, documentação
Os seus plugins de todos: configuração, banco, login
Hooks e decorators da casa toda
As rotas
```

Parece com a ordem de uma casa: fundação, encanamento, móveis. O [autoload](/conceitos/autoload-no-fastify) segue essa ideia com duas pastas.

## Quando a partida falha

Se um plugin lança um erro, o `ready` e o `listen` falham, e o servidor **não abre**. É o que se quer: sem banco, melhor nem atender. Um plugin que **trava** também é pego:

```ts travado.ts
import Fastify from 'fastify'

const app = Fastify({ pluginTimeout: 300 })

app.register(async function bancoForaDoAr() {
  await new Promise(() => {})
})

try {
  await app.ready()
} catch (erro) {
  console.log((erro as Error).message)
}
```

```bash
node travado.ts
```

```text
fastify-plugin: Plugin did not start in time: 'bancoForaDoAr'. You may have forgotten to call 'done' function or to resolve a Promise
```

O prazo padrão é de 10 segundos. Um banco que demora a acordar pode precisar de mais, com a opção `pluginTimeout`.

> [!nao] O done esquecido
>
> A mesma mensagem aparece quando um plugin no estilo antigo não chama `done()`. Se o seu plugin “demorou” sem fazer nada demorado, procure por isso.

> [!atencao] Ver a árvore
>
> `console.log(app.printPlugins())`, depois do `ready`, desenha a árvore de plugins com o tempo de cada um. É o melhor mapa para descobrir quem atrasa a partida.
