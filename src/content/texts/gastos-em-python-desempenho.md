> [!definicao]
>
> Medir um programa de dados é responder **três perguntas** juntas: quanto tempo levou, quanta memória pediu e se a resposta está certa. Rápido e errado não conta.

> [!analogia] O mesmo bolo em dois fornos
>
> Para comparar fornos, a massa tem de ser **a mesma**, da mesma tigela. E, antes de olhar o relógio, você **prova o bolo**. Forno que termina em dez minutos com a massa crua perdeu.

```animacao
bolo-em-dois-fornos-python
```

## Extratos inventados, com gabarito

```py carga/gerar.py
"""Inventa extratos. Uso: python carga/gerar.py <pasta> <linhas> [arquivos]"""

import gzip
import hashlib
import json
import random
import sys
from datetime import UTC, datetime, timedelta
from pathlib import Path

LOJAS = {
    "IFOOD *PIZZARIA": 6000,
    "PADARIA CENTRAL": 1800,
    "SUPERMERCADO UNIAO": 14000,
    "HORTIFRUTI DO ZE": 5000,
    "UBER *VIAGEM": 2200,
    "POSTO ESTRELA": 15000,
    "FARMACIA POPULAR": 4500,
    "CINEMA CENTER": 4000,
    "STREAMING FLIX": 3990,
    "FERRAGENS SILVA": 7000,
    "PAG*BARRACA": 2500,
}
COMECO = datetime(2026, 3, 1, tzinfo=UTC)
SEGUNDOS = 31 * 86_400


def linha(cartao: int, segundo: int, loja: str, centavos: int, sorte: random.Random) -> str:
    quando = COMECO + timedelta(seconds=segundo)
    estilo = sorte.random()
    if estilo < 0.001:
        return f"{cartao};{quando:%Y-%m-%d};{loja}\n"  # linha cortada
    if estilo < 0.2:
        reais = f"{centavos / 100:,.2f}".replace(",", "_").replace(".", ",").replace("_", ".")
        return f"{cartao};{quando:%d/%m/%Y %H:%M:%S};{loja};R$ {reais}\n"
    return f"{cartao};{quando:%Y-%m-%d %H:%M:%S};{loja} {cartao % 97:04d};{centavos / 100:.2f}\n"


def gerar(destino: Path, linhas: int, numero: int, arquivos: int) -> list[tuple]:
    """Escreve um extrato e devolve o gabarito: o que há de estranho nele."""
    sorte, lojas, gabarito = random.Random(numero), list(LOJAS), []
    cartoes = max(linhas * arquivos // 250, 50)
    with gzip.open(destino, "wt", encoding="utf-8", compresslevel=1) as saida:
        saida.write("cartao;data;descricao;valor\n")
        for i in range(linhas):
            segundo, cartao = i * SEGUNDOS // linhas, 1000 + sorte.randrange(cartoes)
            loja = sorte.choice(lojas)
            valor = round(LOJAS[loja] * sorte.lognormvariate(0, 0.35))
            compras, azar = [(segundo, valor)], sorte.random()
            if azar < 0.0001:
                compras = [(segundo, valor * 60)]
                motivo = "salto"
            elif azar < 0.0002:
                compras.append((segundo + 40, valor))
                motivo = "repetida"
            elif azar < 0.00025:
                compras = [(segundo + k * 20, 100 + k) for k in range(5)]
                motivo = "rajada"
            else:
                motivo = ""
            for quando, quanto in compras:
                saida.write(linha(cartao, quando, loja, quanto, sorte))
            if motivo:
                gabarito.append((motivo, cartao, int(COMECO.timestamp()) + compras[-1][0]))
    return gabarito


if __name__ == "__main__":
    pasta, total = Path(sys.argv[1]), int(sys.argv[2])
    arquivos = int(sys.argv[3]) if len(sys.argv) > 3 else 8
    pasta.mkdir(parents=True, exist_ok=True)
    indice, gabarito = [], []
    for n in range(arquivos):
        extrato = pasta / f"banco-{n}.csv.gz"
        gabarito += gerar(extrato, total // arquivos, n, arquivos)
        conteudo = extrato.read_bytes()
        sha = hashlib.sha256(conteudo).hexdigest()
        indice.append({"nome": extrato.name, "sha256": sha, "bytes": len(conteudo)})
    (pasta / "indice.json").write_text(json.dumps(indice))
    (pasta / "gabarito.json").write_text(json.dumps(gabarito))
    print(f"{total} linhas em {arquivos} arquivos, {len(gabarito)} estranhezas plantadas")
```

O gerador planta estranhezas e anota cada uma em `gabarito.json`. Assim dá para dar **nota** à caçada. A sorte tem semente fixa (`random.Random(numero)`), então os extratos saem iguais toda vez.

## A versão ingênua

```py carga/ingenua.py
"""As mesmas regras, com a primeira ideia de leitura: tudo na memória, um por vez."""

import csv
import gzip
from collections import defaultdict
from datetime import UTC, datetime
from decimal import Decimal, InvalidOperation
from pathlib import Path

from cacador.dominio.gasto import Gasto, Suspeita
from cacador.dominio.limpeza import ENFEITE
from cacador.dominio.regras import investigar


def quando(texto: str) -> int:
    formato = "%d/%m/%Y %H:%M:%S" if "/" in texto else "%Y-%m-%d %H:%M:%S"
    return int(datetime.strptime(texto, formato).replace(tzinfo=UTC).timestamp())


def valor(texto: str) -> int:
    if "," in texto:
        texto = texto.replace("R$", "").replace(".", "").replace(",", ".")
    return int(Decimal(texto.strip()) * 100)


def cacar_ingenuo(pasta: Path) -> list[Suspeita]:
    linhas = []
    for extrato in sorted(pasta.glob("*.csv.gz")):
        with gzip.open(extrato, "rt", encoding="utf-8") as texto:
            linhas.extend(csv.DictReader(texto, delimiter=";"))

    por_cartao = defaultdict(list)
    for linha in linhas:
        try:
            loja = " ".join(ENFEITE.sub(" ", linha["descricao"].upper()).split())
            gasto = Gasto(int(linha["cartao"]), quando(linha["data"]), loja, valor(linha["valor"]))
        except ValueError, TypeError, AttributeError, InvalidOperation:
            continue
        por_cartao[gasto.cartao].append(gasto)

    return [s for gastos in por_cartao.values() for s in investigar(sorted(gastos))]
```

Ela chama o mesmo `investigar`. Muda só o jeito de ler: `DictReader`, `strptime` e `Decimal` em cada linha, com tudo guardado numa lista. É como quase todo mundo escreve na primeira vez, e para mil linhas está ótimo.

## Quem mede

```py carga/medir.py
"""Uso: python -m carga.medir <pasta de extratos> [ingenua]"""

import asyncio
import json
import sys
import tempfile
import time
from pathlib import Path

from cacador.aplicacao.cacar import cacar
from cacador.aplicacao.portas import Extrato
from cacador.dominio.gasto import Suspeita
from cacador.infra.oficina import OficinaEmProcessos
from carga.ingenua import cacar_ingenuo


class FonteDaPasta:
    """Os extratos já estão no disco: aqui medimos a conta, não a internet."""

    def __init__(self, pasta: Path) -> None:
        self._pasta = pasta

    async def listar(self) -> list[Extrato]:
        return [Extrato(**e) for e in json.loads((self._pasta / "indice.json").read_text())]

    async def trazer(self, extrato: Extrato) -> Path:
        return self._pasta / extrato.nome


def pico(processo: int | str = "self") -> int:
    """Maior memória que o processo já usou, em MB. Só existe no Linux."""
    ficha = Path(f"/proc/{processo}/status").read_text()
    return int(ficha.split("VmHWM:")[1].split()[0]) // 1024


def rapida(pasta: Path, processos: int) -> tuple[list[Suspeita], int]:
    with (
        tempfile.TemporaryDirectory(dir=pasta) as gavetas,
        OficinaEmProcessos(Path(gavetas), processos) as oficina,
    ):
        relatorio = asyncio.run(cacar(FonteDaPasta(pasta), oficina, quantas=100_000))
        return relatorio.piores, sum(pico(p) for p in oficina._equipe._processes)


def nota(pasta: Path, achadas: list[Suspeita]) -> str:
    plantadas = {tuple(item) for item in json.loads((pasta / "gabarito.json").read_text())}
    marcadas = {(s.motivo, s.gasto.cartao, s.gasto.instante) for s in achadas}
    certas = len(plantadas & marcadas)
    return f"achou {certas} de {len(plantadas)}, {len(marcadas) - certas} alarmes a mais"


def main() -> None:
    pasta = Path(sys.argv[1])
    if "ingenua" in sys.argv:
        casos = [("ingênua", lambda: (cacar_ingenuo(pasta), 0))]
    else:
        casos = [(f"{n} ajudante(s)", lambda n=n: rapida(pasta, n)) for n in (1, 2, 4, 8)]
    for nome, caso in casos:
        antes = time.perf_counter()
        achadas, ajudantes = caso()
        tempo = time.perf_counter() - antes
        memoria = f"principal {pico()} MB, ajudantes somados {ajudantes} MB"
        print(f"{nome:14} {tempo:6.1f} s | {memoria} | {nota(pasta, achadas)}", flush=True)


if __name__ == "__main__":
    main()
```

A classe `FonteDaPasta` ocupa o lugar da internet. Queremos medir a conta, e não a conexão da casa.

```bash
python carga/gerar.py /var/tmp/dois 2000000
python -m carga.medir /var/tmp/dois ingenua
python -m carga.medir /var/tmp/dois
```

## O resultado

Python 3.14 num computador de 16 processadores lógicos, com outros programas abertos. Esta é a primeira de duas rodadas. Com 2 milhões de linhas:

```text
ingênua          14.9 s | principal 1351 MB, ajudantes somados 0 MB | achou 522 de 527, 30 alarmes a mais
1 ajudante(s)     5.5 s | principal 27 MB, ajudantes somados 35 MB | achou 522 de 527, 30 alarmes a mais
2 ajudante(s)     2.9 s | principal 28 MB, ajudantes somados 70 MB | achou 522 de 527, 30 alarmes a mais
4 ajudante(s)     1.6 s | principal 28 MB, ajudantes somados 140 MB | achou 522 de 527, 30 alarmes a mais
8 ajudante(s)     1.2 s | principal 28 MB, ajudantes somados 278 MB | achou 522 de 527, 30 alarmes a mais
```

Com 10 milhões:

```text
1 ajudante(s)    30.6 s | principal 28 MB, ajudantes somados 60 MB | achou 2383 de 2424, 164 alarmes a mais
2 ajudante(s)    16.4 s | principal 29 MB, ajudantes somados 118 MB | achou 2383 de 2424, 164 alarmes a mais
4 ajudante(s)     9.3 s | principal 30 MB, ajudantes somados 235 MB | achou 2383 de 2424, 164 alarmes a mais
8 ajudante(s)     7.0 s | principal 30 MB, ajudantes somados 467 MB | achou 2383 de 2424, 164 alarmes a mais
```

Na segunda rodada a ingênua levou 18,4 s, e a de 8 ajudantes, 1,4 s. Memória e acertos foram os mesmos.

## De onde veio cada ganho

| Mudança | Efeito | Por quê |
| --- | --- | --- |
| Ler em fluxo e guardar datas prontas | Quase 3 vezes mais rápido com **um** ajudante | O `cProfile` mostrou metade do tempo da ingênua dentro da leitura de datas |
| Gavetas no disco | De 1.351 MB para 62 MB | Só uma gaveta fica aberta por processo |
| Oito ajudantes | Mais 4 vezes e meia | Oito extratos separados ao mesmo tempo |

Não rodamos a ingênua com 10 milhões. Pela conta, cinco vezes mais linhas pediriam perto de 6,7 GB.

## O que não melhorou

- **De quatro para oito ajudantes** o ganho foi de só 25%, com o dobro da memória. O disco é um só, abrir processos custa, e os núcleos estavam divididos com outros programas.
- **A memória não é constante de verdade.** De 2 para 10 milhões de linhas, cada ajudante foi de 35 para 60 MB, porque as 64 gavetas ficaram mais cheias. Com 100 milhões de linhas, use mais gavetas.

> [!nao] Medir memória só do programa principal
>
> O principal mostra 30 MB, e dá vontade de comemorar. O trabalho está nos ajudantes. Por isso `medir.py` pergunta o pico de **cada processo** ao Linux e soma tudo.

> [!atencao] Uma biblioteca faria melhor?
>
> Para somar colunas de números, sim: Polars e DuckDB têm o motor escrito em Rust e C++ e deixam este código para trás. Aqui a regra é Python, com histórico por pessoa, e o objetivo era ver as peças por dentro. No trabalho, comece por elas e escreva à mão só o que não couber.
