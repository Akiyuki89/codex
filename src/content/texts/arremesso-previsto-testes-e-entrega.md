> [!definicao]
>
> Um **teste por propriedade** afirma uma regra geral, como “girar não muda distâncias”, e deixa a máquina procurar um caso que a desminta. Não prova a regra. Mas cem casos sorteados tropeçam em coisas que três exemplos escolhidos por nós não alcançam.

> [!analogia] Somar a coluna de baixo para cima
>
> A avó somava a conta do armazém de cima para baixo. Depois somava **de baixo para cima**. Ela não sabia o total certo. Sabia que os dois tinham de ser **iguais**. Se não fossem, havia erro em algum lugar, e valia procurar antes de pagar.

```animacao
somar-de-baixo-para-cima-matematica
```

## Os testes

```py testes/test_arremesso.py
"""Propriedades: leis que valem para qualquer número, e o Hypothesis procura um que as quebre."""

import statistics
import struct
import zlib

import numpy as np
import pytest
from hypothesis import given, settings
from hypothesis import strategies as st

from arremesso import quadra
from arremesso.__main__ import CAMERA, sortear
from arremesso.chance import chance, entra, longe_do_aro, queda
from arremesso.desenho import Tela
from arremesso.espaco import aplicar, comprimento, esticar, girar_x, girar_y, mover
from arremesso.estatistica import desvio, media, quantil
from arremesso.previsor import ajustar, erros, inclinacoes, posicao, resolver
from carga import ingenua

metros = st.floats(-50, 50)
ponto = st.tuples(metros, metros, metros).map(np.array)
angulo = st.floats(-7, 7)
numeros = st.lists(st.floats(-1e6, 1e6), min_size=2, max_size=60)
semente = st.integers(0, 10_000)
TEMPO = np.arange(16) / 30


@given(ponto, ponto, angulo, angulo)
def test_girar_nao_muda_distancias(a, b, volta, tombo):
    giro = girar_y(volta) @ girar_x(tombo)
    antes, depois = comprimento(a - b), comprimento(aplicar(giro, a) - aplicar(giro, b))
    assert depois == pytest.approx(antes, abs=1e-9)


@given(ponto, ponto, angulo)
def test_matriz_composta_faz_o_mesmo_que_uma_de_cada_vez(p, m, volta):
    junta = mover(*m) @ girar_y(volta) @ esticar(2, 3, 4)
    separada = aplicar(mover(*m), aplicar(girar_y(volta), aplicar(esticar(2, 3, 4), p)))
    assert aplicar(junta, p) == pytest.approx(separada, abs=1e-9)
    assert aplicar(np.linalg.inv(junta), separada) == pytest.approx(p, abs=1e-9)


@given(ponto, st.floats(0.1, 10))
def test_pontos_na_mesma_linha_de_visao_caem_no_mesmo_pixel(p, esticada):
    if CAMERA.ver(p)[2] < 0.5:
        return
    mais_longe = np.array(CAMERA.onde) + (p - CAMERA.onde) * (1 + esticada)
    assert CAMERA.projetar(mais_longe) == pytest.approx(CAMERA.projetar(p), rel=1e-6, abs=1e-6)


def test_o_que_esta_atras_da_camera_nao_tem_pixel():
    assert np.isnan(CAMERA.projetar(np.array([-20.0, 2.0, 2.0]))).all()


@given(semente)
def test_derivada_da_conta_bate_com_a_da_tentativa(numero):
    arremesso = sortear(np.random.default_rng(numero))
    vistos = np.zeros((16, 2))
    formula = 2 * np.einsum("tp,tpk->k", erros(CAMERA, arremesso, TEMPO, vistos), inclinacoes(CAMERA, arremesso, TEMPO))
    tentativa = ingenua.inclinacoes_por_tentativa(
        lambda a: float((erros(CAMERA, np.array(a), TEMPO, vistos) ** 2).sum()), arremesso.tolist()
    )
    assert formula == pytest.approx(tentativa, rel=1e-4, abs=1.0)


@given(semente)
@settings(deadline=None)
def test_sem_tremor_o_arremesso_volta_inteiro(numero):
    verdade = sortear(np.random.default_rng(numero))
    achado = ajustar(CAMERA, TEMPO, CAMERA.projetar(posicao(verdade, TEMPO)))[0]
    assert achado == pytest.approx(verdade, abs=1e-6)


@given(semente)
def test_eliminacao_resolve_o_sistema(numero):
    sorteio = np.random.default_rng(numero)
    a, x = sorteio.normal(size=(3, 6, 6)), sorteio.normal(size=(3, 6))
    b = np.einsum("bij,bj->bi", a, x)
    assert np.einsum("bij,bj->bi", a, resolver(a, b)) == pytest.approx(b, abs=1e-6)


@given(numeros)
def test_estatistica_concorda_com_a_do_python(lista):
    v = np.array(lista)
    assert media(v) == pytest.approx(statistics.fmean(lista), abs=1e-6)
    assert desvio(v) == pytest.approx(statistics.stdev(lista), rel=1e-6, abs=1e-3)
    assert v.min() <= quantil(v, 0.3) <= v.max()
    assert quantil(v, 0.5) == pytest.approx(statistics.median(lista))
    assert quantil(np.array([1.0, np.inf, np.inf]), 0.9) == np.inf


def test_queda_no_centro_do_aro_e_distancia_zero():
    subida = 9.81 * 0.5  # sai do nível do aro e volta a ele depois de 1 segundo
    assert longe_do_aro(np.array([0, 3.05, 4, 0, subida, -4])) == pytest.approx(0, abs=1e-9)
    assert longe_do_aro(np.array([0, 1.0, 4, 0, 1.0, -4])) == np.inf


def test_sem_nada_em_comum_com_o_costume_vale_a_media_do_jogador():
    antigos = np.array([sortear(np.random.default_rng(i)) for i in range(200)])
    muito_longe = antigos + [90, 0, 0, 0, 0, 0]
    assert chance(muito_longe, antigos) == entra(antigos).mean()
    assert chance(antigos, antigos) > entra(antigos).mean() > 0


def test_quem_cai_longe_do_costume_pesa_menos():
    antigos = np.array([sortear(np.random.default_rng(i)) for i in range(200)])
    x, z = queda(antigos).T
    no_costume = np.array([media(x), 3.05, 4 + media(z), 0, 9.81 * 0.5, -4])
    tres_desvios_ao_lado = no_costume + [3 * desvio(x), 0, 0, 0, 0, 0]
    # Pela curva do sino, a três desvios do centro o peso é e elevado a -4,5.
    assert chance(np.array([no_costume, tres_desvios_ao_lado]), antigos) == pytest.approx(1 / (1 + np.exp(-4.5)))


def test_as_duas_versoes_pintam_a_mesma_bola():
    pontos, faces = quadra.esfera(6)
    pontos = aplicar(mover(0, 2.2, 3), pontos)
    tela = Tela(CAMERA, fundo=(0, 0, 0))
    tela.pintar(pontos, faces, (200, 200, 200))
    pixels = [[0] * CAMERA.largura for _ in range(CAMERA.altura)]
    perto = [[0.0] * CAMERA.largura for _ in range(CAMERA.altura)]
    ingenua.pintar(CAMERA, pontos.tolist(), faces.tolist(), pixels, perto, 1)
    np.testing.assert_array_equal(tela.pixels.any(axis=-1), np.array(pixels, dtype=bool))
    assert tela.perto == pytest.approx(np.array(perto), abs=1e-9)


def test_png_tem_tamanho_e_pixels_certos(tmp_path):
    tela = Tela(CAMERA, fundo=(1, 2, 3))
    tela.pingar(np.array([[0.0, 0.0], [959.9, 539.9], [-50.0, 9.0], [np.nan, 1.0]]), (255, 0, 0))
    tela.gravar(tmp_path / "a.png")
    dados = (tmp_path / "a.png").read_bytes()
    assert struct.unpack(">II", dados[16:24]) == (960, 540)
    inicio = dados.index(b"IDAT") + 4
    tamanho = struct.unpack(">I", dados[inicio - 8 : inicio - 4])[0]
    linhas = zlib.decompress(dados[inicio : inicio + tamanho])
    assert len(linhas) == 540 * (960 * 3 + 1) and linhas[1:4] == b"\xff\0\0"
```

| Lei | O que pega |
| --- | --- |
| Girar não muda distâncias | Sinal trocado na matriz |
| Juntar movimentos é igual a fazer um por um | Ordem errada, quarta coluna esquecida |
| A mesma linha de visão dá o mesmo pixel | Divisão pela distância mal feita |
| Fórmula da derivada bate com a tentativa | Regra da cadeia incompleta |
| Sem tremor, o arremesso volta inteiro | Qualquer coisa errada no caminho todo |
| Nossa estatística concorda com a do Python | Divisão por n no lugar de n menos 1 |
| As duas versões pintam o mesmo | Pixel a mais na borda |

O quinto é o mais forte. Ele sorteia um arremesso, projeta, joga fora o original e pede de volta. Se acertar com seis casas, a física, a câmera, a derivada e a eliminação estão de acordo entre si.

### Comparar números quebrados

`0.1 + 0.2` não dá exatamente `0.3` no computador. Por isso há `approx`, com uma folga. A folga precisa de motivo: `1e-9` para uma conta curta, `1e-6` depois de doze saltos. Se um teste só passa com folga de `0,1`, investigue em vez de aumentar.

### Plantar defeitos

Mudamos o código de propósito, um defeito por vez:

| Defeito | Quem acusou |
| --- | --- |
| Sinal trocado no giro | Girar não muda distâncias |
| Esquecer o `t` na regra da cadeia | Dois testes |
| Sinal trocado na derivada da câmera | Dois testes |
| Não dividir pelo desvio em `chance` | **Ninguém** |

O quarto passou em branco, com todos os testes verdes. Escrevemos então o `test_quem_cai_longe_do_costume_pesa_menos`, que tem uma resposta calculada no papel, e plantamos o defeito de novo. Dessa vez falhou.

### O defeito que o uso achou

Rodando com outra semente, a tela mostrou `de 45 a nan cm`. Alguns arremessos possíveis nem chegavam à altura do aro, e a distância deles era infinita. Infinito menos infinito dá `NaN`, dentro do `quantil`. O Hypothesis não achou porque os nossos números sorteados iam só até um milhão. O caso entrou no teste.

```bash
python -m pytest -q testes
```

```text
.............                                                            [100%]
13 passed in 2.87s
```

## O programa

```py arremesso/__main__.py
"""Assiste ao começo de um arremesso e diz a chance de entrar, cada vez com mais quadros."""

import argparse
from pathlib import Path

import numpy as np

from arremesso import quadra
from arremesso.camera import Camera
from arremesso.chance import chance, entra, longe_do_aro, simular
from arremesso.desenho import Tela
from arremesso.estatistica import quantil
from arremesso.previsor import GRAVIDADE, posicao

CAMERA = Camera(onde=(-7.5, 2.2, 2.0), olha_para=(0.0, 2.2, 3.0))
QUADROS_POR_SEGUNDO = 30


def sortear(sorteio: np.random.Generator) -> np.ndarray:
    """Um arremesso que mira no aro e erra um pouco."""
    saida = np.array([sorteio.uniform(-0.5, 0.5), 2.1, sorteio.uniform(4.5, 6.5)])
    alvo = quadra.ARO + sorteio.normal(0, 0.09, 3) * [1, 0, 1]
    voo = sorteio.uniform(0.95, 1.1)
    return np.concatenate([saida, (alvo - saida - GRAVIDADE * voo**2 / 2) / voo])


def main() -> None:
    leitor = argparse.ArgumentParser(description=__doc__)
    leitor.add_argument("--semente", type=int, default=3)
    leitor.add_argument("--tremor", type=float, default=1.0, help="erro típico da câmera, em pixels")
    leitor.add_argument("--pasta", type=Path, default=Path("quadros"))
    opcoes = leitor.parse_args()
    opcoes.pasta.mkdir(parents=True, exist_ok=True)

    sorteio = np.random.default_rng(opcoes.semente)
    antigos = np.array([sortear(sorteio) for _ in range(300)])  # o histórico do jogador
    verdade = sortear(sorteio)
    tempo = np.arange(24) / QUADROS_POR_SEGUNDO
    vistos = CAMERA.projetar(posicao(verdade, tempo))
    vistos = vistos + sorteio.normal(0, opcoes.tremor, vistos.shape)

    print(f"este jogador acerta {entra(antigos).mean():.0%}")
    print("quadros   passa a (90% dos casos)   chance de entrar")
    for quantos in (8, 12, 16, 20, 24):
        melhor, outros = simular(CAMERA, tempo[:quantos], vistos[:quantos], sorteio)
        longe = longe_do_aro(outros) * 100
        print(
            f"{quantos:>7}   de {quantil(longe, 0.05):>4.0f} a {quantil(longe, 0.95):>4.0f} cm do centro"
            f"{chance(outros, antigos):>15.0%}"
        )
        tela = Tela(CAMERA)
        quadra.montar(tela)
        quadra.bola(tela, posicao(verdade, tempo[quantos - 1])[0])
        futuro = np.linspace(tempo[quantos - 1], 1.1, 40)
        tela.pingar(CAMERA.projetar(posicao(outros[:60], futuro)), (90, 170, 255), 1.0)
        tela.pingar(CAMERA.projetar(posicao(melhor, futuro)), (255, 255, 255), 1.6)
        tela.pingar(vistos[:quantos], (255, 220, 70), 2.5)
        tela.gravar(opcoes.pasta / f"depois-de-{quantos:02}.png")
    resposta = "sim" if entra(verdade) else "não"
    print(f"o que aconteceu: passou a {longe_do_aro(verdade) * 100:.0f} cm. Entrou? {resposta}")


if __name__ == "__main__":
    main()
```

O `sortear` cria um arremesso ao contrário: escolhe a saída, o lugar onde a bola cai e o tempo de voo, e calcula a velocidade que liga os dois. O erro de pontaria é sorteado em volta do aro.

A linha `verdade` é usada em três lugares: para criar os pixels, para desenhar a bola e para o resultado no fim. O previsor **nunca a recebe**. Num projeto seu, confira isso com cuidado: é fácil deixar a resposta vazar para dentro da previsão.

## A entrega

```bash
pip install .
arremesso --semente 2 --tremor 3 --pasta minhas-imagens
```

Uma câmera que treme mais dá uma dúvida maior. No quadro 24, a faixa vai de 7 a 82 centímetros com tremor de 3 pixels, e de 9 a 15 com 0,3.

## Antes de usar numa quadra

- [ ] Câmera medida: onde está, para onde olha, e a curva da lente desfeita
- [ ] A hora de cada quadro vem da câmera, e não de uma conta com 30 por segundo
- [ ] Pontos absurdos descartados antes do ajuste, porque o quadrado do erro os exagera
- [ ] Histórico do próprio jogador, com data
- [ ] A promessa conferida lá: de cada cem vezes em que disser 70%, quantas entraram?

## Para ir além

1. **Duas câmeras.** Some os erros das duas no mesmo ajuste. Veja quantos quadros bastam para uma faixa de 20 centímetros.
2. **O ar segura a bola.** Ponha uma força contra a velocidade. A posição deixa de ter fórmula, e será preciso andar em passinhos de tempo.
3. **O melhor ângulo.** Com o que já existe, procure o arremesso que mais aceita erro de pontaria. Desenhe a chance para cada ângulo de saída.

> [!nao] Testar com a mesma fórmula
>
> Se o teste copia a conta do código, os dois erram juntos. Uma boa lei chega ao resultado **por outro caminho**: a definição, a ida e volta, a biblioteca pronta ou o caso resolvido no papel.

> [!atencao] O que ficou de fora
>
> Não achamos a bola em imagens reais, não tratamos quique no aro e não medimos com uma câmera de verdade. As mesmas ideias, com mais cuidado, estão por trás de replays de tênis e de futebol. Este é o primeiro degrau delas.
