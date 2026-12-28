> [!definicao]
>
> **Dados sintéticos** são dados sorteados por um programa, com regras que você escolheu. Eles não expõem ninguém e permitem saber a resposta certa. Em troca, só ensinam o que você **pôs neles**.

> [!analogia] A casa de fumaça
>
> Os bombeiros treinam numa casa feita para isso, com fumaça de máquina e bonecos no lugar das pessoas. Ela ensina a andar agachado e a procurar no escuro. Mas ninguém diz “apaguei cem incêndios” por ter treinado ali. E uma casa **fácil demais** forma gente confiante e mal preparada.

```animacao
casa-de-fumaca-ml
```

## O gerador

```py fraude/dados.py
"""Inventa seis meses de compras de cartão. Nada aqui veio de um banco de verdade."""

from pathlib import Path

import numpy as np
import pandas as pd

CATEGORIAS = ["mercado", "restaurante", "transporte", "farmacia", "roupa", "eletronico", "viagem", "jogo"]
NO_DIA_A_DIA = [0.34, 0.24, 0.16, 0.09, 0.08, 0.04, 0.02, 0.03]
EM_DIA_DE_COMPRAS = [0.05, 0.10, 0.00, 0.05, 0.40, 0.25, 0.05, 0.10]
NO_GOLPE = [0.10, 0.05, 0.00, 0.05, 0.20, 0.35, 0.10, 0.15]
DIAS, CARTOES, LOJAS = 180, 20_000, 3_000
DIA_DO_GOLPE_NOVO = 150


def _do_dia_a_dia(rng: np.random.Generator, ticket: np.ndarray) -> pd.DataFrame:
    """Cada cartão tem o seu ritmo, o seu gasto comum e as suas lojas de sempre."""
    ritmo = rng.gamma(2.0, 0.15, CARTOES)
    cartao = np.repeat(np.arange(CARTOES), rng.poisson(ritmo * DIAS))
    n = len(cartao)
    dia = rng.integers(0, DIAS, n)
    # Viagens: por uns dias, tudo acontece longe de casa. Parece golpe e não é.
    partida = rng.integers(0, DIAS * 2, CARTOES)[cartao]
    viajando = (dia >= partida) & (dia < partida + 6)
    hora = np.where(rng.random(n) < 0.5, rng.normal(12.5, 2.5, n), rng.normal(19, 2.2, n)) % 24
    favoritas = rng.integers(0, LOJAS, (CARTOES, 12))[cartao, rng.integers(0, 12, n)]
    online = rng.random(n) < 0.25
    longe = np.where(viajando, rng.uniform(200, 900, n), rng.exponential(7, n))
    return pd.DataFrame(
        {
            "cartao": cartao,
            "quando": dia * 86_400 + (hora * 3_600).astype(np.int64),
            "valor": ticket[cartao] * rng.lognormal(0, 0.7, n),
            "categoria": rng.choice(len(CATEGORIAS), n, p=NO_DIA_A_DIA),
            "loja": np.where(rng.random(n) < 0.7, favoritas, rng.integers(0, LOJAS, n)),
            "online": online,
            "km_de_casa": np.where(online, 0.0, longe),
        }
    )


def _sequencias(rng, ticket, inicio, tamanho, espera, fator, online, km, pesos) -> pd.DataFrame:
    """Várias compras seguidas no mesmo cartão. Serve para dia de compras e para golpe."""
    qual = np.repeat(np.arange(len(inicio)), rng.integers(*tamanho, len(inicio)))
    n = len(qual)
    cartao = rng.integers(0, CARTOES, len(inicio))[qual]
    pausa = pd.Series(rng.exponential(espera, n)).groupby(qual).cumsum().to_numpy()
    pela_internet = rng.random(n) < online
    return pd.DataFrame(
        {
            "cartao": cartao,
            "quando": (inicio[qual] * 86_400 + pausa).astype(np.int64),
            "valor": ticket[cartao] * rng.uniform(*fator, len(inicio))[qual] * rng.lognormal(0, 0.5, n),
            "categoria": rng.choice(len(CATEGORIAS), n, p=pesos),
            "loja": rng.integers(0, LOJAS, n),
            "online": pela_internet,
            "km_de_casa": np.where(pela_internet, 0.0, rng.exponential(km, n)),
        }
    )


def inventar(semente: int = 7) -> pd.DataFrame:
    rng = np.random.default_rng(semente)
    ticket = rng.lognormal(4.0, 0.6, CARTOES)
    tarde = np.floor(rng.uniform(0, DIAS, 25_000)) + rng.uniform(0.55, 0.8, 25_000)
    de_compras = _sequencias(rng, ticket, tarde, (3, 7), 2_400, (1, 3), 0.4, 15, EM_DIA_DE_COMPRAS)
    # O golpe conhecido gasta depressa. O discreto imita o dono. O novo só aparece no último mês.
    conhecido = _sequencias(rng, ticket, rng.uniform(0, DIAS, 700), (3, 9), 700, (2, 6), 0.7, 300, NO_GOLPE)
    discreto = _sequencias(rng, ticket, rng.uniform(0, DIAS, 700), (1, 3), 20_000, (0.8, 2), 0.6, 60, NO_DIA_A_DIA)
    fim = rng.uniform(DIA_DO_GOLPE_NOVO, DIAS, 150)
    novo = _sequencias(rng, ticket, fim, (4, 9), 5_400, (0.8, 1.6), 0.95, 10, [0, 0, 0.1, 0, 0, 0, 0, 0.9])

    honestas = pd.concat([_do_dia_a_dia(rng, ticket), de_compras]).assign(fraude=False)
    golpes = pd.concat([conhecido, discreto, novo]).assign(fraude=True)
    compras = pd.concat([honestas, golpes])
    compras = compras[compras["quando"] < DIAS * 86_400]
    compras["valor"] = compras["valor"].clip(lower=1).round(2)
    compras = compras.sort_values("quando", kind="stable", ignore_index=True)
    compras.insert(0, "id", np.arange(len(compras)))
    return compras


if __name__ == "__main__":
    compras = inventar()
    Path("dados").mkdir(exist_ok=True)
    compras.to_parquet("dados/compras.parquet")
    fraudes = compras["fraude"]
    print(f"{len(compras):,} compras, {fraudes.sum():,} fraudes ({fraudes.mean():.2%})")
    print(f"R$ {compras.loc[fraudes, 'valor'].sum():,.0f} em fraudes")
```

### Gente honesta e estranha

O primeiro rascunho deste arquivo separava bem demais: fraude era cara e rápida, compra honesta era barata e lenta. O modelo tirava nota altíssima, e não aprendíamos nada. O que dá trabalho a um detector é a **sobreposição**:

| Honesto que parece golpe | Golpe que parece honesto |
| --- | --- |
| Viagem: seis dias comprando longe de casa | Discreto: uma ou duas compras de valor comum |
| Dia de compras: de três a seis seguidas, até três vezes mais caras | Novo: compras de jogo, de valor comum |

São 25 mil dias de compras contra 700 golpes do tipo rápido. Por isso quase todo alarme de “várias compras seguidas” é falso.

### Três golpes

- O **conhecido** gasta muito em minutos, a qualquer hora do dia ou da noite.
- O **discreto** imita o dono e faz de uma a duas compras espaçadas.
- O **novo** só existe a partir do dia 150: compras de jogo, pela internet, de valor comum, espaçadas por mais de uma hora.

O terceiro está ali de propósito. O modelo é treinado com os meses anteriores e **não tem como conhecê-lo**. É o que acontece na vida: quem frauda muda de jeito quando o antigo para de funcionar.

## Por que `numpy`, e não um `for`

A função `_do_dia_a_dia` sorteia mais de um milhão de compras de uma vez. O `np.repeat` escreve o número de cada cartão tantas vezes quantas compras ele fez, e daí em diante toda conta vale para a coluna inteira. O programa todo leva 2 segundos.

O `_sequencias` serve tanto para o dia de compras quanto para o golpe. Só mudam os números: quantas, com que pausa, quanto mais caras. É outra forma de dizer que os dois se parecem.

## Confira o que você inventou

Antes de treinar, olhe algumas linhas. Procure o impossível: valor negativo, compra fora de ordem, loja sem número. O `clip(lower=1)` está ali porque o sorteio produzia compras de centavos.

A linha final do gerador, `insert(0, "id", ...)`, vem **depois** da ordenação. Se viesse antes, as fraudes, criadas no fim, teriam todas números altos. O modelo poderia aprender que “número alto é fraude”, e a nota sairia linda.

> [!sim] O gabarito pode vazar pelos cantos
>
> Ordem das linhas, número de identificação, um campo que só é preenchido quando há reclamação: tudo isso já entregou a resposta em projeto sério. Pergunte de cada coluna: **eu teria isto na hora da compra?**

> [!nao] Usar dados reais “só para testar”
>
> Copiar compras de clientes para o seu computador, mesmo sem o nome, expõe pessoas: hora, loja e valor bastam para reconhecer alguém. Aprenda com dados inventados. Em dado real, trabalhe com autorização, no ambiente da empresa.

> [!atencao] O limite do inventado
>
> O modelo só vai descobrir as regras que escrevemos neste arquivo. Se ele for bem, sabemos que o **caminho** funciona. Sobre fraude de verdade, não sabemos nada novo.
