> [!definicao]
>
> Uma função pode avisar que falhou de dois jeitos: **lançando** um erro, que interrompe tudo, ou **devolvendo** um objeto que diz se deu certo, que o chamador precisa olhar.

> [!analogia] Alarme ou recibo
>
> Incêndio na cozinha: **alarme**, todo mundo para. Cartão recusado: um **papelzinho** dizendo "recusado, saldo insuficiente", e a caixa pergunta se há outro. Tocar o alarme a cada cartão recusado enlouqueceria a loja.

```animacao
alarme-ou-recibo-js
```

## Devolver um resultado

```js resultado.js
function aplicarCupom(codigo, total) {
  const cupons = { VERAO: 0.1 }
  if (!(codigo in cupons)) return { ok: false, motivo: 'cupom não existe' }
  if (total < 20) return { ok: false, motivo: 'mínimo de R$ 20' }
  return { ok: true, total: total * (1 - cupons[codigo]) }
}

for (const [c, t] of [['VERAO', 50], ['NATAL', 50], ['VERAO', 10]]) {
  const r = aplicarCupom(c, t)
  console.log(r.ok ? `fica R$ ${r.total}` : `não deu: ${r.motivo}`)
}
```

O resultado:

```text saída
fica R$ 45
não deu: cupom não existe
não deu: mínimo de R$ 20
```

Nada foi interrompido, e cada motivo está à vista de quem lê a função.

## Você já usou os dois

| Lança | Devolve |
| --- | --- |
| `JSON.parse(texto)` | `Number(texto)` → `NaN` |
| `new URL(texto)` | `URL.parse(texto)` → `null` |
| `schema.parse(x)`, no Zod | `schema.safeParse(x)` → `{ success }` |
| `await promessa` | `Promise.allSettled` |

O par `parse` e `safeParse` é um bom modelo: o **nome** avisa qual é o comportamento.

## Passar de um para o outro

```js tentar.js
function tentar(f) {
  try {
    return { ok: true, valor: f() }
  } catch (erro) {
    return { ok: false, erro }
  }
}

const r = tentar(() => JSON.parse('{uva}'))
console.log(r.ok, r.erro?.name)
console.log(tentar(() => JSON.parse('[1,2]')))
```

O resultado:

```text saída
false SyntaxError
{ ok: true, valor: [ 1, 2 ] }
```

## Como decidir

| Pergunta | Lançar | Devolver |
| --- | --- | --- |
| Acontece todo dia? | | ✓ |
| Quem chama sabe o que fazer **ali mesmo**? | | ✓ |
| Precisa atravessar muitas funções? | ✓ | |
| É um defeito no programa? | ✓ | |
| É um construtor? | ✓ | |

> [!atencao] Ninguém obriga a olhar
>
> Em JavaScript puro, `aplicarCupom('NATAL', 50).total` é `undefined`, e segue em silêncio. Com TypeScript, o compilador **exige** conferir `ok` antes de usar `total`. Sem ele, lançar é mais seguro para o que não pode ser ignorado.
