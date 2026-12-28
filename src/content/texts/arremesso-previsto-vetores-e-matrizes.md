> [!definicao]
>
> Um **vetor** é um punhado de números com ordem, como `(2, 0, 5)`: dois passos para a direita, nenhum para cima, cinco para a frente. Uma **matriz** é uma tabela de números que transforma um vetor em outro.

> [!analogia] Três passos e meia-volta
>
> Ande três passos e dê meia-volta. Agora volte ao começo e faça ao contrário: meia-volta e **depois** três passos. Você terminou em outro lugar, com os mesmos dois movimentos. Com matrizes é igual: a **ordem** faz parte do resultado.

```animacao
tres-passos-e-meia-volta-matematica
```

## As nossas direções

| Eixo | Para onde | Exemplo na quadra |
| --- | --- | --- |
| x | Direita | A linha lateral |
| y | Cima | A altura do aro, 3,05 |
| z | Frente, saindo da tabela | A distância até a cesta |

O ponto `(0, 3,05, 0)` é o centro do aro. O jogador solta a bola perto de `(0, 2,1, 6)`.

## O código

```py arremesso/espaco.py
"""Vetores e matrizes: mover, girar e medir pontos no espaço.

Um ponto é uma linha de três números: x para a direita, y para cima, z para a frente.
Muitos pontos são uma tabela com três colunas, e toda função aqui aceita os dois.
"""

import numpy as np


def comprimento(v: np.ndarray) -> np.ndarray:
    """Pitágoras em três dimensões."""
    return np.sqrt((v * v).sum(axis=-1, keepdims=True))


def direcao(v: np.ndarray) -> np.ndarray:
    """O mesmo rumo, com tamanho 1."""
    return v / comprimento(v)


def mover(x: float, y: float, z: float) -> np.ndarray:
    matriz = np.eye(4)
    matriz[:3, 3] = x, y, z
    return matriz


def esticar(x: float, y: float, z: float) -> np.ndarray:
    return np.diag([x, y, z, 1.0])


def girar_y(angulo: float) -> np.ndarray:
    """Gira como um pião em pé. O ângulo é em radianos."""
    c, s = np.cos(angulo), np.sin(angulo)
    return np.array([[c, 0, s, 0], [0, 1, 0, 0], [-s, 0, c, 0], [0, 0, 0, 1.0]])


def girar_x(angulo: float) -> np.ndarray:
    """Gira como uma roda vista de lado."""
    c, s = np.cos(angulo), np.sin(angulo)
    return np.array([[1, 0, 0, 0], [0, c, -s, 0], [0, s, c, 0], [0, 0, 0, 1.0]])


def aplicar(matriz: np.ndarray, pontos: np.ndarray) -> np.ndarray:
    """Usa a matriz 4x4 em cada ponto. O quarto número, 1, é o que deixa a matriz mover."""
    return pontos @ matriz[:3, :3].T + matriz[:3, 3]
```

### `comprimento`: Pitágoras

Num triângulo com lados 3 e 4, o lado maior é a raiz de 9 + 16, que dá 5. Em três dimensões entra mais uma parcela, e a conta é a mesma. A distância entre dois pontos é o comprimento da seta que vai de um ao outro: `comprimento(a - b)`.

### `direcao`: só o rumo

Dividir um vetor pelo próprio tamanho deixa uma seta de tamanho 1. Serve quando interessa **para onde**, e não quanto. A câmera e a luz são feitas dessas setas.

### Por que quatro linhas para três números

Girar e esticar são multiplicações: cada número novo é uma soma dos antigos com pesos. Mudar de lugar é uma **soma**, e multiplicação de 3 por 3 não soma nada: o ponto `(0, 0, 0)` ficaria sempre no zero.

O truque é fingir que todo ponto tem um quarto número, igual a 1. A quarta coluna da matriz multiplica esse 1, e o resultado é somar. Em `aplicar`, isso aparece separado: a parte 3 por 3 multiplica, a quarta coluna soma.

### Girar com seno e cosseno

Pense num ponteiro de tamanho 1 no zero. Depois de girar um ângulo, a ponta está em `(cosseno, seno)`. É só isso que os dois são: **onde foi parar a ponta**. A matriz de giro guarda para onde vão os eixos.

Os ângulos vão em **radianos**: uma volta inteira é 2π, e um quarto de volta é π/2.

## Juntar movimentos

```py
aplicar(mover(3, 0, 0) @ girar_y(np.pi / 2), ponto)   # gira, depois anda
aplicar(girar_y(np.pi / 2) @ mover(3, 0, 0), ponto)   # anda, depois gira
```

O `@` multiplica matrizes, e o movimento **da direita acontece primeiro**. Com `ponto = (0, 0, 1)`, a primeira linha dá `(4, 0, 0)`, e a segunda dá `(1, 0, -3)`.

A vantagem aparece com muitos pontos. A bola tem 561. Em vez de três contas em cada ponto, juntamos os três movimentos numa matriz e fazemos uma só.

## A lei que não depende do número

Girar um objeto não o deforma. Então a distância entre dois pontos quaisquer, antes e depois de girar, é a mesma. Isso vale para **todo** ponto e **todo** ângulo, e o computador pode sortear centenas deles tentando nos desmentir:

```py testes/test_arremesso.py
@given(ponto, ponto, angulo, angulo)
def test_girar_nao_muda_distancias(a, b, volta, tombo):
    giro = girar_y(volta) @ girar_x(tombo)
    antes, depois = comprimento(a - b), comprimento(aplicar(giro, a) - aplicar(giro, b))
    assert depois == pytest.approx(antes, abs=1e-9)
```

Trocar um único sinal em `girar_y` faz esse teste falhar. Experimentamos.

> [!sim] Um vetor de tamanho zero não tem direção
>
> `direcao` divide pelo comprimento, e dividir por zero dá `NaN`. No desenho, um triângulo achatado cairia nisso. Por isso há um `1e-12` somado lá, pequeno demais para mudar o que se vê.

> [!nao] Usar graus
>
> `np.cos(90)` não dá zero. Ele entende 90 radianos, que são mais de catorze voltas. Escreva `np.pi / 2`, ou converta com `np.radians(90)`.

> [!atencao] Giros em torno de um eixo só
>
> `girar_x` e `girar_y` bastam para a quadra. Um avião que inclina, sobe e vira ao mesmo tempo pede outra ferramenta, os **quatérnios**, porque três giros seguidos podem travar um no outro.
