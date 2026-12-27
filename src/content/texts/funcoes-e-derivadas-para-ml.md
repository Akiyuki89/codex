> [!definicao]
>
> Uma **função** é uma máquina: entra um número, sai outro. A **derivada** responde a uma pergunta sobre ela: “se eu mexer **um pouquinho** na entrada, **quanto** muda a saída?”. Treinar um modelo é fazer essa pergunta milhões de vezes.

> [!analogia] A ladeira de bicicleta
>
> Você pedala no escuro. Não vê o morro inteiro, mas sente nas pernas: aqui **sobe** muito, ali é quase **plano**, agora **desce**. A derivada é o que as pernas sentem **neste ponto**. Ela não diz onde fica o fundo do vale. Diz para que lado ele está.

```animacao
ladeira-de-bicicleta-ml
```

## Exponencial e logaritmo

A **exponencial** cresce **multiplicando**. Uma fofoca que dobra a cada hora: 1, 2, 4, 8, 16. Em ML, a base costuma ser o número *e*, perto de 2,718, e escreve-se `exp(x)`.

O **logaritmo** pergunta o contrário: “quantas vezes multipliquei?”. De 1 a 1000, em base 10, são 3 passos.

```py
import numpy as np

print("exp:", np.exp([0, 1, 2, 3]).round(1))
print("log:", np.log([1, 10, 100, 1000]).round(1))
print(
    "log do produto:",
    round(np.log(0.5 * 0.2), 4),
    "| soma dos logs:",
    round(np.log(0.5) + np.log(0.2), 4),
)
print("mil chances de 0,5 multiplicadas:", 0.5**1000, "| 5 mil:", 0.5**5000)
print("a mesma conta em log:", round(5000 * np.log(0.5), 1))
```

```text
exp: [ 1.   2.7  7.4 20.1]
log: [0.  2.3 4.6 6.9]
log do produto: -2.3026 | soma dos logs: -2.3026
mil chances de 0,5 multiplicadas: 9.332636185032189e-302 | 5 mil: 0.0
a mesma conta em log: -3465.7
```

O logaritmo é querido em ML por dois motivos:

- **Troca produto por soma.** Multiplicar cinco mil probabilidades dá um número tão pequeno que o computador arredonda para zero. A soma dos logs é um número comum.
- **Aproxima o que é enorme.** Entre 10 e 100 e entre 1.000 e 10.000, a distância é a mesma. Bom para salários e acessos.

O log de zero não existe: tende a menos infinito. O log de número negativo também não existe.

## Sigmoide, tanh e ReLU

Uma soma de atributos × pesos pode dar qualquer número. Estas três funções a transformam em algo útil:

| Função | Conta | Sai | Onde aparece |
| --- | --- | --- | --- |
| **Sigmoide** | 1 ÷ (1 + exp(−x)) | Entre 0 e 1 | Probabilidade de sim ou não |
| **Tanh** | Parente da sigmoide, centrada no zero | Entre −1 e 1 | Redes recorrentes |
| **ReLU** | O maior entre 0 e x | De 0 para cima | Camadas de redes neurais |

```py
x = np.array([-10, -1, 0, 1, 10])
print("sigmoide:", (1 / (1 + np.exp(-x))).round(3))
print("tanh:    ", np.tanh(x).round(3))
print("relu:    ", np.maximum(0, x))
```

```text
sigmoide: [0.    0.269 0.5   0.731 1.   ]
tanh:     [-1.    -0.762  0.     0.762  1.   ]
relu:     [ 0  0  0  1 10]
```

Elas têm outro papel: **dobrar** a reta. Sem uma dobra entre as camadas, uma rede inteira equivale a [uma matriz só](/conceitos/transformacoes-lineares-para-ml).

## Limites, continuidade e derivadas

**Limite** é o valor de que a função **se aproxima**, mesmo sem chegar. A sigmoide chega cada vez mais perto de 1 e nunca toca.

**Contínua** é a função que se desenha sem tirar o lápis do papel. Uma regra “se x > 5, responda 1; senão, 0” dá um **salto**: não é contínua. Para o treino, saltos são ruins, porque um empurrãozinho não muda nada, até mudar tudo de repente.

A **derivada** é a inclinação num ponto. Vamos medir a de x² em x = 3: ande um pouco e veja quanto a saída mudou.

```text
derivada ≈ (f(x + h) − f(x)) ÷ h        h é o passinho
```

```py
f = lambda x: x ** 2
for h in (1, 0.1, 0.01, 0.0001):
    print(f"passo {h}: inclinação {(f(3 + h) - f(3)) / h:.4f}")
```

```text
passo 1: inclinação 7.0000
passo 0.1: inclinação 6.1000
passo 0.01: inclinação 6.0100
passo 0.0001: inclinação 6.0001
```

Conforme o passo encolhe, a resposta se aproxima de **6**. Esse valor de chegada é o limite, e ele é a derivada. A regra pronta é: a derivada de x² é **2x**.

| Função | Derivada | Em palavras |
| --- | --- | --- |
| x² | 2x | Quanto mais longe do zero, mais íngreme |
| exp(x) | exp(x) | A inclinação é o próprio valor |
| log(x) | 1 ÷ x | Sobe cada vez mais devagar |
| sigmoide σ | σ × (1 − σ) | Íngreme no meio, plana nas pontas |
| ReLU | 0 ou 1 | Desligada ou ligada |

Como isso treina um modelo? Se x² é o erro, em x = 3 a derivada é +6: aumentar x aumenta o erro. Então, **ande para o outro lado**. Em x = 0, a derivada é zero: chegou ao fundo.

> [!sim] Leia o sinal primeiro, o tamanho depois
>
> O sinal diz a direção. O tamanho diz se a ladeira é forte ou suave.

> [!atencao] O bico da ReLU
>
> Em x = 0, a ReLU tem um bico: à esquerda, a inclinação é 0, e à direita, 1. Nesse ponto exato, a derivada não existe. As bibliotecas escolhem um valor, em geral 0, e a vida segue. Matematicamente incomoda, e na prática quase nunca se cai exatamente ali.
