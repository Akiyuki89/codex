> [!definicao]
>
> Um **encurtador** troca um endereço comprido por um curto, como `/x7Kq2a`. É um bom primeiro projeto: tem formulário, banco, validação e redirecionamento, e **cabe na cabeça** de uma vez.

> [!analogia] A ficha do guarda-volumes
>
> Você deixa a mala enorme e leva uma **ficha** pequena no bolso. Quem apresenta a ficha encontra a mala. O encurtador guarda o endereço grande e entrega um **código** que cabe em qualquer lugar.

```animacao
ficha-do-guarda-volumes-express
```

## O que vamos fazer

| Pedido | Faz |
| --- | --- |
| `GET /` | Mostra o formulário |
| `POST /links` | Guarda o endereço e devolve o código |
| `GET /:codigo` | Conta a visita e redireciona |

```bash
mkdir encurtador && cd encurtador
npm init -y && npm pkg set type=module
npm install express zod express-rate-limit
npm install --save-dev @types/express @types/node typescript
```

## O banco

```ts src/banco.ts
import { randomBytes } from 'node:crypto'
import { DatabaseSync } from 'node:sqlite'

export function abrirBanco(caminho: string) {
  const banco = new DatabaseSync(caminho)
  banco.exec(`
    CREATE TABLE IF NOT EXISTS links (
      codigo TEXT PRIMARY KEY,
      url TEXT NOT NULL,
      visitas INTEGER NOT NULL DEFAULT 0
    ) STRICT
  `)

  const inserir = banco.prepare('INSERT INTO links (codigo, url) VALUES (?, ?)')
  const visitar = banco.prepare(
    'UPDATE links SET visitas = visitas + 1 WHERE codigo = ? RETURNING url',
  )

  return {
    criar(url: string): string {
      const codigo = randomBytes(6).toString('base64url') // 8 letras
      inserir.run(codigo, url)
      return codigo
    },
    visitar(codigo: string): string | undefined {
      return visitar.get(codigo)?.url as string | undefined
    },
  }
}
```

O código é **sorteado**, e não uma contagem. Com `/1`, `/2`, `/3`, qualquer um passearia pelos links dos outros. O `UPDATE … RETURNING` soma a visita e devolve o endereço em **um passo só**.

## As rotas

```ts src/app.ts
import path from 'node:path'
import express from 'express'
import { rateLimit } from 'express-rate-limit'
import { z } from 'zod'
import type { abrirBanco } from './banco.ts'

const NovoLink = z.object({
  url: z.url({ protocol: /^https?$/ }).max(2000),
})

export function criarApp(links: ReturnType<typeof abrirBanco>) {
  const app = express()
  app.disable('x-powered-by')
  app.use(express.static(path.join(import.meta.dirname, '../public')))

  const limite = rateLimit({ windowMs: 60_000, limit: 20, legacyHeaders: false })

  app.post('/links', limite, express.json({ limit: '5kb' }), (req, res) => {
    const dados = NovoLink.safeParse(req.body)
    if (!dados.success) {
      res.status(400).json({ erro: 'Envie um endereço http ou https' })
      return
    }
    const codigo = links.criar(dados.data.url)
    res.status(201).location(`/${codigo}`).json({ codigo })
  })

  app.get('/:codigo', (req, res) => {
    const url = links.visitar(req.params.codigo)
    if (!url) {
      res.status(404).send('Este link não existe')
      return
    }
    res.redirect(url)
  })

  return app
}
```

```ts src/server.ts
import { criarApp } from './app.ts'
import { abrirBanco } from './banco.ts'

const app = criarApp(abrirBanco('links.db'))
app.listen(3000, () => console.log('http://localhost:3000'))
```

Aceitar só `http` e `https` não é capricho. Um endereço `javascript:` em um link é uma [injeção](/conceitos/injecoes-no-express).

O redirecionamento é **302**, e não 301. O navegador **guarda** o 301 e não passa mais por você, e a contagem de visitas para.

## A página

```html public/index.html
<!doctype html>
<html lang="pt-BR">
  <meta charset="utf-8" />
  <title>Encurtador</title>
  <form id="f">
    <label>Endereço <input name="url" type="url" required /></label>
    <button>Encurtar</button>
  </form>
  <p id="saida" role="status"></p>
  <script type="module" src="/pagina.js"></script>
</html>
```

```js public/pagina.js
const saida = document.querySelector('#saida')

document.querySelector('#f').addEventListener('submit', async (evento) => {
  evento.preventDefault()
  const url = new FormData(evento.target).get('url')
  const resposta = await fetch('/links', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url }),
  })
  const dados = await resposta.json()
  saida.textContent = dados.codigo ? `${location.origin}/${dados.codigo}` : dados.erro
})
```

## Funcionando

```bash
CODIGO=$(curl -s http://localhost:3000/links -H 'Content-Type: application/json' \
  -d '{"url":"https://example.com/um/endereco/bem/comprido"}' | jq -r .codigo)

curl -i "http://localhost:3000/$CODIGO"
curl http://localhost:3000/links -H 'Content-Type: application/json' \
  -d '{"url":"javascript:alert(1)"}'
```

```http Resposta
HTTP/1.1 302 Found
Location: https://example.com/um/endereco/bem/comprido
{"erro":"Envie um endereço http ou https"}
```

## Para continuar

- Uma rota que mostra **quantas visitas** o link teve.
- **Prazo de validade**, com uma coluna de data.
- **Código escolhido** pela pessoa. Cuidado com o `UNIQUE` e com nomes como `links`.
- [Testes](/conceitos/testes-no-express): o `criarApp` já recebe o banco, então passe `abrirBanco(':memory:')`.

> [!nao] Publicar aberto para todos
>
> Encurtadores viram ferramenta de golpe, porque escondem o destino. Antes de abrir ao público, exija [login](/conceitos/login-no-express) para criar e tenha como apagar um link denunciado.

> [!atencao] O que você já praticou
>
> Rota, validação, banco, limite, arquivos estáticos e status. O [próximo projeto](/conceitos/projeto-api-da-biblioteca-com-express) usa as mesmas peças, separadas em camadas.
