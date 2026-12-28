> [!definicao]
>
> **Servir** um modelo é deixá-lo disponível para outros programas, por um endereço na rede. O **contrato** diz o que mandar, o que volta e o que acontece quando algo está errado.

> [!analogia] O balcão da farmácia
>
> Você entrega a receita. O farmacêutico confere **antes** de ir à prateleira: nome, dose, assinatura. Faltou a dose? Ele devolve na hora e diz **o que** falta. Com uma lista de dez remédios, ele entrega nove e explica o décimo. Ninguém fecha a farmácia porque uma receita veio ilegível.

```animacao
balcao-da-farmacia-ml
```

## FastAPI e Pydantic

O **FastAPI** transforma funções Python em endereços HTTP. O **Pydantic** descreve os dados e recusa o que não combina. O modelo entra na memória uma vez, no `lifespan`, o trecho que roda quando o serviço liga e desliga:

```py app.py
from contextlib import asynccontextmanager
from typing import Annotated
import numpy as np
from fastapi import FastAPI, Request  # pip install fastapi uvicorn
from pydantic import BaseModel, ConfigDict, Field
from sklearn.linear_model import LogisticRegression

class Conta(BaseModel):
    model_config = ConfigDict(extra="forbid")
    dias_sem_acesso: Annotated[float, Field(ge=0, le=3650)]
    acessos_30d: Annotated[int, Field(ge=0)]

class Previsao(BaseModel):
    score: float
    avisar: bool
    versao: str

@asynccontextmanager
async def ciclo(app):
    r = np.random.default_rng(69)
    X = np.column_stack([r.exponential(6, 2000), r.poisson(12, 2000)])
    y = r.random(2000) < 1 / (1 + np.exp(-(0.3 * X[:, 0] - 0.2 * X[:, 1])))
    app.state.modelo = LogisticRegression().fit(X, y)  # na vida real: carregar do registro
    yield  # daqui em diante, o serviço atende

app = FastAPI(lifespan=ciclo)

@app.post("/prever")
def prever(conta: Conta, request: Request) -> Previsao:
    p = request.app.state.modelo.predict_proba([[conta.dias_sem_acesso, conta.acessos_30d]])[
        0, 1
    ]
    return Previsao(score=round(float(p), 4), avisar=p >= 0.3, versao="inatividade-1")
```

```py
from fastapi.testclient import TestClient
from app import app

with TestClient(app) as c:  # o "with" executa o lifespan
    r = c.post("/prever", json={"dias_sem_acesso": 14, "acessos_30d": 3})
    print(r.status_code, r.json())
    for ruim in (
        {"dias_sem_acesso": -2, "acessos_30d": 3},
        {"dias_sem_acesso": 14},
        {"dias_sem_acesso": 14, "acessos_30d": 3, "cpf": "x"},
    ):
        r = c.post("/prever", json=ruim)
        e = r.json()["detail"][0]
        print(r.status_code, e["loc"][-1], "|", e["msg"])
```

```text
200 {'score': 0.9772, 'avisar': True, 'versao': 'inatividade-1'}
422 dias_sem_acesso | Input should be greater than or equal to 0
422 acessos_30d | Field required
422 cpf | Extra inputs are not permitted
```

Fora dos testes, quem liga o serviço é `uvicorn app:app`. A documentação do contrato sai pronta em `/docs`.

A função usa `def`, e não `async def`. É de propósito: a previsão ocupa o processador, e o FastAPI põe funções `def` em outra linha de execução. Dentro de um `async def`, ela travaria **todos** os pedidos.

## gRPC, Protobuf e evolução de contrato

O [gRPC](/conceitos/o-que-e-grpc) é uma alternativa ao HTTP com JSON. O contrato fica em um arquivo `.proto`, e o código dos dois lados é **gerado** a partir dele. As mensagens viajam em binário, menores. Combina com serviços internos que conversam muito; para navegador e parceiros, JSON é mais prático. Veja [gRPC ou REST](/conceitos/grpc-ou-rest).

O contrato vai mudar. No Protobuf, cada campo tem um **número**, e é ele que viaja, não o nome. Aqui, a versão 2 ganhou um campo:

```proto v1.proto
syntax = "proto3";
package inatividade.v1;
message Previsao { double score = 1; string versao = 2; }
```

```proto v2.proto
syntax = "proto3";
package inatividade.v2;
message Previsao { double score = 1; string versao = 2; string motivo = 3; }
```

```bash
python -m grpc_tools.protoc -I. --python_out=. v1.proto v2.proto && ls *_pb2.py
```

```text
v1_pb2.py
v2_pb2.py
```

```py
import json, v1_pb2, v2_pb2

novo = v2_pb2.Previsao(score=0.83, versao="inatividade-2", motivo="14 dias sem acesso")
antigo = v1_pb2.Previsao.FromString(novo.SerializeToString())  # cliente velho, servidor novo
print("cliente antigo lê:", antigo.score, antigo.versao)
recente = v2_pb2.Previsao.FromString(
    v1_pb2.Previsao(score=0.4, versao="inatividade-1").SerializeToString()
)
print(
    "cliente novo lê:  ", recente.score, recente.versao, "| motivo vazio:", repr(recente.motivo)
)
em_json = json.dumps({"score": 0.83, "versao": "inatividade-2", "motivo": "14 dias sem acesso"})
print(f"tamanho: {len(novo.SerializeToString())} bytes, contra {len(em_json.encode())} em JSON")
```

```text
cliente antigo lê: 0.83 inatividade-2
cliente novo lê:   0.4 inatividade-1 | motivo vazio: ''
tamanho: 44 bytes, contra 74 em JSON
```

Os dois lados sobreviveram à mudança. Regras para continuar assim: **acrescente** campos com números novos, nunca reaproveite um número antigo, e trate a ausência. A lista completa está em [evoluir um proto](/conceitos/evoluir-um-proto). As mesmas regras valem para JSON, só que ninguém confere por você.

E o contrato do modelo vai além do formato. Se a versão 2 passa a devolver scores em **outra escala**, nada quebra no código, e o limiar do cliente deixa de fazer sentido. Mudou o significado? É outro contrato.

## Entrada em lote e erros por item

Prever 100 contas em um pedido é muito mais rápido que em 100 pedidos. A dúvida é o que fazer quando **uma** vem errada. Responda item por item:

```py
import time
from fastapi import Body
from pydantic import ValidationError

@app.post("/prever-lote")
def prever_lote(
    request: Request, itens: Annotated[list[dict], Body(min_length=1, max_length=1000)]
):
    respostas, validas = [], []
    for i, item in enumerate(itens):
        try:
            validas.append((i, Conta(**{k: v for k, v in item.items() if k != "id"})))
            respostas.append({"id": item.get("id")})
        except ValidationError as e:
            x = e.errors()[0]
            respostas.append({"id": item.get("id"), "erro": f"{x['loc'][0]}: {x['msg']}"})
    if validas:  # uma conta só, para todas de uma vez
        p = request.app.state.modelo.predict_proba(
            [[c.dias_sem_acesso, c.acessos_30d] for _, c in validas]
        )[:, 1]
        for (i, _), v in zip(validas, p):
            respostas[i] |= {"score": round(float(v), 4), "avisar": bool(v >= 0.3)}
    return {
        "versao": "inatividade-1",
        "ok": len(validas),
        "erros": len(itens) - len(validas),
        "itens": respostas,
    }

with TestClient(app) as c:
    lote = [
        {"id": "a", "dias_sem_acesso": 14, "acessos_30d": 3},
        {"id": "b", "dias_sem_acesso": "ontem", "acessos_30d": 3},
        {"id": "c", "dias_sem_acesso": 1, "acessos_30d": 20},
    ]
    r = c.post("/prever-lote", json=lote).json()
    print({k: r[k] for k in ("versao", "ok", "erros")})
    for item in r["itens"]:
        print(" ", item)
    muitos = [{"id": i, "dias_sem_acesso": i % 40, "acessos_30d": i % 25} for i in range(200)]
    t = time.perf_counter()
    c.post("/prever-lote", json=muitos)
    lote_s = time.perf_counter() - t
    t = time.perf_counter()
    for m in muitos:
        c.post("/prever", json={k: v for k, v in m.items() if k != "id"})
    print(
        "200 contas em um lote foi mais rápido que uma a uma?",
        time.perf_counter() - t > 5 * lote_s,
    )
```

```text
{'versao': 'inatividade-1', 'ok': 2, 'erros': 1}
  {'id': 'a', 'score': 0.9772, 'avisar': True}
  {'id': 'b', 'erro': 'dias_sem_acesso: Input should be a valid number, unable to parse string as a number'}
  {'id': 'c', 'score': 0.021, 'avisar': False}
200 contas em um lote foi mais rápido que uma a uma? True
```

A última linha compara com folga: o lote levou menos de **um quinto** do tempo. Três cuidados: devolva o `id` de quem chamou, limite o tamanho do lote, e diga no topo quantos deram certo. Responder 200 com erros escondidos lá dentro engana quem só olha o código.

> [!sim] Devolva a versão em toda resposta
>
> Quando alguém perguntar “por que a conta X recebeu aviso?”, a versão é o começo da resposta.

> [!nao] Aceitar qualquer JSON e torcer
>
> Uma coluna a menos vira zero, e o modelo responde com segurança. Recuse na porta, com uma mensagem que diga o que falta.

> [!atencao] Não arredonde antes de decidir
>
> O exemplo decide com o valor cheio e arredonda só para mostrar. Quem decide depois de arredondar troca a resposta de quem está bem no limiar.
