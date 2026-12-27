> [!definicao]
>
> Um **gráfico** troca números por **posição, tamanho e cor**, que o olho compara depressa. Em ML, ele serve para enxergar o que a média esconde, antes de treinar e depois de errar.

> [!analogia] O espelho do parque
>
> Na casa dos espelhos, você entra e sai comprido, baixinho ou com a cabeça enorme. **Você** não mudou. Quem mudou foi o espelho. A escala de um gráfico é o espelho: com os mesmos dados, dá para fazer um crescimento parecer explosão ou parecer nada.

```animacao
espelho-do-parque-ml
```

## Matplotlib e Seaborn

O **Matplotlib** é a base: figura, eixos, linhas, tudo sob controle. O **Seaborn** funciona por cima dele, entende DataFrames e traz gráficos estatísticos prontos.

```py graficos.py
import numpy as np, pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

rng = np.random.default_rng(5)
df = pd.DataFrame({
    "canal": np.repeat(["chat", "email"], 500),
    "tamanho": rng.integers(20, 400, 1000),
})
base = np.where(df["canal"] == "chat", 90, 160)
df["ms"] = base + 0.3 * df["tamanho"] + rng.exponential(60, 1000)

fig, eixos = plt.subplots(1, 3, figsize=(12, 3.5), layout="constrained")
eixos[0].hist(df["ms"], bins=30)
eixos[0].set(title="Quanto demora?", xlabel="espera (ms)", ylabel="pedidos")
eixos[1].scatter(df["tamanho"], df["ms"], s=8, alpha=0.4)
eixos[1].set(title="Texto maior demora mais?", xlabel="tamanho (letras)", ylabel="espera (ms)")
sns.boxplot(df, x="canal", y="ms", ax=eixos[2])
eixos[2].set(title="Qual canal demora mais?", xlabel="canal", ylabel="espera (ms)")
fig.savefig("esperas.png", dpi=120)
print("gráficos:", [e.get_title() for e in eixos])
```

```text
gráficos: ['Quanto demora?', 'Texto maior demora mais?', 'Qual canal demora mais?']
```

O título de cada um é a **pergunta** que ele responde. Num notebook, a figura aparece sozinha. Num script, `savefig` grava o arquivo.

## Histogramas, dispersão e boxplots

| Pergunta | Gráfico | Como ler |
| --- | --- | --- |
| Como os valores se espalham? | **Histograma** | Cada barra conta quantos caem naquela faixa |
| Duas colunas andam juntas? | **Dispersão** | Cada ponto é um caso. Procure uma inclinação |
| Os grupos são diferentes? | **Boxplot** | A caixa tem a metade central, e o traço é a mediana |
| Mudou com o tempo? | **Linha** | Só quando o eixo tem ordem |

O histograma é uma contagem por faixas. Dá para desenhá-lo com letras e ver que não há mágica:

```py
contagem, bordas = np.histogram(df["ms"], bins=8)
for q, ini, fim in zip(contagem, bordas[:-1], bordas[1:]):
    print(f"{ini:5.0f} a {fim:4.0f} ms {q:>4} {'█' * (q // 8)}")
```

```text
   98 a  162 ms  120 ███████████████
  162 a  227 ms  337 ██████████████████████████████████████████
  227 a  292 ms  298 █████████████████████████████████████
  292 a  357 ms  152 ███████████████████
  357 a  421 ms   55 ██████
  421 a  486 ms   29 ███
  486 a  551 ms    6 
  551 a  615 ms    3
```

A maioria fica embaixo, e uma cauda comprida se estica para cima. A média, sozinha, não contaria isso.

O **boxplot** resume com cinco números. Aqui estão eles para cada canal:

```py
print(df.groupby("canal")["ms"].describe()[["min", "25%", "50%", "75%", "max"]].round(0))
```

```text
         min    25%    50%    75%    max
canal                                   
chat    98.0  164.0  197.0  241.0  615.0
email  168.0  235.0  277.0  319.0  564.0
```

A caixa vai de 25% a 75%, com um traço nos 50%. As hastes vão até o último valor dentro de uma vez e meia a altura da caixa. O que passa disso vira ponto solto. Ponto solto é “olhe para mim”, e não “me apague”.

## Escalas, unidades e amostras enganosas

**Eixo cortado.** Uma barra compara pelo **comprimento**. Se o eixo não começa no zero, o comprimento mente:

```py
antes, depois = 98, 100
for inicio in (0, 97):
    print(f"eixo começando em {inicio:>2}: a 2ª barra parece",
          round((depois - inicio) / (antes - inicio), 2), "vezes a 1ª")
```

```text
eixo começando em  0: a 2ª barra parece 1.02 vezes a 1ª
eixo começando em 97: a 2ª barra parece 3.0 vezes a 1ª
```

A diferença real é de 2%. Em gráfico de linha, o corte é aceitável, desde que o eixo esteja bem visível.

**Pontos empilhados.** Com 100 mil pontos, a dispersão vira uma mancha, e o meio cheio fica igual ao meio vazio. Use transparência (`alpha`), uma amostra ou `hexbin`, que pinta pela quantidade.

**Grupos pequenos.** Uma média de 3 casos e outra de 3 mil têm o mesmo tamanho de barra. Escreva o **n** de cada grupo:

```py
print(df.sample(12, random_state=1).groupby("canal")["ms"].agg(["mean", "size"]).round(0))
print(df.groupby("canal")["ms"].agg(["mean", "size"]).round(0))
```

```text
        mean  size
canal             
chat   227.0     8
email  273.0     4
        mean  size
canal             
chat   208.0   500
email  286.0   500
```

Com 12 pedidos, a distância entre os canais fica diferente da real. O gráfico não avisaria.

**Escala logarítmica.** Quando os valores vão de 10 a 1 milhão, use `set_yscale("log")`: cada degrau **multiplica** em vez de somar. É ótima para quem sabe ler. Avise no eixo.

> [!sim] Um gráfico, uma pergunta
>
> Se você não consegue dizer a pergunta em uma frase, o gráfico ainda não está pronto. Título com a resposta, eixo com a unidade, fonte e período embaixo.

> [!atencao] Cor não chega para todo mundo
>
> Uma parte das pessoas não distingue verde de vermelho. Use também a forma do marcador, o tipo de linha ou o nome escrito ao lado. E confira se o gráfico ainda funciona impresso em preto e branco.
