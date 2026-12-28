> [!definicao]
>
> **Rasterizar** é decidir quais pixels um desenho cobre. Usamos triângulos porque três pontos sempre ficam num plano só. Com quatro, a folha pode entortar.

> [!analogia] O mosaico da calçada
>
> O artista tem um desenho de um peixe e só pastilhas quadradas. Para cada pastilha ele pergunta: o **meio dela** cai dentro do peixe? Se cai, é laranja. Se dois bichos disputam o lugar, fica o que está na frente. De perto, são quadrados. De longe, é um peixe.

```animacao
mosaico-da-calcada-matematica
```

## O pintor

```py arremesso/desenho.py
"""Pinta triângulos e pontos numa tabela de pixels, e grava em PNG."""

import struct
import zlib
from pathlib import Path

import numpy as np

from arremesso.camera import Camera
from arremesso.espaco import direcao

LUZ = direcao(np.array([-0.5, 1.0, -0.3]))


class Tela:
    def __init__(self, camera: Camera, fundo: tuple[int, int, int] = (18, 22, 34)) -> None:
        self.camera = camera
        self.pixels = np.full((camera.altura, camera.largura, 3), fundo, dtype=np.uint8)
        self.perto = np.zeros((camera.altura, camera.largura))  # 1 / distância do que já foi pintado

    def pintar(self, pontos: np.ndarray, faces: np.ndarray, cor: tuple[int, int, int]) -> None:
        """Cada face são três números: quais pontos formam o triângulo."""
        cantos = pontos[faces]
        rumo = direcao(np.cross(cantos[:, 1] - cantos[:, 0], cantos[:, 2] - cantos[:, 0]) + 1e-12)
        claridade = 0.35 + 0.65 * np.abs(rumo @ LUZ)
        na_tela = self.camera.projetar(cantos)
        inverso = 1 / self.camera.ver(cantos)[..., 2]
        for triangulo, z, luz in zip(na_tela, inverso, claridade, strict=True):
            if not np.isnan(triangulo).any():
                self._triangulo(triangulo, z, np.multiply(cor, luz))

    def _triangulo(self, t: np.ndarray, z: np.ndarray, cor: np.ndarray) -> None:
        (ax, ay), (bx, by), (cx, cy) = t
        area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax)
        esquerda, topo = np.clip(np.floor(t.min(axis=0)), 0, None).astype(int)
        direita, base = np.minimum(np.ceil(t.max(axis=0)) + 1, [self.camera.largura, self.camera.altura]).astype(int)
        if area == 0 or esquerda >= direita or topo >= base:
            return
        x, y = np.arange(esquerda, direita) + 0.5, np.arange(topo, base)[:, None] + 0.5
        # Três pesos que somam 1. Se algum é negativo, o pixel está fora do triângulo.
        b = ((x - ax) * (cy - ay) - (y - ay) * (cx - ax)) / area
        c = ((bx - ax) * (y - ay) - (by - ay) * (x - ax)) / area
        a = 1 - b - c
        inverso = a * z[0] + b * z[1] + c * z[2]
        janela = np.s_[topo:base, esquerda:direita]
        visivel = (a >= 0) & (b >= 0) & (c >= 0) & (inverso > self.perto[janela])
        self.perto[janela][visivel] = inverso[visivel]
        self.pixels[janela][visivel] = cor

    def pingar(self, pontos: np.ndarray, cor: tuple[int, int, int], raio: float = 1.5) -> None:
        """Um pontinho redondo em cada pixel dado, por cima de tudo."""
        for x, y in np.reshape(pontos, (-1, 2)):
            if not (0 <= x < self.camera.largura and 0 <= y < self.camera.altura):
                continue
            esquerda, topo = max(int(x - raio), 0), max(int(y - raio), 0)
            janela = self.pixels[topo : int(y + raio) + 2, esquerda : int(x + raio) + 2]
            linhas, colunas = np.ogrid[: janela.shape[0], : janela.shape[1]]
            dentro = (colunas + esquerda + 0.5 - x) ** 2 + (linhas + topo + 0.5 - y) ** 2 <= raio**2
            janela[dentro] = cor

    def gravar(self, arquivo: Path) -> None:
        """PNG: um cabeçalho, os pixels comprimidos e um fim, cada parte com a sua soma de conferência."""

        def parte(nome: bytes, dados: bytes) -> bytes:
            return struct.pack(">I", len(dados)) + nome + dados + struct.pack(">I", zlib.crc32(nome + dados))

        altura, largura, _ = self.pixels.shape
        linhas = np.insert(self.pixels.reshape(altura, -1), 0, 0, axis=1).tobytes()
        arquivo.write_bytes(
            b"\x89PNG\r\n\x1a\n"
            + parte(b"IHDR", struct.pack(">IIBBBBB", largura, altura, 8, 2, 0, 0, 0))
            + parte(b"IDAT", zlib.compress(linhas, 6))
            + parte(b"IEND", b"")
        )
```

### Dentro ou fora: três pesos

Qualquer ponto pode ser escrito como uma **mistura** dos três cantos: 20% de A, 50% de B, 30% de C. Os pesos sempre somam 1.

| Pesos | Onde está o pixel |
| --- | --- |
| Todos positivos | Dentro |
| Um igual a zero | Em cima de um lado |
| Algum negativo | Fora |

No código, `b` e `c` são divisões de áreas: a área do triângulozinho formado com o pixel, sobre a área total. O `a` é o que falta para 1.

Os mesmos pesos servem para tudo que varia de um canto a outro. Aqui, a distância.

### Quem está na frente

`perto` tem um número por pixel: **1 dividido pela distância** do que já foi pintado ali. Um triângulo novo só pinta onde o dele é maior. Assim, a ordem em que as peças são desenhadas não importa.

Por que guardar `1/z`, e não `z`? Porque, depois da perspectiva, é o inverso que varia em linha reta pela tela. Misturar `z` com os três pesos daria uma distância um pouco errada no meio de triângulos grandes, como os do chão.

### A caixa em volta

O `np.floor` e o `np.ceil` acham o retângulo que contém o triângulo. Perguntamos só aos pixels de dentro dele, e todos de uma vez: `x` é uma linha, `y` é uma coluna, e o numpy combina os dois numa tabela.

### A luz

O produto vetorial de dois lados dá uma seta em pé sobre o triângulo. O produto escalar dela com a direção da luz diz o quanto ele está **de frente** para ela. De frente, fica claro. De lado, escuro. O 0,35 é o mínimo, para nada sumir no preto.

### O PNG em poucas linhas

Um PNG é uma assinatura de 8 bytes e três partes: tamanho da imagem, pixels comprimidos e fim. Cada parte leva o próprio tamanho e uma soma de conferência. O `zlib`, que já vem com o Python, comprime.

## As peças

```py arremesso/quadra.py
"""As peças do cenário: cada uma é uma tabela de pontos e uma de triângulos."""

import numpy as np

from arremesso.desenho import Tela
from arremesso.espaco import aplicar, esticar, girar_x, girar_y, mover

ARO = np.array([0.0, 3.05, 0.0])  # o centro do aro, em metros
RAIO_DO_ARO, RAIO_DA_BOLA = 0.23, 0.12


def malha(linhas: int, colunas: int) -> np.ndarray:
    """Liga uma grade de pontos em triângulos: dois para cada quadradinho."""
    canto = (np.arange(linhas - 1)[:, None] * colunas + np.arange(colunas - 1)).reshape(-1, 1)
    return np.concatenate([canto + [0, 1, colunas], canto + [1, colunas + 1, colunas]])


def esfera(partes: int = 16) -> tuple[np.ndarray, np.ndarray]:
    deitado, em_pe = np.meshgrid(np.linspace(0, 2 * np.pi, partes * 2 + 1), np.linspace(0, np.pi, partes + 1))
    pontos = np.stack([np.sin(em_pe) * np.cos(deitado), np.cos(em_pe), np.sin(em_pe) * np.sin(deitado)], axis=-1)
    return pontos.reshape(-1, 3), malha(partes + 1, partes * 2 + 1)


def rosca(raio: float, grossura: float, partes: int = 32) -> tuple[np.ndarray, np.ndarray]:
    volta, tubo = np.meshgrid(np.linspace(0, 2 * np.pi, partes + 1), np.linspace(0, 2 * np.pi, 9))
    longe = raio + grossura * np.cos(tubo)
    pontos = np.stack([longe * np.cos(volta), grossura * np.sin(tubo), longe * np.sin(volta)], axis=-1)
    return pontos.reshape(-1, 3), malha(9, partes + 1)


def placa() -> tuple[np.ndarray, np.ndarray]:
    """Um quadrado de 1 por 1, em pé."""
    return np.array([[-0.5, -0.5, 0], [0.5, -0.5, 0], [-0.5, 0.5, 0], [0.5, 0.5, 0]]), malha(2, 2)


def montar(tela: Tela) -> None:
    pontos, faces = placa()
    deitada = girar_x(np.pi / 2)
    for x in range(-3, 4):
        for z in range(-2, 9):
            cor = (150, 105, 62) if (x + z) % 2 else (134, 92, 54)
            tela.pintar(aplicar(mover(x, 0, z) @ deitada, pontos), faces, cor)
    tela.pintar(aplicar(mover(0, 3.45, -0.38) @ esticar(1.8, 1.05, 1), pontos), faces, (225, 228, 235))
    tela.pintar(aplicar(mover(0, 1.5, -0.6) @ esticar(0.15, 3, 1), pontos), faces, (90, 96, 110))
    tela.pintar(aplicar(mover(0, 1.5, -0.6) @ girar_y(np.pi / 2) @ esticar(0.15, 3, 1), pontos), faces, (90, 96, 110))
    pontos, faces = rosca(RAIO_DO_ARO, 0.02)
    tela.pintar(aplicar(mover(*ARO), pontos), faces, (240, 90, 40))


def bola(tela: Tela, onde: np.ndarray) -> None:
    pontos, faces = esfera()
    tamanho = esticar(RAIO_DA_BOLA, RAIO_DA_BOLA, RAIO_DA_BOLA)
    tela.pintar(aplicar(mover(*onde) @ tamanho, pontos), faces, (235, 120, 40))
```

A `esfera` é uma grade de meridianos e paralelos: para cada par de ângulos, seno e cosseno dão um ponto. `malha` liga os vizinhos em triângulos. A mesma `malha` serve para a **rosca** do aro, que é uma grade enrolada duas vezes.

Repare em `montar`: a tabela, o poste e o chão são **a mesma placa** de 1 por 1. O que muda é a matriz. O chão é a placa deitada com `girar_x`, repetida 77 vezes com `mover`. A bola é a esfera de raio 1, encolhida para 12 centímetros e levada ao lugar.

O centro do aro está na origem, e o raio da bola e do aro são os oficiais, arredondados: 12 e 23 centímetros.

> [!sim] O triângulo que passa pela câmera
>
> Se um canto está à frente e outro atrás dela, o certo seria cortar o triângulo ao meio. O nosso é jogado fora inteiro. Por isso o chão é feito de placas pequenas: perto da câmera some uma, e não a quadra toda.

> [!nao] Pintar do fundo para a frente e pronto
>
> Ordenar as peças pela distância parece resolver quem tampa quem. Falha com objetos que se cruzam, como a bola passando dentro do aro: metade dela está na frente e metade atrás. A tabela de distâncias decide **pixel por pixel**.

> [!atencao] Um motor de brinquedo
>
> Placas de vídeo fazem isto bilhões de vezes por segundo, com sombra, textura e bordas suaves. O nosso leva perto de um décimo de segundo por imagem e deixa as bordas serrilhadas. As contas do meio são as mesmas.
