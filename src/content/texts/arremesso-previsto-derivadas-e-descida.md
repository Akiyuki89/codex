> [!definicao]
>
> **Ajustar** é procurar os números que fazem a previsão bater com o que foi visto. O **erro** é a distância em pixels entre as duas coisas, ao quadrado. O **gradiente** diz para que lado mexer em cada número para o erro crescer. Andamos ao contrário.

> [!analogia] O volume da televisão
>
> Alguém dorme no quarto ao lado. Você abaixa um pouco: ainda alto. Abaixa mais: agora não ouve nada. Sobe a metade. Cada mexida diz **para que lado** ir, e o tamanho do incômodo diz **quanto**. Em quatro toques está bom, sem nunca ter visto o número certo.

```animacao
volume-da-televisao-matematica
```

## O código

```py arremesso/previsor.py
"""De uns poucos pixels para o arremesso inteiro.

Um arremesso são seis números: de onde a bola saiu (x, y, z) e com que velocidade (x, y, z).
"""

import numpy as np

from arremesso.camera import Camera

GRAVIDADE = np.array([0.0, -9.81, 0.0])
CHUTE_INICIAL = np.array([0.0, 2.0, 6.0, 0.0, 5.0, 0.0])


def posicao(arremesso: np.ndarray, tempo: np.ndarray) -> np.ndarray:
    """Onde a bola está em cada instante: saída + velocidade * t + gravidade * t² / 2."""
    t = np.asarray(tempo)[..., None]
    saida, velocidade = arremesso[..., None, :3], arremesso[..., None, 3:]
    return saida + velocidade * t + GRAVIDADE * t**2 / 2


def erros(camera: Camera, arremesso: np.ndarray, tempo: np.ndarray, vistos: np.ndarray) -> np.ndarray:
    """Distância, em pixels, entre o previsto e o visto."""
    return camera.projetar(posicao(arremesso, tempo)) - vistos


def inclinacoes(camera: Camera, arremesso: np.ndarray, tempo: np.ndarray) -> np.ndarray:
    """Quanto cada erro muda quando cada um dos seis números muda (regra da cadeia)."""
    por_ponto = camera.inclinacao(posicao(arremesso, tempo))
    t = np.asarray(tempo)[:, None, None]
    # Mudar a saída em 1 move o ponto em 1. Mudar a velocidade em 1 move o ponto em t.
    return np.concatenate([por_ponto, por_ponto * t], axis=-1)


def descer(camera, tempo, vistos, passos: int = 20_000, tamanho: float = 1e-4) -> tuple[np.ndarray, list[float]]:
    """Descida do gradiente: um passinho por vez para onde o erro diminui mais depressa."""
    arremesso, historia = CHUTE_INICIAL.copy(), []
    for _ in range(passos):
        e = erros(camera, arremesso, tempo, vistos)
        historia.append(float((e**2).mean()))
        gradiente = 2 * np.einsum("tp,tpk->k", e, inclinacoes(camera, arremesso, tempo)) / e.size
        arremesso = arremesso - tamanho * gradiente
    return arremesso, historia


def resolver(a: np.ndarray, b: np.ndarray) -> np.ndarray:
    """Resolve A·x = b por eliminação, para muitos sistemas de uma vez."""
    m = np.concatenate([a, b[..., None]], axis=-1).copy()
    n = a.shape[-1]
    todos = np.arange(len(m))
    for i in range(n):
        pivo = i + np.abs(m[:, i:, i]).argmax(axis=1)  # a maior linha vem para cima
        m[todos, i], m[todos, pivo] = m[todos, pivo], m[todos, i].copy()
        m[:, i] /= m[:, i, i, None]
        for j in range(n):
            if j != i:
                m[:, j] -= m[:, j, i, None] * m[:, i]
    return m[..., n]


def ajustar(camera: Camera, tempo, vistos, passos: int = 12, partida: np.ndarray = CHUTE_INICIAL) -> np.ndarray:
    """Gauss-Newton: em vez de um passinho, salta para o fundo do vale que a inclinação sugere.

    `vistos` pode trazer muitos arremessos de uma vez: (arremessos, instantes, 2).
    """
    vistos = vistos if vistos.ndim == 3 else vistos[None]
    arremesso = np.tile(partida, (len(vistos), 1))
    freio = np.full(len(vistos), 1e-2)
    e = erros(camera, arremesso, tempo, vistos)
    custo = (e**2).sum(axis=(1, 2))
    for _ in range(passos):
        j = inclinacoes(camera, arremesso, tempo)
        jj = np.einsum("btpk,btpm->bkm", j, j)
        je = np.einsum("btpk,btp->bk", j, e)
        diagonal = np.einsum("bkk->bk", jj)
        passo = resolver(jj + np.einsum("bk,km->bkm", diagonal * freio[:, None], np.eye(6)), -je)
        novo = arremesso + passo
        e_novo = erros(camera, novo, tempo, vistos)
        custo_novo = (e_novo**2).sum(axis=(1, 2))
        melhorou = custo_novo < custo  # NaN conta como "não melhorou"
        arremesso[melhorou], e[melhorou], custo[melhorou] = novo[melhorou], e_novo[melhorou], custo_novo[melhorou]
        freio = np.where(melhorou, freio / 10, freio * 10)
    return arremesso
```

## A física, numa linha

`posicao` é a única lei da natureza do projeto: a bola anda em linha reta com a velocidade da saída, e a gravidade a puxa, cada vez mais, com o quadrado do tempo. Saída, velocidade e gravidade são vetores, e a conta vale para os três eixos juntos.

## A regra da cadeia

Queremos saber: se a velocidade para cima aumentar um tantinho, quanto anda o pixel do quadro 10? Vamos em dois pedaços.

**Da velocidade ao pixel**

```fluxo
Mudar a velocidade em 1 move a bola em t metros, no instante t
Mover a bola em 1 metro move o pixel conforme a inclinação da câmera
Os dois efeitos em sequência se multiplicam
```

Só isso é a **regra da cadeia**. No código, são duas linhas: `por_ponto` para a saída e `por_ponto * t` para a velocidade.

## A descida do gradiente

`descer` junta tudo e dá um passinho contra o gradiente, 20 mil vezes. O tamanho do passo é escolha nossa, e é ingrata:

| Tamanho do passo | Erro depois de 2 mil passos |
| --- | --- |
| 0,0001 | 3,1 |
| 0,0002 | 1,2 |
| 0,0004 | 13,6 |
| 0,001 | 33,5 |

Pequeno demais, demora. Grande demais, passa do ponto e fica pulando de um lado para o outro.

### Por que ela rasteja

Mudar a altura da saída mexe muito nos pixels. Afastar a bola da câmera **e ao mesmo tempo** aumentar a velocidade quase não mexe, porque um efeito disfarça o outro. O erro tem a forma de um **vale comprido e estreito**. A descida cai logo na parte funda e depois caminha, devagar, pelo chão quase plano.

| Passo | Erro médio ao quadrado |
| --- | --- |
| 0 | 11.728 |
| 100 | 12,3 |
| 1.000 | 5,1 |
| 5.000 | 0,86 |
| 20.000 | 0,54 |

O erro cai a quase nada em 100 passos, e a resposta ainda está errada.

## Saltar em vez de andar

**Gauss-Newton** faz outra pergunta. Se, em volta daqui, cada pixel mudasse em linha reta, qual mudança dos seis números zeraria o erro o melhor possível? Isso é um sistema de seis equações com seis incógnitas. Ele resolve e **salta** para a resposta. Como a reta é só uma aproximação, repete dali.

| Saltos | Erro médio ao quadrado |
| --- | --- |
| 1 | 310,5 |
| 2 | 48,5 |
| 3 | 0,72 |
| 5 | 0,53 |

Cinco saltos valem mais que 20 mil passos. O preço é resolver o sistema a cada vez, e com seis números isso é barato. Com milhões, como numa rede neural, a tabela não caberia na memória, e por isso lá se usa a descida.

### O `freio`

Um salto pode errar feio, até jogar a bola para trás da câmera. O freio mistura um pouco de cautela na conta. Se o salto melhorou, solta o freio. Se piorou, o salto é **desfeito** e o freio aperta. Quando a bola vai para trás, o custo vira `NaN`, a comparação dá falso, e o salto também é desfeito.

### `resolver`: a conta da escola

É o método de somar e subtrair equações até sobrar uma incógnita em cada. A linha do `pivo` põe em cima a que tem o maior número, para nunca dividir por algo perto de zero.

A função resolve **muitos sistemas ao mesmo tempo**. Vamos precisar de 400 no próximo artigo.

> [!sim] Confira a derivada antes de confiar
>
> Um sinal trocado na derivada não dá erro: a descida anda, só que para o lugar errado. O teste compara a fórmula com a tentativa, mexendo em cada número e vendo o que muda. Trocamos um sinal de propósito, e dois testes acusaram.

> [!nao] Parar quando o erro fica pequeno
>
> No passo 1.000, o erro já é de 2 pixels, e a distância da bola ainda está errada. Num vale estreito, erro pequeno na tela **não** quer dizer números certos. Compare com o tremor da câmera, que aqui é de 1 pixel, e desconfie enquanto o erro ainda cai.

> [!atencao] O chute inicial é um favor
>
> Partimos de “uma bola a 6 metros, indo para cima”. É um chute razoável para basquete, e o vale leva ao lugar certo. Um chute qualquer pode levar a outro vale. Não procuramos os casos em que isso acontece.
