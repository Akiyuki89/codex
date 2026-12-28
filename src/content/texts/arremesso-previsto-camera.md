> [!definicao]
>
> **Projetar** é achar em que pixel um ponto do espaço aparece. Entram três números e saem dois. Um se perde no caminho, e é a **distância**.

> [!analogia] A Lua entre os dedos
>
> Feche um olho e “segure” a Lua entre o polegar e o indicador. Ela cabe ali, e tem 3.500 quilômetros. Uma moeda a um braço de distância tampa o mesmo pedaço do céu. Pelo tamanho aparente, você **não sabe** se vê algo pequeno e perto ou enorme e longe.

```animacao
lua-entre-os-dedos-matematica
```

## O código

```py arremesso/camera.py
"""Do mundo para a tela: em que pixel cada ponto aparece."""

from dataclasses import dataclass
from functools import cached_property

import numpy as np

from arremesso.espaco import direcao


@dataclass(frozen=True)
class Camera:
    onde: tuple[float, float, float]
    olha_para: tuple[float, float, float]
    largura: int = 960
    altura: int = 540
    zoom: float = 800.0  # quantos pixels ocupa 1 metro visto a 1 metro de distância

    @cached_property
    def eixos(self) -> np.ndarray:
        """Três setas de tamanho 1: a direita, o alto e a frente da câmera."""
        frente = direcao(np.subtract(self.olha_para, self.onde).astype(float))
        direita = direcao(np.cross([0.0, 1.0, 0.0], frente))
        return np.array([direita, np.cross(frente, direita), frente])

    def ver(self, pontos: np.ndarray) -> np.ndarray:
        """As mesmas posições, contadas a partir da câmera. A terceira coluna é a distância."""
        return (np.asarray(pontos, dtype=float) - self.onde) @ self.eixos.T

    def projetar(self, pontos: np.ndarray) -> np.ndarray:
        """Coluna e linha do pixel. Dividir pela distância é o que faz o longe ser pequeno."""
        x, y, z = np.moveaxis(self.ver(pontos), -1, 0)
        z = np.where(z > 0.05, z, np.nan)  # atrás da câmera não há pixel
        return np.stack([self.largura / 2 + self.zoom * x / z, self.altura / 2 - self.zoom * y / z], axis=-1)

    def inclinacao(self, pontos: np.ndarray) -> np.ndarray:
        """Quanto o pixel anda quando o ponto anda um tantinho: uma tabela 2x3 por ponto."""
        x, y, z = np.moveaxis(self.ver(pontos), -1, 0)
        zero = np.zeros_like(x)
        coluna = np.stack([self.zoom / z, zero, -self.zoom * x / z**2], axis=-1)
        linha = np.stack([zero, -self.zoom / z, self.zoom * y / z**2], axis=-1)
        return np.stack([coluna, linha], axis=-2) @ self.eixos
```

## Três setas presas na câmera

`eixos` monta três setas de tamanho 1, cada uma em pé sobre as outras duas:

**Montar os eixos**

```fluxo
Frente: da câmera até o ponto para onde ela olha
Direita: a seta em pé sobre o alto do mundo e a frente
Alto: a seta em pé sobre a frente e a direita
```

O `np.cross` é o **produto vetorial**. Ele recebe duas setas e devolve uma terceira, em ângulo reto com as duas. É tudo que precisamos saber dele aqui.

## `ver`: a quadra contada pela câmera

Subtrair a posição da câmera põe o zero nela. Multiplicar pelas setas responde três perguntas sobre cada ponto: quanto para a direita, quanto para o alto, **quanto para a frente**.

Cada resposta é um **produto escalar**: multiplicar par a par e somar. Ele mede quanto de uma seta aponta no rumo da outra. O centro do aro, visto da nossa câmera, vira `(2,97, 0,85, 7,17)`: está 7,17 metros à frente.

## `projetar`: a divisão que faz a perspectiva

O pixel é `zoom × x / z`, contado do meio da tela. O aro fica em `960/2 + 800 × 2,97 / 7,17`, que é a coluna 812.

| Um objeto a | Tamanho na tela |
| --- | --- |
| 1 metro | 800 pixels por metro |
| 2 metros | 400 |
| 8 metros | 100 |

O sinal de menos na linha existe porque a tela conta de cima para baixo, e o nosso y cresce para cima.

O `np.where(z > 0.05, z, np.nan)` cuida de quem está **atrás**. Sem ele, um ponto às costas da câmera teria z negativo, e a divisão o desenharia de cabeça para baixo, como se estivesse à frente. O `NaN` avisa que ali não há pixel, e o desenho pula.

## O que se perde, e como volta

Se todo ponto da mesma linha de visão cai no mesmo pixel, como descobrir a que distância a bola está, com **uma câmera só**?

Um pixel não basta. Uma sequência deles, com hora marcada, basta. Todo objeto solto perde a mesma velocidade para a gravidade: 9,81 metros por segundo, a cada segundo. Se a curva parece rápida na tela, a bola está perto. Se parece lenta, está longe. A gravidade serve de **régua**.

A régua é curta no começo do voo. É por isso que, com 8 quadros, a previsão erra tanto.

## `inclinacao`: a derivada da câmera

Uma **derivada** responde: se eu mexer um tantinho aqui, quanto muda ali? Para a coluna do pixel, que é `zoom × x / z`:

- mexer em x muda `zoom / z`. Bola longe, z grande, o pixel quase não anda;
- mexer em y não muda nada na coluna. Daí o zero;
- mexer em z muda `-zoom × x / z²`. Afastar a bola a puxa para o meio da tela.

São três respostas para a coluna e três para a linha: uma tabela de 2 por 3 para cada ponto. O `@ self.eixos` no fim converte essas respostas para as direções da quadra. Vamos usá-las para corrigir a previsão.

> [!sim] Câmeras de verdade entortam
>
> Lentes curvam as linhas retas perto da borda, e as de celular curvam mais. Antes de medir qualquer coisa numa foto, é preciso descobrir essa curva e desfazê-la. A nossa câmera é perfeita e não existe.

> [!nao] Esquecer de dividir por z
>
> O desenho sai, e parece até aceitável: é a projeção usada em plantas e em alguns jogos. Mas a bola tem o mesmo tamanho perto e longe, e o previsor procura uma distância que a imagem não mostra.

> [!atencao] A câmera olha quase de lado
>
> Escolhemos um lugar em que a bola cruza a tela. Se a câmera ficasse atrás do jogador, a bola andaria quase só para a frente, e o pixel mal se mexeria. A mesma matemática daria uma previsão bem pior.
