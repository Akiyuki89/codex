> [!definicao]
>
> O **gradiente** é uma lista de inclinações, **uma para cada parâmetro**. A **regra da cadeia** diz como calcular cada uma quando a conta tem várias etapas. Juntos, são o motor do treino de qualquer rede neural.

> [!analogia] As engrenagens da bicicleta
>
> Uma volta no pedal gira a coroa. A coroa gira a catraca **3 vezes**. A catraca gira a roda junto, e cada volta da roda anda **2 metros**. Quanto anda uma volta do pedal? **3 × 2 = 6 metros**. Ninguém precisou estudar a bicicleta inteira: cada peça conhece só a sua vizinha, e os efeitos se **multiplicam**.

```animacao
engrenagens-da-bicicleta-ml
```

## Derivadas parciais

Um modelo tem muitos parâmetros. Pense numa mesa de som com vários botões. A **derivada parcial** pergunta: “se eu mexer **só neste** e deixar os outros parados, quanto muda?”.

Um exemplo com dois botões, `a` e `b`. O palpite é a + b × 2, a resposta certa é 10, e o erro é ao quadrado:

```text
E(a, b) = (a + 2b − 10)²          em a = 1, b = 3:   (1 + 6 − 10)² = 9
```

```py
E = lambda a, b: (a + 2 * b - 10) ** 2
h = 0.0001
print("erro agora:", E(1, 3))
print("mexendo só em a:", round((E(1 + h, 3) - E(1, 3)) / h, 2))
print("mexendo só em b:", round((E(1, 3 + h) - E(1, 3)) / h, 2))
```

```text
erro agora: 9
mexendo só em a: -6.0
mexendo só em b: -12.0
```

Os dois são negativos: **aumentar** qualquer um diminui o erro. O `b` tem o dobro do efeito, porque ele entra na conta multiplicado por 2.

## Gradiente e regra da cadeia

Junte as parciais numa lista e você tem o **gradiente**, escrito ∇E: aqui, `(−6, −12)`. Ele aponta para onde o erro mais **cresce**. Para diminuir o erro, ande no sentido **contrário**.

```py
a, b = 1.0, 3.0
for passo in range(4):
    print(f"a={a:.2f} b={b:.2f} erro={E(a, b):.4f}")
    r = a + 2 * b - 10               # quanto passou ou faltou
    da, db = 2 * r, 2 * r * 2        # as duas parciais
    a, b = a - 0.05 * da, b - 0.05 * db
```

```text
a=1.00 b=3.00 erro=9.0000
a=1.30 b=3.60 erro=2.2500
a=1.45 b=3.90 erro=0.5625
a=1.53 b=4.05 erro=0.1406
```

De onde saíram `2 * r` e `2 * r * 2`? Da **regra da cadeia**. Quebre a conta em peças:

```text
b  →  r = a + 2b − 10  →  E = r²

quanto r muda com b:   2
quanto E muda com r:   2r
quanto E muda com b:   2r × 2
```

Peças em sequência: **multiplique** as inclinações. E se o mesmo parâmetro age por dois caminhos? **Some** os efeitos. Se x aparece em `x × x`, cada x contribui com um x, e a soma dá 2x, a regra que você já conhecia.

Essa receita funciona com três peças ou com trezentas. Uma rede neural é uma fila longa de peças, e aplicar a cadeia de trás para a frente é o [backpropagation](/conceitos/backpropagation).

> [!nao] Multiplicar cegamente cadeias longas
>
> Cinquenta peças com inclinação 0,5 dão 0,5⁵⁰, praticamente zero, e o começo da rede para de aprender. Com inclinação 2, dá um número gigantesco. São o **gradiente que some** e o **gradiente que explode**.

## Jacobiana e Hessiana

Dois nomes difíceis para duas ideias curtas.

**Jacobiana**: e se há **várias saídas**? Faça uma tabela. Cada linha é uma saída, cada coluna é uma entrada, e cada casa diz “quanto esta saída muda com esta entrada”.

```py
import numpy as np

def f(v):                                   # 2 entradas, 3 saídas
    x, y = v
    return np.array([x + y, x * y, x ** 2])

v = np.array([2.0, 5.0])
colunas = [(f(v + d) - f(v)) / 1e-6 for d in np.eye(2) * 1e-6]
print(np.column_stack(colunas).round(3))
```

```text
[[1. 1.]
 [5. 2.]
 [4. 0.]]
```

A segunda linha é a de x × y: mexer em x muda 5 (o valor de y), e mexer em y muda 2 (o valor de x).

**Hessiana**: é a derivada **da derivada**. O gradiente diz se a ladeira sobe. A Hessiana diz se ela está ficando **mais** íngreme ou mais plana, para cada par de parâmetros. É a **curvatura**.

| | Pergunta | Tamanho com n parâmetros |
| --- | --- | --- |
| Gradiente | Para que lado sobe? | n |
| Jacobiana | E para cada saída? | saídas × n |
| Hessiana | A ladeira muda depressa? | n × n |

Por que quase ninguém calcula a Hessiana de uma rede? Olhe o tamanho. Com 1 milhão de parâmetros, seriam 1 **trilhão** de números. Os métodos do dia a dia usam só o gradiente e tentam adivinhar a curvatura pelo caminho, como faz o [Adam](/conceitos/descida-do-gradiente).

> [!atencao] O gradiente só vale ali
>
> Ele descreve a ladeira **onde você está**. Dê um passo grande, e a informação envelhece: a ladeira pode ter virado subida. Por isso, o treino dá passos curtos e pergunta de novo a cada um.
