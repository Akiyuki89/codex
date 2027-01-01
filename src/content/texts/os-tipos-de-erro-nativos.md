> [!definicao]
>
> O JavaScript já vem com alguns **tipos de erro**. Saber o tipo diz **onde procurar** antes mesmo de ler a mensagem.

> [!analogia] As luzes do painel
>
> No carro, a luz do **óleo** e a da **bateria** dizem coisas diferentes. Você não abre o porta-malas quando acende a da bateria. O nome do erro é a luz: indica a parte do carro.

```animacao
luzes-do-painel-js
```

## Provocar cada um

```js tipos.js
const provocar = {
  'nome que não existe': () => sorvete,
  'usar antes da hora': () => { calda; const calda = 1 },
  'chamar o que não é função': () => { const x = 3; x() },
  'ler de undefined': () => undefined.sabor,
  'trocar uma const': () => { const a = 1; a = 2 },
  'texto inválido': () => JSON.parse('{uva}'),
  'lista de tamanho negativo': () => new Array(-1),
  'endereço inválido': () => decodeURIComponent('%'),
}

for (const [oQue, f] of Object.entries(provocar)) {
  try { f() } catch (e) { console.log(`${e.name.padEnd(15)} ${oQue}`) }
}
```

O resultado:

```text saída
ReferenceError  nome que não existe
ReferenceError  usar antes da hora
TypeError       chamar o que não é função
TypeError       ler de undefined
TypeError       trocar uma const
SyntaxError     texto inválido
RangeError      lista de tamanho negativo
URIError        endereço inválido
```

## O que cada um sugere

| Tipo | Pergunte-se |
| --- | --- |
| `ReferenceError` | Digitei errado? Esqueci de importar? Usei antes do `const`? |
| `TypeError` | O valor é `undefined`? É mesmo uma função, uma lista? |
| `SyntaxError` | Falta uma chave? O JSON veio como HTML? |
| `RangeError` | Uma função se chama sem parar? O tamanho faz sentido? |
| `URIError` | O texto do endereço está cortado? |
| `AggregateError` | Várias falharam: olhe `errors` |

O **`TypeError`** será o seu companheiro mais frequente, e quase sempre quer dizer: **algo veio `undefined`**.

## Os do navegador

Os recursos do navegador usam o **`DOMException`**, com o tipo no `name`:

| `name` | Quando |
| --- | --- |
| `AbortError` | Você cancelou |
| `TimeoutError` | Passou do limite |
| `NotAllowedError` | A pessoa negou a permissão |
| `QuotaExceededError` | O armazenamento encheu |
| `NotFoundError` | Não achou o elemento, a câmera |

## Usar os nativos nas suas funções

```js usar.js
function servir(bolas) {
  if (typeof bolas !== 'number') throw new TypeError('bolas deve ser um número')
  if (bolas < 1 || bolas > 5) throw new RangeError(`de 1 a 5 bolas, recebi ${bolas}`)
  return '🍨'.repeat(bolas)
}

for (const x of [2, '2', 9]) {
  try { console.log(servir(x)) } catch (e) { console.log(String(e)) }
}
```

O resultado:

```text saída
🍨🍨
TypeError: bolas deve ser um número
RangeError: de 1 a 5 bolas, recebi 9
```

Tipo errado, `TypeError`. Tipo certo com valor fora do permitido, `RangeError`.

> [!atencao] SyntaxError em tempo de execução
>
> Um erro de sintaxe no **seu** arquivo impede que ele rode inteiro: nenhuma linha executa. Já o `SyntaxError` de um `JSON.parse` acontece durante a execução, e um `try` o pega.
