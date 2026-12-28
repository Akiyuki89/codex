> [!definicao]
>
> O **Express.js** é um **framework** (um conjunto de ferramentas com um jeito de trabalhar) para criar **servidores** em [Node.js](/tecnologias/nodejs). Ele recebe cada pedido que chega pela internet, descobre **qual função deve responder** e ajuda a montar a resposta.

> [!analogia] A agência dos correios
>
> Cartas chegam o dia todo. Alguém lê o **endereço**, põe cada uma no **escaninho** certo, e o responsável escreve a **resposta**. Você não quer inventar esse serviço do zero: quer só decidir o que cada setor responde. O Express é a agência pronta. Esta trilha inteira se passa dentro dela.

```animacao
agencia-dos-correios-express
```

## O que é um servidor

Um **servidor** é um programa que fica **ligado, esperando pedidos**. O navegador pede uma página, o aplicativo pede uma lista, e ele responde. A língua dessa conversa se chama [HTTP](/conceitos/http).

## Sem o Express

O Node já sabe criar um servidor sozinho. Só que ele entrega o pedido **cru**, e ler o endereço é com você:

```js sem-express.js
import { createServer } from 'node:http'

const servidor = createServer((req, res) => {
  if (req.method === 'GET' && req.url === '/livros') {
    res.setHeader('Content-Type', 'application/json')
    res.end(JSON.stringify([{ id: 1, titulo: 'Torto Arado' }]))
    return
  }
  res.statusCode = 404
  res.end('Não encontrado')
})

servidor.listen(3000)
```

Com um endereço, tudo bem. Com quarenta, o `if` vira uma escada sem fim. E `/livros?pagina=2` já não é igual a `/livros`.

## Com o Express

```js com-express.js
import express from 'express'

const app = express()

app.get('/livros', (req, res) => {
  res.json([{ id: 1, titulo: 'Torto Arado' }])
})

app.listen(3000)
```

- **`express()`** cria a aplicação, a sua agência.
- **`app.get('/livros', …)`** diz: quando pedirem `/livros`, chame esta função.
- **`res.json(…)`** transforma o dado em texto JSON e envia.
- **`app.listen(3000)`** abre as portas e começa a esperar.

Um pedido, feito pelo terminal:

```bash
curl http://localhost:3000/livros
```

```json Resposta
[{"id":1,"titulo":"Torto Arado"}]
```

Endereço que ninguém cadastrou recebe um 404, sem você escrever nada.

## O que ele faz, e o que deixa com você

| O Express cuida de | Você escolhe |
| --- | --- |
| Encontrar a função certa para cada endereço | O [banco de dados](/conceitos/banco-de-dados-no-express) |
| Passar o pedido por etapas, os [middlewares](/conceitos/middleware-do-express) | Como [validar](/conceitos/validacao-no-express) o que chega |
| Ler JSON, formulários e arquivos estáticos | O [login](/conceitos/login-no-express) e as permissões |
| Enviar JSON, páginas e arquivos | A [organização das pastas](/conceitos/camadas-no-express) |

Ele se define como um framework *minimalist and unopinionated*: pequeno e **sem opinião** sobre o resto. Isso dá liberdade. Também dá trabalho, porque ninguém decide por você.

## Quando usar

> [!sim] Bom para
>
> APIs, sites montados no servidor, protótipos e serviços pequenos ou médios. Também para aprender: há muito material, e pouca coisa fica escondida.

> [!nao] Pense duas vezes
>
> Se o time quer tudo decidido de fábrica (banco, login, estrutura), veja os [outros frameworks](/conceitos/express-ou-outro-framework) antes.

## O que saber antes

Você precisa de [JavaScript](/tecnologias/javascript) básico: funções, objetos, listas, `import` e [async/await](/conceitos/async-await). Do [Node.js](/conceitos/introducao-ao-nodejs), basta saber rodar um arquivo.

> [!atencao] Cuidado com tutoriais antigos
>
> A versão 5 saiu em setembro de 2024 e mudou detalhes que quebram exemplos da 4, como `app.get('*')`. Se um código copiado falhar, confira a lista de [mudanças da 4 para a 5](/conceitos/migrar-do-express-4).
