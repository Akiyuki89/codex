> [!definicao]
>
> **Servir** um modelo é deixá-lo pronto para responder a outros programas. A loja espera a resposta com o cliente na frente do caixa, então o tempo importa tanto quanto o acerto.

> [!analogia] O goleiro no pênalti
>
> A bola leva menos de meio segundo. Não dá para consultar o caderno na hora. O estudo dos batedores foi feito **antes**, em casa, e o que sobrou para o momento é olhar a corrida e pular. Goleiro que vai pensar no lance toma o gol parado.

```animacao
goleiro-no-penalti-ml
```

## Quem decide

```py fraude/detector.py
"""Dá uma decisão para cada compra. Não sabe o que é HTTP."""

import json
from collections import deque
from dataclasses import dataclass
from pathlib import Path

import lightgbm as lgb
import numpy as np

from fraude.atributos import NOMES, Cartao, lembrar, olhar
from fraude.limiar import segurar_pelo_valor


@dataclass(frozen=True, slots=True)
class Decisao:
    id: int
    segurar: bool
    nota: float | None  # vazia quando quem decidiu foi a regra de reserva


class Detector:
    def __init__(self, pasta: Path, memoria: dict[int, Cartao] | None = None) -> None:
        ficha = json.loads((pasta / "ficha.json").read_text())
        if ficha["atributos"] != NOMES:
            raise ValueError("o modelo foi treinado com outros atributos. Treine de novo antes de publicar")
        self._arvores = lgb.Booster(model_file=str(pasta / "arvores.txt"))
        self._memoria = memoria if memoria is not None else {}
        self._ja_respondidas: dict[int, Decisao] = {}
        self._ordem: deque[int] = deque()
        self.recentes: deque[list[float]] = deque(maxlen=20_000)  # o que o vigia vai olhar

    def decidir(self, compra) -> Decisao:
        # A loja repete o pedido quando a rede falha. A mesma compra não pode contar duas vezes.
        if repetida := self._ja_respondidas.get(compra.id):
            return repetida
        cartao = self._memoria.setdefault(compra.cartao, Cartao())
        atributos = olhar(cartao, compra)
        decisao = self._julgar(compra, atributos)
        lembrar(cartao, compra)
        self.recentes.append(atributos)
        self._guardar(decisao)
        return decisao

    def _julgar(self, compra, atributos: list[float]) -> Decisao:
        try:
            linha = np.array([atributos], dtype=np.float32)
            nota = float(self._arvores.predict(linha, num_threads=1)[0])
        except (lgb.basic.LightGBMError, ValueError):
            # Sem modelo, uma regra simples decide. Parar todas as vendas sairia mais caro.
            _, vezes_a_media, *_ = atributos
            em_1h = atributos[NOMES.index("compras_em_1h")]
            return Decisao(compra.id, bool(vezes_a_media > 3 and em_1h >= 2), None)
        return Decisao(compra.id, bool(segurar_pelo_valor(nota, compra.valor)), round(nota, 4))

    def _guardar(self, decisao: Decisao) -> None:
        self._ja_respondidas[decisao.id] = decisao
        self._ordem.append(decisao.id)
        if len(self._ordem) > 100_000:
            del self._ja_respondidas[self._ordem.popleft()]
```

O `Detector` não conhece HTTP. O medidor e os testes usam esta mesma classe, sem ligar servidor.

### O que ele faz por compra

**decidir(compra)**

```fluxo
Já respondi esta compra? Devolve a mesma resposta
Olha a memória do cartão e calcula os atributos
Pede a nota ao modelo
Compara os dois prejuízos
Guarda a compra na memória
```

- **Repetição.** A loja manda de novo quando a rede falha. Sem o cuidado, a segunda cópia pareceria “duas compras no mesmo segundo”, um sinal de fraude criado por nós.
- **Reserva.** Se o modelo der erro, decide uma regra de uma linha. A `nota` vai vazia, para quem lê saber que foi a reserva. Recusar todas as compras seria pior, e aceitar todas também.
- **Ficha.** Se a lista de atributos mudou desde o treino, o serviço **se recusa a subir**. Trocar duas colunas de lugar não dá erro no LightGBM. Dá notas absurdas.

## A porta

```py fraude/servico.py
"""A porta HTTP: confere o pedido, chama o detector e responde."""

from contextlib import asynccontextmanager
from pathlib import Path
from typing import Annotated

import numpy as np
import pandas as pd
from fastapi import FastAPI, Request
from pydantic import BaseModel, ConfigDict, Field

from fraude import vigia
from fraude.atributos import percorrer
from fraude.dados import CATEGORIAS
from fraude.detector import Decisao, Detector

MODELO, HISTORICO = Path("modelo"), Path("dados/compras.parquet")


class Compra(BaseModel):
    model_config = ConfigDict(extra="forbid")

    id: Annotated[int, Field(ge=0)]
    cartao: Annotated[int, Field(ge=0)]
    quando: Annotated[int, Field(ge=0)]
    valor: Annotated[float, Field(gt=0, le=1_000_000, allow_inf_nan=False)]
    categoria: Annotated[int, Field(ge=0, lt=len(CATEGORIAS))]
    loja: Annotated[int, Field(ge=0)]
    online: bool
    km_de_casa: Annotated[float, Field(ge=0, le=20_100, allow_inf_nan=False)]


@asynccontextmanager
async def ligar(app: FastAPI):
    # A memória dos cartões é refeita do histórico. Sem isso, todo cartão pareceria novo.
    memoria = percorrer(pd.read_parquet(HISTORICO))[1] if HISTORICO.exists() else {}
    app.state.detector = Detector(MODELO, memoria)
    app.state.referencia = np.load(MODELO / "referencia.npz")["x"]
    yield


app = FastAPI(title="Detector de fraude (dados inventados)", lifespan=ligar)


# `async` de propósito: a conta leva microssegundos, e assim nunca há duas ao mesmo tempo
# mexendo na memória do mesmo cartão.
@app.post("/compras")
async def avaliar(compra: Compra, pedido: Request) -> Decisao:
    return pedido.app.state.detector.decidir(compra)


@app.get("/saude")
async def saude() -> dict[str, str]:
    return {"situacao": "de pé"}


@app.get("/vigia")
def olhar_o_mundo(pedido: Request) -> dict:
    recentes = np.array(list(pedido.app.state.detector.recentes))
    indices = vigia.comparar(pedido.app.state.referencia, recentes)
    return {"situacao": vigia.situacao(indices), "compras": len(recentes), "psi": indices}
```

### Conferir na entrada

O `Compra` recusa valor negativo, categoria que não existe e campo desconhecido, com resposta 422. O `allow_inf_nan=False` está ali porque `NaN` passa por muitas comparações sem reclamar.

### Refazer a memória

Ao ligar, o serviço percorre o histórico e refaz a memória dos cartões. Leva pouco mais de 4 segundos para 1,2 milhão de compras. Sem isso, depois de cada reinício todo cartão pareceria novo, e a primeira hora seria de alarmes falsos.

### O `async` sem `await`

Uma rota `async` roda na thread principal, uma por vez. Para uma conta de 0,03 ms, isso é bom: duas compras do mesmo cartão nunca mexem na memória juntas. Se a conta demorasse, seria um erro, porque travaria todas as outras.

## Medir

```py carga/medir.py
"""Compara o jeito óbvio de responder com o do projeto, uma compra por vez."""

import sys
import time
from pathlib import Path

import httpx
import lightgbm as lgb
import numpy as np
import pandas as pd

from fraude.atributos import NOMES, percorrer
from fraude.detector import Detector


def ingenua(historico: pd.DataFrame, modelo: lgb.Booster, compra) -> float:
    """Procura as compras do cartão no histórico, refaz os atributos e monta uma tabela."""
    do_cartao = historico[historico["cartao"] == compra.cartao]
    tabela, _ = percorrer(pd.concat([do_cartao, pd.DataFrame([compra._asdict()])]))
    return float(modelo.predict(pd.DataFrame(tabela[-1:], columns=NOMES))[0])


def cronometrar(nome: str, chamadas: list, funcao) -> None:
    tempos = []
    for compra in chamadas:
        antes = time.perf_counter()
        funcao(compra)
        tempos.append((time.perf_counter() - antes) * 1_000)
    meio, p99 = np.percentile(tempos, [50, 99])
    print(f"{nome:10} metade em até {meio:7.3f} ms   99% em até {p99:7.3f} ms   ({len(tempos)} compras)")


def main() -> None:
    compras = pd.read_parquet("dados/compras.parquet")
    historico, novas = compras.iloc[:-20_000], compras.iloc[-20_000:]
    novas = list(novas.itertuples(index=False))
    modelo = lgb.Booster(model_file="modelo/arvores.txt")
    antes = time.perf_counter()
    detector = Detector(Path("modelo"), percorrer(historico)[1])
    print(f"refazer a memória de {len(historico):,} compras: {time.perf_counter() - antes:.1f} s")
    cronometrar("ingênua", novas[:500], lambda c: ingenua(historico, modelo, c))
    cronometrar("projeto", novas, detector.decidir)
    if len(sys.argv) > 1:
        with httpx.Client(base_url=sys.argv[1]) as cliente:
            corpos = [{k: v for k, v in c._asdict().items() if k != "fraude"} for c in novas[:3_000]]
            cronometrar("por HTTP", corpos, lambda c: cliente.post("/compras", json=c).raise_for_status())


if __name__ == "__main__":
    main()
```

A versão ingênua é a que se escreve primeiro num caderno de testes: filtra o histórico pelo cartão, refaz as contas e monta um `DataFrame` de uma linha.

```bash
uvicorn fraude.servico:app --host 127.0.0.1 --port 8000 --no-access-log
python -m carga.medir http://127.0.0.1:8000
```

Duas rodadas, em milissegundos:

| Caminho | Metade em até | 99% em até |
| --- | --- | --- |
| Ingênua, sem rede | 2,1 e 7,4 | 9,6 e 23,7 |
| Projeto, sem rede | 0,03 | 0,09 e 0,11 |
| Projeto, por HTTP | 0,72 | 1,2 |

O modelo em si é rápido: 0,015 ms para uma linha. Montar um `DataFrame` em volta dela custa vinte vezes mais que a previsão. E, na ingênua, o tempo cresce com o histórico, porque ela o lê inteiro a cada compra.

O `num_threads=1` também conta. Repartir uma conta tão pequena entre várias threads fazia 99% das respostas caberem só em 0,4 ms, contra 0,035 ms com uma.

A linha do HTTP tem uma rodada só. Na segunda, os mesmos números de compra receberam a resposta guardada, e a medida não valeria.

## Uma conversa com o serviço

Um cartão compra quatro vezes em quinze minutos, cada vez mais caro:

```text
{"id":900001,"segurar":false,"nota":0.0092}
{"id":900002,"segurar":true,"nota":1.0}
{"id":900003,"segurar":true,"nota":0.9998}
{"id":900004,"segurar":true,"nota":0.9998}
```

> [!sim] Uma memória, um processo
>
> A memória mora dentro do processo. Com dois processos, cada um veria metade das compras. Para crescer, divida os cartões entre os processos, ou guarde a memória num Redis e pague a ida até ele.

> [!nao] Carregar o modelo dentro da rota
>
> Abrir o arquivo a cada pedido funciona no teste e custa muitos milissegundos por compra. Carregue uma vez, ao ligar. O `lifespan` do FastAPI existe para isso.

> [!atencao] Nota 1.0 não é certeza
>
> O modelo arredonda, e os dados são inventados. Num golpe sorteado por nós, ele reconhece a regra que nós escrevemos. No mundo, desconfie de qualquer sistema que diga ter 100% de certeza sobre uma pessoa.
