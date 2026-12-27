> [!definicao]
>
> **Backpropagation** é o jeito de descobrir **quanto cada peso contribuiu para o erro**. A rede calcula o palpite para a frente, mede a perda e volta de trás para a frente, aplicando a [regra da cadeia](/conceitos/gradiente-e-regra-da-cadeia) em cada camada.

> [!analogia] A reclamação na pastelaria
>
> O cliente reclama: “veio **salgado**”. O balcão não joga a culpa em todo mundo por igual. Pergunta ao fritador, que responde: “eu só fritei, o recheio já veio assim”. O recado volta até quem temperou, que põe menos sal amanhã. O pedido foi para a **frente**, e a reclamação foi para **trás**, ficando com cada um a sua parte.

```animacao
reclamacao-na-pastelaria-ml
```

## Forward e perda

Use a menor rede possível: um número entra, passa por um neurônio com ReLU, passa por outro peso e sai. O alvo é 10.

```text
x = 2 ─(w1 = 3)→ z = 6 ─ReLU→ h = 6 ─(w2 = 0,5)→ ŷ = 3 ─→ perda = (3 − 10)² = 49
```

O ŷ (lê-se “y chapéu”) é o palpite. Esse caminho da entrada até a perda é o **forward pass**. Guarde os valores do meio: a volta vai precisar deles.

## A volta pela regra da cadeia

Comece pelo fim e pergunte a cada peça: “se eu mexer na sua **entrada**, quanto muda a sua **saída**?”.

```text
perda muda com ŷ:   2 × (3 − 10)       = −14
perda muda com w2:  −14 × h  = −14 × 6   = −84
perda muda com h:   −14 × w2 = −14 × 0,5 = −7      ← o recado que segue para trás
perda muda com z:   −7 × 1                = −7      ← a ReLU estava ligada
perda muda com w1:  −7 × x   = −7 × 2     = −14
```

Cada peça usou só dois dados: o **recado** que chegou de trás e o que ela **recebeu na ida**. Com matrizes, é igual:

```py
import numpy as np

def ida_e_volta(x, y, w1, w2):
    z = x * w1
    h = max(0.0, z)
    p = h * w2  # ida
    perda = (p - y) ** 2
    dp = 2 * (p - y)  # volta
    dw2, dh = dp * h, dp * w2
    dw1 = dh * (z > 0) * x
    return perda, dw1, dw2

w1, w2 = 3.0, 0.5
print("perda, dw1, dw2:", ida_e_volta(2.0, 10.0, w1, w2))
for passo in range(1, 6):
    perda, dw1, dw2 = ida_e_volta(2.0, 10.0, w1, w2)
    w1, w2 = w1 - 0.01 * dw1, w2 - 0.01 * dw2
    print(f"passo {passo}: perda {perda:7.3f} -> w1 {w1:.3f}, w2 {w2:.3f}")
```

```text
perda, dw1, dw2: (49.0, -14.0, -84.0)
passo 1: perda  49.000 -> w1 3.140, w2 1.340
passo 2: perda   2.512 -> w1 3.225, w2 1.539
passo 3: perda   0.005 -> w1 3.229, w2 1.549
passo 4: perda   0.000 -> w1 3.229, w2 1.548
passo 5: perda   0.000 -> w1 3.229, w2 1.548
```

O sinal negativo dizia “aumente os dois pesos”. Eles aumentaram, e a perda despencou. O `w2` levou o ajuste maior porque a parte dele no erro era maior.

Uma volta só entrega o gradiente de **todos** os pesos. É por isso que dá para treinar redes com milhões deles. No PyTorch, quem faz essa volta é o [autograd](/conceitos/autograd-no-pytorch).

## Por onde começar: Xavier e He

Os pesos precisam de um valor inicial. Zero não serve: todos os neurônios da camada receberiam o mesmo recado e ficariam **iguais para sempre**. Usamos números sorteados. De que tamanho? Veja um sinal atravessar 20 camadas com ReLU:

```py
rng = np.random.default_rng(0)

def atravessar(escala, n=256, camadas=20):
    x = rng.normal(size=(64, n))
    for _ in range(camadas):
        x = np.maximum(0, x @ rng.normal(scale=escala, size=(n, n)))
    return x.std()

n = 256
for nome, escala in [
    ("pequeno demais (0,01)", 0.01),
    ("grande demais (0,5)", 0.5),
    ("Xavier  raiz(2/(n+n))", np.sqrt(2 / (n + n))),
    ("He      raiz(2/n)", np.sqrt(2 / n)),
]:
    print(f"{nome:<23} -> sinal no fim: {atravessar(escala):.2e}")
```

```text
pequeno demais (0,01)   -> sinal no fim: 8.16e-20
grande demais (0,5)     -> sinal no fim: 5.60e+14
Xavier  raiz(2/(n+n))   -> sinal no fim: 6.29e-04
He      raiz(2/n)       -> sinal no fim: 8.85e-01
```

Com pesos pequenos, o sinal **some**. Com grandes, **explode**. As duas receitas escolhem o tamanho pela quantidade de fios:

- **Xavier** (ou Glorot): variância 2 ÷ (entradas + saídas). Pensada para ativações como a tanh, que perto do zero deixam tudo passar.
- **He** (ou Kaiming): variância 2 ÷ entradas. A ReLU apaga cerca de metade dos valores, e o 2 compensa essa perda.

Na saída acima, o Xavier com ReLU deixou o sinal minguar em 20 camadas, e o He o manteve perto do tamanho original. Cada receita combina com a sua ativação.

> [!sim] Confira o gradiente quando escrever a volta à mão
>
> Mexa um pouquinho em um peso, veja quanto a perda muda e compare com a sua conta. É a [conferência por diferenças finitas](/conceitos/pratica-conferir-o-gradiente).

> [!atencao] Backpropagation não atualiza nada
>
> Ele só **calcula** os gradientes. Quem anda com os pesos é o otimizador, como a [descida do gradiente](/conceitos/descida-do-gradiente) ou o Adam. São duas etapas separadas, e no PyTorch viram duas linhas: `backward()` e `step()`.
