> [!definicao]
>
> **Relançar** é escrever `throw erro` dentro do `catch`: você olhou, viu que **não é com você**, e deixou seguir.

> [!analogia] A correspondência errada
>
> Chega uma carta. É sua? Abre e resolve. É do vizinho? **Põe de volta** para o carteiro levar. Guardar na gaveta uma carta que não é sua é o pior: o vizinho nunca saberá.

```animacao
carta-do-vizinho-js
```

## O catch guloso

```js guloso.js
const precos = { uva: 8 }

function mostrarPreco(sabor) {
  try {
    const p = precos[sabor]
    return p.toFixd(2)      // digitei errado!
  } catch {
    return 'sabor não encontrado'
  }
}
console.log(mostrarPreco('uva'))
```

O resultado:

```text saída
sabor não encontrado
```

O sabor existe. O defeito é `toFixd`, e o `catch` o **escondeu** atrás de uma mensagem falsa.

## Seletivo

```js seletivo.js
class SaborInexistente extends Error { name = 'SaborInexistente' }
const precos = { uva: 8 }

function preco(sabor) {
  if (!(sabor in precos)) throw new SaborInexistente(sabor)
  return precos[sabor]
}

function mostrar(sabor) {
  try {
    return preco(sabor).toFixd(2)
  } catch (erro) {
    if (erro instanceof SaborInexistente) return 'não temos'
    throw erro
  }
}

console.log(mostrar('figo'))
try { mostrar('uva') } catch (e) { console.log('apareceu:', e.message) }
```

O resultado:

```text saída
não temos
apareceu: preco(...).toFixd is not a function
```

Agora o erro de digitação aparece, e em um minuto está corrigido.

## Registrar e relançar?

```js
catch (erro) {
  console.error(erro)
  throw erro
}
```

Se cada camada faz isso, o mesmo erro aparece **cinco vezes** no registro. Escolha: ou você trata, ou deixa subir. Quem registra é a borda do sistema.

| No `catch` | Quando |
| --- | --- |
| Resolver e seguir | Você sabe o que fazer |
| `throw erro` | Não é com você |
| `throw new Error(..., { cause: erro })` | Falta contexto para quem vai ler |
| Nada | Quase nunca |

> [!atencao] Parar no primeiro depurador
>
> Se quiser ver **onde** um erro relançado nasceu, marque no painel Sources a opção de parar em exceções **capturadas** também. Sem ela, o depurador ignora o que cai em um `catch`.
