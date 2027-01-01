> [!definicao]
>
> **Callback** é uma função que você **entrega** a outra, dizendo: "quando for a hora, **chame isto**".

> [!analogia] Deixe o seu telefone
>
> O conserto do freezer demora. Você não fica na loja: **deixa o telefone**. Quando terminar, eles ligam e contam o resultado. Você não sabe a hora, mas decidiu **o que fazer** quando tocar. O telefone é o callback.

```animacao
deixe-seu-telefone-js
```

## Um na hora, outro depois

```js dois.js
const servir = (sabor) => console.log('servindo', sabor)

;['uva', 'coco'].forEach(servir)
console.log('— o forEach terminou')

setTimeout(servir, 10, 'menta')
console.log('— o setTimeout só anotou')
```

O resultado:

```text saída
servindo uva
servindo coco
— o forEach terminou
— o setTimeout só anotou
servindo menta
```

`forEach` chama o callback **já**, e só termina depois. `setTimeout` guarda para **mais tarde**. A escrita é igual; é preciso conhecer a função que recebe.

## Escrever uma função que recebe um callback

```js receber.js
function preparar(sabor, quandoPronto) {
  console.log('preparando', sabor)
  setTimeout(() => {
    quandoPronto({ sabor, bolas: 2 })
  }, 10)
}

preparar('uva', (sorvete) => {
  console.log('chegou:', sorvete)
})
```

O resultado:

```text saída
preparando uva
chegou: { sabor: 'uva', bolas: 2 }
```

`preparar` não sabe o que você fará com o sorvete. Ela só cumpre o combinado: chamar, com o sorvete na mão.

## Onde você já usou

| Você escreve | Quem chama | Quando |
| --- | --- | --- |
| `lista.map(f)` | O `map` | Na hora, uma vez por item |
| `lista.sort(f)` | O `sort` | Na hora, a cada comparação |
| `botao.addEventListener('click', f)` | O navegador | A cada clique |
| `setTimeout(f, 1000)` | O relógio | Uma vez, depois |
| `promessa.then(f)` | A Promise | Quando resolver |

## Dois cuidados

```js cuidados.js
function avisar(f) {
  f?.()
}
avisar()
avisar(() => console.log('com callback'))

const caixa = {
  total: 10,
  ver() {
    console.log(this?.total)
  },
}
avisar(caixa.ver)
avisar(() => caixa.ver())
```

O resultado:

```text saída
com callback
undefined
10
```

O `?.()` só chama se houver função. E `caixa.ver` entregue solto **perdeu o dono**; embrulhado em uma seta, não.

> [!atencao] Chame uma vez, e sempre do mesmo jeito
>
> Uma função que às vezes chama o callback na hora (porque já tinha o resultado) e às vezes depois deixa quem usa maluco: a ordem das linhas muda. Escolha um comportamento. Com Promises, essa escolha já está feita: é sempre depois.
