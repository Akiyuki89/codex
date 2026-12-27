> [!definicao]
>
> Nesta prática, você avalia **o mesmo modelo** com formas diferentes de separar os dados e registra **que cenário de produção** cada uma representa.

> [!analogia] A página arrancada do livro
>
> Falta a página 50. Quem leu a 49 **e a 51** adivinha bem o que havia ali. Agora, tente adivinhar o **próximo capítulo**, sem nenhuma página depois. E, por fim, o capítulo de um livro que você **nunca abriu**. São três jogos com o nome “adivinhar o texto”.

```animacao
pagina-arrancada-ml
```

## O desafio

Compare partição aleatória e temporal em registros repetidos. Registre quais cenários de produção cada avaliação representa.

## 1. Registros repetidos

São 300 contas, observadas em 20 semanas. Cada conta tem um jeito próprio, que os atributos denunciam. E o mundo muda bastante: o atributo que importa na primeira semana já não é o mesmo na última.

```py particoes.py
import numpy as np, pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import roc_auc_score

rng = np.random.default_rng(10)
CONTAS, SEMANAS = 300, 20
conta = np.repeat(np.arange(CONTAS), SEMANAS)
semana = np.tile(np.arange(SEMANAS), CONTAS)

perfil = rng.normal(size=(CONTAS, 6))                         # quase uma impressão digital
jeito = rng.normal(0, 1.5, CONTAS)                            # tendência própria, invisível
uso = rng.normal(size=CONTAS * SEMANAS)

giro = semana / SEMANAS * np.pi                               # o mundo gira
sinal = 1.5 * (np.cos(giro) * perfil[conta, 0] + np.sin(giro) * perfil[conta, 1])
chance = 1 / (1 + np.exp(-(sinal + 0.7 * uso + jeito[conta])))
y = (rng.random(len(chance)) < chance).astype(int)
X = np.column_stack([perfil[conta] + rng.normal(0, 0.05, (len(conta), 6)), uso, semana])
print(X.shape, "| positivos:", y.mean().round(2))
```

```text
(6000, 8) | positivos: 0.52
```

## 2. Quatro jeitos de separar

A métrica é a **AUC**: a chance de o modelo dar nota maior a um positivo que a um negativo, sorteados. 0,5 é cara ou coroa, e 1 é perfeito. Ela é explicada em [curvas ROC](/conceitos/curvas-roc-e-precisao-recall).

Para a comparação ser justa, **todos** treinam com o mesmo número de linhas.

```py particoes.py
def separar(jeito_de_separar, r):
    conta_nova = np.isin(conta, r.choice(CONTAS, CONTAS // 4, replace=False))
    futuro = semana >= 15
    if jeito_de_separar == "linhas sorteadas":
        teste = r.random(len(y)) < 0.25
        treino = ~teste
    elif jeito_de_separar == "contas novas":
        teste, treino = conta_nova, ~conta_nova
    elif jeito_de_separar == "semanas futuras":
        teste, treino = futuro, ~futuro
    else:  # as duas coisas
        teste, treino = futuro & conta_nova, ~futuro & ~conta_nova
    treino = r.choice(np.flatnonzero(treino), 3000, replace=False)
    return treino, np.flatnonzero(teste)

jeitos = ["linhas sorteadas", "contas novas", "semanas futuras", "contas novas no futuro"]
notas = {j: [] for j in jeitos}
for s in range(8):
    for j in jeitos:
        treino, teste = separar(j, np.random.default_rng(s))
        m = RandomForestClassifier(150, min_samples_leaf=3, n_jobs=4, random_state=s)
        m.fit(X[treino], y[treino])
        notas[j].append(roc_auc_score(y[teste], m.predict_proba(X[teste])[:, 1]))

print(pd.DataFrame(notas).agg(["mean", "min", "max"]).T.round(3))
```

```text
                         mean    min    max
linhas sorteadas        0.806  0.786  0.829
contas novas            0.704  0.686  0.726
semanas futuras         0.738  0.729  0.749
contas novas no futuro  0.636  0.571  0.678
```

O modelo e os dados são os mesmos. Só mudou **quem ficou no teste**, e a nota caiu com cada tipo de novidade, e mais ainda com os dois juntos.

## 3. O que cada nota responde

| Separação | O modelo já viu… | Cenário real |
| --- | --- | --- |
| Linhas sorteadas | A conta e a semana | Preencher um buraco no passado. Raro |
| Contas novas | A semana, e não a conta | Aplicar hoje em clientes que ficaram de fora do treino |
| Semanas futuras | A conta, e não a semana | Prever a semana que vem dos clientes atuais |
| Contas novas no futuro | Nada | Clientes que ainda vão chegar |

## 4. Quanto custa acreditar na nota errada?

```py particoes.py
media = {j: np.mean(v) for j, v in notas.items()}
base = media["linhas sorteadas"]
for j in jeitos[1:]:
    print(f"prometer {base:.2f} e entregar em “{j}”: {media[j]:.2f} ({media[j] - base:+.2f})")
```

```text
prometer 0.81 e entregar em “contas novas”: 0.70 (-0.10)
prometer 0.81 e entregar em “semanas futuras”: 0.74 (-0.07)
prometer 0.81 e entregar em “contas novas no futuro”: 0.64 (-0.17)
```

## O que concluir

- O sorteio deu a **maior** nota e representa o cenário **menos** útil. O modelo reconheceu as contas e interpolou as semanas.
- Conta conhecida ajuda muito: o modelo aproveita o jeito próprio dela, que nenhum atributo explica.
- Para um produto que atende **clientes atuais na semana que vem**, a nota honesta é a de “semanas futuras”. Se ele também atende recém-chegados, relate as **duas**.
- Nenhuma das notas está errada. Errado é usar uma para responder à pergunta da outra.

## Limitação

O mundo foi inventado com uma mudança forte. Quando a refizemos mais lenta, com metade do giro e sinal mais fraco, a nota de “semanas futuras” **empatou** com a do sorteio, e só a conta nova continuou pesando. O tamanho da diferença depende dos seus dados: meça. As oito repetições sorteiam contas e linhas, mas o futuro é **um só**, sempre as mesmas cinco semanas. Para confiar na nota temporal, use [várias datas de corte](/conceitos/validacao-temporal). E o rótulo aqui sai na hora. Com um horizonte de 14 dias, faltaria o intervalo de segurança.

## Vá além

1. Desligue a mudança do mundo (`giro = 0`). Qual das diferenças some?
2. Zere o `jeito` das contas. O sorteio continua otimista?
3. Avalie semana por semana, da 15 à 19, e veja se a nota cai conforme o modelo envelhece.

> [!atencao] Escreva a frase antes de separar
>
> “Este modelo será usado para ______, em clientes ______, no período ______.” Preenchida a frase, a separação está decidida. Se o seu gráfico de resultados não traz essa frase, quem o lê vai supor o cenário mais otimista.
