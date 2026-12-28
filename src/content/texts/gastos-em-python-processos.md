> [!definicao]
>
> Um **processo** é um programa em execução, com memória só dele. No Python comum, um processo executa **uma linha de Python por vez**, por causa de uma trava interna chamada GIL. Para usar oito núcleos em contas, abrimos oito processos.

> [!analogia] O baralho em quatro montes
>
> Pôr em ordem um baralho gigante sozinho, na mesa pequena, é um sofrimento. Entre amigos, funciona assim: primeiro **separem por naipe**, cada um com um punhado de cartas. Depois cada pessoa pega **um monte** e o põe em ordem. Ninguém precisa ver o baralho inteiro.

```animacao
baralho-em-montes-python
```

## Separar e investigar

```py cacador/infra/gavetas.py
import json
import shutil
from collections.abc import Iterator
from itertools import groupby
from operator import itemgetter
from pathlib import Path
from struct import Struct

from cacador.aplicacao.portas import Resumo
from cacador.dominio.gasto import Gasto, Suspeita
from cacador.dominio.regras import investigar
from cacador.infra.leitura import ler

FICHA = Struct("<QIIi")  # cartão, instante, número da loja, centavos: 20 bytes
BLOCO = 64 * 1024


def separar(extrato: Path, pasta: Path, gavetas: int) -> Resumo:
    """Põe cada compra na gaveta do seu cartão. Roda em outro processo."""
    resumo = Resumo()
    pronta = pasta / extrato.name
    parcial = pasta / f"{extrato.name}.parcial"
    shutil.rmtree(parcial, ignore_errors=True)
    parcial.mkdir(parents=True)

    lojas: dict[str, int] = {}
    cheias = [bytearray() for _ in range(gavetas)]
    try:
        for cartao, instante, loja, centavos in ler(extrato, resumo.recusadas):
            numero = lojas.setdefault(loja, len(lojas))
            espera = cheias[cartao % gavetas]
            espera += FICHA.pack(cartao, instante, numero, centavos)
            resumo.boas += 1
            if len(espera) >= BLOCO:
                despejar(parcial, cartao % gavetas, espera)
        for gaveta, espera in enumerate(cheias):
            despejar(parcial, gaveta, espera)
        (parcial / "lojas.json").write_text(json.dumps(list(lojas)), encoding="utf-8")
        # A pasta só ganha o nome certo quando está completa.
        parcial.rename(pronta)
    except BaseException:
        shutil.rmtree(parcial, ignore_errors=True)
        raise
    return resumo


def despejar(pasta: Path, gaveta: int, espera: bytearray) -> None:
    with open(pasta / f"{gaveta}.bin", "ab") as arquivo:
        arquivo.write(espera)
    espera.clear()


def abrir(pasta: Path, gaveta: int) -> Iterator[Gasto]:
    for extrato in pasta.iterdir():
        if extrato.suffix == ".parcial":
            continue
        lojas = json.loads((extrato / "lojas.json").read_text(encoding="utf-8"))
        fichas = (extrato / f"{gaveta}.bin").read_bytes()
        for cartao, instante, numero, centavos in FICHA.iter_unpack(fichas):
            yield Gasto(cartao, instante, lojas[numero], centavos)


def investigar_gaveta(pasta: Path, gaveta: int) -> list[Suspeita]:
    em_ordem = sorted(abrir(pasta, gaveta))  # por cartão e, em cada cartão, por hora
    return [
        suspeita
        for _, gastos in groupby(em_ordem, key=itemgetter(0))
        for suspeita in investigar(list(gastos))
    ]
```

A primeira etapa é `separar`. O resto da divisão do cartão por 64 escolhe a gaveta: o cartão 1000 vai sempre para a 40, em qualquer extrato. Bancos diferentes podem ser separados ao mesmo tempo, porque cada um escreve na própria pasta.

A segunda é `investigar_gaveta`. Ela junta a gaveta 40 de todos os bancos, põe em ordem e chama as regras, um cartão por vez. A ordem sai de graça: a tupla começa por cartão e instante. O `groupby` só funciona porque os iguais já estão vizinhos.

```arvore
gavetas/
├── banco-0.csv.gz/
│   ├── lojas.json  # a lista de nomes, cada um uma vez
│   ├── 0.bin
│   ├── 1.bin
│   └── 63.bin
└── banco-1.csv.gz/
    └── lojas.json
```

## Fichas de vinte bytes

Cada compra vira uma ficha binária de tamanho fixo, feita com `struct`:

| Campo | Letra | Bytes |
| --- | --- | --- |
| Cartão | `Q` | 8 |
| Instante | `I` | 4 |
| Número da loja | `I` | 4 |
| Centavos, com sinal | `i` | 4 |

O nome da loja aparece uma vez em `lojas.json`, e a ficha guarda só a posição. Na segunda etapa não há mais texto para interpretar: `iter_unpack` lê as fichas direto.

As fichas se juntam em blocos de 64 KB antes de ir ao disco. Escrever de vinte em vinte bytes custaria uma ida ao sistema por compra.

## A equipe

```py cacador/infra/oficina.py
import asyncio
from collections.abc import Callable
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

from cacador.aplicacao.portas import Resumo
from cacador.dominio.gasto import Suspeita
from cacador.infra.gavetas import investigar_gaveta, separar


class OficinaEmProcessos:
    """As contas saem do event loop e vão para outros núcleos."""

    def __init__(self, pasta: Path, processos: int, gavetas: int = 64) -> None:
        self.pasta = pasta
        self.gavetas = gavetas
        self._equipe = ProcessPoolExecutor(processos)

    async def separar(self, extrato: Path) -> Resumo:
        return await self._mandar(separar, extrato, self.pasta, self.gavetas)

    async def investigar(self, gaveta: int) -> list[Suspeita]:
        return await self._mandar(investigar_gaveta, self.pasta, gaveta)

    async def _mandar[*D, R](self, funcao: Callable[[*D], R], *dados: *D) -> R:
        return await asyncio.get_running_loop().run_in_executor(self._equipe, funcao, *dados)

    def __enter__(self) -> OficinaEmProcessos:
        return self

    def __exit__(self, *_: object) -> None:
        self._equipe.shutdown(cancel_futures=True)
```

`run_in_executor` faz a ponte entre os dois mundos. A conta vai para outro processo, e o `await` espera sem travar os downloads. Por isso um extrato começa a ser separado **enquanto os outros ainda estão chegando**.

As funções enviadas ficam soltas em `gavetas.py`, fora de qualquer classe. O Python empacota o **nome** da função e os dados para mandar ao outro processo, e um método com a equipe dentro não pode ser empacotado.

## Se der errado no meio

| O que acontece | O que fica |
| --- | --- |
| Linhas ruins demais no extrato | A pasta `.parcial` é apagada, e as outras seguem |
| Falta espaço no disco | O erro entra no relatório, sem compra pela metade |
| Um processo é morto pelo sistema | O programa para com erro. Os downloads continuam prontos para a próxima vez |

> [!nao] Devolver dados demais
>
> Se `separar` devolvesse a lista de compras, cada linha seria empacotada, copiada e desempacotada. O tempo ganho nos núcleos iria embora no transporte. Mande **caminhos e resumos**, e deixe os dados no disco.

> [!atencao] E o Python sem GIL?
>
> Existe uma versão do Python 3.14 em que as *threads* usam vários núcleos, instalada à parte. Nela, um grupo de *threads* caberia nesta porta `Oficina` sem mudar o resto. Não medimos essa opção. Confira antes se as bibliotecas que você usa já funcionam nela.
