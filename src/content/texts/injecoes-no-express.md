> [!definicao]
>
> Uma **injeção** acontece quando um texto que veio de fora é colado no meio de uma **ordem**: uma consulta SQL, uma página, um comando. Quem escreveu o texto passa a escrever a ordem.

> [!analogia] O cheque com espaço sobrando
>
> Você escreve “cem reais” e deixa um **espaço em branco** na linha. Alguém completa: “cem reais **e vinte mil**”. O banco lê tudo como se fosse seu. A defesa não é proibir palavras. É **não deixar espaço**: o valor vai no quadradinho dele, separado do texto.

```animacao
cheque-com-espaco-express
```

## No banco

```js sql.js
import { DatabaseSync } from 'node:sqlite'

const banco = new DatabaseSync(':memory:')
banco.exec(`
  CREATE TABLE leitores (nome TEXT, cpf TEXT);
  INSERT INTO leitores VALUES ('Ana', 'segredo-1'), ('Bruno', 'segredo-2');
`)

const veioDeFora = "ninguem' OR '1'='1"

// ERRADO: o texto virou parte da ordem
console.log(banco.prepare(`SELECT * FROM leitores WHERE nome = '${veioDeFora}'`).all().length)

// CERTO: a ordem de um lado, o dado do outro
console.log(banco.prepare('SELECT * FROM leitores WHERE nome = ?').all(veioDeFora).length)
```

```bash
node sql.js
```

```text Resposta
2
0
```

A primeira devolveu **a tabela inteira**. A segunda procurou alguém com aquele nome esquisito e não achou. Veja mais em [SQL injection](/conceitos/sql-injection).

O parâmetro só serve para **valores**. Para o nome da coluna em um `ORDER BY`, use uma [lista do que pode](/conceitos/paginacao-no-express).

## Na página

Se o comentário de alguém contém `<script>` e você o cola no HTML, ele **roda no navegador dos outros**. É o **XSS**.

| Você usa | Faça |
| --- | --- |
| [EJS](/conceitos/templates-no-express) | `<%= %>`, que escapa. O `<%- %>` **não** escapa |
| `res.send` com HTML montado à mão | Troque por um motor de templates |
| `res.json` | Já sai como JSON, e o navegador não o trata como página |

A [CSP do Helmet](/conceitos/helmet-no-express) é a segunda barreira, para o dia em que a primeira falhar.

## No sistema de arquivos e nos comandos

```js arquivos.js
import { execFile } from 'node:child_process'
import path from 'node:path'
import { promisify } from 'node:util'
import express from 'express'

const app = express()
const rodar = promisify(execFile)
const RAIZ = path.resolve('capas')

app.get('/capas/:nome', (req, res) => {
  // o root impede sair da pasta com ../
  res.sendFile(req.params.nome, { root: RAIZ })
})

app.get('/tamanho/:nome', async (req, res) => {
  if (!/^[a-z0-9-]+\.jpg$/.test(req.params.nome)) {
    res.sendStatus(400)
    return
  }
  // execFile recebe uma lista: não há shell para enganar
  const { stdout } = await rodar('wc', ['-c', path.join(RAIZ, req.params.nome)])
  res.json({ bytes: Number.parseInt(stdout, 10) })
})

app.listen(3000)
```

```bash
curl -o /dev/null -w '%{http_code}\n' http://localhost:3000/capas/torto.jpg
curl -o /dev/null -w '%{http_code}\n' 'http://localhost:3000/capas/..%2Fpackage.json'
curl -o /dev/null -w '%{http_code}\n' 'http://localhost:3000/tamanho/a.jpg;ls'
```

```text Resposta
200
403
400
```

Nunca use `exec` com texto montado: ele abre um shell, e um `;` já começa outro comando.

## Nos endereços

- **Redirecionamento aberto**: `res.redirect(req.query.volta)` leva a pessoa a um site falso, com o **seu** domínio no começo do link. Aceite só caminhos de uma lista.
- **SSRF**: se o servidor busca um endereço que o visitante mandou, ele pode pedir a **rede interna**. Aceite só os domínios que você conhece, e não siga redirecionamentos.

```js destinos.js
const CAPAS = new Set(['capas.example.com', 'imagens.example.org'])

export function enderecoSeguro(texto) {
  const url = URL.parse(texto)
  if (!url || url.protocol !== 'https:' || !CAPAS.has(url.hostname)) return null
  return url
}

console.log(enderecoSeguro('https://capas.example.com/1.jpg')?.href)
console.log(enderecoSeguro('http://169.254.169.254/latest/meta-data'))
```

```bash
node destinos.js
```

```text Resposta
https://capas.example.com/1.jpg
null
```

## No corpo em JSON

O JSON pode trazer um **objeto** onde você esperava texto. Em bancos como o MongoDB, `{"senha": {"$ne": ""}}` vira “senha diferente de vazio”, e entra. O [Zod](/conceitos/validacao-no-express) resolve: se você pediu `z.string()`, um objeto não passa.

> [!nao] Limpar o texto com uma lista de palavras proibidas
>
> Sempre existe uma forma que a lista não previu. E a pessoa chamada O'Brien não consegue se cadastrar. **Separe** o dado da ordem.

> [!atencao] A pergunta que acha quase todas
>
> Em cada linha que recebe algo do `req`, pergunte: **quem vai ler isto como instrução?** O banco, o navegador, o shell, o disco? Se a resposta existe, use a forma separada daquele lugar.
