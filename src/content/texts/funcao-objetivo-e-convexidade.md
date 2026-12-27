> [!definicao]
>
> **Otimizar** é procurar os parâmetros que deixam uma nota o menor possível. Essa nota é a **função objetivo**: em geral, o erro médio, com ou sem um custo extra. Cada escolha de parâmetros é um ponto num **relevo**, e a altura é a nota.

> [!analogia] A pista de skate
>
> Solte uma bolinha numa pista em forma de **tigela**: de qualquer lado, ela para no mesmo fundo. Agora, solte numa pista cheia de **buracos**: ela para no primeiro que encontrar, e pode haver um mais fundo ali do lado. E existe a **sela**, plana por um instante: parece fundo para quem olha de frente e é descida para quem olha de lado.

```animacao
pista-de-skate-ml
```

## Mínimo local e global

- **Mínimo global**: o ponto mais baixo de **todos**.
- **Mínimo local**: mais baixo que os **vizinhos**, e nada garante que seja o melhor.

```py
import numpy as np

f = lambda x: x**4 - 3 * x**2 + x          # tem dois buracos
inclinacao = lambda x: 4 * x**3 - 6 * x + 1

def descer(x, passos=200, taxa=0.02):
    for _ in range(passos):
        x = x - taxa * inclinacao(x)       # um passinho contra a subida
    return x

for inicio in (-2.0, 0.0, 0.5, 2.0):
    fim = descer(inicio)
    print(f"começou em {inicio:>4}: parou em {fim:.2f}, altura {f(fim):.2f}")
```

```text
começou em -2.0: parou em -1.30, altura -3.51
começou em  0.0: parou em -1.30, altura -3.51
começou em  0.5: parou em 1.13, altura -1.07
começou em  2.0: parou em 1.13, altura -1.07
```

Mesma função, mesmo método. O **ponto de partida** decidiu o resultado. Quem começou à direita ficou no buraco raso e não tem como saber que havia outro.

## Convexidade, curvatura e pontos de sela

Uma função é **convexa** quando tem forma de tigela: a linha reta entre dois pontos da curva nunca passa **por baixo** dela. Nesse caso, todo mínimo local é global. Desça, e você chega ao melhor valor.

| Convexa | Não convexa |
| --- | --- |
| Regressão linear com erro ao quadrado | Redes neurais |
| Regressão logística | K-means |
| SVM | Fatoração de matrizes |

**Curvatura** é o quanto a inclinação **muda**. Uma tigela funda e estreita tem curvatura alta, e um passo comum já atravessa para o outro lado. Um prato raso tem curvatura baixa e pede muitos passos. O problema aparece quando a mesma função é **estreita numa direção e rasa em outra**, como uma calha.

No **ponto de sela**, a inclinação é zero, e ali não é fundo:

```py
g = lambda x, y: x**2 - y**2               # sobe em x, desce em y
print("na sela, inclinação:", (2 * 0.0, -2 * 0.0))
print("andando em x:", round(g(0.1, 0), 2), "| andando em y:", round(g(0, 0.1), 2))

x, y = 1.0, 1e-6                            # quase em cima da linha da sela
for passo in range(1, 81):
    x, y = x - 0.1 * 2 * x, y + 0.1 * 2 * y
    if passo % 20 == 0:
        print(f"passo {passo}: x={x:.4f} y={y:.4f}")
```

```text
na sela, inclinação: (0.0, -0.0)
andando em x: 0.01 | andando em y: -0.01
passo 20: x=0.0115 y=0.0000
passo 40: x=0.0001 y=0.0015
passo 60: x=0.0000 y=0.0563
passo 80: x=0.0000 y=2.1602
```

Por dezenas de passos, parece que o treino empacou. Depois, ele escapa sozinho. Com muitos parâmetros, selas são bem mais comuns que mínimos ruins: para ser um fundo de verdade, o terreno precisa subir em **todas** as direções ao mesmo tempo.

## Restrições e penalidades

Às vezes, o menor erro não é o que você quer. Há duas formas de impor limites:

- **Restrição**: uma cerca. “Os pesos não podem ser negativos.” Quem passou volta para a borda.
- **Penalidade**: um pedágio. “Pode ter peso grande, e cada unidade custa.” Soma-se um termo à nota.

```text
objetivo = erro + λ × tamanho dos pesos       λ (lambda) é o preço do pedágio
```

Um exemplo com um peso só. O erro é (w − 5)², e o melhor valor sem pedágio é 5:

```py
w = np.linspace(-1, 6, 70_001)
for preco in (0, 1, 4, 100):
    print(f"preço {preco:>3}: melhor w = {w[np.argmin((w - 5)**2 + preco * w**2)]:.2f}")
print("com cerca em 3: melhor w =", w[w <= 3][np.argmin((w[w <= 3] - 5)**2)].round(2))
```

```text
preço   0: melhor w = 5.00
preço   1: melhor w = 2.50
preço   4: melhor w = 1.00
preço 100: melhor w = 0.05
com cerca em 3: melhor w = 3.0
```

Quanto mais caro o pedágio, mais o peso encolhe. Isso é a [regularização](/conceitos/regularizacao-ridge-e-lasso), que troca um pouco de erro no treino por um modelo mais comportado.

> [!sim] Confira o que está sendo minimizado
>
> O modelo entrega exatamente o que a função objetivo pede. Se ela não menciona o custo de perder um caso urgente, ele não vai se importar.

> [!atencao] O fundo do treino não é a meta
>
> O ponto mais baixo do relevo é o melhor para os dados **de treino**. Em dados novos, um ponto um pouco acima pode ir melhor. Por isso, em redes neurais, muita gente para de descer antes do fundo.
