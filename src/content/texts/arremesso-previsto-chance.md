> [!definicao]
>
> Uma **chance** de 70% é uma promessa: de cada cem vezes em que o programa disser 70%, a bola deve entrar em perto de setenta. Isso dá para conferir, e nós conferimos.

> [!analogia] O barulho no telhado
>
> Um barulho no telhado, de madrugada. Ladrão ou gato? O som, sozinho, serve para os dois. Mas na sua rua há **vinte gatos** e nunca houve ladrão. Se o som fosse de passos pesados, você mudaria de ideia. A resposta junta o que se ouviu com **o que costuma acontecer**.

```animacao
barulho-no-telhado-matematica
```

## Os resumos

```py arremesso/estatistica.py
"""Resumir muitos números em poucos, dizendo o quanto confiar."""

import numpy as np


def media(v: np.ndarray) -> float:
    return float(np.sum(v) / len(v))


def desvio(v: np.ndarray, descontar: int = 1) -> float:
    """O tamanho típico do erro. `descontar` é quantos números já foram gastos no ajuste."""
    return float(np.sqrt(np.sum((v - media(v)) ** 2) / (len(v) - descontar)))


def quantil(v: np.ndarray, parte: float) -> float:
    """O valor que deixa essa parte dos números abaixo dele."""
    ordenado = np.sort(v)
    lugar = parte * (len(v) - 1)
    baixo = int(lugar)
    alto = min(baixo + 1, len(v) - 1)
    if ordenado[alto] == ordenado[baixo]:  # também evita infinito menos infinito
        return float(ordenado[baixo])
    return float(ordenado[baixo] + (ordenado[alto] - ordenado[baixo]) * (lugar - baixo))


def margem_da_proporcao(acertos: int, total: int) -> float:
    """Metade da faixa de 95% de uma porcentagem medida em `total` casos."""
    p = acertos / total
    return 1.96 * (p * (1 - p) / total) ** 0.5
```

O **desvio** é o tamanho típico de um erro. O `descontar` parece um detalhe e não é: quem ajusta seis números a poucos pontos passa mais perto deles do que deveria, porque o ajuste “comeu” parte do erro. Dividir por um total menor corrige isso.

O **quantil** diz “90% dos casos ficam abaixo daqui”. Ao contrário da média, não se abala com um valor absurdo no meio.

## Medir a dúvida com sorteio

```py arremesso/chance.py
"""Da previsão à chance de a bola entrar."""

import numpy as np

from arremesso.camera import Camera
from arremesso.estatistica import desvio, media
from arremesso.previsor import GRAVIDADE, ajustar, erros, posicao
from arremesso.quadra import ARO, RAIO_DA_BOLA, RAIO_DO_ARO


def queda(arremesso: np.ndarray) -> np.ndarray:
    """Onde a bola cruza a altura do aro, na descida: x e z contados do centro. Infinito se não chega."""
    subida, g = arremesso[..., 4], -GRAVIDADE[1]
    dentro_da_raiz = subida**2 + 2 * g * (arremesso[..., 1] - ARO[1])
    t = (subida + np.sqrt(np.maximum(dentro_da_raiz, 0))) / g
    ponto = posicao(arremesso, t[..., None])[..., 0, :] - ARO
    return np.where((dentro_da_raiz >= 0)[..., None], ponto[..., [0, 2]], np.inf)


def longe_do_aro(arremesso: np.ndarray) -> np.ndarray:
    return np.hypot(*np.moveaxis(queda(arremesso), -1, 0))


def entra(arremesso: np.ndarray) -> np.ndarray:
    """Regra simples: passa sem tocar no aro. Não contamos bola que bate e entra."""
    return longe_do_aro(arremesso) < RAIO_DO_ARO - RAIO_DA_BOLA


def simular(camera: Camera, tempo, vistos, sorteio: np.random.Generator, quantos: int = 400):
    """O melhor arremesso e outros que também poderiam ter gerado o que vimos."""
    melhor = ajustar(camera, tempo, vistos)[0]
    sobra = erros(camera, melhor, tempo, vistos)
    tremor = np.sqrt((sobra**2).sum() / (sobra.size - 6))  # seis números já foram gastos no ajuste
    limpo = camera.projetar(posicao(melhor, tempo))
    tremidos = limpo + sorteio.normal(0, tremor, (quantos, *limpo.shape))
    return melhor, ajustar(camera, tempo, tremidos, passos=4, partida=melhor)  # já começa perto


def chance(outros: np.ndarray, antigos: np.ndarray) -> float:
    """A chance de entrar, juntando o que a câmera viu com o que se sabe do jogador.

    `antigos` são arremessos passados. Cada possibilidade pesa conforme o quanto o lugar
    onde ela cai combina com o costume (regra de Bayes).
    """
    costume = queda(antigos)
    longe = np.stack(
        [(coluna - media(velhas)) / desvio(velhas) for coluna, velhas in zip(queda(outros).T, costume.T, strict=True)]
    )
    peso = np.exp(-(longe**2).sum(axis=0) / 2)
    if peso.sum() < 0.02 * len(outros):  # quase nada combina: a câmera ainda não sabe dizer
        return float(entra(antigos).mean())
    return float((peso * entra(outros)).sum() / peso.sum())
```

`simular` responde “e se a câmera tivesse tremido de outro jeito?”:

**Quatrocentos mundos parecidos**

```fluxo
Achar o melhor arremesso para o que foi visto
Medir o tremor: o tamanho do erro que sobrou
Calcular os pixels sem tremor e somar tremores novos, sorteados
Achar o arremesso de cada um dos 400
```

O resultado é uma nuvem de arremessos possíveis. Se ela é estreita, a câmera sabe. Se é larga, não sabe. É a nuvem azul das imagens.

## A chance que mentia

A primeira ideia foi contar: de 400 possíveis, quantos entram? Inventamos 1.500 arremessos, vistos por 20 quadros, e comparamos o que foi dito com o que aconteceu:

| O programa disse | A bola entrou |
| --- | --- |
| 1% | 17% |
| 12% | 49% |
| 30% | 71% |
| 45% | 74% |

O erro é grande e sempre para o mesmo lado. A nuvem é larga, e o aro é pequeno: a maior parte dela cai fora, **mesmo quando a bola vai entrar**. A conta tratava como igualmente possíveis um arremesso no aro e um na arquibancada. Só que ninguém mira na arquibancada.

## A regra de Bayes

O jogador já arremessou 300 vezes, e sabemos onde essas bolas caíram. Cada possibilidade da nuvem ganha um **peso**, maior quanto mais perto cai do costume. A curva do peso é a do sino: a três desvios de distância, sobra 1%.

É a **regra de Bayes** em forma de código: o que se vê, multiplicado pelo que já se sabia, dividido pelo total.

| O programa disse | A bola entrou | Margem |
| --- | --- | --- |
| 1% | 6% | ± 4 |
| 11% | 11% | ± 6 |
| 30% | 30% | ± 7 |
| 52% | 40% | ± 5 |
| 72% | 72% | ± 3 |
| 82% | 73% | ± 10 |

Muito melhor, e não perfeito: na faixa do meio, ele ainda promete demais. A **margem** vem de `margem_da_proporcao`. Com 79 casos, 73% pode ser 63% ou 83%, e não vale brigar por essa linha.

## Quando a câmera não sabe

Com 8 quadros, a nuvem se espalha por metros, e quase nenhuma possibilidade combina com o costume. Sobravam uns poucos pesos, e um único arremesso decidia tudo. O programa dizia 0% com toda a segurança.

A linha do `0.02` trata disso. Se quase nada combina, ele responde com **a média do jogador**. É a resposta de quem ainda não viu nada, e é a certa.

> [!sim] O costume pode enganar
>
> Se o jogador está machucado, o histórico atrapalha. O peso do passado precisa de um passado **parecido com hoje**. Guarde de quando são os dados, e veja se a promessa ainda se cumpre.

> [!nao] Mostrar só um número
>
> “55%” com 8 quadros e “55%” com 20 são coisas diferentes: a primeira é ignorância, e a segunda, um arremesso duvidoso. Por isso o programa mostra também **de quanto a quanto** a bola pode passar.

> [!atencao] Só conferimos no nosso mundo
>
> Os 1.500 arremessos vêm do mesmo sorteio que os 300 do histórico, com a física que o programa conhece. Numa quadra real há bola que bate no aro e entra, vento e câmera torta. A conta da promessa precisaria ser refeita lá.
