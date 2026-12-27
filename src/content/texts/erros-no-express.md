> [!definicao]
>
> Um **tratador de erros** (*error handler*) é um middleware com **quatro** parâmetros: `(erro, req, res, next)`. Quando algo falha em qualquer rota, o Express **pula** o resto da fila e entrega o erro a ele.

> [!analogia] A rede do trapezista
>
> Embaixo do trapézio há **uma rede só**, para todos os números. O artista não leva uma rede no bolso. Se cai, cai nela, e o público ouve: “um momento, por favor”. O que houve com o cabo é assunto da **equipe técnica**, e não do microfone.

```animacao
rede-do-trapezista-express
```

## Sem rede

Sem tratador, o Express usa o padrão dele. Em desenvolvimento, ele manda ao cliente **o caminho dos seus arquivos**:

```ts sem-rede.ts
import express from 'express'

const app = express()

app.get('/livros', (req, res) => {
  throw new Error('Banco fora do ar')
})

app.listen(3000)
```

```bash
curl http://localhost:3000/livros
```

```text Resposta resumida
<pre>Error: Banco fora do ar&nbsp;at file:///home/ana/biblioteca/sem-rede.ts:6:9…
```

Com a variável `NODE_ENV=production`, ele manda só “Internal Server Error”. É melhor do que vazar, e pouco para quem usa a sua API.

## Com rede

```ts app.ts
import express, { type ErrorRequestHandler } from 'express'

const app = express()

app.get('/livros', (req, res) => {
  throw new Error('Banco fora do ar')
})

// 1. ninguém pegou o pedido
app.use((req, res) => {
  res.status(404).json({ erro: 'Endereço não encontrado' })
})

// 2. alguém pegou, e deu errado
const tratarErros: ErrorRequestHandler = (erro, req, res, next) => {
  if (res.headersSent) {
    next(erro)
    return
  }
  console.error(erro)
  res.status(500).json({ erro: 'Algo deu errado do nosso lado' })
}
app.use(tratarErros)

app.listen(3000)
```

```bash
curl http://localhost:3000/livros
curl http://localhost:3000/lirvos
```

```json Resposta
{"erro":"Algo deu errado do nosso lado"}
{"erro":"Endereço não encontrado"}
```

O detalhe foi para o terminal do servidor. O cliente recebeu uma frase e um status honesto.

## Quatro parâmetros, sempre

O Express reconhece o tratador **contando os parâmetros** da função. Com três, ele a trata como um middleware comum, e os erros passam direto:

> [!nao] Apagar o next porque não usa
>
> `app.use((erro, req, res) => …)` tem três parâmetros. O Express entende “req, res, next”, e nada funciona como você espera. Mantenha os quatro.

## Os dois no fim

**A ordem do arquivo**

```fluxo
Middlewares
Todas as rotas
O 404, sem caminho
O tratador de erros
```

- **O 404** pega o que passou por todas as rotas sem resposta. Por isso não precisa de caminho: chegou ali, não existe.
- **O tratador** só recebe erros do que veio **antes** dele.

O 404 de um endereço inventado é diferente do 404 de um **livro** que não existe. Esse é a rota quem responde, porque só ela sabe procurar.

## Já comecei a responder

O `res.headersSent` diz se a resposta já saiu. Se um [download](/conceitos/enviar-arquivos-no-express) falha no meio, não dá para trocar o status. Ao chamar `next(erro)`, você devolve o caso ao Express, que **corta a conexão**. O cliente percebe que veio incompleto.

## Quem vê o quê

| | Quem programa | Quem usa |
| --- | --- | --- |
| Mensagem original | Sim | Não |
| Caminhos e linhas | Sim | Nunca |
| O que fazer agora | | Sim |
| Um número para citar no suporte | Sim | Sim |

Esse número é o [ID do pedido](/conceitos/logs-no-express), que liga a reclamação à linha do log.

> [!atencao] O tratador não pode falhar
>
> Se ele próprio lançar um erro, o padrão do Express assume, e em desenvolvimento ele mostra tudo. Deixe o tratador curto, sem consulta a banco e sem conta que possa quebrar.
