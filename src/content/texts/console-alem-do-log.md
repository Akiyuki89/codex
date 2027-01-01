> [!definicao]
>
> O **`console`** tem mais do que `log`. Há métodos para mostrar **tabelas**, **agrupar**, **contar**, **medir tempo** e descobrir **quem chamou** uma função.

> [!analogia] A caixa de ferramentas
>
> Muita gente usa só o martelo (`log`) porque foi a primeira que viu. Ao lado dele estão a trena, o nível e a lanterna, que já vieram na caixa.

```animacao
caixa-de-ferramentas-js
```

## Em ação

```js console.js
const sabores = [
  { nome: 'uva', preco: 8 },
  { nome: 'coco', preco: 9 },
]
console.table(sabores)

console.group('Pedido 482')
console.log('2 bolas')
console.warn('cliente com pressa')
console.groupEnd()

for (const s of ['uva', 'coco', 'uva']) console.count(s)

console.assert(1 + 1 === 3, 'a conta não fecha')
```

O resultado:

```text saída
┌─────────┬────────┬───────┐
│ (index) │ nome   │ preco │
├─────────┼────────┼───────┤
│ 0       │ 'uva'  │ 8     │
│ 1       │ 'coco' │ 9     │
└─────────┴────────┴───────┘
Pedido 482
  2 bolas
  cliente com pressa
uva: 1
coco: 1
uva: 2
Assertion failed: a conta não fecha
```

O `assert` só fala quando a condição é **falsa**.

## Com nome, e não só o valor

```js nome.js
const total = 16
const cliente = 'Léo'

console.log(total, cliente)
console.log({ total, cliente })
```

O resultado:

```text saída
16 Léo
{ total: 16, cliente: 'Léo' }
```

As chaves em volta criam um objeto, e cada valor aparece **identificado**. Quando há dez mensagens na tela, isso salva.

## Quem chamou?

```js trace.js
function aplicarDesconto() {
  console.trace('quem me chamou?')
}
function fecharConta() {
  aplicarDesconto()
}
fecharConta()
```

O resultado:

```text saída
Trace: quem me chamou?
    at aplicarDesconto (trace.js:2:11)
    at fecharConta (trace.js:5:3)
```

## Os que valem conhecer

| Método | Faz |
| --- | --- |
| `console.time('x')` e `timeEnd('x')` | Mede quanto tempo passou |
| `console.error` e `warn` | Destacam, e vão para outra saída no Node.js |
| `console.dir(elemento)` | Mostra um elemento como objeto, e não como HTML |
| `console.dir(obj, { depth: null })` | No Node.js, abre todos os níveis |
| `console.log('%cOi', 'color: green')` | Aplica CSS no navegador |

> [!atencao] O console mostra o objeto de agora
>
> No navegador, um objeto impresso é aberto **quando você clica**, com o valor **daquele momento**. Se ele mudou depois do `log`, você verá o novo. Para fotografar: `console.log(structuredClone(obj))`. E tire os `log` antes de publicar: além do ruído, eles podem mostrar dados das pessoas.
