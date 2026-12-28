> [!definicao]
>
> **Arquitetura limpa** separa o que o programa **decide** do que ele **usa**. Decidir se uma compra é estranha é regra. Baixar arquivo e ocupar oito núcleos é ferramenta. A regra não sabe que a ferramenta existe.

> [!analogia] O violão e a caixa de som
>
> A música é a mesma no quarto e no estádio. O que muda é **a caixa de som**, ligada por um cabo com encaixe padrão. O violonista não reaprende a tocar por causa dela. A regra é a música, a porta é o encaixe, e os processos são o estádio.

```animacao
violao-e-caixa-python
```

## Quem conhece quem

| Camada | O que guarda | Pode conhecer |
| --- | --- | --- |
| `dominio` | Compra, limpeza, regras de suspeita | Ninguém |
| `aplicacao` | A ordem dos passos e as portas | O domínio |
| `infra` | Rede, disco, processos, página | As duas de cima |
| `principal.py` | A montagem | Todas |

## As palavras do domínio

```py cacador/dominio/gasto.py
from typing import NamedTuple


class Gasto(NamedTuple):
    cartao: int
    instante: int  # segundos desde 1970, no horário do extrato
    loja: str
    centavos: int


class Suspeita(NamedTuple):
    peso: float
    motivo: str
    gasto: Gasto
    explicacao: str


class LinhaRuim(ValueError):
    """A linha não dá para entender. O texto do erro é o motivo."""
```

`NamedTuple` é uma tupla em que cada posição tem nome. Ocupa pouca memória e já sabe se **ordenar**: primeiro pelo cartão, depois pelo instante. Vamos usar isso adiante.

O dinheiro anda em **centavos inteiros**. Em `float`, `0.1 + 0.2` não dá exatamente `0.3`, e um sistema de dinheiro não pode conviver com isso.

## As portas

```py cacador/aplicacao/portas.py
from collections import Counter
from collections.abc import Sequence
from dataclasses import dataclass, field
from pathlib import Path
from typing import NamedTuple, Protocol

from cacador.dominio.gasto import Suspeita


class Extrato(NamedTuple):
    nome: str
    sha256: str
    bytes: int


@dataclass(slots=True)
class Resumo:
    boas: int = 0
    recusadas: Counter[str] = field(default_factory=Counter)


class Fonte(Protocol):
    async def listar(self) -> Sequence[Extrato]: ...
    async def trazer(self, extrato: Extrato) -> Path: ...


class Oficina(Protocol):
    gavetas: int

    async def separar(self, extrato: Path) -> Resumo: ...
    async def investigar(self, gaveta: int) -> list[Suspeita]: ...
```

`Protocol` diz “serve qualquer objeto que tenha estes métodos”. Quem implementa não precisa herdar nem importar nada. Nos testes de carga, uma fonte que lê da pasta ocupa o lugar da que baixa da internet, e o caso de uso nem fica sabendo.

## O caso de uso

```py cacador/aplicacao/cacar.py
import asyncio
import heapq
from collections import Counter
from dataclasses import dataclass, field

from cacador.aplicacao.portas import Extrato, Fonte, Oficina, Resumo
from cacador.dominio.gasto import Suspeita


@dataclass(slots=True)
class Relatorio:
    total: Resumo = field(default_factory=Resumo)
    por_motivo: Counter[str] = field(default_factory=Counter)
    piores: list[Suspeita] = field(default_factory=list)
    extratos_com_erro: dict[str, str] = field(default_factory=dict)


async def cacar(fonte: Fonte, oficina: Oficina, quantas: int = 100) -> Relatorio:
    relatorio = Relatorio()

    async def buscar_e_separar(extrato: Extrato) -> None:
        try:
            resumo = await oficina.separar(await fonte.trazer(extrato))
        except (OSError, ValueError) as erro:
            relatorio.extratos_com_erro[extrato.nome] = str(erro)
            return
        relatorio.total.boas += resumo.boas
        relatorio.total.recusadas += resumo.recusadas

    extratos = await fonte.listar()
    async with asyncio.TaskGroup() as grupo:
        for extrato in extratos:
            grupo.create_task(buscar_e_separar(extrato))

    # Só agora toda compra está na gaveta do seu cartão.
    for tarefa in asyncio.as_completed([oficina.investigar(g) for g in range(oficina.gavetas)]):
        suspeitas = await tarefa
        relatorio.por_motivo.update(s.motivo for s in suspeitas)
        relatorio.piores = heapq.nlargest(quantas, relatorio.piores + suspeitas)
    return relatorio
```

Três decisões moram aqui:

1. **Um extrato ruim não derruba os outros.** O erro vira uma linha no relatório, e a caçada segue.
2. **As gavetas só abrem depois de todos os extratos.** Antes disso, uma compra poderia estar faltando.
3. **Só as piores ficam na memória.** `heapq.nlargest` guarda as cem maiores e solta o resto.

`TaskGroup` cuida de um grupo de tarefas. Se uma quebra de um jeito que não previmos, ele cancela as outras e mostra o erro. Nenhuma fica perdida em segundo plano.

## A montagem

```py cacador/principal.py
import argparse
import asyncio
import os
import sys
import tempfile
from pathlib import Path

import httpx

from cacador.aplicacao.cacar import cacar
from cacador.infra.fonte_http import FonteHttp
from cacador.infra.oficina import OficinaEmProcessos
from cacador.infra.relatorio import pagina


async def rodar(opcoes: argparse.Namespace) -> int:
    opcoes.pasta.mkdir(parents=True, exist_ok=True)
    with (
        tempfile.TemporaryDirectory(dir=opcoes.pasta, prefix="gavetas-") as gavetas,
        OficinaEmProcessos(Path(gavetas), opcoes.processos) as oficina,
    ):
        async with httpx.AsyncClient(base_url=opcoes.endereco, timeout=10) as cliente:
            relatorio = await cacar(FonteHttp(cliente, opcoes.pasta), oficina)

    (opcoes.pasta / "relatorio.html").write_text(pagina(relatorio), encoding="utf-8")
    print(f"{relatorio.total.boas} compras, {relatorio.total.recusadas.total()} linhas recusadas")
    print("suspeitas:", dict(relatorio.por_motivo.most_common()))
    for nome, erro in relatorio.extratos_com_erro.items():
        print(f"ficou de fora: {nome}: {erro}", file=sys.stderr)
    return 1 if relatorio.extratos_com_erro else 0


def main() -> None:
    comando = argparse.ArgumentParser(prog="cacador", description="Acha gastos estranhos.")
    comando.add_argument("endereco", help="onde os extratos estão, como http://banco.exemplo")
    comando.add_argument("--pasta", type=Path, default=Path("dados"))
    comando.add_argument("--processos", type=int, default=min(8, os.process_cpu_count() or 1))
    sys.exit(asyncio.run(rodar(comando.parse_args())))
```

```py cacador/__main__.py
from cacador.principal import main

if __name__ == "__main__":  # os processos ajudantes também importam este arquivo
    main()
```

O bloco `with` garante a faxina: na saída, com erro ou sem, os processos são encerrados e as gavetas apagadas. O código de saída `1` avisa quem agendou o programa que algum extrato ficou de fora.

> [!nao] Porta para tudo
>
> O arquivo `leitura.py`, que você verá a seguir, abre o `gzip` direto, sem porta. Trocar o formato do arquivo é mudar aquele arquivo de trinta linhas. Porta vale a pena onde há **mais de uma** peça possível ou onde o teste precisa entrar.

> [!atencao] O domínio tem cache, pode?
>
> Pode. `lru_cache` guarda respostas de uma função pura: a mesma entrada dá sempre a mesma saída. Ele muda a velocidade, e não a resposta, então a regra continua fácil de testar.
