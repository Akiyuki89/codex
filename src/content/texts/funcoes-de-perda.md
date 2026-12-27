> [!definicao]
>
> A **função de perda** diz **quanto custa** cada erro. O modelo não sabe o que você quer. Ele sabe a **tabela de multas** e faz de tudo para pagar o mínimo.

> [!analogia] A tabela de multas da biblioteca
>
> Se a multa é de **1 real por dia**, atrasar dez dias custa dez. Se ela **dobra** a cada dia, ninguém atrasa dez. E, se perder um livro custa caro, mas devolver antes não dá desconto, as pessoas devolvem na véspera. Os leitores são os mesmos. A **multa** molda o comportamento.

```animacao
multa-da-biblioteca-ml
```

## MSE, MAE e Huber

Para prever números, chame de **resíduo** a diferença entre o real e o palpite.

- **MSE** (*erro quadrático médio*): resíduo ao quadrado. Errar por 10 custa 100 vezes mais que errar por 1.
- **MAE** (*erro absoluto médio*): resíduo sem o sinal. Errar por 10 custa 10 vezes mais.
- **Huber**: ao quadrado para erros pequenos e em linha reta para os grandes. Você escolhe onde muda, no parâmetro δ (delta).

```py
import numpy as np

def huber(r, delta=1.0):
    return np.where(np.abs(r) <= delta, 0.5 * r**2, delta * (np.abs(r) - 0.5 * delta))

print("resíduo   quadrado   absoluto   huber")
for r in (0.5, 1, 3, 10):
    print(f"{r:>7}{r**2:>11.2f}{abs(r):>11.2f}{float(huber(r)):>8.2f}")
```

```text
resíduo   quadrado   absoluto   huber
    0.5       0.25       0.50    0.12
      1       1.00       1.00    0.50
      3       9.00       3.00    2.50
     10     100.00      10.00    9.50
```

O que isso muda na prática? Peça ao modelo mais simples do mundo, que dá **sempre a mesma resposta**, o melhor número para estas esperas:

```py
esperas = np.array([10, 11, 12, 12, 13, 14, 200.0])     # uma absurda
opcoes = np.linspace(0, 200, 20_001)
r = esperas[:, None] - opcoes                            # todos os resíduos possíveis
for nome, perda in (("MSE", r**2), ("MAE", np.abs(r)), ("Huber", huber(r))):
    print(f"{nome:<6} melhor resposta única: {opcoes[perda.mean(axis=0).argmin()]:.1f}")
print("média:", esperas.mean().round(1), "| mediana:", np.median(esperas))
```

```text
MSE    melhor resposta única: 38.9
MAE    melhor resposta única: 12.0
Huber  melhor resposta única: 12.3
média: 38.9 | mediana: 12.0
```

O MSE leva à **média**, e o MAE, à **mediana**. Um valor absurdo arrastou o primeiro e nem encostou no segundo.

| Use | Quando |
| --- | --- |
| MSE | Erros grandes são mesmo muito piores, e os dados são limpos |
| MAE | O caso típico importa, e há valores absurdos |
| Huber | Um meio-termo que também é suave perto do zero |

## Log loss binária e multiclasse

Para classificar, o modelo dá uma **probabilidade**. A **log loss** cobra conforme a chance que ele deu ao que **aconteceu**:

```text
perda = −log(chance dada à resposta certa)
```

```py
for p in (0.99, 0.8, 0.5, 0.2, 0.01):
    print(f"deu {p:.2f} para o que aconteceu: perda {-np.log(p):.2f}")
```

```text
deu 0.99 para o que aconteceu: perda 0.01
deu 0.80 para o que aconteceu: perda 0.22
deu 0.50 para o que aconteceu: perda 0.69
deu 0.20 para o que aconteceu: perda 1.61
deu 0.01 para o que aconteceu: perda 4.61
```

Quem disse 0,99 e acertou quase não paga. Quem deu 0,01 ao que aconteceu paga caro. É a [entropia cruzada](/conceitos/entropia-e-divergencia-kl) de cada exemplo.

Com duas classes, escreve-se numa linha só, com y valendo 1 ou 0:

```text
−( y × log(p) + (1 − y) × log(1 − p) )
```

Com várias classes, a conta é a mesma: pegue a chance da classe certa e ignore as outras, que já pagaram ao dividir o total de 1.

```py
from sklearn.metrics import log_loss

classes = ["cobrança", "defeito", "dúvida"]               # em ordem alfabética
palpites = [[0.1, 0.2, 0.7], [0.1, 0.8, 0.1], [0.3, 0.4, 0.3]]
certas = ["dúvida", "defeito", "cobrança"]
print("à mão:       ", round(-np.mean(np.log([0.7, 0.8, 0.3])), 4))
print("scikit-learn:", round(log_loss(certas, palpites, labels=classes), 4))
```

```text
à mão:        0.5946
scikit-learn: 0.5946
```

Por que não usar direto a porcentagem de acerto? Porque ela anda em **degraus**. Mexer um pouquinho num peso quase nunca muda um acerto, então a [derivada](/conceitos/funcoes-e-derivadas-para-ml) é zero, e o treino fica sem direção.

## Perda quantílica e assimetria de custos

Quantos atendentes escalar amanhã? Se faltar gente, o cliente espera. Se sobrar, alguém fica parado. **Faltar custa mais.** O MSE cobra igual pelos dois lados e não sabe disso.

A **perda quantílica** (*pinball loss*) cobra `q` por unidade que **faltou** e `1 − q` por unidade que **sobrou**:

```py
def quantilica(real, palpite, q):
    r = real - palpite
    return np.where(r > 0, q * r, (q - 1) * r)

rng = np.random.default_rng(0)
chamados = rng.poisson(100, 5000)
opcoes = np.arange(60, 150)
for q in (0.5, 0.8, 0.95):
    custos = [quantilica(chamados, o, q).mean() for o in opcoes]
    melhor = opcoes[int(np.argmin(custos))]
    print(f"q={q}: prepare-se para {melhor} | dias com falta: {(chamados > melhor).mean():.0%}")
```

```text
q=0.5: prepare-se para 100 | dias com falta: 48%
q=0.8: prepare-se para 109 | dias com falta: 18%
q=0.95: prepare-se para 117 | dias com falta: 4%
```

O resultado é o próprio **quantil**. Com q = 0,95, falta em perto de 5% dos dias. Para achar o seu q, use os preços: se faltar custa 4 e sobrar custa 1, então q = 4 ÷ (4 + 1) = 0,8.

> [!sim] Separe a perda da métrica
>
> A perda treina: precisa ser suave. A métrica informa gente: precisa ser clara. Treinar com log loss e relatar “achamos 80 de cada 100 urgências” é normal.

> [!atencao] Veja quem está pagando a conta
>
> Uma perda média baixa pode esconder um grupo inteiro mal atendido. Se 95% dos exemplos são de clientes grandes, o modelo aprende a agradá-los. Calcule a perda por grupo antes de comemorar a média.
