> [!definicao]
>
> **`?.`** pergunta "existe?" antes de seguir adiante. **`??`** diz "se não existir, use este". Juntos, leem um dado que talvez não esteja lá, sem quebrar o programa.

> [!analogia] Portas e plano B
>
> Para achar a cobertura, a Bia passa pelo corredor, pela despensa e pelo armário. Sem `?.`, se a despensa não existe, ela **bate a cara na parede**. Com `?.`, ela espia antes, não vê porta e volta dizendo "não tem". O `??` é o bilhete no bolso: "**se não tiver, sirva chantili**".

```animacao
porta-e-plano-b-js
```

## O problema

```js problema.js
const pedido = { cliente: 'Léo' } // sem entrega
console.log(pedido.entrega.rua)
```

O resultado:

```text saída
TypeError: Cannot read properties of undefined (reading 'rua')
```

## A solução

```js solucao.js
const pedido = { cliente: 'Léo' }

console.log(pedido.entrega?.rua)
console.log(pedido.entrega?.rua ?? 'Retirar no balcão')
```

O resultado:

```text saída
undefined
Retirar no balcão
```

Leia assim: "a rua da entrega, **se houver entrega**; e, se não houver, 'Retirar no balcão'".

## Três formas do mesmo sinal

| Forma | Para |
| --- | --- |
| `obj?.nome` | Propriedade |
| `obj?.[chave]`, `lista?.[0]` | Posição ou nome guardado em variável |
| `funcao?.()` | Chamar só se existir |

```js formas.js
const loja = { sabores: null, avisar: undefined }

console.log(loja.sabores?.[0])
console.log(loja.avisar?.('chegou'))
console.log(loja.endereco?.cidade.nome.toUpperCase())
```

O resultado:

```text saída
undefined
undefined
undefined
```

Na última linha, `endereco` não existe, e **todo o resto do caminho foi pulado**, sem erro em `cidade` nem em `nome`.

## ?? não é ||

```js diferenca.js
const config = { volume: 0, apelido: '' }

console.log(config.volume || 50, config.volume ?? 50)
console.log(config.apelido || 'visitante', config.apelido ?? 'visitante')
console.log(config.tema ?? 'claro')
```

O resultado:

```text saída
50 0
visitante 
claro
```

Quem escolheu volume zero **quer silêncio**. O `||` ignorou a escolha. O `??` só entra quando o valor é `null` ou `undefined`.

## Não espalhe por toda parte

```js
usuario?.pedidos?.[0]?.itens?.[0]?.preco
```

Isso não quebra nunca, e esse é o problema: se `usuario` **deveria** existir e não existe, você precisa saber. O `undefined` silencioso aparece três telas depois, longe da causa.

| O dado pode faltar? | Use |
| --- | --- |
| Sim, é normal (telefone opcional) | `?.` e `??` |
| Não, seria um defeito | Ponto comum, e deixe o erro aparecer |

> [!atencao] Não serve para gravar
>
> `pedido.entrega?.rua = 'X'` é erro de sintaxe. Para criar o que falta antes de gravar, veja `??=`.
