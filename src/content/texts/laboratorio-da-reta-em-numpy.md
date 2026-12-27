> [!definicao]
>
> Neste laboratório, você treina o **menor modelo que existe**: uma reta, com dois números. O computador começa errando tudo e melhora sozinho, um **passinho** por vez. É o mesmo processo que treina as redes neurais.

> [!analogia] A conta de luz sem legenda
>
> A conta de luz tem uma **taxa fixa** e um **preço por kWh**, mas o papel rasgou bem ali. Você tem as contas dos últimos meses: quanto gastou e quanto pagou. Chuta “R$ 0 de taxa e R$ 0 por kWh”, vê que errou feio e **ajusta um pouquinho** os dois números. Confere, ajusta de novo. Depois de muitos ajustes, os seus dois números explicam todas as contas.

```animacao
conta-de-luz-rasgada-ml
```

## 1. Os exemplos

Para saber se funcionou, inventamos contas em que **conhecemos** a resposta: taxa de 20 reais e 80 centavos por kWh. Cada conta tem um errinho, como na vida real. Os consumos estão em **centenas** de kWh, para os números ficarem pequenos, e o preço certo vira **80 por centena**.

```py reta.py
import numpy as np

rng = np.random.default_rng(1)
x = rng.uniform(0.5, 4, 60)                          # consumo, em centenas de kWh
y = 20 + 80 * x + rng.normal(0, 8, 60)               # conta, em reais
for a, b in zip(x[:3], y[:3]): print(f"consumo {a * 100:.0f} kWh -> R$ {b:.2f}")
```

```text
consumo 229 kWh -> R$ 200.80
consumo 383 kWh -> R$ 326.56
consumo 100 kWh -> R$ 102.55
```

## 2. O modelo e o erro

O modelo é uma reta. `w` é o preço (a inclinação), e `b` é a taxa (onde a reta começa):

```text
palpite = w × consumo + b
```

O erro de um mês é `palpite − conta`. Para juntar todos, elevamos ao **quadrado** e tiramos a média. O quadrado evita que um erro de +10 cancele um de −10 e pesa mais nos erros grandes. Essa nota chama-se **perda**.

```py reta.py
def perda(w, b): return np.mean((w * x + b - y) ** 2)
print("chutando 0 e 0:  ", perda(0, 0).round(0))
print("com a resposta:  ", perda(80, 20).round(0), "<- o errinho que sobra")
```

```text
chutando 0 e 0:   49573.0
com a resposta:   43.0 <- o errinho que sobra
```

## 3. O gradiente, à mão

Para que lado mexer em `w`? O **gradiente** responde: é o quanto a perda sobe quando se aumenta um pouco cada número. Se ele é negativo, aumentar **ajuda**.

```text
gradiente de w = média de [ 2 × erro × consumo ]
gradiente de b = média de [ 2 × erro ]
```

Faça no papel com três contas pequenas. O chute é `w = 0` e `b = 0`, e a resposta certa é `y = 2x`:

| x | y | palpite | erro | 2 × erro × x | 2 × erro |
| --- | --- | --- | --- | --- | --- |
| 1 | 2 | 0 | −2 | −4 | −4 |
| 2 | 4 | 0 | −4 | −16 | −8 |
| 3 | 6 | 0 | −6 | −36 | −12 |
| | | | **média** | **−18,67** | **−8** |

Os dois são negativos: **aumente** `w` e `b`. Confira de um jeito que não usa a fórmula: empurre `w` um tiquinho e veja quanto a perda muda.

```py
xs, ys = np.array([1, 2, 3.0]), np.array([2, 4, 6.0])
p = lambda w, b: np.mean((w * xs + b - ys) ** 2)
erro = 0 * xs + 0 - ys
print("pela fórmula:  ", np.mean(2 * erro * xs).round(2), np.mean(2 * erro).round(2))
h = 1e-5
print(
    "empurrando:    ",
    ((p(h, 0) - p(-h, 0)) / (2 * h)).round(2),
    ((p(0, h) - p(0, -h)) / (2 * h)).round(2),
)
```

```text
pela fórmula:   -18.67 -8.0
empurrando:     -18.67 -8.0
```

## 4. O treino

Quatro passos, repetidos: **prever, medir, achar a direção, dar um passinho**.

```py reta.py
def treinar(taxa, passos, mostrar=()):
    w, b = 0.0, 0.0
    for i in range(1, passos + 1):
        erro = w * x + b - y  # prever e medir
        gw, gb = np.mean(2 * erro * x), np.mean(2 * erro)  # direção
        w, b = w - taxa * gw, b - taxa * gb  # passinho contra a subida
        if i in mostrar:
            print(f"passo {i:>4}: w = {w:6.2f}  b = {b:6.2f}  perda = {perda(w, b):8.1f}")
    return w, b

w, b = treinar(0.05, 2000, mostrar=(1, 10, 100, 500, 2000))
```

```text
passo    1: w =  56.80  b =  20.78  perda =   3440.3
passo   10: w =  77.30  b =  27.00  perda =     55.5
passo  100: w =  79.68  b =  20.55  perda =     43.8
passo  500: w =  80.70  b =  17.78  perda =     42.7
passo 2000: w =  80.71  b =  17.76  perda =     42.7
```

Chegou perto de 80 e 20 sem ninguém contar. Não é exato porque cada conta tinha um errinho, e a reta que melhor explica **estes** 60 meses é um pouco diferente. Existe uma fórmula que acha essa reta de uma vez, e ela concorda:

```py reta.py
print("fórmula pronta:", np.polyfit(x, y, 1).round(2), "| treino:", np.array([w, b]).round(2))
print(f"conta prevista para 250 kWh: R$ {w * 2.5 + b:.2f}")
```

```text
fórmula pronta: [80.71 17.76] | treino: [80.71 17.76]
conta prevista para 250 kWh: R$ 219.54
```

Então, para que o passinho? A fórmula pronta existe para a reta. Para uma rede neural, não existe nenhuma, e o **mesmo laço** funciona.

## 5. Mexa na taxa de aprendizado

A `taxa` é o tamanho do passo. Antes de rodar, tente adivinhar:

```py reta.py
for taxa in (0.0005, 0.005, 0.05, 0.12, 0.2):
    w_, b_ = treinar(taxa, 50)
    print(f"taxa {taxa:<7} depois de 50 passos: perda {perda(w_, b_):.4g}")
```

```text
taxa 0.0005  depois de 50 passos: perda 2.365e+04
taxa 0.005   depois de 50 passos: perda 80.33
taxa 0.05    depois de 50 passos: perda 47.09
taxa 0.12    depois de 50 passos: perda 43.34
taxa 0.2     depois de 50 passos: perda 6.346e+33
```

- **Pequena demais:** desce, e tão devagar que não chega.
- **Boa:** chega rápido.
- **Grande demais:** passa por cima do fundo, cai do outro lado mais alto, e o erro **explode**.

Viu a perda crescer? Quase sempre é a taxa. Divida por 10 e tente de novo.

## O que concluir

- Aprender, aqui, é **mudar dois números** até o erro parar de cair.
- O gradiente dá a **direção**, e a taxa dá o **tamanho do passo**.
- A perda não chega a zero, e nem deve: o que sobra é o ruído das contas.

## Limitação

A reta só sabe fazer reta. Se a companhia cobra mais caro acima de 300 kWh, ela erra dos dois lados e não avisa. E medimos o erro nas **mesmas** contas do treino: para saber se o modelo serve para meses novos, separe alguns antes, como em [treino, validação e teste](/conceitos/treino-validacao-e-teste).

## Vá além

1. Faça o segundo passo da tabela **à mão**, com taxa 0,1. Depois confira no código.
2. Troque os consumos de centenas para kWh (50 a 400). A taxa de 0,05 ainda funciona? O porquê está em [preparar números](/conceitos/preparar-numeros-para-ml).
3. Ponha uma conta absurda, de 5.000 reais. Quanto a reta entorta?

> [!atencao] Desconfie de um treino que não piora nunca
>
> Rode uma vez com a taxa alta demais, de propósito, e veja a explosão. Quem reconhece esse gráfico economiza horas no dia em que ele aparecer numa rede de verdade.
