> [!definicao]
>
> **Estimar** é achar o valor de um parâmetro a partir dos dados. A **máxima verossimilhança** escolhe o valor que torna o que você **observou** o mais provável possível. Quase toda função de perda nasce daqui.

> [!analogia] O detetive e as pegadas
>
> Na lama há pegadas grandes, fundas, com 3 metros entre uma e outra. O detetive tem três suspeitos: uma criança, um adulto e um cavalo. Ele não pergunta “quem é mais comum na cidade?”. Pergunta: “**se** fosse este, eu veria **estas** pegadas?”. Depois, pode juntar o que já sabia: por aqui, não há cavalos.

```animacao
detetive-e-pegadas-ml
```

## Verossimilhança e log-verossimilhança

De 10 clientes que testaram o produto, 7 ficaram. Qual é a chance `p` de um cliente ficar?

- **Probabilidade**: o `p` está fixo, e perguntamos sobre os **dados**. “Se p = 0,5, qual a chance de 7 em 10?”
- **Verossimilhança** (*likelihood*): os dados estão fixos, e perguntamos sobre o **p**. “Qual p explica melhor estes 7 em 10?”

Para casos independentes, multiplica-se a chance de cada um: p para os que ficaram, (1 − p) para os que saíram.

```py
import numpy as np

ficaram, sairam = 7, 3
for p in (0.3, 0.5, 0.7, 0.9):
    v = p**ficaram * (1 - p)**sairam
    print(f"p={p}: verossimilhança {v:.6f} | log {np.log(v):.2f}")
```

```text
p=0.3: verossimilhança 0.000075 | log -9.50
p=0.5: verossimilhança 0.000977 | log -6.93
p=0.7: verossimilhança 0.002224 | log -6.11
p=0.9: verossimilhança 0.000478 | log -7.65
```

O 0,7 explica melhor. Repare como os números são minúsculos, e só com 10 casos. Com milhares, o computador arredonda para zero. Por isso, usa-se o **log**: o produto vira [soma](/conceitos/funcoes-e-derivadas-para-ml), e o melhor p continua o mesmo.

```text
log-verossimilhança = 7 × log(p) + 3 × log(1 − p)
```

A verossimilhança **não** é uma probabilidade do p: somando para todos os valores, não dá 1. Ela serve para **comparar**.

## Máxima verossimilhança e MAP

**Máxima verossimilhança** (MLE) fica com o p de maior nota:

```py
p = np.linspace(0.001, 0.999, 999)
log_v = ficaram * np.log(p) + sairam * np.log(1 - p)
print("melhor p:", p[np.argmax(log_v)].round(3), "| proporção simples:", ficaram / 10)
```

```text
melhor p: 0.7 | proporção simples: 0.7
```

Deu a proporção, como o bom senso diria. Agora, um caso que incomoda: 2 clientes, e os 2 ficaram. A máxima verossimilhança responde **p = 1**, “ninguém nunca sairá”. Com dois casos, é ousado.

O **MAP** (*máximo a posteriori*) junta um palpite inicial, a **prior**:

```text
nota do MAP = log-verossimilhança + log(prior)
```

Suponha que, em produtos parecidos, a permanência fique em torno de 0,6. Uma prior equivalente a ter visto **antes** 6 que ficaram e 4 que saíram:

```py
def map_(ficaram, sairam, a=6, b=4):
    return (ficaram + a) / (ficaram + sairam + a + b)

for f, s in ((2, 0), (20, 0), (700, 300)):
    print(f"{f} de {f + s}: máxima verossimilhança {f / (f + s):.2f} | MAP {map_(f, s):.2f}")
```

```text
2 de 2: máxima verossimilhança 1.00 | MAP 0.67
20 de 20: máxima verossimilhança 1.00 | MAP 0.87
700 de 1000: máxima verossimilhança 0.70 | MAP 0.70
```

Com poucos dados, a prior segura o exagero. Com mil, ela quase não pesa, e quem manda são os dados.

## Prior e regularização

E um modelo com pesos? Suponha que o erro de cada palpite siga a [normal](/conceitos/distribuicoes-de-probabilidade). A densidade da normal tem um `exp(−erro²)` dentro. O log desfaz o `exp`, e sobra o erro ao quadrado:

```text
maximizar a log-verossimilhança   =   minimizar a soma dos erros²
```

Ou seja, o **erro quadrático** não foi escolhido por ser bonito. Ele é o que sai quando se supõe barulho normal. Cada suposição gera a sua perda:

| Se você supõe que… | A perda que sai é |
| --- | --- |
| O barulho é normal | Erro ao quadrado |
| O barulho tem caudas mais pesadas (Laplace) | Erro absoluto |
| A resposta é sim ou não (Bernoulli) | Log loss |
| A resposta é uma contagem (Poisson) | Perda de Poisson |

E a prior? Se você acredita, antes dos dados, que os **pesos são pequenos**, em volta de zero e com forma normal, o MAP soma um termo com os pesos ao quadrado. Isso é a **regularização L2**, também chamada de [ridge](/conceitos/regularizacao-ridge-e-lasso):

```py
rng = np.random.default_rng(2)
X = rng.normal(size=(12, 8))  # poucos casos, muitos atributos
verdade = np.array([1.0, -1.0, 0.5, 0, 0, 0, 0, 0])
y = X @ verdade + rng.normal(0, 1, 12)

mle = np.linalg.lstsq(X, y)[0]
map_l2 = np.linalg.solve(X.T @ X + 3.0 * np.eye(8), X.T @ y)  # 3 = força da prior
for nome, w in (("sem prior", mle), ("com prior", map_l2)):
    print(
        f"{nome}: tamanho dos pesos {np.linalg.norm(w):.2f} | distância da verdade {np.linalg.norm(w - verdade):.2f}"
    )
```

```text
sem prior: tamanho dos pesos 2.38 | distância da verdade 1.45
com prior: tamanho dos pesos 1.11 | distância da verdade 0.66
```

Uma prior mais apertada é uma regularização mais forte. São dois nomes para a mesma escolha.

> [!sim] Diga a suposição em voz alta
>
> Ao escolher uma perda, você escolheu uma história para o erro. “Erros grandes são quase impossíveis” é o que o erro quadrático supõe. Combina com os seus dados?

> [!atencao] Explicar melhor não é ser verdade
>
> A verossimilhança compara os suspeitos que **você** listou. Se o culpado não está na lista, ela aponta o menos ruim com toda a segurança. Confira se o vencedor explica bem os dados, e não só melhor que os outros.
