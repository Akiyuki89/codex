> [!definicao]
>
> O **objeto global** é a caixa onde a linguagem guarda tudo o que pode ser usado de qualquer lugar, sem importar: `console`, `Math`, `setTimeout`. **`globalThis`** é o nome que funciona em qualquer ambiente.

> [!analogia] O balcão dos fundos
>
> Nos fundos da sorveteria há um balcão **comum** a todas as lojas do prédio. Lá ficam o relógio, a calculadora e o telefone. Qualquer pessoa usa. Um dia a Bia larga a agenda dela ali. A loja vizinha larga outra, igual, por cima. Agora a Bia liga para os clientes do vizinho.

```animacao
balcao-dos-fundos-js
```

## O que já mora lá

```js comum.js
console.log(globalThis.console === console)
console.log(globalThis.Math === Math)
console.log(typeof globalThis.setTimeout)
```

O resultado:

```text saída
true
true
function
```

Escrever `console` é um atalho para `globalThis.console`. Quando o motor não acha um nome por perto, ele procura nesse balcão. Se não estiver nem lá, aparece "is not defined".

## Um nome por ambiente, até 2020

| Ambiente | Nome antigo |
| --- | --- |
| Página do navegador | `window` |
| Node.js | `global` |
| Worker | `self` |
| **Todos** | **`globalThis`** |

```html nomes.html
<script>
  console.log(globalThis === window)
</script>
```

O resultado:

```text saída
true
```

## Por que não guardar nada ali

Dois arquivos antigos, na mesma página, escolheram o mesmo nome:

```js carrinho.js
var total = 50
```

```js visitas.js
var total = 3
```

```html colisao.html
<script src="carrinho.js"></script>
<script src="visitas.js"></script>
<script>
  console.log('Total do carrinho:', total)
  console.log('Está no window?', window.total)
</script>
```

O resultado:

```text saída
Total do carrinho: 3
Está no window? 3
```

O carrinho de 50 reais virou 3, e nenhum erro apareceu. Em um script comum, `var` no topo do arquivo cai direto no balcão.

## A cura: módulos

Dentro de um módulo, cada arquivo tem a **própria gaveta**:

```html curado.html
<script type="module">
  const total = 50
  console.log('Aqui dentro:', total)
</script>
<script type="module">
  console.log('No outro módulo:', typeof total)
  console.log('No window:', window.total)
</script>
```

O resultado:

```text saída
Aqui dentro: 50
No outro módulo: undefined
No window: undefined
```

O que um arquivo quer mostrar ao outro, ele exporta de propósito. Veja [módulos](/conceitos/modulos-es).

> [!atencao] Não acrescente nada ao que é de todos
>
> Escrever `Array.prototype.minhaFuncao = ...` é pregar um cartaz no balcão comum. O dia em que a linguagem ganhar uma função com o mesmo nome, seu site quebra, ou o dos outros.
