> [!definicao]
>
> Nesta prática, você cria duas mudanças em um mundo simulado: uma que **parece** grave e não é, e outra que **é** grave e não parece. No fim, um guia diz quando **investigar**, **reverter** ou **retreinar**.

> [!analogia] Torcida nova ou regra nova
>
> O comentarista acerta os resultados do campeonato há anos. Num ano, o estádio enche de **torcida nova**: tudo parece diferente, e o jogo é o mesmo. Ele continua acertando. No outro, a arquibancada é a de sempre, só que mudou a **regra**: agora gol de fora vale dois. Ninguém nota nada olhando a plateia, e ele começa a errar.

```animacao
torcida-ou-regra-ml
```

## O desafio

Simule uma mudança de distribuição sem perda de qualidade e outra com degradação. Documente quando investigar, reverter ou retreinar.

## 1. O mundo e o modelo

Contas têm dias sem acesso, acessos no mês e número de colegas. O modelo prevê quem vai parar de usar:

```py
import numpy as np, pandas as pd
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.metrics import roc_auc_score

r = np.random.default_rng(74)
COL = ["dias", "acessos", "colegas"]

def semana(n=3000, equipes_grandes=0.2, peso_colegas=-0.35):
    grande = r.random(n) < equipes_grandes
    d = pd.DataFrame(
        {
            "dias": r.exponential(6, n),
            "acessos": r.poisson(12, n),
            "colegas": np.where(grande, r.integers(6, 13, n), r.integers(0, 6, n)),
        }
    )
    z = -0.4 + 0.22 * d.dias - 0.12 * d.acessos + peso_colegas * (d.colegas - 3)
    d["parou"] = (r.random(n) < 1 / (1 + np.exp(-z))).astype(int)
    return d

def treinar(d):
    return HistGradientBoostingClassifier(
        max_depth=3, learning_rate=0.05, max_iter=150, random_state=74
    ).fit(d[COL], d.parou)

treino = pd.concat([semana() for _ in range(8)])
modelo = treinar(treino)

def psi(a, b, k=10):
    c = np.unique(np.quantile(a, np.linspace(0, 1, k + 1)[1:-1]))
    p, q = (
        np.bincount(np.searchsorted(c, v), minlength=len(c) + 1) / len(v) + 1e-4 for v in (a, b)
    )
    return float(((q - p) * np.log(q / p)).sum())

def linha(nome, d, m=modelo):
    s = m.predict_proba(d[COL])[:, 1]
    top = d.parou.to_numpy()[np.argsort(-s)[:300]].mean()
    maior = max(psi(treino[c], d[c]) for c in COL)  # a coluna que mais mudou
    print(
        f"{nome:<25} PSI {maior:.2f} | previsto {s.mean():.0%}, parou {d.parou.mean():.0%} | AUC {roc_auc_score(d.parou, s):.2f} | nos 300: {top:.0%}"
    )

linha("semana comum", semana())
```

```text
semana comum              PSI 0.00 | previsto 36%, parou 37% | AUC 0.84 | nos 300: 93%
```

Como ler: o **PSI** da coluna que mais mudou, a média prevista contra a real, a AUC (o modelo ordena bem?) e quantos dos 300 mais arriscados pararam mesmo.

## 2. Torcida nova: as entradas mudam

Uma campanha trouxe muitas equipes grandes. A regra que liga entrada e resposta é a **mesma**:

```py
for parte in (.4, .7): linha(f"{parte:.0%} de equipes grandes", semana(equipes_grandes=parte))
```

```text
40% de equipes grandes    PSI 0.21 | previsto 31%, parou 30% | AUC 0.84 | nos 300: 87%
70% de equipes grandes    PSI 1.13 | previsto 21%, parou 21% | AUC 0.87 | nos 300: 76%
```

O PSI passou de 1, quatro vezes o corte que muita gente usa como alarme. E o modelo segue certo: ele **previu** a queda de quem para, e a AUC não caiu.

Só o acerto nos 300 desceu. Não é defeito do modelo: com menos gente parando, há menos casos fortes para pôr na lista. É a [prevalência](/conceitos/mudanca-de-prevalencia) mexendo na métrica. Quem olhasse apenas esse número retreinaria à toa.

## 3. Regra nova: a relação muda

O produto mudou, e ter muitos colegas deixou de segurar as pessoas. As entradas são sorteadas **exatamente** como no treino:

```py
for peso in (-.15, .35): linha(f"peso dos colegas {peso:+.2f}", semana(peso_colegas=peso))
```

```text
peso dos colegas -0.15    PSI 0.01 | previsto 36%, parou 36% | AUC 0.77 | nos 300: 86%
peso dos colegas +0.35    PSI 0.00 | previsto 35%, parou 44% | AUC 0.53 | nos 300: 74%
```

O PSI ficou em zero, e o painel de entradas, todo verde. Na mudança suave, até a média prevista continuou batendo com a real: só a AUC acusou. Na forte, a AUC foi quase a de um **sorteio**. Sem rótulos, ninguém saberia.

## 4. Qual remédio funciona?

Três remédios para a regra nova: voltar ao modelo anterior, retreinar com poucos rótulos novos e retreinar com muitos. E um terceiro caso, um **defeito de deploy**: a versão nova do serviço manda horas no lugar de dias.

```py
anterior = treinar(pd.concat([semana() for _ in range(8)]))
teste = semana(6000, peso_colegas=0.35)
linha("regra nova, sem mexer", teste)
linha("  voltar ao anterior", teste, anterior)
for n in (200, 8000):
    linha(f"  retreinar com {n}", teste, treinar(semana(n, peso_colegas=0.35)))
certo = semana(6000)
errado = certo.assign(dias=certo.dias * 24)
linha("deploy manda horas", errado)
linha("  reverter o deploy", certo)
```

```text
regra nova, sem mexer     PSI 0.00 | previsto 36%, parou 43% | AUC 0.53 | nos 300: 85%
  voltar ao anterior      PSI 0.00 | previsto 35%, parou 43% | AUC 0.53 | nos 300: 85%
  retreinar com 200       PSI 0.00 | previsto 44%, parou 43% | AUC 0.79 | nos 300: 95%
  retreinar com 8000      PSI 0.00 | previsto 43%, parou 43% | AUC 0.82 | nos 300: 98%
deploy manda horas        PSI 3.81 | previsto 91%, parou 36% | AUC 0.72 | nos 300: 70%
  reverter o deploy       PSI 0.00 | previsto 36%, parou 36% | AUC 0.82 | nos 300: 95%
```

- **Reverter** não ajudou na regra nova. O modelo anterior aprendeu o mesmo mundo antigo.
- **Retreinar** ajudou, até com 200 rótulos novos, e mais com 8.000. Com 200, repita com outras amostras antes de confiar: o resultado varia.
- No **defeito de deploy**, foi o contrário. O mundo não mudou, e bastou reverter.

## O que concluir

Guarde este guia junto do runbook:

| O que você vê | O que fazer |
| --- | --- |
| PSI alto, e a previsão média acompanha a realidade | **Investigar** a origem e registrar. Não mexa no modelo |
| Tudo mudou no minuto de um deploy | **Reverter** já, e entender depois |
| PSI calmo e qualidade caindo em coortes maduras | Procurar o que mudou no mundo e **retreinar** com rótulos novos |
| PSI alto e ainda sem rótulos | **Investigar**: rotule uma amostra e, se o risco for alto, use a regra de reserva |

- O PSI respondeu “mudou?”, e nunca “piorou?”. São perguntas diferentes.
- O maior estrago veio da mudança que o painel de entradas não mostrou.
- Antes de retreinar, pergunte se o dado novo está **certo**. Um retreino em cima do defeito das horas aprenderia o defeito.

## Limitação

O mundo é inventado, e os rótulos chegam na hora. De verdade, a queda da seção 3 só apareceria semanas depois. E a torcida nova foi inofensiva porque o treino já tinha equipes grandes. Um tipo de conta **nunca visto** pode derrubar a qualidade, mesmo com a regra igual.

## Vá além

1. Treine sem nenhuma equipe grande e repita a seção 2. A torcida nova continua inofensiva?
2. Faça a regra mudar devagar, um pouco por semana. Em que semana você notaria?
3. Atrase os rótulos em 30 dias. Quantas decisões ruins saem antes do alarme?

> [!atencao] Guarde uma semana comum como referência
>
> Rode a mesma tabela em semanas em que nada aconteceu. O quanto os números balançam sozinhos é o que define um alarme honesto.
