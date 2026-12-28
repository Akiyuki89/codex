> [!definicao]
>
> Um **experimento A/B** divide as pessoas em dois grupos **por sorteio**. O grupo A fica como está (*controle*) e o grupo B recebe a novidade (*tratamento*). No fim, compara-se **uma medida combinada antes**. É o jeito mais confiável de saber se a sua mudança **causou** a melhora.

> [!analogia] Dois cartazes, uma moeda
>
> Você tem uma barraca de limonada e dois cartazes. Se puser o novo no sábado de sol e o velho na segunda de chuva, o sol leva a fama. Então, a cada freguês que aponta na esquina, você **joga uma moeda** e levanta o cartaz sorteado. Sol, pressa e sede caem igualmente nos dois lados. O que sobrar de diferença é **do cartaz**.

```animacao
dois-cartazes-uma-moeda-ml
```

## Sortear quem: a pessoa ou o grupo?

O sorteio precisa ser **fixo**: a mesma pessoa vê sempre a mesma versão. O truque é usar um *hash*, uma conta que embaralha o nome e devolve sempre o mesmo número:

```py
import hashlib

def grupo(quem, experimento):
    n = int(hashlib.sha256(f"{experimento}:{quem}".encode()).hexdigest(), 16)
    return "B" if n % 2 else "A"

print([grupo(f"usuario-{i}", "botao-novo") for i in range(8)])
print(
    "de novo:",
    grupo("usuario-0", "botao-novo"),
    "| outro teste:",
    grupo("usuario-0", "preco-novo"),
)
print(
    "fração em B:",
    sum(grupo(f"usuario-{i}", "botao-novo") == "B" for i in range(10_000)) / 10_000,
)
```

```text
['A', 'A', 'A', 'B', 'B', 'A', 'B', 'B']
de novo: A | outro teste: B
fração em B: 0.4967
```

O nome do experimento entra na conta para que os testes não caiam sempre nas mesmas pessoas.

Quando as pessoas **conversam entre si**, sorteie o grupo inteiro. Num sistema para empresas, dois colegas com telas diferentes vão se confundir, e um conta a novidade ao outro. Sorteie a **empresa**. O preço é alto: 50 colegas parecidos informam menos que 50 desconhecidos, e o teste precisa de mais gente.

## A régua: métrica primária, guarda e efeito mínimo

Escreva três coisas **antes** de começar:

| O que | Pergunta | Exemplo |
| --- | --- | --- |
| **Métrica primária** | O que decide? Uma só | Quem concluiu o cadastro em 7 dias |
| **Métricas de guarda** (*guardrails*) | O que não pode piorar? | Tempo de resposta, cancelamentos |
| **Efeito mínimo detectável** (*MDE*) | Qual a menor melhora que mudaria a decisão? | De 10% para 12% |

Com dez métricas decidindo, alguma melhora por acaso. Escolha uma.

## Quantas pessoas?

Diferença pequena pede muita gente. Para comparar duas taxas, existe uma conta de guardanapo:

```text
n por grupo ≈ 16 × p × (1 − p) ÷ d²

p  taxa atual (0,10)     d  a diferença que você quer enxergar (0,02)
```

O 16 embute duas escolhas comuns: aceitar 5% de **alarme falso** e ter 80% de chance de **enxergar** o efeito, se ele existir (o *poder*). Vamos conferir com milhares de testes simulados:

```py
import numpy as np

rng = np.random.default_rng(73)

def n_por_grupo(p, d):
    return round(16 * p * (1 - p) / d**2)

def deu_diferenca(a, b, n):  # teste z para duas taxas
    junto = (a + b) / (2 * n)
    erro = np.sqrt(2 * junto * (1 - junto) / n)
    return np.abs(b - a) / n > 1.96 * erro

for d in (0.05, 0.02, 0.01):
    n = n_por_grupo(0.10, d)
    a, b = rng.binomial(n, 0.10, 20_000), rng.binomial(n, 0.10 + d, 20_000)
    print(
        f"enxergar +{d:.0%}: {n:>6} por grupo | poder na simulação {deu_diferenca(a, b, n).mean():.2f}"
    )
```

```text
enxergar +5%:    576 por grupo | poder na simulação 0.73
enxergar +2%:   3600 por grupo | poder na simulação 0.77
enxergar +1%:  14400 por grupo | poder na simulação 0.79
```

Metade da diferença custa **quatro vezes** mais gente. E a conta de guardanapo fica um pouco abaixo de 80% nas diferenças grandes. Para o plano final, use uma calculadora de poder, como a do `statsmodels`.

## Dois jeitos de estragar o teste

**Interferência.** O teste supõe que o que você faz com um não afeta o outro. Se B ganha cupom e esvazia o estoque, A vende menos, e a diferença incha. Sorteie por região, por empresa ou por semana.

**Espiar e parar.** Aqui, A e B são **idênticos**. Qualquer “vitória” é alarme falso:

```py
dias, por_dia, testes = 20, 200, 5_000
a = rng.binomial(por_dia, 0.10, (testes, dias)).cumsum(1)
b = rng.binomial(por_dia, 0.10, (testes, dias)).cumsum(1)
n = por_dia * np.arange(1, dias + 1)

venceu = deu_diferenca(a, b, n)
print("olhando só no último dia:", venceu[:, -1].mean().round(3))
print("olhando todo dia, para no 1º sinal:", venceu.any(1).mean().round(3))
```

```text
olhando só no último dia: 0.05
olhando todo dia, para no 1º sinal: 0.245
```

Quem espia todo dia dá à sorte vinte chances de enganar. O alarme falso saltou de 5% para perto de 25%. Se precisar olhar no caminho, use um método feito para isso (*teste sequencial*), que exige provas mais fortes nas olhadas iniciais. As métricas de guarda podem ser vigiadas todo dia: parar por **estrago** é outra decisão.

> [!sim] Confira a divisão primeiro
>
> Pediu metade e metade, e vieram 5.300 e 4.700? Há um defeito no sorteio ou no registro. Conserte antes de ler qualquer resultado.

> [!nao] Troque a métrica depois de ver os números
>
> Procurar entre trinta gráficos aquele que deu certo é espiar com outro nome.

> [!atencao] “Não deu diferença” tem dois sentidos
>
> Pode ser que a novidade não faça nada, ou que o teste fosse pequeno demais para ver. O intervalo de confiança separa os dois: “entre −0,1 e +0,2 ponto” é um não; “entre −3 e +4” é um não sei.
