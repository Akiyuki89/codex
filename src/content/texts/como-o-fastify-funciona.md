> [!definicao]
>
> Por dentro, o Fastify é um conjunto de **bibliotecas pequenas**, cada uma com um trabalho, ligadas por um código fino. A ideia que une todas: **trabalhar antes**. O que puder ser decidido na partida não será decidido de novo a cada pedido.

> [!analogia] O relógio transparente
>
> Num relógio de fundo de vidro, você vê as engrenagens. A maior gira devagar, a menor gira depressa, e nenhuma sabe que horas são. O **conjunto** sabe. Quem monta o relógio passa dias ajustando. Depois, ele só gira. O Fastify também tem um tempo de montar e um tempo de girar.

```animacao
relogio-transparente-fastify
```

## As engrenagens

| Biblioteca | Trabalho |
| --- | --- |
| `avvio` | Carrega os plugins na ordem e espera cada um |
| `find-my-way` | Acha a rota a partir do endereço |
| `ajv` | Confere o que entra |
| `fast-json-stringify` | Monta o JSON que sai |
| `pino` | Escreve o diário |
| `light-my-request` | Faz o `inject` dos testes |

Você quase nunca as chama direto. Mas os nomes aparecem em mensagens de erro: `AVV_ERR…` vem do `avvio`, e `strict mode: unknown keyword` vem do `ajv`.

## O tempo de montar

**O que acontece entre o Fastify() e o listen**

```fluxo
Os plugins entram numa fila
Cada um roda e ganha o seu contexto
Cada rota entra na árvore
Cada schema vira uma função
Os hooks de cada rota viram uma lista pronta
Rodam os onReady e a porta abre
```

Por isso um erro no schema aparece **na partida**, e não na primeira visita. E por isso não se cria rota com o servidor já no ar: a montagem acabou.

## A árvore de rotas

Muitos roteadores guardam uma lista e testam rota por rota até uma servir. O `find-my-way` junta os começos iguais numa **árvore**. Dá para vê-la:

```ts arvore.ts
import Fastify from 'fastify'

const app = Fastify({ exposeHeadRoutes: false })
const rota = async () => 'ok'
app.get('/produtos', rota)
app.get('/produtos/:id', rota)
app.get('/pedidos/:id', rota)
app.get('/pedidos/:id/recibo', rota)

await app.ready()
console.log(app.printRoutes())
```

```bash
node arvore.ts
```

```text
└── /
    └── p
        ├── rodutos (GET)
        │   └── /
        │       └── :id (GET)
        └── edidos/
            └── :id (GET)
                └── /recibo (GET)
```

Para `/pedidos/42/recibo`, ele desce letra por letra pelo galho certo. Nem encosta nos produtos. Com quinhentas rotas, o caminho tem quase o mesmo tamanho. É também a razão de a [ordem das rotas](/conceitos/rotas-no-fastify) não importar.

## Os quartos são protótipos

Todo objeto do JavaScript pode ter um "pai", o **protótipo**. Se uma propriedade não está no filho, procura-se no pai. O [encapsulamento](/conceitos/encapsulamento-no-fastify) é só isso:

```ts quartos.ts
import Fastify from 'fastify'

declare module 'fastify' {
  interface FastifyInstance {
    tv: string
    abajur: string
  }
}

const app = Fastify()
app.decorate('tv', 'da sala')
app.register(async (quarto) => {
  quarto.decorate('abajur', 'do quarto')
  console.log('o pai do quarto é o app?', Object.getPrototypeOf(quarto) === app)
  console.log('o quarto vê a tv', quarto.tv)
  console.log('o app vê o abajur?', 'abajur' in app)
})
await app.ready()
```

```bash
node quartos.ts
```

```text
o pai do quarto é o app? true
o quarto vê a tv da sala
o app vê o abajur? false
```

Cada `register` faz algo como `Object.create(pai)`. O filho enxerga para cima, e o pai não enxerga para baixo. O [`fastify-plugin`](/conceitos/fastify-plugin) apenas marca a função para que esse filho **não** seja criado.

## O tempo de girar

Quando um pedido chega, resta pouco a decidir: achar a rota na árvore, criar um `request` e um `reply`, rodar a lista de hooks daquela rota, chamar a função de validação pronta, o seu código e a função que monta a resposta. É o [ciclo de vida](/conceitos/ciclo-de-vida-no-fastify).

Os objetos `request` e `reply` também nascem de um molde feito na partida. É por isso que você declara os campos novos com `decorateRequest`: o molde já sai com o formato final, e o motor do JavaScript gosta de objetos com formato fixo.

> [!nao] Schema é código
>
> O `ajv` e o `fast-json-stringify` **geram código** a partir dos schemas. Nunca monte um schema com dados que vieram de um usuário. Seria deixar um estranho escrever um pedaço do seu programa.

> [!sim] Leia o código
>
> O repositório é pequeno para o que faz. Comece por `lib/route.js` e `lib/handle-request.js`: em meia hora você acompanha um pedido inteiro.

> [!atencao] Para que saber isso
>
> Quando algo sair do esperado, a pergunta certa é "isso acontece ao montar ou ao girar?". Quase todo mistério de plugin que "não existe" ou de rota sem hook está na montagem.
