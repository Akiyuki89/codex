> [!definicao]
>
> **CI** (*integração contínua*) testa cada mudança. **CD** (*entrega contínua*) leva o pacote aprovado até a produção. **CT** (*treino contínuo*) decide quando treinar de novo e dispara o [pipeline](/conceitos/pipelines-de-treino).

> [!analogia] A revisão do avião
>
> Antes de **cada** voo, há uma lista curta: pneu, combustível, luzes. Leva minutos, e reprova na hora. A revisão **grande** tem outra lógica: por calendário, por horas de voo ou porque um sensor reclamou. E ninguém monta um motor novo na pista: ele chega pronto, testado e com etiqueta.

```animacao
revisao-do-aviao-ml
```

## CI para código e dados

Num sistema comum, os testes olham o código. Aqui, há três coisas para olhar:

| Teste | Pergunta | Exemplo |
| --- | --- | --- |
| **Código** | A função faz o que diz? | A conta de 7 dias inclui hoje? |
| **Dados** | O lote cumpre o contrato? | Colunas, faixas, repetidos |
| **Modelo** | O treino funciona e o pacote abre? | Aprende um lote minúsculo; ganha do chute |

Os testes são do [pytest](/conceitos/organizacao-de-codigo-python-para-ml) e precisam rodar em segundos. Por isso, usam um lote pequeno e **fixo**, guardado no repositório:

```py test_treino.py
import numpy as np, pandas as pd, pytest
from sklearn.linear_model import LogisticRegression

@pytest.fixture
def lote():
    r = np.random.default_rng(68)
    dias = r.exponential(6, 300)
    return pd.DataFrame(
        {"dias": dias, "parou": (r.random(300) < 1 / (1 + np.exp(4 - 0.6 * dias))).astype(int)}
    )

def faixa(dias):
    return pd.cut(dias, [-1, 0, 7, np.inf], labels=["hoje", "semana", "sumiu"]).astype(str)

def test_codigo_faixas_nas_bordas():
    assert list(faixa(pd.Series([0, 7, 8]))) == ["hoje", "semana", "sumiu"]

def test_dados_sem_negativos(lote):
    assert (lote.dias >= 0).all() and lote.parou.isin([0, 1]).all()

def test_modelo_ganha_do_chute(lote):
    m = LogisticRegression().fit(lote[["dias"]], lote.parou)
    assert m.score(lote[["dias"]], lote.parou) > max(lote.parou.mean(), 1 - lote.parou.mean())

def test_modelo_respeita_o_sentido(lote):  # mais dias sumido nunca pode baixar a chance
    m = LogisticRegression().fit(lote[["dias"]], lote.parou)
    p = m.predict_proba(pd.DataFrame({"dias": [0, 5, 10, 20]}))[:, 1]
    assert (np.diff(p) > 0).all()
```

```bash
python -m pytest -q --no-header -p no:cacheprovider test_treino.py | sed -E 's/ in [0-9.]+s//'
```

```text
....                                                                   [100%]
4 passed
```

O último teste é o mais interessante: ele não olha a nota, e sim um **comportamento** que o negócio exige. Um modelo com nota boa que diz “quanto mais sumido, mais fiel” não passa.

## CD de artefatos e CT para novo treino

O **artefato** é o pacote que o treino gerou. O CD entrega **esse** arquivo, já testado. Se a entrega treinasse outra vez, produziria um modelo que ninguém avaliou.

**Dois caminhos que se encontram**

```fluxo
CI: alguém muda o código, e os testes rodam em minutos
CT: um gatilho dispara o treino completo, que gera um artefato
Promoção: o artefato enfrenta o campeão, com regras escritas
CD: o artefato aprovado sobe aos poucos, com volta pronta
```

No [GitHub Actions](/conceitos/o-que-e-github-actions), os dois começos cabem em um arquivo. Este trecho **não foi executado**; conferimos só que o YAML é válido:

```yaml .github/workflows/modelo.yml
name: modelo
on:
  pull_request:                       # CI: toda mudança proposta
  schedule:
    - cron: "0 6 * * 1"               # CT: segunda-feira, às 6h (UTC)
  workflow_dispatch:                  # CT: botão, para o alarme de qualidade ou uma pessoa
jobs:
  testes:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-python@v7
        with: { python-version: "3.14", cache: pip }
      - run: pip install -r requirements.lock
      - run: pytest -q
  treinar:
    if: github.event_name != 'pull_request'
    needs: testes
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - run: echo "chame aqui o pipeline de treino e registre o artefato"
```

Treino longo não cabe bem num executor de CI. O comum é o CI **chamar** o pipeline, que roda em outra máquina.

## Gatilhos por agenda, volume ou qualidade

Quando treinar de novo? Há três gatilhos, e um freio:

- **Agenda**: toda segunda. Previsível, e às vezes inútil.
- **Volume**: chegaram dados novos o bastante para mudar algo.
- **Qualidade**: a nota medida em produção caiu. É o melhor motivo, e o que chega mais tarde, porque depende dos [rótulos](/conceitos/qualidade-e-incidentes-em-ml).
- **O freio**: não treine se os dados estão quebrados. Você ensinaria o defeito ao modelo.

```py
def decidir(dias, linhas_novas, linhas_no_treino, ap_atual, ap_na_aprovacao, dados_ok):
    if not dados_ok:
        return "PARAR: conserte os dados primeiro"
    motivos = []
    if ap_na_aprovacao - ap_atual > 0.05:
        motivos.append(f"qualidade caiu {ap_na_aprovacao - ap_atual:.2f}")
    if linhas_novas > 0.2 * linhas_no_treino:
        motivos.append(f"{linhas_novas / linhas_no_treino:.0%} de dados novos")
    if dias >= 30:
        motivos.append(f"{dias} dias desde o último")
    return "treinar: " + ", ".join(motivos) if motivos else "esperar"

casos = {
    "semana calma": (7, 500, 50_000, 0.61, 0.62, True),
    "muita gente nova": (12, 15_000, 50_000, 0.60, 0.62, True),
    "nota despencou": (9, 900, 50_000, 0.51, 0.62, True),
    "nota despencou, dados quebrados": (9, 900, 50_000, 0.31, 0.62, False),
}
for nome, c in casos.items():
    print(f"{nome:<32} {decidir(*c)}")
```

```text
semana calma                     esperar
muita gente nova                 treinar: 30% de dados novos
nota despencou                   treinar: qualidade caiu 0.11
nota despencou, dados quebrados  PARAR: conserte os dados primeiro
```

O gatilho manda **treinar**, e não **publicar**. O novo modelo ainda precisa vencer o campeão.

> [!sim] Comece com o botão
>
> Um treino disparado à mão, que roda sozinho do começo ao fim, já resolve quase tudo. Automatize o gatilho depois de confiar no resto.

> [!nao] Treinar todo dia porque dá
>
> Cada treino é uma chance de publicar um lote ruim, e gasta máquina e atenção. Se o desafiante quase nunca vence, espace mais.

> [!atencao] Fixe as versões dos testes também
>
> `requirements.lock` com versões exatas faz o teste de hoje valer amanhã. Sem ele, o CI fica vermelho numa segunda-feira porque uma biblioteca mudou, e a equipe aprende a ignorar o vermelho.
