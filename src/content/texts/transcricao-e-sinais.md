> [!definicao]
>
> **Transcrever** é transformar um sinal comprido em um texto curto. O desafio é o **alinhamento**: há centenas de pedaços de som para poucas letras, e ninguém marcou onde cada letra começa.

> [!analogia] A letra no karaokê
>
> O cantor segura a nota: “aaaaamooooor”. São muitos instantes para **uma** letra só. Você escreve “amor”, e não “aaaaamooooor”: **junta** o que é repetição da mesma nota. E em “coopera”? São dois “o” de verdade, porque houve um **respiro** entre eles. O respiro é o que separa letra repetida de letra esticada.

```animacao
letra-no-karaoke-ml
```

## Convolução temporal e modelos recorrentes

Um sinal é uma fila no tempo. Dá para lê-lo com uma [rede recorrente](/conceitos/redes-recorrentes) ou com uma **convolução temporal**, a lanterna andando em uma direção só.

Se a previsão é ao vivo, a rede não pode espiar o futuro. A versão **causal** põe todo o enchimento no **começo**. A **dilatada** pula posições, e o alcance dobra a cada camada:

```py
import torch
from torch import nn

class Causal(nn.Module):
    def __init__(self, entra, sai, filtro=2, pulo=1):
        super().__init__()
        self.falta, self.conv = (filtro - 1) * pulo, nn.Conv1d(entra, sai, filtro, dilation=pulo)
    def forward(self, x):                                  # x: (lote, canais, tempo)
        return self.conv(nn.functional.pad(x, (self.falta, 0)))

torch.manual_seed(42)
for pulos in ([1, 1, 1, 1], [1, 2, 4, 8]):
    rede = nn.Sequential(*[Causal(1, 1, pulo=p) for p in pulos])
    x = torch.randn(1, 1, 32, requires_grad=True)
    rede(x)[0, 0, 20].backward()
    vistos = x.grad[0, 0].nonzero().flatten()
    print(f"pulos {pulos}: o instante 20 enxerga de {vistos.min().item()} a {vistos.max().item()}")
```

```text
pulos [1, 1, 1, 1]: o instante 20 enxerga de 16 a 20
pulos [1, 2, 4, 8]: o instante 20 enxerga de 5 a 20
```

As duas têm 4 camadas e os mesmos pesos em quantidade. A dilatada vê o dobro ou mais. Nenhuma enxerga o instante 21.

| | Recorrente | Convolução temporal |
| --- | --- | --- |
| Treino | Um passo depois do outro | Todos os instantes ao mesmo tempo |
| Memória do passado | Sem limite fixo, na teoria | Até o campo receptivo |
| Ao vivo | Guarda só o estado | Guarda os últimos instantes do campo |

## Transcrição, CTC e WER

A rede de som diz, para cada quadro, a chance de cada letra. O **CTC** (*connectionist temporal classification*) acrescenta um símbolo **branco**, o respiro, e uma regra de leitura:

**Como se lê a saída do CTC**

```fluxo
Pegue a letra mais provável de cada quadro
Junte as repetições que estão lado a lado
Tire os brancos
```

```py
from itertools import groupby

def ler(quadros, branco="-"):
    return "".join(letra for letra, _ in groupby(quadros) if letra != branco)

for q in ("--aaa-mm-oooo-rr-", "ccoo-oo-pp-ee-rr-aa", "ccoooopp-ee-rr-aa"):
    print(f"{q:<20} -> {ler(q)}")
```

```text
--aaa-mm-oooo-rr-    -> amor
ccoo-oo-pp-ee-rr-aa  -> coopera
ccoooopp-ee-rr-aa    -> copera
```

Sem o branco no meio, o “oo” de “coopera” virou um só.

Muitos caminhos dão o mesmo texto. No treino, a `CTCLoss` **soma a chance de todos eles**, e ninguém precisa marcar o tempo das letras. Vamos conferir com 3 quadros e a palavra “a”:

```py
from itertools import product

letras = "-ab"
logp = torch.log_softmax(torch.randn(3, 1, 3), dim=2)  # (quadros, lote, letras)
caminhos = [c for c in product(range(3), repeat=3) if ler("".join(letras[i] for i in c)) == "a"]
total = sum(torch.exp(sum(logp[t, 0, i] for t, i in enumerate(c))) for c in caminhos)
perda = nn.CTCLoss(blank=0, reduction="sum")(
    logp, torch.tensor([[1]]), torch.tensor([3]), torch.tensor([1])
)
print("caminhos que viram 'a':", ["".join(letras[i] for i in c) for c in caminhos])
print(f"somando à mão: {-torch.log(total).item():.4f} | CTCLoss: {perda.item():.4f}")
```

```text
caminhos que viram 'a': ['--a', '-a-', '-aa', 'a--', 'aa-', 'aaa']
somando à mão: 2.2467 | CTCLoss: 2.2467
```

Para medir a transcrição, use o **WER** (*word error rate*): a menor quantidade de palavras a **trocar**, **tirar** ou **pôr**, dividida pelo tamanho do texto certo.

```py
def distancia(certo, saida):
    linha = list(range(len(saida) + 1))
    for i, c in enumerate(certo, 1):
        diagonal, linha[0] = linha[0], i
        for j, s in enumerate(saida, 1):
            diagonal, linha[j] = linha[j], min(
                linha[j] + 1, linha[j - 1] + 1, diagonal + (c != s)
            )
    return linha[-1]

certo = "não quero cancelar a conta"
for saida in (
    "não quero cancelar a conta",
    "quero cancelar a conta",
    "não quero cancelar há conta",
    "eu não não quero que cancelar é a tal conta de luz",
):
    w = distancia(certo.split(), saida.split()) / len(certo.split())
    print(f"WER {w:4.0%} | {saida}")
```

```text
WER   0% | não quero cancelar a conta
WER  20% | quero cancelar a conta
WER  20% | não quero cancelar há conta
WER 140% | eu não não quero que cancelar é a tal conta de luz
```

O WER passa de 100% se sobrar muita palavra. E ele trata todos os erros por igual: perder o “**não**” custa 20%, o mesmo que trocar “a” por “há”, e só um dos dois cancela a conta do cliente. Trocar a contagem para letras dá o **CER**. Antes de comparar, use a mesma regra para maiúsculas, pontuação e números.

## Classificar séries por janela

Vibração de motor, batimento, uso de CPU: corte em janelas e dê um rótulo a cada uma. Duas decisões mudam a nota:

- **Tamanho da janela.** Ela precisa caber o evento inteiro.
- **A divisão.** Janelas da mesma gravação são irmãs. Separe por **gravação**.

```py
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import GroupKFold, KFold, cross_val_score

rng = np.random.default_rng(42)
X, y, motor = [], [], []
for m in range(24):  # 24 motores, metade com defeito
    ruim, base, jeito = m % 2, rng.normal(0, 1), rng.uniform(0.5, 1.5)
    t = np.arange(2000) / 100
    s = (
        base
        + jeito * np.sin(2 * np.pi * 3 * t)
        + 0.25 * ruim * np.sin(2 * np.pi * 11 * t)
        + rng.normal(0, 0.8, len(t))
    )
    for j in np.lib.stride_tricks.sliding_window_view(s, 200)[
        ::100
    ]:  # janelas com metade de sobreposição
        energia = np.abs(np.fft.rfft(j))[22]  # força em 11 Hz: 22 voltas em 2 segundos
        X.append([j.mean(), j.std(), np.ptp(j), np.abs(np.diff(j)).mean(), energia])
        y.append(ruim)
        motor.append(m)
X, y, motor = np.array(X), np.array(y), np.array(motor)
modelo = RandomForestClassifier(100, random_state=0)
for nome, col in [("resumos simples", slice(0, 4)), ("com a força em 11 Hz", slice(0, 5))]:
    sorteio = cross_val_score(
        modelo, X[:, col], y, cv=KFold(6, shuffle=True, random_state=0)
    ).mean()
    grupo = cross_val_score(modelo, X[:, col], y, groups=motor, cv=GroupKFold(6)).mean()
    print(f"{nome:<21} janelas sorteadas {sorteio:.0%} | por motor {grupo:.0%}")
```

```text
resumos simples       janelas sorteadas 88% | por motor 43%
com a força em 11 Hz  janelas sorteadas 94% | por motor 85%
```

Leia a primeira linha: 88% com janelas sorteadas, e **pior que cara ou coroa** por motor. A floresta tinha aprendido a reconhecer cada motor pelo jeito dele. A segunda linha mostra a saída: um atributo que mede o **defeito**, a vibração em 11 Hz, e a nota honesta sobe para 85%.

> [!sim] Ouça os erros
>
> Uma lista dos 20 piores áudios, com o texto certo ao lado, ensina mais que a segunda casa do WER. Você descobre sotaque, ruído, sigla da empresa e rótulo errado.

> [!atencao] CTC tem um limite embutido
>
> Ele supõe que a ordem do som é a ordem do texto e que há **mais quadros que letras**. Serve para fala. Não serve para tradução, em que as palavras trocam de lugar: ali entra a [atenção](/conceitos/familias-de-transformers).
