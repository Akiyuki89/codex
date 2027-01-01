> [!definicao]
>
> Um **`AggregateError`** reúne **vários erros** em um só. A lista fica em **`errors`**.

> [!analogia] A vistoria do apartamento
>
> O relatório não para no primeiro defeito: "reprovado: **a torneira pinga, a porta range, falta uma lâmpada**". Uma reprovação só, com todos os motivos. Receber um por dia seria muito pior.

```animacao
vistoria-do-apartamento-js
```

## O que já vem pronto

```js any.mjs
const lojas = ['Centro', 'Norte'].map((l) => Promise.reject(new Error(`${l} sem estoque`)))

try {
  await Promise.any(lojas)
} catch (e) {
  console.log(e.name, '-', e.message)
  for (const motivo of e.errors) console.log('  ·', motivo.message)
}
```

O resultado:

```text saída
AggregateError - All promises were rejected
  · Centro sem estoque
  · Norte sem estoque
```

A mensagem padrão não ajuda em nada. O que interessa está em `errors`.

## Validar tudo de uma vez

```js validar.js
function validar({ nome, bolas }) {
  const erros = []
  if (!nome) erros.push(new Error('falta o nome', { cause: 'nome' }))
  if (!(bolas >= 1 && bolas <= 5)) erros.push(new RangeError('de 1 a 5 bolas', { cause: 'bolas' }))

  if (erros.length > 0) throw new AggregateError(erros, `${erros.length} problemas no pedido`)
}

try {
  validar({ nome: '', bolas: 9 })
} catch (e) {
  console.log(e.message)
  for (const { cause, message } of e.errors) console.log(`  campo ${cause}: ${message}`)
}
```

O resultado:

```text saída
2 problemas no pedido
  campo nome: falta o nome
  campo bolas: de 1 a 5 bolas
```

Repare na ordem dos parâmetros: primeiro a **lista**, depois a mensagem.

## Depois de um allSettled

```js settled.mjs
const r = await Promise.allSettled([
  Promise.resolve('ok'),
  Promise.reject(new Error('e-mail da Ana voltou')),
  Promise.reject(new Error('e-mail do Rui voltou')),
])
const falhas = r.filter((x) => x.status === 'rejected').map((x) => x.reason)

if (falhas.length) {
  const e = new AggregateError(falhas, `${falhas.length} de ${r.length} e-mails falharam`)
  console.log(e.message, e.errors.length)
}
```

O resultado:

```text saída
2 de 3 e-mails falharam 2
```

| Preciso de | Use |
| --- | --- |
| Um problema com uma causa | `Error` com `cause` |
| Vários problemas, lado a lado | `AggregateError` |
| Erro ao limpar depois de outro erro | `SuppressedError`, criado pelo `using` |

> [!atencao] O registro que mostra só o título
>
> Se o seu sistema guarda apenas `erro.message`, um `AggregateError` chega como "All promises were rejected", sem nenhuma pista. Envie também os itens de `errors`.
