> [!definicao]
>
> Um **tempo limite** é a decisão de **parar de esperar**. O Express não tem um: se o serviço que você chama nunca responde, a sua rota também não. O pedido fica pendurado, e com ele a conexão e a memória.

> [!analogia] O amigo atrasado no cinema
>
> Vocês marcaram às sete. Você espera na porta **até sete e quinze** e entra. Quem não combina um limite perde o filme, e a fila atrás dele também espera. E se **ele avisa** que desistiu, você entra na hora, sem esperar os quinze minutos.

```animacao
amigo-no-cinema-express
```

## Um prazo para cada espera

```ts capas.ts
export class ServicoLento extends Error {}

export async function buscarCapa(isbn: string, clienteSaiu: AbortSignal): Promise<string> {
  const prazo = AbortSignal.timeout(800)
  try {
    const resposta = await fetch(`http://127.0.0.1:4600/capas/${encodeURIComponent(isbn)}`, {
      signal: AbortSignal.any([prazo, clienteSaiu]),
    })
    return await resposta.text()
  } catch (erro) {
    if (prazo.aborted) throw new ServicoLento('O serviço de capas demorou', { cause: erro })
    throw erro
  }
}
```

```ts app.ts
import express, { type ErrorRequestHandler } from 'express'
import { buscarCapa, ServicoLento } from './capas.ts'

const app = express()

app.get('/capas/:isbn', async (req, res) => {
  const capa = await buscarCapa(req.params.isbn, req.signal)
  res.send(capa)
})

const tratarErro: ErrorRequestHandler = (erro, req, res, next) => {
  if (req.signal.aborted) return // não há mais ninguém para responder
  if (erro instanceof ServicoLento) {
    res.status(504).json({ erro: 'Tente de novo em instantes' })
    return
  }
  next(erro)
}
app.use(tratarErro)

app.listen(3000)
```

- **`AbortSignal.timeout(800)`** cancela sozinho depois de 800 ms.
- **`req.signal`** cancela quando o cliente fecha a página. Existe desde o Node 26.7.
- **`AbortSignal.any`** junta os dois: vale o que vier primeiro.

O serviço de capas do laboratório demora três segundos:

```bash
curl -w '\n%{http_code} em %{time_total}s\n' http://localhost:3000/capas/9788500000001
```

```text Resposta
{"erro":"Tente de novo em instantes"}
504 em 0.806006s
```

Sem o prazo, seriam três segundos. Se o serviço nunca respondesse, seria para sempre.

## Em Node mais antigo

Sem o `req.signal`, crie o seu:

```ts Antes do Node 26.7
import type { Request, Response } from 'express'

export function sinalDoCliente(req: Request, res: Response): AbortSignal {
  const controle = new AbortController()
  res.on('close', () => {
    if (!res.writableFinished) controle.abort()
  })
  return controle.signal
}
```

## Os prazos que já existem

| Onde | Padrão | Protege de |
| --- | --- | --- |
| `server.headersTimeout` | 60 segundos | Quem manda os cabeçalhos gota a gota |
| `server.requestTimeout` | 5 minutos | Quem manda o corpo devagar demais |
| `server.keepAliveTimeout` | 5 segundos | Conexão parada entre dois pedidos |
| Tempo da **sua resposta** | **Nenhum** | Nada. Essa parte é sua |

O `app.listen` devolve o servidor, e nele você ajusta esses valores. Se o balanceador da frente reaproveita conexões, deixe o `keepAliveTimeout` do Node **maior** que o dele. Senão, o Node fecha uma conexão que o balanceador ia usar, e aparece um 502 de vez em quando.

## De fora para dentro

**Cada um espera menos que o anterior**

```fluxo
O navegador ou aplicativo: 30 segundos
O proxy: 15 segundos
A sua rota: 10 segundos
O banco e os serviços: 3 segundos
```

Se o proxy desiste **antes** da rota, o cliente vê um erro genérico, e o seu servidor continua trabalhando para ninguém. No PostgreSQL, a opção `statement_timeout` do `pg` cancela a consulta que passou da hora.

> [!nao] Responder 504 e deixar o trabalho correndo
>
> Um `setTimeout` que só envia a resposta não cancela nada. A consulta segue, e a conexão continua presa. **Cancele** o trabalho, passando o sinal adiante.

> [!atencao] Demora de propósito?
>
> Se a tarefa leva mais que alguns segundos, o prazo não é a solução. Responda 202 e faça [em segundo plano](/conceitos/tarefas-em-segundo-plano-no-express).
