> [!definicao]
>
> **Observabilidade** é conseguir entender o serviço olhando o que ele registra. **Drift** é a diferença entre os dados de agora e os do treino. Ele é um **aviso**, e não uma prova de que o modelo piorou.

> [!analogia] A padaria na temporada
>
> Uma padaria de praia conhece seus clientes. Chega janeiro, e três coisas podem mudar. **Quem entra**: agora são turistas, só que quem pede café continua gostando de café. **Quanto se vende de cada coisa**: metade dos pedidos vira sorvete. Ou **o gosto**: os mesmos moradores passam a querer pão sem glúten. Na terceira, a receita antiga parou de servir, e olhando só a porta não dá para perceber.

```animacao
padaria-na-temporada-ml
```

## OpenTelemetry, traces e Grafana

O [OpenTelemetry](/conceitos/instrumentacao-com-opentelemetry) é o padrão aberto para registrar o que um programa faz. Um **trace** conta a história de um pedido, em etapas chamadas **spans**. Aqui, o destino é a memória, para vermos o resultado:

```py
import time
from opentelemetry import trace  # pip install opentelemetry-sdk
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import SimpleSpanProcessor
from opentelemetry.sdk.trace.export.in_memory_span_exporter import InMemorySpanExporter

destino, provedor = InMemorySpanExporter(), TracerProvider()
provedor.add_span_processor(SimpleSpanProcessor(destino))
tracer = provedor.get_tracer("previsao")

def prever(dias):
    with tracer.start_as_current_span("prever") as s:
        s.set_attribute("modelo.versao", "inatividade-1")
        with tracer.start_as_current_span("buscar atributos"):
            time.sleep(0.08)
        with tracer.start_as_current_span("modelo") as m:
            time.sleep(0.02)
            m.set_attribute("score", 0.71)
        s.set_attribute("origem", "modelo")

prever(14)
for s in sorted(destino.get_finished_spans(), key=lambda s: s.start_time):
    ms = (s.end_time - s.start_time) / 1e6
    print(
        f"{'   ' if s.parent else ''}{s.name:<18} {'#' * round(ms / 10):<11} {dict(s.attributes)}"
    )
```

```text
prever             ##########  {'modelo.versao': 'inatividade-1', 'origem': 'modelo'}
   buscar atributos   ########    {}
   modelo             ##          {'score': 0.71}
```

O modelo levou a culpa pela lentidão, e quem demorou foi a busca dos atributos. Sem o trace, alguém passaria a semana otimizando o lugar errado.

Em produção, o destino é um [Collector](/conceitos/opentelemetry-collector), e os números viram [painéis no Grafana](/conceitos/paineis-no-grafana). Um painel de modelo tem quatro faixas: o serviço (erros, p95), as entradas, as saídas e a qualidade, quando o rótulo chega. **Não** grave a entrada inteira: texto livre e documento de cliente não pertencem à [telemetria](/conceitos/dados-sensiveis-na-telemetria).

## Distribuição de entradas, scores e embeddings

O rótulo demora. As entradas e os scores estão na mão **agora**. Compare a semana com um período de referência. Uma medida comum é o **PSI**: divida a referência em dez faixas iguais e veja quanto cada faixa engordou ou emagreceu.

```text
PSI = soma, nas dez faixas, de (hoje − ref) × ln(hoje ÷ ref)

hoje: fração dos casos que caiu na faixa agora
ref:  fração que caía na mesma faixa na referência
```

Zero quer dizer igual. Muita gente usa 0,1 como “olhe” e 0,25 como “mudou bastante”. São **convenções**, e não leis: ajuste ao seu histórico.

```py
import numpy as np

r = np.random.default_rng(72)

def psi(ref, hoje, faixas=10):
    cortes = np.quantile(ref, np.linspace(0, 1, faixas + 1)[1:-1])
    a, b = (
        np.bincount(np.searchsorted(cortes, v), minlength=faixas) / len(v) + 1e-4
        for v in (ref, hoje)
    )
    return float(((b - a) * np.log(b / a)).sum())

ref = r.normal(0, 1, 5000)
for nome, hoje in {
    "mesma população": r.normal(0, 1, 5000),
    "média um pouco acima": r.normal(0.3, 1, 5000),
    "média bem acima": r.normal(1, 1, 5000),
    "mesma população, só 100 casos": r.normal(0, 1, 100),
}.items():
    print(f"{nome:<30} PSI {psi(ref, hoje):.3f}")
```

```text
mesma população                PSI 0.006
média um pouco acima           PSI 0.096
média bem acima                PSI 0.916
mesma população, só 100 casos  PSI 0.177
```

Veja a última linha: com poucos casos, o PSI sobe **sozinho**, sem mudança nenhuma. Só compare períodos com volume parecido.

Um embedding tem centenas de números, e olhar um por um não ajuda. Compare o **centro** do grupo e a distância de cada texto até ele:

```py
def unitario(v):
    return v / np.linalg.norm(v, axis=1, keepdims=True)

tema = r.normal(size=(2, 64))
ref_e = unitario(tema[0] + r.normal(0, 1, (2000, 64)))
centro = unitario(ref_e.mean(0, keepdims=True))[0]
for nome, novos in {"mesmos assuntos": 0, "30% de um assunto novo": 600}.items():
    e = unitario(
        np.r_[
            tema[0] + r.normal(0, 1, (2000 - novos, 64)), tema[1] + r.normal(0, 1, (novos, 64))
        ]
    )
    print(f"{nome:<24} PSI da semelhança com o centro: {psi(ref_e @ centro, e @ centro):.2f}")
```

```text
mesmos assuntos          PSI da semelhança com o centro: 0.01
30% de um assunto novo   PSI da semelhança com o centro: 0.45
```

## Data drift, label shift e concept drift

Três mudanças diferentes, com remédios diferentes. O modelo abaixo é treinado uma vez e enfrenta cada uma:

```py
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score

def mundo(n, media=0.0, regra=2.0, base=-1.0):
    x = r.normal(media, 1, n)
    return x, (r.random(n) < 1 / (1 + np.exp(-(regra * x + base)))).astype(int)

def com_proporcao(x, y, alvo, n=4000):  # muda só a proporção de positivos
    pos, neg = np.flatnonzero(y == 1), np.flatnonzero(y == 0)
    k = int(alvo * n)
    i = np.r_[r.choice(pos, k), r.choice(neg, n - k)]
    return x[i], y[i]

xr, yr = mundo(8000)
m = LogisticRegression().fit(xr[:, None], yr)
score = lambda x: m.predict_proba(x[:, None])[:, 1]
print(f"{'':<16} {'PSI entrada':>11} {'positivos':>10} {'score médio':>12} {'AUC':>6}")
for nome, (x, y) in {
    "igual ao treino": mundo(4000),
    "data drift": mundo(4000, media=1.0),
    "label shift": com_proporcao(xr, yr, 0.6),
    "concept drift": mundo(4000, regra=-0.5),
}.items():
    print(
        f"{nome:<16} {psi(xr, x):>11.2f} {y.mean():>10.0%} {score(x).mean():>12.0%} {roc_auc_score(y, score(x)):>6.2f}"
    )
```

```text
                 PSI entrada  positivos  score médio    AUC
igual ao treino         0.00        36%          35%   0.86
data drift              0.94        64%          64%   0.85
label shift             0.12        60%          45%   0.86
concept drift           0.00        28%          34%   0.36
```

| Mudança | O que mudou | Sinal na tabela |
| --- | --- | --- |
| **Data drift** | Quem entra | PSI alto, e a previsão acompanha a realidade |
| **Label shift** | A proporção de respostas | O score médio não acompanha os positivos |
| **Concept drift** | A regra que liga entrada e resposta | PSI baixo, e a AUC desaba |

O data drift acendeu o alarme mais forte, e o modelo continuou certo, porque a regra era a mesma. O concept drift foi quase **silencioso** nas entradas, e destruiu o modelo. Só o rótulo o denuncia. No label shift, a ordem segue boa e as probabilidades precisam de [ajuste](/conceitos/mudanca-de-prevalencia).

No mundo real, as três vêm misturadas. E o data drift só é inofensivo se o modelo aprendeu bem a região nova: longe do que viu no treino, ele chuta.

> [!sim] Monitore primeiro o que quebra mais
>
> Coluna vazia, unidade trocada e categoria nova derrubam mais modelos que mudanças sutis. Conte nulos e valores desconhecidos antes de pensar em PSI.

> [!nao] Um alarme por coluna
>
> Com 200 colunas, sempre haverá alguma “fora do normal”. Dê alarme ao que é importante para o modelo, e deixe o resto no painel.

> [!atencao] Olhe a distribuição do score primeiro
>
> É um número só, resume todas as entradas do jeito que o modelo as vê, e não depende do rótulo. Se ele mudou, desça às colunas para achar o motivo.
