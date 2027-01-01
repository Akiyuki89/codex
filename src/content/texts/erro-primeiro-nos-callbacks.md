> [!definicao]
>
> No Node.js, antes das Promises, criou-se um combinado: todo callback recebe **dois parâmetros**, e o **primeiro é o erro**. Deu certo? O erro vem `null`, e o resultado está no segundo.

> [!analogia] Primeiro as más notícias
>
> O mecânico liga e sempre começa por: "**tem problema?**". Se tem, você nem pergunta do resto. Se não tem, ele conta como ficou. Como **toda** ligação começa igual, ninguém esquece de perguntar.

```animacao
primeiro-as-mas-noticias-js
```

## Na prática

```js ler.cjs
const fs = require('node:fs')

function mostrar(erro, texto) {
  if (erro) {
    console.log('não deu:', erro.code)
    return
  }
  console.log('conteúdo:', texto.trim())
}

fs.readFile('sabores.txt', 'utf8', mostrar)
fs.readFile('nao-existe.txt', 'utf8', mostrar)
```

```text saída
conteúdo: uva, coco
não deu: ENOENT
```

O `return` é essencial. Sem ele, o código continuaria e tentaria usar um `texto` que não existe.

## Escrever uma função assim

```js propria.cjs
function buscarPreco(sabor, callback) {
  setTimeout(() => {
    const precos = { uva: 8 }
    if (!(sabor in precos)) {
      callback(new Error(`Não temos ${sabor}`))
      return
    }
    callback(null, precos[sabor])
  }, 5)
}

buscarPreco('uva', (erro, preco) => console.log(erro, preco))
buscarPreco('figo', (erro, preco) => console.log(erro.message, preco))
```

O resultado:

```text saída
null 8
Não temos figo undefined
```

Três regras para quem escreve: entregue um `Error` de verdade, e não um texto; chame **uma vez só**; e dê `return` depois de chamar com erro.

## Por que não usar throw

```js throw.cjs
function buscar(callback) {
  setTimeout(() => {
    throw new Error('explodi')
  }, 5)
}

try {
  buscar(() => {})
  console.log('o try já terminou')
} catch (erro) {
  console.log('peguei')
}
```

O resultado:

```text saída
o try já terminou
Error: explodi
```

O `try` ficou para trás quando o erro aconteceu. Ninguém pegou, e o programa **caiu**. Por isso o erro viaja como parâmetro.

| | Callback | Promise |
| --- | --- | --- |
| Erro chega | No primeiro parâmetro | Em `catch` |
| Esqueceu de tratar | Silêncio, ou `undefined` adiante | O programa avisa |
| Encadear cinco passos | Cinco níveis | Uma lista |

> [!nao] Ainda vou encontrar isso?
>
> Sim, em código antigo e em partes do Node.js. Quase todos os módulos já têm a versão com Promises: `node:fs/promises`, por exemplo.

> [!atencao] Ignorar o erro é o pior caminho
>
> `(erro, dados) => usar(dados)` funciona até o dia em que o arquivo não existe. Aí o defeito aparece em `usar`, longe da causa. Se não sabe o que fazer com o erro, ao menos registre.
