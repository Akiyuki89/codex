> [!definicao]
>
> Um **neurônio artificial** faz três coisas: **multiplica** cada entrada por um peso, **soma** tudo com um valor fixo e passa o resultado por uma **função de ativação**, que decide o que sai. O **perceptron**, dos anos 1950, é a versão que responde só 0 ou 1.

> [!analogia] Vai ter churrasco?
>
> Você decide somando pontos. Fez sol: **+3**. Os amigos confirmaram: **+2**. Está chovendo: **−5**. E a preguiça de limpar a grelha já começa em **−4**, faça o tempo que fizer. Somou e passou de zero? Tem churrasco. Os pontos são os **pesos**, e a preguiça é o **bias**.

```animacao
vai-ter-churrasco-ml
```

## Combinação linear e bias

**Combinação linear** é o nome da soma de pontos: cada entrada vezes o seu peso.

```text
z = 3 × sol + 2 × amigos − 5 × chuva − 4
    └────── combinação linear ─────┘   └ bias
```

```py
import numpy as np

w = np.array([3.0, 2.0, -5.0])          # pesos: sol, amigos, chuva
b = -4.0                                # bias: a preguiça
dias = np.array([[1, 1, 0],             # sol e amigos
                 [1, 0, 0],             # só sol
                 [1, 1, 1]])            # sol, amigos e chuva
z = dias @ w + b
print("pontos:   ", z)
print("churrasco:", (z > 0).astype(int))
```

```text
pontos:    [ 1. -1. -4.]
churrasco: [1 0 0]
```

O **bias** (viés) muda o ponto de corte. Com bias −2, só o sol já bastaria. Sem bias, a conta com todas as entradas em zero daria sempre zero, e o neurônio perderia a chance de ter uma opinião de partida.

O sinal do peso diz a direção: positivo empurra para o sim, negativo para o não. É a mesma conta da [regressão linear](/conceitos/regressao-linear).

## Função de ativação

A soma pode dar qualquer número. A **função de ativação** transforma essa soma na saída do neurônio.

| Ativação | O que sai | Uso |
| --- | --- | --- |
| **Degrau** | 0 ou 1, sem meio-termo | O perceptron original |
| **Sigmoide** | De 0 a 1, como uma chance | [Regressão logística](/conceitos/regressao-logistica) e saída de sim ou não |
| **ReLU** | Zero para negativos, o próprio valor para positivos | Camadas do meio das redes |

```py
print("degrau:  ", (z > 0).astype(float))
print("sigmoide:", (1 / (1 + np.exp(-z))).round(3))
print("relu:    ", np.maximum(0, z))
```

```text
degrau:   [1. 0. 0.]
sigmoide: [0.731 0.269 0.018]
relu:     [1. 0. 0.]
```

O degrau tem um defeito para o treino: ele é plano. Mexer um pouquinho no peso não muda nada na saída, e a [derivada](/conceitos/funcoes-e-derivadas-para-ml) é zero. Por isso as redes de hoje usam ativações com inclinação.

## O perceptron aprende com o erro

A regra de aprendizado cabe em uma frase: **acertou, não mexe; errou, empurra os pesos na direção certa**. Vamos ensinar o “E”: responder 1 só quando as duas entradas são 1.

```py perceptron.py
X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]])

def treinar(y, voltas=20):
    w, b = np.zeros(2), 0.0
    for volta in range(1, voltas + 1):
        erros = 0
        for xi, certo in zip(X, y):
            falta = certo - int(xi @ w + b > 0)      # 0 acertou, +1 ou -1 errou
            w, b, erros = w + falta * xi, b + falta, erros + abs(falta)
        if erros == 0:
            break
    print(f"volta {volta}: erros {erros} | pesos {w} | bias {b}")
    return (X @ w + b > 0).astype(int)

print("E:  ", treinar(np.array([0, 0, 0, 1])))
```

```text
volta 6: erros 0 | pesos [2. 1.] | bias -2.0
E:   [0 0 0 1]
```

Na sexta volta, o neurônio parou de errar. Ninguém escreveu os pesos: eles saíram dos exemplos.

## O limite: uma linha só

Agora o **XOR** (“ou um, ou outro, mas não os dois”):

```py perceptron.py
print("XOR:", treinar(np.array([0, 1, 1, 0])))
```

```text
volta 20: erros 4 | pesos [-1.  0.] | bias 1.0
XOR: [1 1 0 0]
```

Vinte voltas e ele ainda erra os quatro casos na última. Mais voltas não ajudam. Desenhe os quatro casos e veja o porquê:

```text
 entrada 2
  1 │ SIM      não
    │
  0 │ não      SIM
    └──────────────── entrada 1
       0        1
```

Um neurônio separa o papel com **uma linha reta**: de um lado sim, do outro não. Tente traçar a linha que deixa os dois SIM juntos. Ela não existe. Quando a linha existe, dizemos que os dados são **linearmente separáveis**.

A saída é usar **mais de um** neurônio, em camadas: cada um traça a sua linha, e o seguinte combina as respostas. É o que faz a [rede densa](/conceitos/rede-neural-densa), e a [prática do XOR](/conceitos/pratica-xor-em-numpy) mostra a conta inteira.

> [!nao] Insistir no treino quando falta capacidade
>
> Se a perda para de cair muito cedo, até nos dados de treino, mais voltas não resolvem. O modelo pode ser incapaz de desenhar aquela fronteira. Dê a ele outra camada ou um atributo novo.

> [!atencao] O nome engana
>
> “Neurônio” vem de uma inspiração antiga no cérebro. O que roda no computador é uma soma ponderada com uma dobra no fim. Pensar em **soma de pontos** ajuda mais do que pensar em cérebro.
