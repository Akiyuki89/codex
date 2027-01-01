> [!definicao]
>
> Nem todo mundo atualiza o navegador. **Compatibilidade** é fazer o seu código funcionar também para essas pessoas. Há duas ferramentas: o **polyfill**, que entrega a peça que falta, e a **transpilação**, que reescreve o código em um jeito mais antigo.

> [!analogia] A receita na cozinha velha
>
> A receita nova pede um **batedor elétrico**. A cozinha da filial antiga não tem. Solução 1: mandar um batedor manual que faz o mesmo trabalho (**polyfill**). Mas e se a receita estiver escrita em um **idioma** que o cozinheiro não lê? Mandar utensílio não adianta: é preciso **traduzir** (transpilar).

```animacao
cozinha-da-filial-js
```

## Peça que falta ou idioma que não se lê?

| | Falta uma função | Não entende a sintaxe |
| --- | --- | --- |
| Exemplo | `lista.at(-1)` | `a ?? b` |
| Mensagem | "at is not a function" | "Unexpected token" |
| Quando quebra | Ao chegar àquela linha | **Antes de rodar qualquer linha** |
| Cura | Polyfill | Transpilação |

## Um polyfill feito em casa

Vamos fingir que este navegador não conhece `at`, apagando a função:

```js polyfill.js
delete Array.prototype.at // finge um navegador antigo

const sabores = ['uva', 'coco', 'limão']
console.log('Existe at?', typeof sabores.at)

if (!Array.prototype.at) {
  Array.prototype.at = function (posicao) {
    return posicao < 0 ? this[this.length + posicao] : this[posicao]
  }
}

console.log('Último sabor:', sabores.at(-1))
```

O resultado:

```text saída
Existe at? undefined
Último sabor: limão
```

O `if` é a alma do polyfill: **só acrescenta se faltar**. Onde a função existe, a original continua.

## Uma transpilação de verdade

O esbuild lê sintaxe nova e devolve a antiga. Entrada:

```js novo.js
const nome = cliente?.nome ?? 'visitante'
```

```bash
npx esbuild novo.js --target=es2018
```

```text saída
var _a;
const nome = (_a = cliente == null ? void 0 : cliente.nome) != null ? _a : "visitante";
```

Mais feio e com o mesmo resultado. Ninguém escreve assim na mão: a ferramenta faz isso na hora de publicar.

## Baseline: já posso usar?

O selo **Baseline** aparece na documentação de cada recurso e considera Chrome, Edge, Firefox e Safari.

| Selo | Quer dizer |
| --- | --- |
| Disponibilidade limitada | Falta em algum dos principais navegadores |
| Novo | Todos têm, há pouco tempo |
| Amplamente disponível | Todos têm há **dois anos e meio** ou mais |

O site `caniuse.com` mostra o mesmo com números: a porcentagem de pessoas que têm o recurso.

## Perguntar antes de usar

Para recursos do navegador, teste e ofereça outro caminho:

```js
if ('share' in navigator) {
  mostrarBotaoCompartilhar()
} else {
  mostrarBotaoCopiarLink()
}
```

> [!atencao] Não mande peso à toa
>
> Pacotes que incluem **todos** os polyfills do mundo somam dezenas de KB que quase ninguém precisa. Decida primeiro quais navegadores você atende e deixe a ferramenta incluir só o que falta.
