> [!definicao]
>
> **Topologia** é o desenho de quem fala com quem. A forma comum tem três peças: uma **camada de produto** (NestJS), um **serviço de modelo** (Python) e uma **fila** para o que não precisa de resposta imediata.

> [!analogia] A recepção e o laboratório
>
> No hospital, a **recepção** confere seu documento, seu convênio e o pedido. O **laboratório**, lá dentro, só recebe tubos com etiqueta. Ele não discute convênio. O exame rápido sai enquanto você espera. O demorado gera um **protocolo**: “volte com este número”. E o tubo que deu problema três vezes vai para uma prateleira à parte, para alguém olhar.

```animacao
recepcao-e-laboratorio-ml
```

## NestJS como camada de produto e identidade

Cada peça tem um motivo para mudar. O preço do plano muda na camada de produto. O modelo muda no serviço dele. Por que separar?

| NestJS | Python |
| --- | --- |
| Quem é o usuário e de qual cliente | Não sabe |
| Limite de uso, plano, cobrança | Não sabe |
| O que fazer com o score | Não sabe |
| — | Preparo, modelo, versão |

O exemplo tem um [guard](/conceitos/guards-do-nestjs), que descobre o cliente pela chave, e um serviço que chama o modelo com **prazo**. Se o modelo não responde, entra uma regra simples:

```ts src/main.ts
import "reflect-metadata";
import { BadRequestException, Body, CanActivate, Controller, ExecutionContext, Injectable, Module, Post, Req,
  UnauthorizedException, UseGuards } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";

interface Conta { dias_sem_acesso: number; acessos_30d: number }
interface Resultado { score: number | null; avisar: boolean; versao: string; origem: "modelo" | "regra" }
type Pedido = { headers: Record<string, string | undefined>; tenant?: string };

const CHAVES: Record<string, string> = { "chave-acme": "acme" };          // de verdade: banco e hash

@Injectable()
class ChaveGuard implements CanActivate {
  canActivate(ctx: ExecutionContext): boolean {
    const req = ctx.switchToHttp().getRequest<Pedido>();
    req.tenant = CHAVES[req.headers["x-api-key"] ?? ""];
    if (!req.tenant) throw new UnauthorizedException("chave inválida");
    return true;
  }
}

@Injectable()
class PrevisaoService {
  async prever(conta: Conta, tenant: string): Promise<Resultado> {
    try {
      const r = await fetch(`${process.env.MODELO_URL}/prever`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-tenant": tenant },
        body: JSON.stringify(conta),
        signal: AbortSignal.timeout(300),                                  // prazo: 300 ms
      });
      if (!r.ok) throw new Error(`modelo respondeu ${r.status}`);
      return { ...((await r.json()) as Omit<Resultado, "origem">), origem: "modelo" };
    } catch {
      return { score: null, avisar: conta.dias_sem_acesso >= 10, versao: "regra-1", origem: "regra" };
    }
  }
}

@Controller("inatividade")
@UseGuards(ChaveGuard)
class InatividadeController {
  constructor(private readonly previsao: PrevisaoService) {}

  @Post()
  prever(@Body() c: Partial<Conta>, @Req() req: Pedido): Promise<Resultado> {
    if (typeof c?.dias_sem_acesso !== "number" || typeof c.acessos_30d !== "number")
      throw new BadRequestException("envie dias_sem_acesso e acessos_30d como números");
    return this.previsao.prever({ dias_sem_acesso: c.dias_sem_acesso, acessos_30d: c.acessos_30d }, req.tenant!);
  }
}

@Module({ controllers: [InatividadeController], providers: [PrevisaoService, ChaveGuard] })
class AppModule {}

const app = await NestFactory.create(AppModule, { logger: ["error"] });
app.enableShutdownHooks();
await app.listen(Number(process.env.PORT), "127.0.0.1");
```

## Serviço Python com modelo carregado no início

O lado de cá é pequeno. O modelo entra na memória quando o processo começa, e os pedidos já o encontram pronto:

```py modelo.py
import time
from contextlib import asynccontextmanager
import numpy as np
from fastapi import FastAPI, Request
from pydantic import BaseModel
from sklearn.linear_model import LogisticRegression

class Conta(BaseModel):
    dias_sem_acesso: float
    acessos_30d: int

@asynccontextmanager
async def ciclo(app):
    r = np.random.default_rng(69)
    X = np.column_stack([r.exponential(6, 2000), r.poisson(12, 2000)])
    app.state.modelo = LogisticRegression().fit(
        X, r.random(2000) < 1 / (1 + np.exp(-(0.3 * X[:, 0] - 0.2 * X[:, 1])))
    )
    yield

app = FastAPI(lifespan=ciclo)

@app.post("/prever")
def prever(c: Conta, request: Request):
    if c.acessos_30d == 999:
        time.sleep(1)  # só para ensaiar a lentidão
    p = float(
        request.app.state.modelo.predict_proba([[c.dias_sem_acesso, c.acessos_30d]])[0, 1]
    )
    return {"score": round(p, 4), "avisar": p >= 0.3, "versao": "inatividade-1"}
```

Com os dois ligados, quatro pedidos: sem chave, normal, com o modelo lento e com o modelo **desligado**.

```bash
npx tsc
python -m uvicorn modelo:app --port 8711 --log-level warning & PY=$!
MODELO_URL=http://127.0.0.1:8711 PORT=8712 node dist/main.js & NODE=$!
sleep 6
pedir() { curl -s -X POST http://127.0.0.1:8712/inatividade -H 'content-type: application/json' "$@"; echo; }
pedir -d '{"dias_sem_acesso":14,"acessos_30d":3}'
pedir -H 'x-api-key: chave-acme' -d '{"dias_sem_acesso":14,"acessos_30d":3}'
pedir -H 'x-api-key: chave-acme' -d '{"dias_sem_acesso":14,"acessos_30d":999}'
kill $PY; wait $PY 2>/dev/null
pedir -H 'x-api-key: chave-acme' -d '{"dias_sem_acesso":14,"acessos_30d":3}'
kill $NODE
```

```text
{"message":"chave inválida","error":"Unauthorized","statusCode":401}
{"score":0.9772,"avisar":true,"versao":"inatividade-1","origem":"modelo"}
{"score":null,"avisar":true,"versao":"regra-1","origem":"regra"}
{"score":null,"avisar":true,"versao":"regra-1","origem":"regra"}
```

O cliente sempre teve resposta, e o campo `origem` conta **de onde** ela veio. Sem ele, o painel mostraria o modelo “funcionando” durante uma queda.

O serviço de modelo não confere quem é o usuário. Por isso, ele só pode ser alcançado pela rede interna, e nunca pela internet.

## Jobs assíncronos com SQS e DLQ

Recalcular o score de 50 mil contas leva minutos. Ninguém segura uma conexão aberta por isso. O NestJS guarda o pedido, devolve um **código de acompanhamento** e põe uma mensagem na fila. Um **worker** Python a pega quando puder.

O **SQS** é a fila gerenciada da AWS. Duas regras explicam quase tudo:

- Ao ler, a mensagem fica **invisível** por um tempo. Se o worker terminar, ele a apaga. Se cair, ela reaparece para outro.
- Depois de um número de leituras sem sucesso (`maxReceiveCount`), ela vai para a **DLQ** (*dead-letter queue*), a [fila das mensagens com problema](/conceitos/dead-letter-queue).

O envio em TypeScript. O trecho foi **compilado, e não executado**, porque pede uma conta na AWS:

```ts src/fila.ts
import { SendMessageCommand, SQSClient } from "@aws-sdk/client-sqs";

const sqs = new SQSClient({});

export async function pedirRecalculo(tenant: string, jobId: string): Promise<{ jobId: string }> {
  // a mensagem leva o endereço do trabalho, e não os dados
  const corpo = JSON.stringify({ jobId, tenant, versao: "inatividade-1" });
  await sqs.send(new SendMessageCommand({ QueueUrl: process.env.FILA_URL, MessageBody: corpo }));
  return { jobId };
}
```

E o comportamento da fila, imitado em memória, para ver a DLQ agir:

```py
class Fila:  # imitação: só as duas regras acima
    def __init__(self, max_recebimentos):
        self.msgs, self.dlq, self.max = [], [], max_recebimentos

    def enviar(self, corpo):
        self.msgs.append({"corpo": corpo, "vezes": 0})

    def receber(self):
        while self.msgs:
            m = self.msgs.pop(0)
            m["vezes"] += 1
            if m["vezes"] > self.max:
                self.dlq.append(m["corpo"])
                continue
            return m

    def devolver(self, m):
        self.msgs.append(m)  # a invisibilidade venceu sem ninguém apagar

fila, feitos = Fila(max_recebimentos=3), {}
for corpo in (
    {"job": "r1", "contas": 3},
    {"job": "r2", "contas": None},
    {"job": "r1", "contas": 3},
):
    fila.enviar(corpo)
while m := fila.receber():
    job = m["corpo"]["job"]
    if job in feitos:
        print(job, "já feito, ignora")
        continue  # a fila pode entregar duas vezes
    try:
        feitos[job] = sum(range(m["corpo"]["contas"]))
        print(job, "pronto")
    except TypeError:
        print(job, f"falhou (tentativa {m['vezes']})")
        fila.devolver(m)
print("na DLQ:", fila.dlq)
```

```text
r1 pronto
r2 falhou (tentativa 1)
r1 já feito, ignora
r2 falhou (tentativa 2)
r2 falhou (tentativa 3)
na DLQ: [{'job': 'r2', 'contas': None}]
```

O `r1` chegou duas vezes e foi feito **uma**: a fila padrão do SQS pode repetir entregas, e o [consumidor idempotente](/conceitos/consumidor-idempotente) resolve. O `r2` está quebrado de nascença. Sem a DLQ, ele voltaria para sempre, ocupando o worker.

> [!sim] Um alarme na DLQ
>
> Qualquer mensagem ali é um pedido de alguém que não foi atendido. A fila de problemas que ninguém olha é uma lixeira.

> [!nao] Separar em serviços sem precisar
>
> Um produto só em Python, com um modelo leve, pode ter tudo no mesmo processo. Cada fronteira soma rede, deploy e um jeito novo de falhar.

> [!atencao] O tempo de invisibilidade tem de passar do tempo de trabalho
>
> Se o worker leva 5 minutos e a mensagem reaparece em 2, outro começa o mesmo job enquanto o primeiro ainda roda. Ajuste o tempo, ou peça mais prazo no meio do trabalho.
