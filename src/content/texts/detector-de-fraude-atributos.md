> [!definicao]
>
> Um **atributo** (em inglês, *feature*) é um número que descreve a compra para o modelo. “R$ 900” é um atributo. “Doze vezes o que este cartão costuma gastar” é um atributo **bem melhor**.

> [!analogia] A redação boa demais
>
> Um aluno que sempre entregou dez linhas aparece com três páginas brilhantes. A professora estranha. Para outro aluno, as mesmas três páginas seriam normais. Ela não compara com a turma, compara com **o caderno dele**, e só com o que ele escreveu **antes** daquele dia.

```animacao
redacao-boa-demais-ml
```

## O código

```py fraude/atributos.py
"""Transforma uma compra em números. O treino e o serviço usam exatamente este código."""

from collections import deque
from dataclasses import dataclass, field

import numpy as np
import pandas as pd

NOMES = [
    "valor", "vezes_a_media", "hora", "categoria", "online", "km_de_casa", "minutos_desde_a_ultima",
    "compras_em_1h", "compras_em_24h", "gasto_24h_vezes_a_media", "menor_valor_em_1h", "loja_nova", "historico",
]  # fmt: skip


@dataclass(slots=True)
class Cartao:
    """O que lembramos de cada cartão. Cabe em pouco, por mais compras que ele faça."""

    vezes: int = 0
    media: float = 0.0
    ultima: int = 0
    lojas: deque = field(default_factory=lambda: deque(maxlen=20))
    dia: deque = field(default_factory=deque)  # (quando, valor) das últimas 24 horas


def olhar(cartao: Cartao, compra) -> list[float]:
    """Os atributos desta compra, usando só o que se sabia ANTES dela."""
    agora, valor = compra.quando, compra.valor
    while cartao.dia and cartao.dia[0][0] <= agora - 86_400:
        cartao.dia.popleft()
    em_1h = [v for quando, v in cartao.dia if quando > agora - 3_600]
    media = cartao.media or valor
    return [
        valor,
        valor / media,
        agora % 86_400 / 3_600,
        compra.categoria,
        compra.online,
        compra.km_de_casa,
        min((agora - cartao.ultima) / 60, 43_200) if cartao.vezes else 43_200,
        len(em_1h),
        len(cartao.dia),
        sum(v for _, v in cartao.dia) / media,
        min(em_1h, default=valor),
        compra.loja not in cartao.lojas,
        min(cartao.vezes, 100),
    ]


def lembrar(cartao: Cartao, compra) -> None:
    """Guarda a compra. Chame sempre depois de olhar, nunca antes."""
    cartao.vezes += 1
    # A média dá mais peso ao recente, sem guardar todas as compras.
    cartao.media += (compra.valor - cartao.media) * max(1 / cartao.vezes, 0.05)
    cartao.ultima = compra.quando
    cartao.dia.append((compra.quando, compra.valor))
    if compra.loja not in cartao.lojas:
        cartao.lojas.append(compra.loja)


def percorrer(compras: pd.DataFrame) -> tuple[np.ndarray, dict[int, Cartao]]:
    """Refaz a história em ordem, como o serviço a teria visto. Devolve atributos e memória."""
    memoria: dict[int, Cartao] = {}
    tabela = np.empty((len(compras), len(NOMES)), dtype=np.float32)
    for i, compra in enumerate(compras.itertuples(index=False)):
        cartao = memoria.setdefault(compra.cartao, Cartao())
        tabela[i] = olhar(cartao, compra)
        lembrar(cartao, compra)
    return tabela, memoria
```

### Os treze números

| Pergunta | Atributos |
| --- | --- |
| Quanto é, e quanto é para este cartão? | `valor`, `vezes_a_media` |
| Em que situação? | `hora`, `categoria`, `online`, `km_de_casa` |
| Com que pressa? | `minutos_desde_a_ultima`, `compras_em_1h`, `compras_em_24h` |
| O dia está estranho? | `gasto_24h_vezes_a_media`, `menor_valor_em_1h` |
| O cartão conhece o lugar? | `loja_nova`, `historico` |

O `historico` existe para o modelo saber quando desconfiar da própria conta. Uma média feita com duas compras vale pouco.

### Olhar, depois lembrar

`olhar` calcula. `lembrar` guarda. A ordem entre os dois é o ponto mais delicado do projeto.

Se a compra fosse guardada antes, ela entraria na própria média. Uma compra de R$ 5.000 num cartão novo teria média 5.000 e pareceria comum. O defeito não dá erro nenhum. Ele só deixa o modelo cego para o que mais importa.

### Pouca memória

Guardar todas as compras de todos os cartões não caberia para sempre. Aqui, cada cartão tem:

- uma **média que esquece**: a cada compra, ela anda um pouco na direção do valor novo;
- as compras das **últimas 24 horas**, e as velhas saem da fila;
- as **20 últimas lojas** novas.

O `max(1 / cartao.vezes, 0.05)` faz a média ser comum no começo. Da vigésima compra em diante, o passado vai perdendo peso.

## Por que não `groupby` e `rolling`

Com o pandas, dá para calcular quase tudo isso em poucas linhas e mais depressa. O problema aparece no serviço, onde chega **uma** compra por vez e não há tabela. Alguém reescreve as contas de outro jeito, e surgem diferenças pequenas:

| No treino | No serviço | Efeito |
| --- | --- | --- |
| A janela de 24 h inclui a própria compra | Não inclui | Toda contagem difere em 1 |
| Primeira compra tem média vazia | Primeira compra tem média 0 | Notas sem sentido em cartões novos |
| Hora de Brasília | Hora de Londres | A madrugada muda de lugar |

Esse defeito tem nome em inglês, *training-serving skew*, e nenhum erro aparece no registro. Só os resultados pioram.

A saída foi escrever a conta **uma vez**, para uma compra. `percorrer` passa por 1,2 milhão delas em 4 segundos, na ordem em que aconteceram, como o serviço faria. Um teste confere que os dois caminhos dão números idênticos.

> [!sim] A compra atrasada
>
> Se uma compra das 10h chegar depois da das 11h, a memória a trata como nova, e os minutos desde a última ficam negativos. O nosso gerador não faz isso. Num sistema real, decida: ou espera um pouco e ordena, ou aceita e testa.

> [!nao] Pôr o número do cartão como atributo
>
> O modelo decoraria quem já sofreu fraude, e isso não serve para o próximo. Pior: quem foi vítima uma vez passaria a ser incomodado para sempre. O que descreve **o comportamento** entra. O que identifica **a pessoa** fica fora.

> [!atencao] Um laço em Python não vai longe
>
> Quatro segundos para um milhão está ótimo aqui. Com bilhões de compras, esta função viraria um trabalho para muitas máquinas. A ideia de escrever a conta uma vez só continua valendo, e é o que uma *feature store* promete.
