> [!definicao]
>
> Uma **ablação** é um experimento em que você **muda um fator** e mantém o resto. Nesta prática, você faz três e registra quatro medidas: **perda de treino**, **perda de validação**, **tempo por época** e **pico de memória**.

> [!analogia] O vaso de planta
>
> A planta está murcha. Você troca a terra, muda de janela e rega mais, tudo no **mesmo dia**. Ela melhora. O que resolveu? Ninguém sabe. Com quatro mudas iguais, uma fica como estava e cada uma das outras recebe **uma** mudança. Aí dá para aprender algo.

```animacao
vaso-de-planta-ml
```

## O desafio

Rode três ablações mudando um fator por vez. Registre perda de treino, validação, tempo por época e pico de memória.

## 1. A receita base

A base usa dropout, BatchNorm e camadas de 1.024 neurônios, com só 300 dígitos de treino. As ablações:

| Configuração | O que muda |
| --- | --- |
| `base` | Nada |
| `sem-dropout` | Dropout de 0,3 para 0 |
| `sem-batchnorm` | Tira a normalização |
| `estreita` | Camadas de 1.024 para 256 neurônios |

Cada configuração é um **processo**. O sistema informa o pico de memória do processo inteiro, então misturar todas em um só esconderia a diferença.

```py ablacao.py
import resource, statistics as st, sys, time, torch
from torch import nn
from sklearn.datasets import load_digits

CONFIGS = {
    "base": {},
    "sem-dropout": {"dropout": 0.0},
    "sem-batchnorm": {"norma": False},
    "estreita": {"n": 256},
}
pico = lambda: resource.getrusage(resource.RUSAGE_SELF).ru_maxrss / 1024  # em MB no Linux

X, y = load_digits(return_X_y=True)
X, y = torch.tensor(X / 16, dtype=torch.float32), torch.tensor(y)
ordem = torch.randperm(
    len(X), generator=torch.Generator().manual_seed(40)
)  # a mesma divisão para todos
Xt, yt, Xv, yv = X[ordem[:300]], y[ordem[:300]], X[ordem[300:]], y[ordem[300:]]

def rodar(semente, dropout=0.3, norma=True, lote=32, n=1024, epocas=40):
    torch.manual_seed(semente)
    bloco = (
        lambda e: [nn.Linear(e, n)]
        + ([nn.BatchNorm1d(n)] if norma else [])
        + [nn.ReLU(), nn.Dropout(dropout)]
    )
    rede = nn.Sequential(*bloco(64), *bloco(n), nn.Linear(n, 10))
    otim = torch.optim.AdamW(rede.parameters(), lr=1e-3)
    tempos = []
    for _ in range(epocas):
        rede.train()
        t = time.perf_counter()
        for i in torch.randperm(len(Xt)).split(lote):
            perda = nn.functional.cross_entropy(rede(Xt[i]), yt[i])
            otim.zero_grad()
            perda.backward()
            otim.step()
        tempos.append((time.perf_counter() - t) * 1000)
    rede.eval()
    with torch.inference_mode():
        return [
            nn.functional.cross_entropy(rede(a), b).item() for a, b in ((Xt, yt), (Xv, yv))
        ] + [st.median(tempos)]

nome = sys.argv[1]
rodar(0, n=16, epocas=2)  # aquecimento: carrega as bibliotecas antes de medir
antes = pico()
r = list(zip(*[rodar(s, **CONFIGS[nome]) for s in range(5)]))
print(
    f"{nome:<14} | {st.mean(r[0]):.4f} | {st.mean(r[1]):.3f} ± {st.stdev(r[1]):.3f} | {min(r[2]):5.0f} ms | +{pico() - antes:.0f} MB"
)
```

Três decisões merecem atenção. A **divisão** dos dados é a mesma para todos. As duas perdas são medidas no modo `eval()`, com a rede pronta, para a comparação ser justa. E cada configuração roda com **5 sementes**.

## 2. Rodar

```bash
echo "configuração   | treino | validação     | época    | memória"
for c in base sem-dropout sem-batchnorm estreita; do python ablacao.py $c; done
```

```text
configuração   | treino | validação     | época    | memória
base           | 0.0004 | 0.162 ± 0.021 |    49 ms | +49 MB
sem-dropout    | 0.0007 | 0.157 ± 0.014 |    41 ms | +44 MB
sem-batchnorm  | 0.0010 | 0.199 ± 0.009 |    48 ms | +42 MB
estreita       | 0.0023 | 0.155 ± 0.012 |    11 ms | +9 MB
```

O `±` é o desvio entre as sementes. O tempo é o da semente mais rápida, porque outros programas só atrasam, nunca adiantam. A memória é o quanto o pico **cresceu** depois do aquecimento: ela mistura pesos, gradientes, estado do otimizador e valores guardados para a volta.

## 3. Ler a tabela

Compare cada linha com a **base**, e não uma com a outra.

| Mudança | Perda de validação | Custo | Leitura |
| --- | --- | --- | --- |
| Tirar o dropout | 0,162 → 0,157 | Um pouco mais rápido | **Empate.** A diferença cabe folgada no `±` |
| Tirar a BatchNorm | 0,162 → 0,199 | Quase igual | **Piorou**, e o intervalo não se sobrepõe |
| Estreitar | 0,162 → 0,155 | Mais de 4 vezes mais rápido, 1/5 da memória | **Empate** na perda, com custo muito menor |

## O que concluir

- A perda de **treino** ficou perto de zero em todas. Só por ela, você diria que são iguais. A validação separou uma delas.
- A BatchNorm é a peça que **fez diferença** aqui.
- O dropout de 0,3 não mostrou efeito nesta rede. Não quer dizer que ele não serve: quer dizer que **este** experimento não viu ganho.
- A rede larga cobra caro e não entrega nada em troca. A próxima base deveria ser a `estreita`, com BatchNorm.
- Com uma semente só, qualquer uma das duas diferenças pequenas poderia virar uma “descoberta”.

## Limitação

É um conjunto pequeno, com uma divisão só, e a escolha foi olhada na própria validação. As ablações também partem **desta** base: o efeito de tirar o dropout poderia ser outro em uma rede sem BatchNorm. Tempo e memória são desta máquina, em CPU, e o pico do processo tem folga e arredondamentos do sistema.

## Vá além

1. Tire dropout **e** BatchNorm juntos. O efeito é a soma dos dois separados?
2. Suba para 1.000 exemplos de treino. O dropout continua fazendo a mesma diferença?
3. Troque o tempo de parede pela contagem de exemplos por segundo e rode duas vezes. Quanto ele varia sozinho?
