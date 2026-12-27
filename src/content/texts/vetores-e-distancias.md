> [!definicao]
>
> Um **vetor** é uma **lista ordenada de números**. Em ML, cada exemplo vira um: um cliente com 3 usuários e 4 chamados é `(3, 4)`. Com isso, “são parecidos?” vira uma pergunta de **distância**.

> [!analogia] O táxi e o drone
>
> Você está numa esquina e quer entregar um pacote a 3 quadras para o lado e 4 para a frente. O **táxi** segue as ruas: 3 + 4 = **7** quadras. O **drone** corta em linha reta: **5**. Os dois mediram certo. Só que “distância” quer dizer uma coisa para quem anda e outra para quem voa.

```animacao
taxi-e-drone-ml
```

## Escalares, vetores, matrizes e tensores

São quatro nomes para “quantas direções tem a grade de números”:

| Nome | O que é | Exemplo |
| --- | --- | --- |
| **Escalar** | Um número só | A nota 7 |
| **Vetor** | Uma fila | Um cliente: `(3, 4)` |
| **Matriz** | Uma tabela | Mil clientes, uma linha para cada |
| **Tensor** | Uma grade com qualquer número de eixos | 32 fotos: foto, altura, largura, cor |

Em ML, chama-se tudo de **tensor**, e os outros três são casos particulares.

O vetor tem duas leituras, e as duas ajudam. Ele é um **ponto** num mapa, “3 para lá e 4 para cima”. E é uma **seta** que sai do zero e chega nesse ponto.

## Normas L1 e L2

**Norma** é o **tamanho** da seta.

```text
L1 (táxi):   ‖v‖₁ = |3| + |4| = 7
L2 (drone):  ‖v‖₂ = √(3² + 4²) = √25 = 5
```

As barras em `|3|` querem dizer “sem o sinal”. A L2 é o teorema de Pitágoras. A conta é a mesma com 2 números ou com 2 mil.

A diferença aparece quando há um número grande:

```py
import numpy as np

varios = np.array([1, 1, 1, 1])
um_so = np.array([4, 0, 0, 0])
for nome, v in (("espalhado", varios), ("concentrado", um_so)):
    print(f"{nome:<12} L1 = {np.abs(v).sum()}   L2 = {np.sqrt((v ** 2).sum()):.0f}")
```

```text
espalhado    L1 = 4   L2 = 2
concentrado  L1 = 4   L2 = 4
```

Para a L1, os dois têm o mesmo tamanho. Para a L2, o concentrado é maior, porque elevar ao quadrado **pesa mais os valores grandes**. Essa diferença volta na [regularização](/conceitos/regularizacao-ridge-e-lasso) e nas [funções de perda](/conceitos/funcoes-de-perda).

## Distância, ângulo e produto interno

A **distância** entre dois pontos é a norma da **diferença** entre eles.

```py
ana = np.array([3, 4])        # usuários, chamados
bia = np.array([6, 8])
caio = np.array([4, 3])

for nome, outro in (("bia", bia), ("caio", caio)):
    dif = outro - ana
    print(nome, "| L1:", np.abs(dif).sum(), "| L2:", np.linalg.norm(dif).round(2))
```

```text
bia | L1: 7 | L2: 5.0
caio | L1: 2 | L2: 1.41
```

Pela distância, o Caio está mais perto da Ana. Mas repare na **proporção**: a Bia é a Ana em dobro, sempre com 4 chamados a cada 3 usuários. Para medir isso, usamos o **ângulo**.

O caminho passa pelo **produto interno** (*dot product*): multiplique posição por posição e some.

```text
ana · bia  = 3×6 + 4×8 = 50
ana · caio = 3×4 + 4×3 = 24
```

Ele mistura duas coisas: o **tamanho** das setas e o quanto elas **apontam juntas**. Divida pelos dois tamanhos, e sobra só a direção, o cosseno do ângulo:

```text
cos(ângulo) = (a · b) ÷ (‖a‖ × ‖b‖)
```

```py
def cosseno(a, b):
    return a @ b / (np.linalg.norm(a) * np.linalg.norm(b))

print("ana e bia: ", round(cosseno(ana, bia), 3))
print("ana e caio:", round(cosseno(ana, caio), 3))
print("ângulo reto:", cosseno(np.array([1, 0]), np.array([0, 1])))
```

```text
ana e bia:  1.0
ana e caio: 0.96
ângulo reto: 0.0
```

| Produto interno | As setas |
| --- | --- |
| Positivo | Apontam mais ou menos para o mesmo lado |
| Zero | Formam ângulo reto |
| Negativo | Apontam para lados opostos |

O produto interno é a conta mais repetida do ML. A soma “atributo × peso” de um modelo é ele. Uma rede neural faz bilhões por segundo.

| Pergunta | Use |
| --- | --- |
| Quem tem valores próximos? | Distância L2 |
| Quem tem o mesmo perfil, em qualquer tamanho? | Cosseno |
| Um valor absurdo não pode dominar? | Distância L1 |

> [!nao] Medir distância com unidades misturadas
>
> Entre um cliente com faturamento de 50.000 e outro de 50.100, a diferença é 100. Entre 1 e 9 chamados, é 8. A distância só enxerga o faturamento. Antes de medir, [ponha tudo na mesma escala](/conceitos/preparar-numeros-para-ml).

> [!atencao] Em muitas dimensões, tudo fica longe
>
> Com centenas de atributos sorteados, a distância até o vizinho mais próximo e até o mais distante fica quase igual, e “perto” perde o sentido. O nome é *maldição da dimensionalidade*. Dados reais sofrem menos, porque os atributos andam juntos, mas é um bom motivo para não acumular colunas inúteis.
