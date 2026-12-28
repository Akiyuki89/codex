> [!definicao]
>
> **Inferir** é concluir algo sobre o todo a partir da amostra, **dizendo o tamanho da dúvida**. As duas ferramentas são o **intervalo de confiança** e o **teste de hipótese**.

> [!analogia] O júri
>
> O réu é **inocente até prova em contrário**. O júri olha as provas e pergunta: “se ele fosse inocente, isto seria tão estranho assim?”. Se for estranho demais, condena. Pode errar de dois jeitos: condenar um **inocente** ou soltar um **culpado**. E “não culpado” não quer dizer “provamos que é inocente”: quer dizer que **faltou prova**.

```animacao
juri-e-provas-ml
```

## Estimadores, viés e consistência

Um **estimador** é a **receita** que transforma a amostra num chute sobre a população. Duas qualidades importam:

- **Sem viés**: na média de muitas amostras, acerta o alvo.
- **Consistente**: com mais dados, chega cada vez mais perto.

Um exemplo clássico. Para estimar a variância, dividir por `n` dá um valor pequeno demais. Dividir por `n − 1` corrige:

```py
import numpy as np
rng = np.random.default_rng(3)

amostras = rng.normal(0, 10, (100_000, 5))       # variância verdadeira: 100
print("dividindo por n:    ", amostras.var(axis=1, ddof=0).mean().round(1))
print("dividindo por n - 1:", amostras.var(axis=1, ddof=1).mean().round(1))
```

```text
dividindo por n:     80.1
dividindo por n - 1: 100.1
```

Com 5 valores, faz diferença. Com 5 mil, some: o estimador “errado” tem viés e é consistente. O NumPy usa `ddof=0` por padrão, e o pandas usa `ddof=1`. Por isso, os dois discordam no desvio padrão.

## Intervalos de confiança e testes de hipótese

Dois jeitos de responder chamados, com 400 casos cada. No novo, 23% dos clientes voltam a reclamar. No antigo, 30%. Melhorou mesmo?

Um **intervalo de confiança de 95%** dá uma **faixa** para a diferença:

```py
n = 400
antigo, novo = 0.30, 0.23
dif = novo - antigo
ep = np.sqrt(antigo * (1 - antigo) / n + novo * (1 - novo) / n)     # erro padrão
print(f"diferença {dif:+.3f}, 95% entre {dif - 1.96 * ep:+.3f} e {dif + 1.96 * ep:+.3f}")
```

```text
diferença -0.070, 95% entre -0.131 e -0.009
```

O 1,96 é o “dois desvios” da normal. Os dados combinam com uma queda de 13 pontos e também com uma queda de quase nada.

O 95% fala do **método**: se você repetisse a coleta muitas vezes, 95% dos intervalos conteriam o valor certo. Não é “95% de chance de estar neste aqui”, embora muita gente leia assim.

Um **teste de hipótese** faz a pergunta do júri. A **hipótese nula** é “não há diferença”. O **valor-p** é a chance de ver uma diferença **deste tamanho ou maior** se a nula fosse verdade. Dá para calcular embaralhando os rótulos:

```py
voltou = np.r_[np.ones(120), np.zeros(280), np.ones(92), np.zeros(308)]
sorteadas = []
for _ in range(10_000):
    m = rng.permutation(voltou)                 # mistura os dois grupos
    sorteadas.append(m[n:].mean() - m[:n].mean())
print("valor-p:", np.mean(np.abs(sorteadas) >= abs(dif) - 1e-9))
```

```text
valor-p: 0.0294
```

O costume é chamar de “significativo” quando fica abaixo de 0,05. Esse corte é uma **convenção**. O valor 0,049 e o 0,051 dizem praticamente a mesma coisa.

## Erros I e II, potência e múltiplas comparações

| | Não há efeito | Há efeito |
| --- | --- | --- |
| **O teste disse “há”** | **Erro tipo I** (alarme falso) | Acerto |
| **O teste disse “não vi”** | Acerto | **Erro tipo II** (perdeu) |

A **potência** é a chance de **ver** um efeito que existe. Ela cresce com a amostra. Vamos simular a queda de 30% para 23%:

```py
def potencia(n, p1=0.30, p2=0.23, vezes=20_000):
    a, b = rng.binomial(n, p1, vezes) / n, rng.binomial(n, p2, vezes) / n
    ep = np.sqrt(a * (1 - a) / n + b * (1 - b) / n)
    return (np.abs(b - a) > 1.96 * ep).mean()

for n in (100, 400, 700, 1500):
    print(f"{n:>4} por grupo: vê o efeito em {potencia(n):.0%} das vezes")
```

```text
 100 por grupo: vê o efeito em 20% das vezes
 400 por grupo: vê o efeito em 62% das vezes
 700 por grupo: vê o efeito em 85% das vezes
1500 por grupo: vê o efeito em 99% das vezes
```

Com 100 por grupo, um teste “sem diferença” informa muito pouco: mesmo que o efeito exista, ele só seria visto em 1 a cada 5 tentativas. Calcule **antes** de coletar. Muita gente mira 80%.

**Múltiplas comparações.** Com corte de 5%, um teste em vinte dá positivo **por acaso**. Teste vinte ideias inúteis:

```py
print("chance de ao menos um falso achado em 20:", round(1 - 0.95 ** 20, 2))
print("com o corte dividido por 20:             ", round(1 - (1 - 0.05 / 20) ** 20, 2))
```

```text
chance de ao menos um falso achado em 20: 0.64
com o corte dividido por 20:              0.05
```

Dividir o corte pelo número de testes se chama **correção de Bonferroni**. É rígida e fácil de lembrar. O importante é **contar** quantas coisas você tentou e dizer.

> [!sim] Combine antes
>
> Escreva a pergunta, a métrica, o tamanho da amostra e o corte antes de olhar os dados.

> [!nao] Espiar todo dia e parar quando ficar bom
>
> Cada olhada é mais uma chance de achar um falso positivo. Fixe a data do fim.

> [!atencao] Significativo não quer dizer grande
>
> Com 10 milhões de casos, uma diferença de 0,01 ponto pode ter valor-p minúsculo e não valer o trabalho. Olhe o **intervalo** e pergunte: a ponta menos favorável dele ainda me faria mudar algo?
