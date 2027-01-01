> [!definicao]
>
> São três funções que **travam** um objeto. `preventExtensions` proíbe **acrescentar**. `seal` proíbe acrescentar e **tirar**. `freeze` proíbe tudo, inclusive **mudar**.

> [!analogia] A vitrine trancada
>
> Primeiro grau: "não cabe mais pote", mas pode tirar e trocar. Segundo: a vitrine tem **lugares fixos**; dá para trocar o que há dentro de cada pote, e não dá para pôr nem tirar potes. Terceiro: **vidro lacrado**. Só se olha.

```animacao
vitrine-trancada-js
```

## const não tranca

```js const.js
const config = { tema: 'claro' }
config.tema = 'escuro'
console.log(config)
```

O resultado:

```text saída
{ tema: 'escuro' }
```

`const` só impede fazer `config = outraCoisa`. O **conteúdo** continua livre.

## Os três graus

```js graus.mjs
const tentar = (nome, f) => {
  try {
    f()
    console.log(nome, 'deixou')
  } catch {
    console.log(nome, 'recusou')
  }
}

for (const trava of ['preventExtensions', 'seal', 'freeze']) {
  const novo = () => Object[trava]({ sabor: 'uva' })
  console.log(`-- ${trava}`)
  tentar('mudar ', () => (novo().sabor = 'coco'))
  tentar('tirar ', () => delete novo().sabor)
  tentar('pôr   ', () => (novo().bolas = 1))
}
```

O resultado:

```text saída
-- preventExtensions
mudar  deixou
tirar  deixou
pôr    recusou
-- seal
mudar  deixou
tirar  recusou
pôr    recusou
-- freeze
mudar  recusou
tirar  recusou
pôr    recusou
```

| | Mudar | Tirar | Pôr |
| --- | --- | --- | --- |
| Objeto comum | Sim | Sim | Sim |
| `preventExtensions` | Sim | Sim | Não |
| `seal` | Sim | Não | Não |
| `freeze` | Não | Não | Não |

Para perguntar: `Object.isFrozen(obj)`, `Object.isSealed(obj)`, `Object.isExtensible(obj)`.

## A trava é rasa

```js rasa.js
const config = Object.freeze({ tema: 'claro', sabores: ['uva'] })

config.sabores.push('coco')
console.log(config.sabores)
```

O resultado:

```text saída
[ 'uva', 'coco' ]
```

A vitrine está lacrada, e a **caixa dentro dela**, aberta. Para travar tudo, é preciso descer:

```js fundo.js
function congelarTudo(obj) {
  for (const valor of Object.values(obj)) {
    if (typeof valor === 'object' && valor !== null) congelarTudo(valor)
  }
  return Object.freeze(obj)
}

const config = congelarTudo({ tema: 'claro', sabores: ['uva'] })
try {
  config.sabores.push('coco')
} catch (erro) {
  console.log(erro.message)
}
```

O resultado:

```text saída
Cannot add property 1, object is not extensible
```

## Um bom uso: lista de opções fixas

```js
export const STATUS = Object.freeze({ ABERTO: 'aberto', PAGO: 'pago', CANCELADO: 'cancelado' })
```

Ninguém muda um status por acidente.

> [!atencao] Não há como destravar
>
> Não existe "unfreeze". Se precisar alterar, faça uma cópia, `{ ...config, tema: 'escuro' }`, que nasce livre. E congelar não esconde: qualquer um continua **lendo** o que está lá.
