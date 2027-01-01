> [!definicao]
>
> Um projeto pode acabar com **duas versões** do mesmo pacote: uma sua, outra trazida por uma biblioteca. Os tipos têm o **mesmo nome** e podem ter **formatos diferentes**. Aí surge um erro que parece absurdo: "`Caixa` não cabe em `Caixa`".

> [!analogia] Duas edições do mesmo manual
>
> O Téo lê no manual: "a alavanca fica à **direita**". O Davi jura que fica à **esquerda**. Os dois têm razão: um está com a **edição 1**, o outro, com a **edição 2**. A capa é igual. Ninguém pensou em olhar o número da edição.

```animacao
duas-edicoes-ts
```

## Uma conversa impossível

Neste exemplo há dois pacotes: `etiqueta`, na versão 2, e `impressora`, que trouxe **a própria cópia** da versão 1.

```ts usa.ts
import { criar } from 'etiqueta'
import { imprimir } from 'impressora'

imprimir(criar('A1'))
```

O resultado:

```text saída
usa.ts:4:10 - error TS2741: Property 'cor' is missing in type 'import("node_modules/etiqueta/index").Etiqueta' but required in type 'import("node_modules/impressora/node_modules/etiqueta/index").Etiqueta'.

4 imprimir(criar('A1'))
           ~~~~~~~~~~~

  node_modules/impressora/node_modules/etiqueta/index.d.ts:3:3 - 'cor' is declared here.
    3   cor: string
        ~~~
```

A linha parece perfeita. A segunda parte da mensagem entrega o caminho: `impressora/node_modules/etiqueta`. Há **outra** `Etiqueta` lá dentro.

E o erro não é exagero. Com o programa rodando:

```text saída
TypeError: Cannot read properties of undefined (reading 'toUpperCase')
```

## Achar as cópias

```bash
npm ls etiqueta
```

```text saída
├── etiqueta@2.0.0
└─┬ impressora@1.0.0
  └── etiqueta@1.0.0
```

Duas linhas com o mesmo nome e números diferentes: achou.

## Resolver

```ramos
De onde veio a cópia?
A minha versão está velha -> Atualize a minha
A biblioteca está velha -> Atualize a biblioteca
As faixas se encaixam, mas o npm separou -> npm dedupe
Ninguém quer ceder -> overrides no package.json, com testes
```

```json
{
  "overrides": {
    "etiqueta": "2.0.0"
  }
}
```

O `overrides` **obriga** todos a usar aquela versão. No pnpm há uma chave parecida, e no Yarn ela se chama `resolutions`. Use com cuidado: a biblioteca pode não ter sido testada com ela.

## Quando a versão é igual e ainda assim dá erro

Se os **formatos** são iguais, duas cópias convivem sem erro, porque a comparação é estrutural. As exceções são classes com campos **privados** e símbolos únicos: cada cópia é um tipo diferente, mesmo com o código idêntico. A mensagem então fala em *separate declarations of a private property*.

## Outras combinações que falham

| Sintoma | Causa comum |
| --- | --- |
| A função existe na documentação, e o conferente diz que não | `@types` mais velho que a biblioteca |
| O conferente aprova, e ao rodar a função não existe | `@types` mais **novo** que a biblioteca ou que o Node |
| Erros **dentro** de `node_modules` | A biblioteca usa sintaxe de um TypeScript mais novo que o seu |
| Tipos de React em conflito | Duas versões de `@types/react` |

> [!atencao] Não resolva com as any
>
> O aviso está mostrando que o programa vai misturar duas versões de verdade. Calar o tipo deixa a falha para quem estiver usando.
