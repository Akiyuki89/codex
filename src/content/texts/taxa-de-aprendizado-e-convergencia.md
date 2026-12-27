> [!definicao]
>
> A **taxa de aprendizado** (*learning rate*) é o tamanho do passo na descida. **Convergir** é chegar perto do fundo e parar de mudar. Quando um treino vai mal, a taxa é a primeira suspeita.

> [!analogia] O chuveiro do hotel
>
> Você gira a torneira **um tiquinho**: continua frio, e o banho não começa. Gira **demais**: queima, volta tudo, congela, e fica nesse vai e vem. Quem acerta gira bastante no começo e **cada vez menos** conforme a água fica boa.

```animacao
chuveiro-do-hotel-ml
```

## Taxa de aprendizado e agendamento

O sintoma aparece na curva da perda:

| O que a perda faz | Provável taxa |
| --- | --- |
| Desce, e muito devagar | Baixa |
| Desce rápido e estabiliza | Boa |
| Desce e fica pulando | Um pouco alta |
| Sobe sem parar, vira `inf` ou `nan` | Alta demais |

Procure em escala de **multiplicação**: 0,0001, 0,001, 0,01, 0,1. Entre 0,1 e 0,11, quase não há diferença.

**Agendar** (*schedule*) é mudar a taxa ao longo do treino. Passos grandes no começo, pequenos no fim. Uma forma popular desce como uma curva de cosseno, depois de um **aquecimento** (*warmup*) curto:

```py
import math

def taxa(passo, total=1000, aquece=100, maxima=0.1):
    if passo < aquece:
        return maxima * passo / aquece                       # sobe em linha reta
    andou = (passo - aquece) / (total - aquece)
    return maxima * 0.5 * (1 + math.cos(math.pi * andou))    # desce suave

print({p: round(taxa(p), 3) for p in (0, 50, 100, 325, 550, 775, 1000)})
```

```text
{0: 0.0, 50: 0.05, 100: 0.1, 325: 0.085, 550: 0.05, 775: 0.015, 1000: 0.0}
```

E ajuda? Veja a média tremida do SGD com lotes de um exemplo só:

```py
import numpy as np

def distancia_do_fundo(agenda, repeticoes=200):
    rng = np.random.default_rng(1)
    w = np.zeros(repeticoes)
    for p in range(1000):
        ruidoso = 2 * (w - 5) + rng.normal(0, 4, repeticoes)   # gradiente com barulho
        w = w - agenda(p) * ruidoso
    return np.abs(w - 5).mean()

print("taxa fixa 0,1:   ", round(distancia_do_fundo(lambda p: 0.1), 3))
print("taxa fixa 0,001: ", round(distancia_do_fundo(lambda p: 0.001), 3))
print("aquece e desce:  ", round(distancia_do_fundo(taxa), 3))
```

```text
taxa fixa 0,1:    0.511
taxa fixa 0,001:  0.672
aquece e desce:   0.121
```

A fixa alta chega e fica tremendo. A fixa baixa não chega. A agendada chega **e** sossega.

## Escala das entradas e inicialização

Uma coluna vai de 0 a 1. A outra, de 0 a 1.000. O relevo vira uma **calha**: a mesma taxa é enorme para um peso e minúscula para o outro.

```py
rng = np.random.default_rng(0)
X = np.column_stack([rng.uniform(0, 1, 500), rng.uniform(0, 1000, 500)])
y = 4 * X[:, 0] + 0.01 * X[:, 1] + rng.normal(0, 0.1, 500)

def treinar(X, taxa, passos=500):
    Xb = np.column_stack([X, np.ones(len(X))])
    w = np.zeros(3)
    for _ in range(passos):
        w -= taxa * 2 * Xb.T @ (Xb @ w - y) / len(y)
        if not np.isfinite(w).all():
            return "explodiu"
    return f"erro {((Xb @ w - y) ** 2).mean():.3f}"

Z = (X - X.mean(axis=0)) / X.std(axis=0)  # mesma escala
with np.errstate(all="ignore"):
    print("sem escala, taxa 0,1:      ", treinar(X, 0.1))
print("sem escala, taxa 0,000001: ", treinar(X, 0.000001))
print("com escala, taxa 0,1:      ", treinar(Z, 0.1))
```

```text
sem escala, taxa 0,1:       explodiu
sem escala, taxa 0,000001:  erro 2.537
com escala, taxa 0,1:       erro 0.010
```

Sem escala, a única taxa que não explode é tão pequena que um dos pesos mal sai do lugar.

**Inicialização** é o valor dos pesos antes do primeiro passo. Num modelo linear, zero serve. Numa rede neural, **não**: se todos os neurônios começam iguais, recebem o mesmo gradiente e continuam iguais para sempre. Sorteia-se um valor pequeno, com tamanho calculado conforme o número de entradas, para o sinal não sumir nem crescer de camada em camada. Os nomes que você verá são *Xavier* e *He*. As bibliotecas já fazem isso.

## Critérios de parada e clipping

Quando parar?

- **Número fixo de passos**: previsível, serve de teto.
- **A perda parou de mudar**: comum em modelos clássicos. O scikit-learn chama essa folga de `tol`.
- ***Early stopping***: pare quando a perda em dados **de validação** não melhora há algumas rodadas, e volte para o melhor ponto. Protege contra o [sobreajuste](/conceitos/generalizacao-e-overfitting).

```py
validacao = [0.90, 0.70, 0.55, 0.50, 0.52, 0.49, 0.51, 0.53, 0.56]
melhor, espera, paciencia = float("inf"), 0, 3
for epoca, v in enumerate(validacao, start=1):
    if v < melhor:
        melhor, melhor_epoca, espera = v, epoca, 0
    else:
        espera += 1
    if espera == paciencia:
        print(f"parou na época {epoca}; volte para a {melhor_epoca}, com perda {melhor}")
        break
```

```text
parou na época 9; volte para a 6, com perda 0.49
```

A **paciência** existe por causa da época 5: a perda piorou um pouco e depois melhorou.

***Clipping*** é cortar o gradiente quando ele passa de um tamanho. A direção fica, e o passo encolhe. Um lote estranho deixa de estragar horas de treino:

```py
g = np.array([30.0, 40.0])                      # tamanho 50
limite = 5.0
print(g * min(1, limite / np.linalg.norm(g)))   # mesma direção, tamanho 5
```

```text
[3. 4.]
```

> [!sim] Primeiro, decore um punhado
>
> Pegue 20 exemplos e treine até o erro quase zerar. Se nem isso o modelo consegue, o defeito está no código ou na taxa, e não na falta de dados.

> [!atencao] O tamanho do lote mexe na taxa
>
> Lote maior dá um gradiente menos barulhento e aguenta uma taxa maior. Se você multiplicar o lote por 8 e deixar a taxa igual, dará 8 vezes menos passos por época e poderá concluir, por engano, que o lote grande aprende pior.
