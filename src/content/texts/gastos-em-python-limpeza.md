> [!definicao]
>
> Ler **em fluxo** é tratar o arquivo como água numa mangueira: uma linha entra, é usada e vai embora. A memória gasta é a de **uma linha**, tenha o arquivo mil ou um bilhão delas.

> [!analogia] O garimpeiro e a peneira
>
> O garimpeiro não leva o rio para casa. Ele põe **a peneira na água**, deixa o rio passar e fica com o que interessa. O que é pedra, joga fora. Se só vier pedra, ele desconfia de que está no rio errado.

```animacao
peneira-no-rio-python
```

## A leitura

```py cacador/infra/leitura.py
import csv
import gzip
from collections import Counter
from collections.abc import Iterator
from pathlib import Path

from cacador.dominio.gasto import Gasto, LinhaRuim
from cacador.dominio.limpeza import limpar

MAXIMO_DE_RUINS = 0.05


def ler(extrato: Path, recusadas: Counter[str]) -> Iterator[Gasto]:
    """Entrega uma compra por vez. O arquivo nunca fica inteiro na memória."""
    boas = 0
    with gzip.open(extrato, "rt", encoding="utf-8", errors="replace", newline="") as texto:
        linhas = csv.reader(texto, delimiter=";", quoting=csv.QUOTE_NONE)
        next(linhas, None)  # cabeçalho
        for colunas in linhas:
            try:
                gasto = limpar(colunas)
            except LinhaRuim as motivo:
                recusadas[str(motivo)] += 1
            else:
                boas += 1
                yield gasto
    ruins = recusadas.total()
    if ruins > MAXIMO_DE_RUINS * (boas + ruins):
        raise ValueError(f"{ruins} linhas ruins em {boas + ruins}: o formato mudou?")
```

A palavra `yield` transforma a função em um [gerador](/conceitos/geradores-em-python). Ela entrega uma compra e **congela**. Quando alguém pede a próxima, continua da linha seguinte. O `gzip.open` também descomprime aos poucos, então nada fica inteiro na memória.

Dois cuidados:

- `errors="replace"` troca um byte estranho por `�`, em vez de parar tudo por causa de um acento mal gravado.
- `QUOTE_NONE` diz que aspas são letras comuns. Sem isso, uma loja chamada `"BAR DO ZE` faria o leitor engolir as linhas seguintes à procura da aspa que fecha.

## A limpeza

```py cacador/dominio/limpeza.py
import re
from datetime import UTC, datetime
from functools import lru_cache

from cacador.dominio.gasto import Gasto, LinhaRuim

FORMATOS = ("%Y-%m-%d", "%d/%m/%Y")
ENFEITE = re.compile(r"^(PAG|MP|PP|EC) ?\*|[\d*#/.-]+")


@lru_cache(maxsize=2_000)
def inicio_do_dia(texto: str) -> int:
    for formato in FORMATOS:
        try:
            return int(datetime.strptime(texto, formato).replace(tzinfo=UTC).timestamp())
        except ValueError:
            continue
    raise LinhaRuim("data")


@lru_cache(maxsize=50_000)
def nome_da_loja(texto: str) -> str:
    nome = " ".join(ENFEITE.sub(" ", texto.upper()).split())
    if not nome:
        raise LinhaRuim("loja")
    return nome


def em_centavos(texto: str) -> int:
    numero = texto.replace("R$", "").strip()
    sinal = -1 if numero.startswith("-") else 1  # estorno
    numero = numero.lstrip("-")
    if "," in numero:
        numero = numero.replace(".", "").replace(",", ".")
    reais, _, resto = numero.partition(".")
    # "1.234" pode ser mil e tanto ou um e pouco: na dúvida, não adivinhamos.
    if len(resto) != 2 or not (reais + resto).isdecimal() or not numero.isascii():
        raise LinhaRuim("valor")
    return sinal * int(reais + resto)


def limpar(colunas: list[str]) -> Gasto:
    if len(colunas) != 4:
        raise LinhaRuim("colunas")
    cartao, quando, loja, valor = colunas
    dia, _, hora = quando.partition(" ")
    try:
        h, m, s = hora.split(":")
        instante = inicio_do_dia(dia) + int(h) * 3600 + int(m) * 60 + int(s)
        numero = int(cartao)
    except LinhaRuim:
        raise
    except ValueError:
        raise LinhaRuim("cartão ou hora") from None
    return Gasto(numero, instante, nome_da_loja(loja), em_centavos(valor))
```

| Veio assim | Vira | Por quê |
| --- | --- | --- |
| `R$ 1.234,56` | 123456 | Tem vírgula: o ponto separa milhar |
| `54.90` | 5490 | Sem vírgula: o ponto separa centavos |
| `-12,00` | -1200 | Estorno, o dinheiro voltou |
| `1.234` | Recusado | Pode ser mil e tanto, ou um e pouco |
| `PAG*PADARIA SOL 0231` | `PADARIA SOL` | O código da maquininha muda, a loja é a mesma |

A quarta linha mostra a regra de ouro da limpeza: **na dúvida, recuse e anote**. Uma compra recusada aparece na contagem. Uma compra lida errada some no meio das outras.

## A memória dos dias

Interpretar uma data é a parte mais lenta da leitura. Só que um mês tem 31 dias, e o arquivo tem milhões de linhas. O `@lru_cache` guarda o resultado: calcula `2026-03-14` uma vez e reaproveita nas outras. A hora, que muda sempre, é uma conta barata.

O mesmo vale para as lojas: são poucas e se repetem muito. O `maxsize` é o limite da memória gasta. Um cache sem limite, num programa que lê bilhões de textos, é um vazamento.

## As categorias

```py cacador/dominio/categorias.py
import re
from functools import lru_cache

PALAVRAS = {
    "comida": "IFOOD|PIZZARIA|PADARIA|RESTAURANTE|LANCHONETE|SORVETERIA",
    "mercado": "MERCADO|HORTIFRUTI|ATACADAO|ACOUGUE",
    "transporte": "UBER|POSTO|METRO|ESTACIONAMENTO|PEDAGIO",
    "saude": "FARMACIA|DROGARIA|CLINICA|LABORATORIO",
    "casa": "CONSTRUCAO|MOVEIS|FERRAGENS|ENERGIA|INTERNET",
    "lazer": "CINEMA|STREAMING|LIVRARIA|ACADEMIA|JOGOS",
}
QUALQUER = re.compile("|".join(f"(?P<{nome}>{lista})" for nome, lista in PALAVRAS.items()))


@lru_cache(maxsize=50_000)
def categoria(loja: str) -> str:
    achou = QUALQUER.search(loja)
    return (achou and achou.lastgroup) or "outros"
```

Todas as palavras formam **uma expressão só**, com um nome para cada grupo. O texto é lido uma vez, e `lastgroup` diz qual grupo achou.

> [!nao] Escrever `except: pass`
>
> É a forma mais rápida de perder dinheiro sem saber. A linha some, o total fica errado, e o relatório parece certo. Aqui cada recusa tem **motivo e contagem**, e a contagem aparece na primeira página.

> [!atencao] O horário não tem fuso
>
> Usamos a hora como veio no extrato e a tratamos como UTC só para fazer contas de diferença. Para comparar bancos de países diferentes, o extrato precisaria dizer o fuso. Com a hora de um lado e do outro errada em três horas, a cobrança repetida escaparia.
