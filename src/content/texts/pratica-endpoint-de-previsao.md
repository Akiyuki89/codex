> [!definicao]
>
> Nesta prática, você publica um modelo atrás de um endereço HTTP que devolve **score**, **decisão** e **versão**. Depois prova duas coisas: ele responde **igual** ao cálculo em lote, e tem uma saída quando o tempo **estoura**.

> [!analogia] O placar e a súmula
>
> O **placar** do estádio mostra o jogo ao vivo. A **súmula** é escrita com calma pelo juiz, no fim. Se o placar diz 2 a 1 e a súmula diz 1 a 1, alguém contou errado, e é melhor descobrir antes de entregar a taça. E, se o placar apaga no meio do jogo, o locutor anuncia os gols, avisando: “sem placar no momento”.

```animacao
placar-e-sumula-ml
```

## O desafio

Crie um endpoint de previsão que devolva score, decisão e versão. Teste equivalência com o lote offline e comportamento sob timeout.

## 1. O pacote, treinado uma vez

O preparo, o modelo, o limiar e a versão vão para um arquivo só. O formato **skops** guarda modelos do scikit-learn sem executar código ao abrir:

```py treinar.py
import hashlib, json
import numpy as np, pandas as pd, skops.io as sio  # pip install skops
from sklearn.compose import make_column_transformer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

r = np.random.default_rng(690)
n = 4000
contas = pd.DataFrame(
    {
        "conta": np.arange(n),
        "dias_sem_acesso": r.exponential(6, n).round(1),
        "acessos_30d": r.poisson(12, n),
        "plano": r.choice(["gratis", "pro", "empresa"], n),
    }
)
chance = 1 / (
    1
    + np.exp(
        -(
            0.3 * contas.dias_sem_acesso
            - 0.2 * contas.acessos_30d
            + 0.8 * (contas.plano == "gratis")
        )
    )
)
parou = (r.random(n) < chance).astype(int)

preparo = make_column_transformer(
    (StandardScaler(), ["dias_sem_acesso", "acessos_30d"]),
    (OneHotEncoder(handle_unknown="ignore"), ["plano"]),
)
modelo = make_pipeline(preparo, LogisticRegression()).fit(contas.iloc[:3000], parou[:3000])
sio.dump(modelo, "modelo.skops")
digital = hashlib.sha256(open("modelo.skops", "rb").read()).hexdigest()[:8]
json.dump({"versao": f"inatividade-{digital}", "limiar": 0.3}, open("pacote.json", "w"))
contas.iloc[3000:].to_csv("novas.csv", index=False)  # contas que o treino não viu
print("pacote gravado | contas novas:", len(contas) - 3000)
```

```text
pacote gravado | contas novas: 1000
```

## 2. O serviço

O prazo é do **serviço**: 200 ms. O cabeçalho `x-ensaio` existe só para o teste atrasar o modelo de propósito.

```py servico.py
import asyncio, json, time
from contextlib import asynccontextmanager
from typing import Annotated, Literal
import pandas as pd, skops.io as sio
from fastapi import FastAPI, Header, Request
from pydantic import BaseModel, ConfigDict, Field

PRAZO = 0.2

class Conta(BaseModel):
    model_config = ConfigDict(extra="forbid")
    dias_sem_acesso: Annotated[float, Field(ge=0)]
    acessos_30d: Annotated[int, Field(ge=0)]
    plano: Literal["gratis", "pro", "empresa"]

class Resposta(BaseModel):
    score: float | None
    avisar: bool
    versao: str
    origem: Literal["modelo", "regra"]

@asynccontextmanager
async def ciclo(app):
    app.state.modelo, app.state.pacote = sio.load("modelo.skops"), json.load(
        open("pacote.json")
    )
    app.state.modelo.predict_proba(
        pd.DataFrame([{"dias_sem_acesso": 1.0, "acessos_30d": 1, "plano": "pro"}])
    )  # aquece
    yield

app = FastAPI(lifespan=ciclo)

def calcular(modelo, conta, atraso):
    time.sleep(atraso)
    return float(modelo.predict_proba(pd.DataFrame([conta.model_dump()]))[0, 1])

@app.post("/prever")
async def prever(
    conta: Conta, request: Request, x_ensaio: float = Header(default=0)
) -> Resposta:
    s = request.app.state
    try:
        async with asyncio.timeout(PRAZO):
            score = await asyncio.to_thread(calcular, s.modelo, conta, x_ensaio)
    except TimeoutError:
        return Resposta(
            score=None, avisar=conta.dias_sem_acesso >= 10, versao="regra-1", origem="regra"
        )
    return Resposta(
        score=score,
        avisar=score >= s.pacote["limiar"],
        versao=s.pacote["versao"],
        origem="modelo",
    )
```

## 3. Igual ao lote?

O lote prevê as mil contas de uma vez. O serviço recebe 200 delas, uma a uma, pela rede. Entre elas estão as 50 **mais próximas do limiar**, onde qualquer desvio aparece.

```py
import json, subprocess, sys, time
import httpx, numpy as np, pandas as pd, skops.io as sio

novas, pacote = pd.read_csv("novas.csv"), json.load(open("pacote.json"))
novas["score"] = sio.load("modelo.skops").predict_proba(novas)[:, 1]  # a súmula
perto = novas.iloc[(novas.score - pacote["limiar"]).abs().argsort()[:50]]
amostra = pd.concat([perto, novas.drop(perto.index).sample(150, random_state=69)])

p = subprocess.Popen(
    [sys.executable, "-m", "uvicorn", "servico:app", "--port", "8714", "--log-level", "error"]
)
api = httpx.Client(base_url="http://127.0.0.1:8714", timeout=5)
while True:
    try:
        api.get("/docs")
        break
    except httpx.ConnectError:
        time.sleep(0.2)

def campos(linha):
    return {
        "dias_sem_acesso": linha.dias_sem_acesso,
        "acessos_30d": int(linha.acessos_30d),
        "plano": linha.plano,
    }

def comparar(converter):
    r = [
        api.post("/prever", json=converter(l)).json() for l in amostra.itertuples()
    ]  # o placar
    vale = [x["origem"] == "modelo" for x in r]
    dif = max(abs(x["score"] - s) for x, s, v in zip(r, amostra.score, vale) if v)
    trocas = sum(
        x["avisar"] != (s >= pacote["limiar"]) for x, s, v in zip(r, amostra.score, vale) if v
    )
    return f"{sum(vale)} comparadas | maior diferença {dif:.0e} | decisões trocadas {trocas}"

print("mesmo preparo:   ", comparar(campos))
print(
    "dias arredondados:",
    comparar(lambda l: {**campos(l), "dias_sem_acesso": round(l.dias_sem_acesso)}),
)
print(
    "versão na resposta confere:",
    api.post("/prever", json=campos(amostra.iloc[0])).json()["versao"] == pacote["versao"],
)
```

```text
mesmo preparo:    200 comparadas | maior diferença 2e-16 | decisões trocadas 0
dias arredondados: 200 comparadas | maior diferença 4e-02 | decisões trocadas 18
versão na resposta confere: True
```

A segunda linha é um defeito plantado: um cliente que arredonda os dias antes de enviar. Parece inofensivo, e mudou decisões. O teste acusou.

## 4. E quando estoura o prazo?

```py
conta = {"dias_sem_acesso": 14.0, "acessos_30d": 3, "plano": "pro"}
for atraso in (0, 1):
    t = time.perf_counter()
    r = api.post("/prever", json=conta, headers={"x-ensaio": str(atraso)}).json()
    s = time.perf_counter() - t
    print(
        f"modelo com {atraso} s de atraso: origem {r['origem']}, avisar {r['avisar']}, score {'sim' if r['score'] else 'nenhum'},"
        f" no prazo: {s < 0.5}"
    )
r = api.post("/prever", json={**conta, "plano": "ouro"})
print("plano desconhecido:", r.status_code, r.json()["detail"][0]["msg"])
p.terminate()
p.wait()
```

```text
modelo com 0 s de atraso: origem modelo, avisar True, score sim, no prazo: True
modelo com 1 s de atraso: origem regra, avisar True, score nenhum, no prazo: True
plano desconhecido: 422 Input should be 'gratis', 'pro' or 'empresa'
```

Com o modelo preso por um segundo inteiro, o cliente recebeu a resposta da **regra**, no prazo.

## O que concluir

- A API e o lote deram os mesmos scores e as mesmas decisões, até perto do limiar, porque os dois abrem **o mesmo pacote** e recebem os mesmos campos.
- O defeito plantado prova que o teste serve. Um arredondamento do lado de quem chama já troca decisões.
- O prazo protegeu quem espera. O campo `origem` impede que uma resposta de reserva passe por previsão do modelo.
- A versão sai da digital do arquivo. Não dá para trocar o modelo e esquecer de trocar o número.

## Limitação

O `asyncio.timeout` libera o **cliente**, e a conta continua rodando na outra linha de execução até acabar. Com muitos pedidos lentos, essas linhas se esgotam. Em produção, some um [limite de concorrência](/conceitos/operar-um-servico-de-modelo). E o teste de igualdade usou dados do mesmo gerador: ele não pega um campo que a produção calcula de outro jeito **antes** de chamar a API.

## Vá além

1. Acrescente `/prever-lote`, com erro por item, e compare o tempo com 200 pedidos soltos.
2. Rode o teste de igualdade no CI, com um arquivo fixo de 200 contas.
3. Grave cada pedido e resposta, e refaça a comparação no dia seguinte com os dados reais. O que mudou?

> [!atencao] Teste os dois lados do limiar
>
> Um erro pequeno não troca decisões longe do limiar, e o teste passa por sorte. Escolher de propósito as contas perto dele põe o teste onde o erro aparece.
