> [!definicao]
>
> Por segurança, o navegador **não deixa** a página de um site ler a resposta de outro endereço. O **CORS** é o jeito de o servidor dizer: “**este** site aqui pode”. A permissão vai em cabeçalhos da resposta.

> [!analogia] Quem pode buscar a criança
>
> A escola só entrega a criança a quem está **na lista assinada pelos pais**. O porteiro confere o nome. Se a pessoa não está na lista, a criança **fica na escola**, mesmo que esteja pronta. O navegador é o porteiro, a resposta é a criança, e **você** escreve a lista.

```animacao
buscar-na-escola-express
```

## O que é outra origem

Origem é a soma de **protocolo, domínio e porta**. Mudou um, é outra:

| Página em `https://biblioteca.example` chama | É outra origem? |
| --- | --- |
| `https://biblioteca.example/api` | Não. **CORS nem entra na história** |
| `https://api.biblioteca.example` | Sim, outro domínio |
| `http://localhost:3000`, a partir de `http://localhost:5173` | Sim, outra porta |

## Liberar

```bash
npm install cors
npm install --save-dev @types/cors
```

```ts app.ts
import cors from 'cors'
import express from 'express'

const SITES = ['https://biblioteca.example', 'http://localhost:5173']

const app = express()

app.use(cors({
  origin: SITES,
  credentials: true, // só se o site envia cookies
  maxAge: 600, // guarda a permissão por dez minutos
}))
app.use(express.json())

app.put('/livros/:id', (req, res) => {
  res.json({ id: Number(req.params.id) })
})

app.listen(3000)
```

```bash
curl -i -X PUT http://localhost:3000/livros/1 -H 'Origin: https://biblioteca.example'
```

```http Site da lista
HTTP/1.1 200 OK
Access-Control-Allow-Origin: https://biblioteca.example
Vary: Origin
Access-Control-Allow-Credentials: true
{"id":1}
```

```bash
curl -i -X PUT http://localhost:3000/livros/1 -H 'Origin: https://outro.example'
```

```http Site de fora
HTTP/1.1 200 OK
Vary: Origin
Access-Control-Allow-Credentials: true
{"id":1}
```

Olhe bem a segunda: a rota **rodou** e respondeu 200. Só faltou o `Access-Control-Allow-Origin`, e por isso o navegador **esconde** a resposta. O servidor não barrou nada.

## A pergunta antes do pedido

Para um `PUT`, um `DELETE` ou um corpo em JSON, o navegador **pergunta antes**, com o método `OPTIONS`. Isso se chama *preflight*:

```bash
curl -i -X OPTIONS http://localhost:3000/livros/1 \
  -H 'Origin: https://biblioteca.example' \
  -H 'Access-Control-Request-Method: PUT'
```

```http Resposta
HTTP/1.1 204 No Content
Access-Control-Allow-Origin: https://biblioteca.example
Vary: Origin, Access-Control-Request-Headers
Access-Control-Allow-Credentials: true
Access-Control-Allow-Methods: GET,HEAD,PUT,PATCH,POST,DELETE
Access-Control-Max-Age: 600
```

O pacote `cors` responde sozinho. Por isso ele vem **antes** do login: a pergunta chega sem cookie e sem token. Se o seu `exigirLogin` responder 401 a ela, nada funciona.

## Os erros mais comuns

| No console do navegador | O que houve |
| --- | --- |
| *No 'Access-Control-Allow-Origin' header* | O site não está na lista, ou a rota **quebrou antes** do `cors` |
| Fala em *wildcard* e *credentials* | Você usou `*` com cookies. Escreva os endereços |
| O *preflight* não tem status de sucesso | Algo respondeu ao `OPTIONS` antes do `cors` |

O endereço na lista vai **sem barra no fim**: `https://biblioteca.example`.

## Precisa mesmo?

O jeito mais simples é **não precisar**. Se um [proxy](/conceitos/deploy-do-express) entrega o site em `/` e a API em `/api`, tudo tem a mesma origem. Em desenvolvimento, o Vite faz isso com a opção `server.proxy`.

> [!nao] Devolver qualquer origem que chegar
>
> `origin: true` com `credentials: true` diz “qualquer site pode ler os dados de quem está logado”. É o mesmo que não ter porteiro.

> [!atencao] CORS não é cadeado
>
> Ele controla quem **lê**, no navegador. Não impede `curl`, robôs nem o [envio](/conceitos/csrf-no-express) de um formulário. Quem protege a rota é o [login](/conceitos/login-no-express).
