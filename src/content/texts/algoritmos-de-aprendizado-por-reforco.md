> [!definicao]
>
> Os **algoritmos de reforço** são jeitos de aprender a agir **por tentativa**. Há três degraus: escolher sem estados (**bandits**), aprender o **valor** de cada ação (**Q-learning**, **SARSA**, **DQN**) e aprender direto a **política** (**PPO**).

> [!analogia] Os pontos de pesca do rio
>
> Três pontos no rio, e você não sabe qual tem mais peixe. Se ficar no primeiro que deu certo, talvez nunca descubra o melhor. Se ficar trocando, perde o dia andando. O pescador esperto **experimenta mais** no começo, volta aos lugares que prometem e dá outra chance àquele em que **quase não jogou o anzol**.

```animacao
pontos-de-pesca-ml
```

## Bandits: escolher sem estados

O nome vem da máquina caça-níquel (*one-armed bandit*). São várias alavancas, cada uma com uma chance desconhecida. O **arrependimento** é quanto se deixou de ganhar por não puxar sempre a melhor.

- **ε-guloso**: quase sempre a melhor até agora; uma vez em dez, qualquer uma.
- **UCB**: dá um **bônus** a quem foi pouco testado. É otimista com o desconhecido.
- **Thompson**: sorteia uma taxa possível para cada alavanca, conforme o que já viu ([posterior](/conceitos/modelagem-bayesiana)), e puxa a que saiu maior.

```py bandits.py
import numpy as np

CHANCES = np.array([0.04, 0.05, 0.08])  # segredo: a terceira é a melhor

def jogar(estrategia, semente, rodadas=5_000):
    rng = np.random.default_rng(semente)
    puxou, ganhou = np.zeros(3), np.zeros(3)
    for t in range(rodadas):
        media = ganhou / np.maximum(puxou, 1)
        if estrategia == "sorteio":
            i = rng.integers(3)
        elif t < 3:
            i = t  # uma vez cada, para começar
        elif estrategia == "ε-guloso":
            i = rng.integers(3) if rng.random() < 0.1 else media.argmax()
        elif estrategia == "UCB":
            i = (media + np.sqrt(2 * np.log(t) / puxou)).argmax()
        else:
            i = rng.beta(1 + ganhou, 1 + puxou - ganhou).argmax()
        puxou[i] += 1
        ganhou[i] += rng.random() < CHANCES[i]
    return (puxou * (CHANCES.max() - CHANCES)).sum(), puxou[2] / rodadas

for e in ("sorteio", "ε-guloso", "UCB", "Thompson"):
    r = np.array([jogar(e, s) for s in range(30)])
    print(
        f"{e:<9} arrependimento {r[:, 0].mean():>5.0f} (de {r[:, 0].min():.0f} a {r[:, 0].max():.0f}) | na melhor {r[:, 1].mean():.0%}"
    )
```

```text
sorteio   arrependimento   116 (de 114 a 119) | na melhor 33%
ε-guloso  arrependimento    44 (de 13 a 156) | na melhor 75%
UCB       arrependimento    85 (de 70 a 100) | na melhor 51%
Thompson  arrependimento    20 (de 7 a 54) | na melhor 89%
```

O UCB dessa fórmula clássica foi **curioso demais** aqui: o bônus é grande perto de chances de 5%, e ele continua testando as piores. O ε-guloso vai bem na média, com partidas bem piores. Uma rodada só não mostraria nada disso.

## Q-learning e SARSA: uma tabela de notas

Agora com estados. A tabela **Q** guarda uma nota para cada par (estado, ação). Depois de cada passo, corrige-se a nota um pouquinho:

```text
Q-learning:  Q(s, a) ← Q(s, a) + α · [ r + γ · maior Q(s', ·)      − Q(s, a) ]
SARSA:       Q(s, a) ← Q(s, a) + α · [ r + γ · Q(s', a' escolhida) − Q(s, a) ]
```

O colchete é a **surpresa**: o que aconteceu menos o que se esperava. A diferença entre os dois está no futuro. O Q-learning supõe que vai jogar **perfeitamente** depois. O SARSA usa a ação que **de fato** escolheu, inclusive as tentativas ao acaso.

O `CliffWalking` do Gymnasium mostra isso. Há um penhasco no caminho mais curto (−100 para quem cai) e cada passo custa 1:

```py penhasco.py
import gymnasium as gym

env = gym.make("CliffWalking-v1", max_episode_steps=500)

def treinar(metodo, semente, episodios=500, alfa=0.5, eps=0.1):
    rng = np.random.default_rng(semente)
    Q = np.zeros((48, 4))
    totais = []
    escolher = lambda s: int(rng.integers(4)) if rng.random() < eps else int(Q[s].argmax())
    for ep in range(episodios):
        s, _ = env.reset(seed=semente * 1000 + ep)
        a = escolher(s)
        fim = False
        total = 0
        while not fim:
            s2, r, terminou, cortou, _ = env.step(a)
            a2 = escolher(s2)
            total += r
            futuro = Q[s2].max() if metodo == "Q-learning" else Q[s2, a2]
            Q[s, a] += alfa * (r + (not terminou) * futuro - Q[s, a])  # gama = 1
            s, a, fim = s2, a2, terminou or cortou
        totais.append(total)
    s, _ = env.reset()
    passos, total = [s], 0  # agora, sem tentativas ao acaso
    for _ in range(100):
        s, r, terminou, _, _ = env.step(int(Q[s].argmax()))
        total += r
        passos.append(s)
        if terminou:
            break
    return np.mean(totais[-100:]), total, min(p // 12 for p in passos)

for m in ("Q-learning", "SARSA"):
    r = np.array([treinar(m, s) for s in range(10)])
    print(
        f"{m:<11} treinando {r[:, 0].mean():>6.1f} | jogando a sério {np.median(r[:, 1]):>5.0f} | linha mais alta usada {np.median(r[:, 2]):.0f}"
    )
```

```text
Q-learning  treinando  -46.6 | jogando a sério   -13 | linha mais alta usada 2
SARSA       treinando  -25.2 | jogando a sério   -17 | linha mais alta usada 0
```

O penhasco fica na linha 3. O Q-learning achou o caminho **mais curto**, pela beirada, e caiu mais vezes durante o treino, quando ainda dava passos ao acaso. O SARSA conta com os próprios tropeços e prefere a rota **mais longe** da beira.

## DQN: quando a tabela não cabe

Uma tela de videogame tem mais estados que grãos de areia. O **DQN** troca a tabela por uma **rede neural** que recebe o estado e devolve uma nota por ação. Dois truques o deixaram estável:

- **Memória de repetição**: guarda passos antigos e treina com um punhado sorteado, em vez de só com o último.
- **Rede-alvo**: uma cópia congelada calcula o futuro, para a meta não fugir a cada ajuste.

## Gradiente de política, actor-critic e PPO

Em vez de notas, dá para ajustar **direto as chances** de cada ação: deu resultado melhor que o esperado, aumente a chance; deu pior, diminua.

```py politica.py
rng = np.random.default_rng(75)
gosto, base = np.zeros(3), 0.0  # um número por alavanca
for t in range(20_000):
    p = np.exp(gosto) / np.exp(gosto).sum()  # softmax: gosto vira chance
    i = rng.choice(3, p=p)
    r = float(rng.random() < CHANCES[i])
    empurrao = -p
    empurrao[i] += 1  # derivada de log p(i)
    gosto += 0.1 * (r - base) * empurrao
    base += 0.01 * (r - base)  # o que se espera ganhar, em média
    if t + 1 in (1, 1_000, 5_000, 20_000):
        print(f"rodada {t + 1:>6}: chances", (np.exp(gosto) / np.exp(gosto).sum()).round(2))
```

```text
rodada      1: chances [0.33 0.33 0.33]
rodada   1000: chances [0.12 0.26 0.62]
rodada   5000: chances [0.01 0.03 0.95]
rodada  20000: chances [0.   0.   0.99]
```

- A `base` é o que se espera ganhar. Comparar com ela reduz o vaivém.
- No **actor-critic**, há duas redes: o **ator** escolhe, e o **crítico** estima essa base para cada estado.
- O **PPO** é um actor-critic com **freio**. Se a nova política ficou diferente demais da que coletou os dados, o ajuste para de crescer. Isso evita que um lote ruim destrua o que já se sabia.

| Situação | Comece com |
| --- | --- |
| Escolher entre poucas opções, sem estados | Thompson |
| Poucos estados e ações | Q-learning com tabela |
| Muitos estados, ações contadas nos dedos | DQN |
| Ação contínua, como o ângulo de um braço | PPO |

> [!sim] Comece pela tabela
>
> Uma versão minúscula do problema, resolvida com tabela, mostra se a recompensa faz sentido. Depois, troque por rede.

> [!nao] Escreva o seu PPO para produção
>
> Há muitos detalhes que mudam o resultado. Use uma biblioteca mantida, como a Stable-Baselines3, e gaste o seu tempo no ambiente.

> [!atencao] Bandit não é teste A/B
>
> O bandit manda mais gente para a opção que parece melhor, e por isso ganha mais no caminho. Em troca, mede pior as outras e se confunde se o público muda no meio. Quer **aprender** com precisão? Faça o [experimento](/conceitos/experimentos-ab). Quer **ganhar** enquanto escolhe? Use o bandit.
