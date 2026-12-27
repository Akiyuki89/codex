> [!definicao]
>
> **Autodiferenciação** (*autodiff*) é o computador calcular derivadas **exatas** a partir do seu código. Ele **anota** cada conta que você faz e depois aplica a [regra da cadeia](/conceitos/gradiente-e-regra-da-cadeia) de trás para a frente.

> [!analogia] As migalhas de pão
>
> João e Maria entram na floresta deixando **migalhas**. Na hora de voltar, não precisam conhecer a floresta: basta seguir as marcas ao contrário. O autodiff faz isso. Na **ida**, faz a conta e deixa uma marca em cada passo. Na **volta**, segue as marcas e descobre quanto cada passo pesou no resultado. No conto, os passarinhos comem as migalhas. Aqui, elas ficam guardadas na memória até a volta acabar.

```animacao
migalhas-de-pao-ml
```

## Diferenças finitas centrais

O jeito direto de medir uma inclinação é dar um passinho e ver o que muda. Melhor ainda: um passo para **cada lado**.

```text
de um lado só:   (f(x + h) − f(x)) ÷ h
central:         (f(x + h) − f(x − h)) ÷ (2h)
```

```py
import numpy as np

f, x, h = np.exp, 1.0, 0.01
certo = np.exp(1.0)                  # a derivada de exp é ela mesma
um_lado = (f(x + h) - f(x)) / h
central = (f(x + h) - f(x - h)) / (2 * h)
print(f"certo {certo:.6f}")
print(f"um lado {um_lado:.6f}  erro {abs(um_lado - certo):.6f}")
print(f"central {central:.6f}  erro {abs(central - certo):.6f}")
```

```text
certo 2.718282
um lado 2.731919  erro 0.013637
central 2.718327  erro 0.000045
```

A central erra muito menos com o mesmo passo, porque os erros dos dois lados quase se cancelam.

Dá para treinar uma rede assim? Não. São **duas contas completas por parâmetro**. Com 1 milhão de parâmetros, seriam 2 milhões de contas para dar **um** passo. Diferenças finitas servem para **conferir**.

## Grafo computacional e modo reverso

Um **grafo computacional** é o desenho da conta: cada número é um ponto, e as setas dizem quem entrou em quem. O **modo reverso** anda por ele do fim para o começo.

Dá para escrever um em poucas linhas. Cada `Num` guarda o valor, de quem veio e quanto depende de cada um:

```py autodiff.py
class Num:
    def __init__(self, valor, pais=()):
        self.valor, self.pais, self.grad = valor, pais, 0.0

    def __add__(self, o):
        return Num(self.valor + o.valor, [(self, 1.0), (o, 1.0)])

    def __mul__(self, o):
        return Num(self.valor * o.valor, [(self, o.valor), (o, self.valor)])

    def volta(self):
        ordem, vistos = [], set()
        def visita(n):                    # quem vem antes entra antes
            if id(n) not in vistos:
                vistos.add(id(n))
                for pai, _ in n.pais:
                    visita(pai)
                ordem.append(n)
        visita(self)
        self.grad = 1.0
        for n in reversed(ordem):         # do fim para o começo
            for pai, inclinacao in n.pais:
                pai.grad += n.grad * inclinacao   # cadeia: multiplica e soma
```

O `__add__` e o `__mul__` ensinam o Python a usar `+` e `*` com `Num`. Vamos testar com o erro (a + 2b − 10)², em que já sabemos a resposta, `(−6, −12)`:

```py autodiff.py
a, b = Num(1.0), Num(3.0)
r = a + Num(2.0) * b + Num(-10.0)
erro = r * r
erro.volta()
print("erro:", erro.valor)
print("gradiente:", (a.grad, b.grad))
```

```text
erro: 9.0
gradiente: (-6.0, -12.0)
```

Exato, sem passinho e sem aproximação. E numa **única volta** saíram as inclinações de **todos** os parâmetros. Com um milhão deles, continuaria sendo uma volta. É por isso que redes enormes são treináveis.

O [autograd do PyTorch](/conceitos/autograd-no-pytorch) faz o mesmo com tensores e centenas de operações. O preço é a memória: a ida precisa guardar os valores intermediários até a volta passar.

## Saturação, overflow e log-sum-exp

A matemática está certa, e mesmo assim o treino quebra. Quase sempre é um destes três.

**Saturação.** Nas pontas, a sigmoide é plana. Derivada perto de zero, nada se move:

```py
s = lambda x: 1 / (1 + np.exp(-x))
for x in (0.0, 5.0, 20.0):
    print(f"x={x:>4}: sigmoide {s(x):.6f}  derivada {s(x) * (1 - s(x)):.1e}")
```

```text
x= 0.0: sigmoide 0.500000  derivada 2.5e-01
x= 5.0: sigmoide 0.993307  derivada 6.6e-03
x=20.0: sigmoide 1.000000  derivada 2.1e-09
```

**Overflow** é passar do maior número que o computador guarda. O `exp` chega lá depressa. O **softmax**, que transforma notas em probabilidades, usa `exp` em cada nota:

```py
def softmax_ingenuo(z):
    e = np.exp(z)
    return e / e.sum()

def softmax(z):
    e = np.exp(z - z.max())          # o maior vira exp(0) = 1
    return e / e.sum()

notas = np.array([1000.0, 999.0, 995.0])
with np.errstate(over="ignore", invalid="ignore"):
    print("ingênuo:", softmax_ingenuo(notas))
print("estável:", softmax(notas).round(3))
```

```text
ingênuo: [nan nan nan]
estável: [0.727 0.268 0.005]
```

Subtrair o maior não muda o resultado, porque o mesmo fator aparece em cima e embaixo da divisão. Só muda o tamanho dos números no meio do caminho.

O mesmo truque aplicado a `log(soma dos exp)` se chama **log-sum-exp**, e está pronto em `scipy.special.logsumexp`:

```py
from scipy.special import logsumexp
print("log-sum-exp:", logsumexp(notas).round(4))
```

```text
log-sum-exp: 1000.3182
```

> [!sim] Use a versão pronta
>
> Passe as notas cruas (*logits*) para a função de perda da biblioteca. Ela junta softmax e logaritmo com o truque dentro. Separar os dois passos é pedir um `log(0)`.

> [!atencao] Apareceu nan no treino?
>
> Ande para trás: o primeiro `nan` ou `inf` é o culpado, e os outros são contágio. Suspeite, nesta ordem, de passo grande demais, log de zero, divisão por zero e dado de entrada já estragado.
