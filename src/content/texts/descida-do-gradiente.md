> [!definicao]
>
> A **descida do gradiente** é o método que treina quase todo modelo moderno. Meça para que lado o erro **sobe**, dê um passinho para o lado **contrário** e repita.

> [!analogia] A montanha no nevoeiro
>
> Você quer descer e só enxerga os próprios pés. Sente a inclinação, dá um passo para baixo, sente de novo. Não precisa de mapa. Um amigo cauteloso mede o chão com **vinte aparelhos** antes de cada passo. Você sente com o **pé** e já anda. Seu caminho é torto, e você chega antes.

```animacao
montanha-no-nevoeiro-ml
```

## Descida do gradiente em lote

Vamos ajustar uma reta: ŷ = w × x + b. A cada passo, calcula-se o gradiente com **todos** os exemplos (*batch*) e aplica-se a regra:

```text
parâmetro novo = parâmetro − taxa × gradiente
```

```py
import numpy as np

rng = np.random.default_rng(0)
x = rng.uniform(-1, 1, 1000)
y = 3 * x + 2 + rng.normal(0, 0.5, 1000)      # verdade: w=3, b=2

def gradiente(w, b, x, y):
    r = w * x + b - y                          # quanto cada palpite passou
    return 2 * (r * x).mean(), 2 * r.mean()

w = b = 0.0
for passo in range(1, 101):
    gw, gb = gradiente(w, b, x, y)
    w, b = w - 0.1 * gw, b - 0.1 * gb
    if passo in (1, 10, 50, 100):
        print(f"passo {passo:>3}: w={w:.2f} b={b:.2f} erro={((w*x + b - y)**2).mean():.3f}")
```

```text
passo   1: w=0.21 b=0.42 erro=5.565
passo  10: w=1.50 b=1.84 erro=1.025
passo  50: w=2.89 b=2.00 erro=0.266
passo 100: w=2.99 b=1.99 erro=0.263
```

O erro para perto de 0,25. É o barulho que colocamos (0,5²), e nenhuma reta vence isso. O **0.1** é a [taxa de aprendizado](/conceitos/taxa-de-aprendizado-e-convergencia), o tamanho do passo.

## SGD e minibatches

Com 100 milhões de exemplos, olhar **todos** para dar **um** passo é desperdício. Um punhado já dá uma boa ideia da direção.

- ***Minibatch***: o punhado, de 32 a alguns milhares de exemplos.
- **SGD** (*stochastic gradient descent*): a descida que usa um punhado sorteado por passo. Estocástico quer dizer “com sorteio”.
- **Época**: uma volta completa pelos dados.

```py
def treinar(tamanho_do_lote, epocas=2, taxa=0.1):
    w = b = 0.0
    passos = 0
    for _ in range(epocas):
        ordem = rng.permutation(len(x))        # embaralha a cada volta
        for i in range(0, len(x), tamanho_do_lote):
            lote = ordem[i:i + tamanho_do_lote]
            gw, gb = gradiente(w, b, x[lote], y[lote])
            w, b = w - taxa * gw, b - taxa * gb
            passos += 1
    return passos, w, b

for lote in (1000, 100, 10):
    passos, w, b = treinar(lote)
    print(f"lote {lote:>4}: {passos:>3} passos, w={w:.2f} b={b:.2f}")
```

```text
lote 1000:   2 passos, w=0.40 b=0.75
lote  100:  20 passos, w=2.24 b=2.01
lote   10: 200 passos, w=2.98 b=1.98
```

Todos leram os dados **duas vezes**. Quem deu mais passos chegou mais perto. O preço é o **ziguezague**: com punhados pequenos, cada passo aponta um pouco para o lado errado, e no fim o SGD fica tremendo em volta do fundo.

## Momentum, RMSprop, Adam e AdamW

A descida simples sofre em **calhas**, estreitas numa direção e compridas na outra: ou bate nas paredes, ou anda devagar. Cada método conserta uma parte:

| Método | Ideia | Imagem |
| --- | --- | --- |
| **Momentum** | Soma parte do passo anterior | A bola de boliche que ganha embalo |
| **RMSprop** | Divide o passo pelo tamanho recente do gradiente, por parâmetro | Passo curto onde é íngreme, longo onde é plano |
| **Adam** | Momentum e RMSprop juntos | Embalo e passo ajustado |
| **AdamW** | Adam, com os pesos encolhendo um pouco a cada passo, à parte | O mesmo, com uma coleira |

```py
curvas = np.array([1.0, 50.0])  # uma direção 50 vezes mais íngreme
grad = lambda p: curvas * p
perda = lambda p: 0.5 * (curvas * p**2).sum()

def otimizar(metodo, taxa, passos=100):
    p = np.array([10.0, 1.0])
    m = np.zeros(2)
    s = np.zeros(2)
    for t in range(1, passos + 1):
        g = grad(p)
        if metodo == "simples":
            p = p - taxa * g
        elif metodo == "momentum":
            m = 0.9 * m + g
            p = p - taxa * m
        else:  # adam
            m = 0.9 * m + 0.1 * g  # média recente do gradiente
            s = 0.999 * s + 0.001 * g**2  # média recente do quadrado
            mc, sc = m / (1 - 0.9**t), s / (1 - 0.999**t)
            p = p - taxa * mc / (np.sqrt(sc) + 1e-8)
    return perda(p)

print(f"perda no início: {perda(np.array([10.0, 1.0])):.0f}")
for metodo, taxa in (("simples", 0.03), ("momentum", 0.03), ("adam", 0.3)):
    print(f"{metodo:<9} depois de 100 passos: {otimizar(metodo, taxa):.5f}")
```

```text
perda no início: 75
simples   depois de 100 passos: 0.11306
momentum  depois de 100 passos: 0.00034
adam      depois de 100 passos: 0.00138
```

O momentum e o Adam chegaram bem mais longe com os mesmos 100 passos. A ordem entre eles depende do problema e da taxa. Este teste minúsculo não serve de ranking.

A divisão por `1 - 0.9**t` corrige o começo: as médias nascem em zero e, nos primeiros passos, sairiam pequenas demais.

**Por que o W?** Encolher os pesos evita exageros. No Adam comum, esse encolhimento passa pela divisão do RMSprop e fica diferente para cada parâmetro. O **AdamW** o aplica **por fora**, igual para todos.

| Situação | Comece com |
| --- | --- |
| Modelo clássico no scikit-learn | O que vier de padrão |
| Rede neural, sem saber por onde ir | AdamW |
| Visão computacional, com tempo para ajustar | SGD com momentum também é forte |

> [!nao] Esquecer de embaralhar
>
> Se os dados estão ordenados por classe, cada punhado puxa para um lado. Embaralhe a cada época.

> [!atencao] Comparar otimizadores exige justiça
>
> Adam com a taxa ajustada contra SGD com a taxa padrão não é uma comparação. Dê a cada um o mesmo número de tentativas de taxa. Muita “vitória” publicada some quando alguém faz isso.
