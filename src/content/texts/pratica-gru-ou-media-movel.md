> [!definicao]
>
> Nesta prática, você treina uma **GRU** para prever o **próximo valor** de sinais sintéticos e a compara com a **média móvel**, com o cuidado de não deixar **janelas sobrepostas** dos dois lados da divisão.

> [!analogia] Acompanhar as palmas
>
> A roda de samba bate palmas em um ritmo. Quem usa a **média** bate sempre na mesma força, no meio do caminho, e erra os picos e as pausas. Quem **acompanha** ouve as últimas batidas e adivinha a próxima. Se o ritmo é regular, acompanhar ganha. Se cada um bate como quer, a média é o melhor que se pode fazer.

```animacao
acompanhar-as-palmas-ml
```

## O desafio

Compare uma GRU com uma média móvel em sinais sintéticos. Evite compartilhar janelas sobrepostas entre treino e teste.

## 1. O sinal

São duas ondas somadas, uma delas mudando de força com o tempo, mais um ruído que ninguém consegue prever:

```py sinais.py
import numpy as np, torch
from torch import nn

RUIDO, JANELA = 0.2, 32

def sinal(n=6000, semente=42):
    rng = np.random.default_rng(semente)
    t = np.arange(n)
    forca = 1 + 0.6 * np.sin(2 * np.pi * t / 700)
    return (
        forca * np.sin(2 * np.pi * t / 24)
        + 0.5 * np.sin(2 * np.pi * t / 9)
        + rng.normal(0, RUIDO, n)
    )

s = sinal()
print("primeiros valores:", s[:6].round(2), "| desvio:", s.std().round(2))
```

```text
primeiros valores: [0.06 0.37 1.15 1.34 0.67 0.56] | desvio: 0.88
```

## 2. Dividir o tempo, depois cortar as janelas

```text
 treino            | intervalo | validação | intervalo | teste
 0 ........... 4000|  32       |4032 . 4800|  32       |4832 ..... 6000
```

```py sinais.py
def janelas(trecho):
    v = np.lib.stride_tricks.sliding_window_view(trecho, JANELA + 1)
    return torch.tensor(v[:, :-1].copy(), dtype=torch.float32), torch.tensor(
        v[:, -1].copy(), dtype=torch.float32
    )

cortes = {
    "treino": (0, 4000),
    "validação": (4000 + JANELA, 4800),
    "teste": (4800 + JANELA, 6000),
}
dados = {k: janelas(s[a:b]) for k, (a, b) in cortes.items()}
media, desvio = s[:4000].mean(), s[:4000].std()  # só do treino
print({k: tuple(v[0].shape) for k, v in dados.items()})

def instantes(a, b):
    return {i for ini in range(a, b - JANELA) for i in range(ini, ini + JANELA + 1)}

print(
    "instantes em comum entre treino e teste:",
    len(instantes(*cortes["treino"]) & instantes(*cortes["teste"])),
)
```

```text
{'treino': (3968, 32), 'validação': (736, 32), 'teste': (1136, 32)}
instantes em comum entre treino e teste: 0
```

Sortear as janelas depois de cortadas espalharia pedaços quase iguais pelos dois lados.

## 3. Os adversários

```py sinais.py
rmse = lambda p, y: ((p - y) ** 2).mean().sqrt().item()
Xt, yt = dados["treino"]
Xv, yv = dados["validação"]
Xe, ye = dados["teste"]

melhor_k = min(
    range(1, JANELA + 1), key=lambda k: rmse(Xv[:, -k:].mean(1), yv)
)  # escolhido na validação
print("melhor média móvel: últimos", melhor_k, "valores")

A = torch.cat([Xt, torch.ones(len(Xt), 1)], 1)
pesos = torch.linalg.lstsq(A, yt[:, None]).solution  # regressão nos 32 valores
linear = lambda X: (torch.cat([X, torch.ones(len(X), 1)], 1) @ pesos)[:, 0]
```

```text
melhor média móvel: últimos 1 valores
```

## 4. A GRU

```py sinais.py
class Previsor(nn.Module):
    def __init__(self, n=32):
        super().__init__()
        self.gru, self.saida = nn.GRU(1, n, batch_first=True), nn.Linear(n, 1)

    def forward(self, x):  # x: (lote, tempo)
        x = (x - media) / desvio
        return self.saida(self.gru(x[..., None].float())[0][:, -1])[:, 0] * desvio + media

def treinar(semente, epocas=12):
    torch.manual_seed(semente)
    rede = Previsor()
    otim = torch.optim.Adam(rede.parameters(), lr=5e-3)
    melhor, guardado = 9.0, None
    for _ in range(epocas):
        for i in torch.randperm(len(Xt)).split(64):
            perda = nn.functional.mse_loss(rede(Xt[i]), yt[i])
            otim.zero_grad()
            perda.backward()
            nn.utils.clip_grad_norm_(rede.parameters(), 1.0)
            otim.step()
        with torch.no_grad():
            v = rmse(rede(Xv), yv)
        if v < melhor:
            melhor, guardado = v, {k: p.clone() for k, p in rede.state_dict().items()}
    rede.load_state_dict(guardado)
    return rede

redes = [treinar(s) for s in range(3)]
with torch.no_grad():
    notas = [rmse(r(Xe), ye) for r in redes]
print(f"{'repetir o último valor':<28} RMSE {rmse(Xe[:, -1], ye):.3f}")
print(f"{'média móvel de 4':<28} RMSE {rmse(Xe[:, -4:].mean(1), ye):.3f}")
print(f"{'média móvel de 24':<28} RMSE {rmse(Xe[:, -24:].mean(1), ye):.3f}")
print(f"{'regressão nos 32 valores':<28} RMSE {rmse(linear(Xe), ye):.3f}")
print(
    f"{'GRU, 3 sementes':<28} RMSE {np.mean(notas):.3f} (de {min(notas):.3f} a {max(notas):.3f})"
)
print(f"{'limite: só o ruído':<28} RMSE {RUIDO:.3f}")
```

```text
repetir o último valor       RMSE 0.430
média móvel de 4             RMSE 0.738
média móvel de 24            RMSE 0.942
regressão nos 32 valores     RMSE 0.221
GRU, 3 sementes              RMSE 0.227 (de 0.225 a 0.229)
limite: só o ruído           RMSE 0.200
```

Lendo de cima para baixo:

- A **média móvel** perde feio. O sinal sobe e desce, e a média aponta sempre para o meio. A melhor delas, na validação, foi a de **1** valor, ou seja, repetir o último.
- A **GRU** corta o erro quase pela metade e chega perto do limite.
- A **regressão linear**, com 33 pesos e sem época nenhuma, ficou um pouquinho **à frente**. Uma soma de ondas regulares é um problema linear, e a rede não tinha o que acrescentar.

## 5. E quando não há ritmo?

Troque o sinal por um **passeio ao acaso**, em que cada valor é o anterior mais um tranco sorteado:

```py
s = np.cumsum(np.random.default_rng(1).normal(0, RUIDO, 6000))
dados = {k: janelas(s[a:b]) for k, (a, b) in cortes.items()}
Xt, yt = dados["treino"]
Xv, yv = dados["validação"]
Xe, ye = dados["teste"]
media, desvio = s[:4000].mean(), s[:4000].std()
rede = treinar(0)
with torch.no_grad():
    print(
        f"repetir o último {rmse(Xe[:, -1], ye):.3f} | GRU {rmse(rede(Xe), ye):.3f} | limite {RUIDO:.3f}"
    )
```

```text
repetir o último 0.202 | GRU 0.453 | limite 0.200
```

Agora ninguém ganha de **repetir o último valor**: o próximo tranco é sorteio puro. E a GRU foi **pior**, porque o passeio levou o sinal para uma faixa que ela não viu no treino. Uma saída comum é prever a **diferença** entre um valor e o seguinte, e não o valor.

## O que concluir

- A rede ganhou da média móvel. Isso diz mais sobre a **fraqueza** da média neste sinal do que sobre a força da rede.
- Com um adversário melhor, a vantagem sumiu. Escolha o adversário **antes** de se animar.
- A divisão com intervalo garantiu zero instantes em comum, e o código **confere** isso em vez de confiar.

## Limitação

O sinal é sintético, com ruído bem-comportado e ritmo que não muda. Um sinal real tem falhas, sensores trocados e mudanças de regime. E prevemos **um** passo à frente. Para prever 24 horas, os erros se acumulam, e a comparação precisa ser refeita com [backtesting](/conceitos/backtesting).

## Vá além

1. Corte as janelas primeiro, sorteie depois e compare as notas. Quanto a sobreposição ajuda cada modelo?
2. Faça o ritmo da onda mudar no meio do sinal, com períodos de 24 e de 40. A regressão linear continua na frente?
3. Preveja 12 passos à frente. Quem piora mais depressa?
