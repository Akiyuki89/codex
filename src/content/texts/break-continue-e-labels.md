> [!definicao]
>
> Dentro de um laço, **`break`** quer dizer "**chega**, saia daqui". **`continue`** quer dizer "**esta não**, vá para a próxima". **Label** é um apelido que se dá a um laço.

> [!analogia] Procurar a chave
>
> A Bia procura a chave nos potes. Achou no terceiro? **Para** de abrir potes: `break`. O pote está trincado? **Pula** e segue para o seguinte: `continue`. Se são várias prateleiras de potes, ela precisa dizer "pare de olhar **as prateleiras**", e não só "pare de olhar este pote": é a label.

```animacao
procurar-a-chave-js
```

## break

```js chave.js
const potes = ['uva', 'coco', 'CHAVE', 'menta', 'limão']

for (const pote of potes) {
  console.log('abrindo', pote)
  if (pote === 'CHAVE') {
    console.log('Achei!')
    break
  }
}
```

O resultado:

```text saída
abrindo uva
abrindo coco
abrindo CHAVE
Achei!
```

Os dois últimos potes nem foram tocados.

## continue

```js pular.js
const vendas = [10, -1, 25, 0, 5]
let total = 0

for (const v of vendas) {
  if (v <= 0) continue
  total += v
}

console.log(total)
```

O resultado:

```text saída
40
```

Os valores inválidos foram pulados, e a soma não precisou ficar dentro de mais um bloco.

## Dois laços, um dentro do outro

O `break` só encerra o laço **mais próximo**. Para parar os dois, dê um nome ao de fora:

```js label.js
const freezer = [
  ['uva', 'coco'],
  ['menta', 'CHAVE'],
  ['limão', 'figo'],
]

busca: for (const [andar, prateleira] of freezer.entries()) {
  for (const pote of prateleira) {
    console.log('andar', andar, pote)
    if (pote === 'CHAVE') break busca
  }
}
```

O resultado:

```text saída
andar 0 uva
andar 0 coco
andar 1 menta
andar 1 CHAVE
```

A mesma ideia, com uma função. O `return` sai de tudo de uma vez:

```js funcao.js
function acharAndar(freezer, alvo) {
  for (const [andar, prateleira] of freezer.entries()) {
    if (prateleira.includes(alvo)) return andar
  }
  return -1
}

console.log(acharAndar([['uva'], ['menta', 'CHAVE']], 'CHAVE'))
```

O resultado:

```text saída
1
```

A segunda forma tem nome, dá para testar e dispensa a label.

## forEach não aceita

```js foreach.js
;['uva', 'coco'].forEach((s) => {
  if (s === 'uva') break
})
```

O resultado:

```text saída
SyntaxError: Illegal break statement
```

Dentro do `forEach` há uma **função**, não um laço. Use `for...of`, ou `some` e `find`, que param sozinhos.

> [!atencao] break dentro de switch dentro de laço
>
> Ali ele encerra só o **switch**, e o laço continua. É um engano clássico. Use `continue`, uma label ou uma função com `return`.
