> [!definicao]
>
> Num sistema de machine learning, a maior parte do código **não é o modelo**. São os atributos, a decisão, o serviço e o vigia. É essa parte que dá para testar com respostas certas e erradas.

> [!analogia] O extintor da parede
>
> Todo prédio tem um, e quase nunca é usado. Por isso ninguém nota quando ele **está vazio**. A etiqueta com a data existe para alguém ir lá, pesar e conferir, num dia em que não há fogo. No dia do fogo, é tarde para descobrir.

```animacao
extintor-da-parede-ml
```

## Os testes

```py testes/test_fraude.py
import json
from pathlib import Path
from types import SimpleNamespace

import numpy as np
import pandas as pd
import pytest
from fastapi.testclient import TestClient

from fraude import limiar, servico, vigia
from fraude.atributos import NOMES, Cartao, lembrar, olhar, percorrer
from fraude.dados import inventar
from fraude.detector import Detector

MODELO = Path("modelo")


def compra(**mudancas) -> dict:
    base = {
        "id": 1, "cartao": 5, "quando": 1_000_000, "valor": 50.0,
        "categoria": 0, "loja": 9, "online": False, "km_de_casa": 2.0,
    }  # fmt: skip
    return base | mudancas


@pytest.fixture(scope="module")
def compras() -> pd.DataFrame:
    return inventar(semente=1).head(60_000)


@pytest.fixture
def cliente(monkeypatch):
    monkeypatch.setattr(servico, "HISTORICO", Path("nao-existe"))
    with TestClient(servico.app) as cliente:
        yield cliente


def test_nenhum_atributo_enxerga_o_futuro(compras):
    """Apagar tudo o que veio depois não pode mudar o que foi calculado antes."""
    inteiro, _ = percorrer(compras)
    metade, _ = percorrer(compras.head(30_000))
    np.testing.assert_array_equal(inteiro[:30_000], metade)


def test_treino_e_servico_calculam_a_mesma_coisa(compras):
    tabela, _ = percorrer(compras.head(5_000))
    detector = Detector(MODELO)
    for linha in compras.head(5_000).itertuples(index=False):
        detector.decidir(linha)
    np.testing.assert_array_equal(np.array(detector.recentes, dtype=np.float32), tabela)


def test_a_primeira_compra_nao_divide_por_zero():
    atributos = olhar(Cartao(), SimpleNamespace(**compra()))
    assert np.isfinite(atributos).all() and len(atributos) == len(NOMES)


def test_o_dia_anterior_sai_da_memoria():
    cartao = Cartao()
    for hora in range(100):
        lembrar(cartao, SimpleNamespace(**compra(quando=hora * 3_600)))
        olhar(cartao, SimpleNamespace(**compra(quando=hora * 3_600 + 1)))
    assert len(cartao.dia) <= 25


def test_corte_escolhido_nunca_e_pior_que_nao_fazer_nada():
    sorteio = np.random.default_rng(3)
    nota, valor = sorteio.random(5_000), sorteio.lognormal(4, 1, 5_000)
    fraude = sorteio.random(5_000) < nota * 0.05
    nada = limiar.custo(np.zeros(5_000, bool), fraude, valor)
    assert limiar.custo(nota >= limiar.melhor_corte(nota, fraude, valor), fraude, valor) <= nada
    assert limiar.segurar_pelo_valor(np.array([0.05, 0.05]), np.array([20.0, 2_000.0])).tolist() == [False, True]


def test_vigia_ignora_acaso_e_percebe_mudanca():
    sorteio = np.random.default_rng(4)
    antes = sorteio.lognormal(4, 1, (20_000, len(NOMES)))
    igual, mudado = sorteio.lognormal(4, 1, (5_000, len(NOMES))), sorteio.lognormal(4, 1, (5_000, len(NOMES)))
    mudado[:, 0] *= 100
    assert vigia.situacao(vigia.comparar(antes, igual)) == "normal"
    assert next(iter(vigia.comparar(antes, mudado))) == "valor"
    assert vigia.comparar(antes, igual[:50]) == {}


def test_pedido_repetido_nao_conta_duas_vezes(cliente):
    primeira = cliente.post("/compras", json=compra()).json()
    assert cliente.post("/compras", json=compra()).json() == primeira
    assert cliente.get("/vigia").json()["compras"] == 1


@pytest.mark.parametrize("ruim", [{"valor": -5}, {"valor": "NaN"}, {"categoria": 99}, {"cor": "azul"}])
def test_pedido_torto_e_recusado(cliente, ruim):
    assert cliente.post("/compras", json=compra(**ruim)).status_code == 422
    assert cliente.get("/vigia").json()["compras"] == 0


def test_sem_modelo_a_regra_simples_decide():
    detector = Detector(MODELO)
    detector._arvores = SimpleNamespace(predict=lambda *_, **__: (_ for _ in ()).throw(ValueError("estragou")))
    for i in range(3):
        comum = detector.decidir(SimpleNamespace(**compra(id=i, quando=1_000_000 + i)))
    cara = detector.decidir(SimpleNamespace(**compra(id=9, quando=1_000_100, valor=900.0)))
    assert (comum.segurar, comum.nota) == (False, None)
    assert cara.segurar


def test_modelo_de_outra_versao_nao_sobe(tmp_path):
    ficha = json.loads((MODELO / "ficha.json").read_text())
    ficha["atributos"].reverse()
    (tmp_path / "ficha.json").write_text(json.dumps(ficha))
    with pytest.raises(ValueError, match="outros atributos"):
        Detector(tmp_path)
```

### Os três que mais valem

**O futuro apagado.** O primeiro teste calcula os atributos com 60 mil compras e depois só com a primeira metade. Se algum número da primeira metade mudar, um atributo está espiando o que vem depois. É um teste curto, e serve para qualquer projeto com datas.

**Treino igual ao serviço.** As mesmas 5 mil compras passam pelos dois caminhos, e as tabelas têm de ser **idênticas**, sem margem.

**A reserva.** Trocamos o modelo por um que sempre dá erro. O detector continua respondendo, com nota vazia.

```bash
python -m pytest -q testes
```

```text
.............                                                            [100%]
13 passed in 1.79s
```

Eles precisam da pasta `modelo/`, então rode o treino antes.

### O que não testamos

Não há um teste “a precisão média tem de passar de 0,5”. Com dados novos, ela muda por bons motivos, e o teste viraria um incômodo que alguém desliga. Esse número pertence à comparação entre o modelo novo e o antigo, com uma pessoa olhando.

## Pôr no ar aos poucos

**Quatro degraus**

```fluxo
Calado: o modelo dá notas, e ninguém age. Compare com o que as regras atuais fazem
Poucos: segura 5% das compras que seguraria, e acompanha as reclamações
Metade: compara as duas metades por algumas semanas
Todos: com as regras antigas prontas para voltar
```

O primeiro degrau não custa nada e acha quase todo problema de integração.

```bash
python -m fraude.dados
python -m fraude.treino
uvicorn fraude.servico:app --host 127.0.0.1 --port 8000
```

O serviço rodando ocupa perto de 550 MB, com a memória de 20 mil cartões e as bibliotecas. Boa parte vem do pandas e da leitura do histórico ao ligar. Não montamos um contêiner nem medimos com muitos clientes ao mesmo tempo.

## Antes de segurar a compra de alguém

- [ ] A pessoa consegue liberar a compra na hora, pelo celular
- [ ] Há um atendente que pode desfazer a decisão
- [ ] Dá para explicar, em palavras, por que a compra foi segurada
- [ ] Os alarmes falsos foram comparados entre grupos de pessoas
- [ ] O corte e o custo do alarme têm dono e data
- [ ] Os dois vigias têm alguém que os lê
- [ ] O modelo anterior está guardado e volta com um comando
- [ ] O uso dos dados foi conferido com quem cuida de privacidade

## Para ir além

1. **O motivo da decisão.** O LightGBM mostra quanto cada atributo pesou, com `predict(..., pred_contrib=True)`. Transforme os dois maiores numa frase que o dono do cartão entenda.
2. **O golpe novo.** Crie o atributo `mesma_categoria_em_24h` e treine de novo. Veja quanto do que se perdeu volta, na validação e no teste.
3. **Memória que sobrevive.** Guarde a memória dos cartões num arquivo a cada minuto e, ao ligar, percorra só as compras depois dele. Meça o tempo até a primeira resposta.

> [!nao] Achar que acabou no dia da entrega
>
> Um programa comum continua certo se ninguém mexer nele. Um modelo piora **parado**, porque o mundo anda. Antes de publicar, decida quem vai olhar os números daqui a três meses.

> [!atencao] O que este projeto não prova
>
> Os dados são inventados, os custos são inventados e os golpes foram escritos por quem escreveu o detector. O resultado não vale para o mundo real. O que você leva é o **caminho**: dividir por data, uma conta só, decidir por custo, vigiar e deixar uma saída para as pessoas.
