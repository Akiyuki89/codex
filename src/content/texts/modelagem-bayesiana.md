> [!definicao]
>
> Na **modelagem bayesiana**, você escreve o que acha **antes** de ver os dados (*prior*), olha os dados e calcula o que passa a achar **depois** (*posterior*). O resultado é uma **distribuição**: todos os valores possíveis, cada um com a sua chance.

> [!analogia] A chave perdida em casa
>
> Você perdeu a chave. Antes de procurar, já tem um palpite: 50% no casaco, 30% na mesa, 20% no carro. Revira o casaco e **não acha**. O casaco despenca, e a mesa e o carro **sobem**, sem você ter olhado neles. Você não recomeçou do zero: **corrigiu** o palpite com o que viu.

```animacao
chave-perdida-em-casa-ml
```

## Antes, depois e o próximo

Um serviço novo rodou 5 vezes e falhou 1. A taxa de falha é 20%? Com cinco execuções, é cedo. Serviços parecidos costumam falhar perto de 10%. Escrevemos esse palpite com uma distribuição **Beta**, que aqui funciona como uma contagem imaginária: Beta(2, 18) vale “2 falhas em 20 execuções já vistas”.

Atualizar é **somar**:

```py
from scipy.stats import beta

prior = (2, 18)  # 2 falhas e 18 acertos imaginários
for falhas, total in ((1, 5), (10, 50), (100, 500)):
    a, b = prior[0] + falhas, prior[1] + total - falhas
    baixo, alto = beta.ppf([0.05, 0.95], a, b)
    print(
        f"{falhas:>3} em {total:<3}: taxa bruta 20% | posterior {a / (a + b):.1%} | 90% de chance entre {baixo:.1%} e {alto:.1%}"
    )
```

```text
  1 em 5  : taxa bruta 20% | posterior 12.0% | 90% de chance entre 3.5% e 24.0%
 10 em 50 : taxa bruta 20% | posterior 17.1% | 90% de chance entre 10.4% e 25.0%
100 em 500: taxa bruta 20% | posterior 19.6% | 90% de chance entre 16.8% e 22.5%
```

Com 5 execuções, manda o palpite. Com 500, mandam os dados. Ninguém precisou escolher a hora de trocar.

A **distribuição preditiva** responde a outra pergunta: “e nas **próximas** 10 execuções?”. Ela soma duas dúvidas, a da taxa e a do acaso:

```py
import numpy as np
rng = np.random.default_rng(74)
taxas = rng.beta(2 + 1, 18 + 4, 100_000)          # valores possíveis da taxa, depois de ver 1 em 5
proximas = rng.binomial(10, taxas)                # para cada taxa, 10 execuções
print("chance de nenhuma falha nas próximas 10:", (proximas == 0).mean().round(2))
print("chance de 3 ou mais:", (proximas >= 3).mean().round(2))
```

```text
chance de nenhuma falha nas próximas 10: 0.34
chance de 3 ou mais: 0.14
```

## Modelos hierárquicos: emprestar do grupo

Você tem oito clientes, cada um com poucas execuções. Há três jeitos de estimar:

| Jeito | O que faz | Problema |
| --- | --- | --- |
| Cada um por si (*no pooling*) | Usa só os dados do cliente | 0 em 3 vira “nunca falha” |
| Tudo junto (*complete pooling*) | Uma taxa para todos | Esconde o cliente problemático |
| **Pooling parcial** | Puxa cada um na direção do grupo, na medida da falta de dados | Mais contas |

Um **modelo hierárquico** faz o terceiro. Ele supõe que as taxas dos clientes vêm de uma **população**, e aprende a população junto com cada cliente. O **PyMC** resolve:

```py hierarquico.py
import logging, numpy as np, pymc as pm

logging.getLogger("pymc").setLevel(logging.ERROR)

falhas = np.array([0, 1, 2, 1, 9, 4, 30, 12])
vezes = np.array([3, 5, 4, 20, 20, 60, 300, 200])

with pm.Model():
    media = pm.Beta("media", 2, 8)  # onde fica o grupo
    aperto = pm.Gamma("aperto", alpha=2, beta=0.1)  # quanto os clientes se parecem
    taxa = pm.Beta("taxa", media * aperto, (1 - media) * aperto, shape=8)
    pm.Binomial("obs", n=vezes, p=taxa, observed=falhas)
    amostras = pm.sample(1000, tune=1000, chains=4, cores=1, random_seed=74, progressbar=False)

post = amostras.posterior["taxa"].stack(s=("chain", "draw")).values
print("grupo:", f"{float(amostras.posterior['media'].mean()):.1%}")
for i in range(8):
    b, a = np.quantile(post[i], [0.05, 0.95])
    print(
        f"{falhas[i]:>2} em {vezes[i]:<3} bruta {falhas[i] / vezes[i]:>5.1%} -> {post[i].mean():>5.1%}   ({b:.1%} a {a:.1%})"
    )
```

```text
grupo: 15.4%
 0 em 3   bruta  0.0% -> 12.1%   (1.2% a 28.6%)
 1 em 5   bruta 20.0% -> 16.4%   (4.3% a 34.1%)
 2 em 4   bruta 50.0% -> 23.8%   (8.5% a 46.7%)
 1 em 20  bruta  5.0% ->  8.9%   (2.0% a 18.7%)
 9 em 20  bruta 45.0% -> 32.8%   (18.6% a 50.0%)
 4 em 60  bruta  6.7% ->  8.2%   (3.4% a 14.4%)
30 em 300 bruta 10.0% -> 10.2%   (7.6% a 13.1%)
12 em 200 bruta  6.0% ->  6.6%   (4.0% a 9.8%)
```

Compare os dois extremos. “0 em 3” deixou de ser 0%, e “2 em 4” despencou de 50%. Já “30 em 300” mal se mexeu: tem dados próprios.

## MCMC e inferência variacional

Com Beta e contagens, a conta é uma soma. Na maioria dos modelos, não existe fórmula. Há duas saídas.

**MCMC** é um passeio: esteja num valor, proponha um vizinho e aceite mais vezes os mais prováveis. Depois de muitos passos, o tempo gasto em cada lugar **é** a distribuição. Dá para escrever um em poucas linhas e conferir com a fórmula:

```py
from math import log, exp

def nota(p):
    return (
        2 * log(p) + 21 * log(1 - p) if 0 < p < 1 else -1e9
    )  # Beta(3, 22), a menos de uma constante

p, passeio = 0.5, []
for _ in range(50_000):
    vizinho = p + rng.normal(0, 0.08)
    if rng.random() < exp(min(0, nota(vizinho) - nota(p))):
        p = vizinho
    passeio.append(p)
print("passeio:", np.mean(passeio[2000:]).round(3), "| fórmula:", round(3 / 25, 3))
```

```text
passeio: 0.121 | fórmula: 0.12
```

O PyMC usa um passeio bem mais esperto, o **NUTS**, que segue a inclinação do terreno.

A **inferência variacional** troca o passeio por um ajuste: escolha uma forma simples, como um sino, e mova-a até ficar parecida com o posterior. É [otimização](/conceitos/descida-do-gradiente), e por isso escala para muitos dados. Costuma subestimar a dúvida. No PyMC, é `pm.fit()`.

> [!sim] Rode várias cadeias
>
> Comece o passeio em quatro lugares. Se todos chegam à mesma região (a medida chamada `r_hat` fica perto de 1), dá para confiar. Se cada um fica num canto, não.

> [!nao] Esconda o prior
>
> Escreva qual foi e mostre o resultado com outro. Se a conclusão muda, faltam dados, e o leitor precisa saber.

> [!atencao] Intervalo de credibilidade diz o que todo mundo queria ouvir
>
> “Há 90% de chance de a taxa estar aqui” é a leitura correta do intervalo bayesiano, dados o modelo e o prior. No [intervalo de confiança](/conceitos/intervalos-e-testes-de-hipotese) clássico, essa frase está errada, embora quase todos a digam.
