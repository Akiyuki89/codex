> [!definicao]
>
> **Vetorizar** é pedir uma conta sobre a tabela inteira, em vez de escrever um laço que faz um número por vez. O laço continua existindo, só que dentro do numpy, em código compilado.

> [!analogia] Vinte torradas com manteiga
>
> Um jeito: pega uma torrada, abre a manteiga, passa, fecha, guarda a faca. Vinte vezes. Outro jeito: **as vinte na mesa**, a manteiga aberta uma vez, e a faca vai de ponta a ponta. A manteiga em cada torrada é a mesma. O que sumiu foi o **abre e fecha**.

```animacao
vinte-torradas-matematica
```

## A versão do papel

```py carga/ingenua.py
"""As mesmas contas do jeito que se faz no papel: um número de cada vez."""

import math

from arremesso.camera import Camera


def projetar(camera: Camera, ponto) -> tuple[float, float, float]:
    d = [ponto[i] - camera.onde[i] for i in range(3)]
    x, y, z = (sum(eixo[i] * d[i] for i in range(3)) for eixo in camera.eixos.tolist())
    return camera.largura / 2 + camera.zoom * x / z, camera.altura / 2 - camera.zoom * y / z, z


def pintar(camera: Camera, pontos, faces, pixels, perto, cor) -> None:
    """Para cada triângulo, pergunta a todos os pixels da caixa em volta dele: você está dentro?"""
    for face in faces:
        (ax, ay, az), (bx, by, bz), (cx, cy, cz) = (projetar(camera, pontos[i]) for i in face)
        area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax)
        if area == 0:
            continue
        esquerda, direita = max(0, math.floor(min(ax, bx, cx))), min(camera.largura, math.ceil(max(ax, bx, cx)) + 1)
        topo, base = max(0, math.floor(min(ay, by, cy))), min(camera.altura, math.ceil(max(ay, by, cy)) + 1)
        for linha in range(topo, base):
            for coluna in range(esquerda, direita):
                x, y = coluna + 0.5, linha + 0.5
                b = ((x - ax) * (cy - ay) - (y - ay) * (cx - ax)) / area
                c = ((bx - ax) * (y - ay) - (by - ay) * (x - ax)) / area
                a = 1 - b - c
                inverso = a / az + b / bz + c / cz
                if a >= 0 and b >= 0 and c >= 0 and inverso > perto[linha][coluna]:
                    perto[linha][coluna] = inverso
                    pixels[linha][coluna] = cor


def inclinacoes_por_tentativa(funcao, x: list[float], tantinho: float = 1e-6) -> list[float]:
    """A derivada como ela é definida: mexe um pouco em cada número e vê quanto o erro muda."""
    saida = []
    for i in range(len(x)):
        mais, menos = x.copy(), x.copy()
        mais[i] += tantinho
        menos[i] -= tantinho
        saida.append((funcao(mais) - funcao(menos)) / (2 * tantinho))
    return saida
```

É como a conta aparece num livro: um ponto, um pixel, um número por vez. Ela é boa para entender e para **conferir**. Um teste pinta a mesma bola com as duas versões e exige os mesmos pixels.

A última função é a derivada pela definição: mexe um tantinho e vê o que muda. Ela gasta doze avaliações para seis números, e perde precisão. Serve de fiscal da fórmula.

## O medidor

```py carga/medir.py
"""Mede o motor, o previsor e a honestidade da chance."""

import time

import numpy as np

from arremesso import quadra
from arremesso.__main__ import CAMERA, sortear
from arremesso.chance import chance, entra, simular
from arremesso.desenho import Tela
from arremesso.espaco import aplicar, esticar, mover
from arremesso.estatistica import margem_da_proporcao
from arremesso.previsor import ajustar, descer, erros, posicao
from carga import ingenua


def cronometrar(nome: str, funcao, vezes: int = 5) -> None:
    tempos = []
    for _ in range(vezes):
        antes = time.perf_counter()
        funcao()
        tempos.append(time.perf_counter() - antes)
    print(f"  {nome:42} {sorted(tempos)[vezes // 2] * 1_000:10.1f} ms")


def desenho() -> None:
    print("pintar uma bola que ocupa meia tela")
    pontos, faces = quadra.esfera()
    pontos = aplicar(mover(0, 2.2, 3) @ esticar(2.4, 2.4, 2.4), pontos)
    listas = pontos.tolist(), faces.tolist()

    def com_listas() -> None:
        pixels = [[(0, 0, 0)] * CAMERA.largura for _ in range(CAMERA.altura)]
        perto = [[0.0] * CAMERA.largura for _ in range(CAMERA.altura)]
        ingenua.pintar(CAMERA, *listas, pixels, perto, (235, 120, 40))

    cronometrar("um pixel de cada vez", com_listas)
    cronometrar("um triângulo de cada vez", lambda: Tela(CAMERA).pintar(pontos, faces, (235, 120, 40)))


def previsao(sorteio: np.random.Generator) -> None:
    tempo = np.arange(16) / 30
    verdade = sortear(sorteio)
    vistos = CAMERA.projetar(posicao(verdade, tempo)) + sorteio.normal(0, 1, (16, 2))
    print("\nachar um arremesso (erro médio ao quadrado, em pixels)")
    melhor, historia = descer(CAMERA, tempo, vistos)
    for passo in (0, 100, 1_000, 5_000, 19_999):
        print(f"  descida, passo {passo:>6}: {historia[passo]:10.3f}")
    for passos in (1, 2, 3, 5):
        e = erros(CAMERA, ajustar(CAMERA, tempo, vistos, passos)[0], tempo, vistos)
        print(f"  saltos, {passos}:             {(e**2).mean():10.3f}")
    cronometrar("descida do gradiente, 20 mil passos", lambda: descer(CAMERA, tempo, vistos), 3)
    cronometrar("saltos, 12", lambda: ajustar(CAMERA, tempo, vistos))
    muitos = np.repeat(vistos[None], 400, axis=0) + sorteio.normal(0, 1, (400, 16, 2))
    cronometrar("400 arremessos, um de cada vez", lambda: [ajustar(CAMERA, tempo, v) for v in muitos])
    cronometrar("400 arremessos, de uma vez", lambda: ajustar(CAMERA, tempo, muitos))


def honestidade(sorteio: np.random.Generator, casos: int = 1_500) -> None:
    """Quando dizemos 50%, a bola entra metade das vezes?"""
    print(f"\n{casos} arremessos inventados, vistos por 20 quadros")
    tempo = np.arange(20) / 30
    antigos = np.array([sortear(sorteio) for _ in range(300)])
    so_camera, com_costume, entraram = [], [], []
    for _ in range(casos):
        verdade = sortear(sorteio)
        vistos = CAMERA.projetar(posicao(verdade, tempo)) + sorteio.normal(0, 1, (20, 2))
        _, outros = simular(CAMERA, tempo, vistos, sorteio)
        so_camera.append(entra(outros).mean())
        com_costume.append(chance(outros, antigos))
        entraram.append(entra(verdade))
    comparar("só a câmera", np.array(so_camera), np.array(entraram))
    comparar("câmera e costume", np.array(com_costume), np.array(entraram))


def comparar(nome: str, dita: np.ndarray, aconteceu: np.ndarray) -> None:
    print(f"  {nome}")
    for de, ate in ((0, 0.05), (0.05, 0.2), (0.2, 0.4), (0.4, 0.6), (0.6, 0.8), (0.8, 1.01)):
        grupo = (dita >= de) & (dita < ate)
        n, certos = int(grupo.sum()), int(aconteceu[grupo].sum())
        if n:
            margem = margem_da_proporcao(certos, n)
            print(f"    dissemos {dita[grupo].mean():4.0%}, entrou {certos / n:4.0%} (± {margem:.0%}, {n} casos)")


if __name__ == "__main__":
    gerador = np.random.default_rng(7)
    desenho()
    previsao(gerador)
    honestidade(gerador)
```

```bash
python -m carga.medir
```

## Os números

Duas rodadas, num computador de 16 processadores lógicos, com Python 3.14 e numpy 2.5:

| Conta | Tempo |
| --- | --- |
| Pintar uma bola grande, pixel por pixel | 277 e 293 ms |
| Pintar a mesma bola, triângulo por triângulo | 53 e 59 ms |
| Achar um arremesso, 20 mil passos de descida | 854 e 1.379 ms |
| Achar um arremesso, 12 saltos | 2,1 e 3,6 ms |
| Achar 400 arremessos, um de cada vez | 676 e 895 ms |
| Achar 400 arremessos, juntos | 26 ms |

### Trocar o método

De 20 mil passos para 12 saltos, o tempo caiu centenas de vezes, **e a resposta ficou melhor**. Nenhum ajuste fino no laço da descida chegaria perto. Antes de acelerar uma conta, pergunte se há outra conta.

### Trocar a forma

Os 400 arremessos fazem as mesmas contas nos dois casos. Um de cada vez, o Python prepara cada operação 400 vezes. Juntos, prepara uma, e a tabela tem 400 fichas. É a manteiga aberta uma vez só.

O `np.einsum("btpk,btpm->bkm", j, j)` diz isso com letras:

| Letra | É |
| --- | --- |
| `b` | Qual dos 400 arremessos |
| `t` | Qual instante |
| `p` | Coluna ou linha do pixel |
| `k`, `m` | Qual dos seis números |

O que está à esquerda da seta e some à direita, `t` e `p`, foi **somado**. As outras letras ficam.

### Onde ajudou menos

No desenho, cada triângulo ainda passa por um laço em Python. Com mil triângulos pequenos, preparar a conta custa quase tanto quanto fazê-la. Quem quer mais velocidade ali leva o laço para fora do Python, para a placa de vídeo, por exemplo.

## O programa inteiro

Cinco previsões, com 400 simulações em cada, e cinco imagens levam **0,85 segundo** aqui, contando a partida do Python.

Uma melhoria ficou no `simular`: os 400 ajustes partem do melhor arremesso já achado, e não do chute inicial. Bastam 4 saltos em vez de 12.

> [!sim] Tabela grande também custa
>
> Juntar tudo tem um limite, que é a memória. Com 400 arremessos, não se nota. Com 4 milhões, seria preciso fazer em pedaços. Pedaços de alguns milhares costumam ser tão rápidos quanto o todo.

> [!nao] Vetorizar antes de acertar
>
> A versão com tabelas é mais difícil de ler e de corrigir. Escreva primeiro a do papel, com números pequenos, e guarde-a como fiscal. Foi ela que garantiu que a rápida pinta os pixels certos.

> [!atencao] Python tem um teto
>
> Para 30 quadros por segundo com tudo ligado, este código não basta. Em C++, em Rust ou na placa de vídeo, as mesmas fórmulas rodam muito mais depressa. Não fizemos essa versão.
