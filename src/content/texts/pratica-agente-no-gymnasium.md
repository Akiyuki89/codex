> [!definicao]
>
> Nesta prática, você treina um agente no **FrozenLake**, um ambiente pequeno do **Gymnasium**, e responde com números: ele é melhor que jogar **ao acaso**? Quão perto chega do **melhor possível**? E isso se repete com outras **sementes**?

> [!analogia] O lago congelado
>
> Você quer cruzar um lago com buracos no gelo. Pisa para a frente e, muitas vezes, **desliza para o lado**. Quem conhece o lago não anda reto: escolhe passos em que, **mesmo escorregando**, não cai no buraco. Leva mais tempo e chega mais vezes.

```animacao
lago-congelado-ml
```

## O desafio

Treine um agente em um ambiente pequeno do Gymnasium. Compare com política aleatória e reporte dispersão entre sementes.

Prepare com `pip install gymnasium`.

## 1. Conhecer o ambiente

```py lago.py
import gymnasium as gym, numpy as np

env = gym.make("FrozenLake-v1", map_name="4x4", is_slippery=True)
print(
    env.observation_space, env.action_space, "| limite de passos:", env.spec.max_episode_steps
)
print("\n".join("".join(c.decode() for c in linha) for linha in env.unwrapped.desc))
print(
    "pedir direita na saída:",
    [(round(p, 2), f"casa {casa}") for p, casa, *_ in env.unwrapped.P[0][2]],
)
```

```text
Discrete(16) Discrete(4) | limite de passos: 100
SFFF
FHFH
FFFH
HFFG
pedir direita na saída: [(0.33, 'casa 4'), (0.33, 'casa 1'), (0.33, 'casa 0')]
```

`S` é a saída, `F` é gelo firme, `H` é buraco, e `G` é a chegada. São 16 casas e 4 ações (0 esquerda, 1 baixo, 2 direita, 3 cima). A última linha mostra as regras: pedindo **direita**, em um terço das vezes você vai para a direita (casa 1). Nas outras, desliza para baixo (casa 4) ou bate na borda e fica na casa 0. Só chegar vale 1 ponto.

## 2. A prova, o acaso e o teto

A prova é igual para todos: 2.000 partidas, com sementes que o treino não usa.

```py lago.py
def prova(escolher, partidas=2_000):
    chegou = 0
    for i in range(partidas):
        s, _ = env.reset(seed=1_000_000 + i)
        fim = False
        while not fim:
            s, r, terminou, cortou, _ = env.step(escolher(s))
            fim = terminou or cortou
        chegou += r
    return chegou / partidas

acaso = np.random.default_rng(0)
print("ao acaso:", prova(lambda s: int(acaso.integers(4))))

V = np.zeros(16)
P = env.unwrapped.P  # iteração de valor, olhando as regras
nota = lambda s, a: sum(p * (r + 0.99 * V[s2] * (not fim)) for p, s2, r, fim in P[s][a])
for _ in range(2_000):
    V = np.array([max(nota(s, a) for a in range(4)) for s in range(16)])
melhor = [int(np.argmax([nota(s, a) for a in range(4)])) for s in range(16)]
teto = prova(lambda s: melhor[s])
print("quem conhece as regras:", teto)
```

```text
ao acaso: 0.0125
quem conhece as regras: 0.737
```

O teto não é 100%. O gelo derruba, ou o limite de passos acaba antes. Um agente com nota perto disso está **ótimo**.

## 3. Treinar com Q-learning

O agente **não** vê as regras. Só joga. Ele começa jogando ao acaso e fica cada vez menos curioso:

```py lago.py
def treinar(semente, episodios=10_000, gama=0.99):
    rng = np.random.default_rng(semente)
    Q = np.zeros((16, 4))
    for ep in range(episodios):
        eps = max(0.05, 1 - ep / (episodios * 0.6))
        alfa = max(0.02, 0.2 * (1 - ep / episodios))
        s, _ = env.reset(seed=semente * 100_000 + ep)
        fim = False
        while not fim:
            a = (
                int(rng.integers(4))
                if rng.random() < eps
                else int(rng.choice(np.flatnonzero(Q[s] == Q[s].max())))
            )
            s2, r, terminou, cortou, _ = env.step(a)
            Q[s, a] += alfa * (r + gama * Q[s2].max() * (not terminou) - Q[s, a])
            s, fim = s2, terminou or cortou
    return Q
```

Repare em `not terminou`. Num buraco, não há futuro. Mas, se a partida acabou por **limite de tempo** (`cortou`), o futuro existia, e zerá-lo ensinaria algo falso.

## 4. Dez sementes

```py lago.py
notas = {}
for semente in range(10):
    Q = treinar(semente)
    notas[semente] = prova(lambda s: int(Q[s].argmax()))
v = np.array(list(notas.values()))
print("cada semente:", v)
print(
    f"mediana {np.median(v):.2f} | pior {v.min():.2f} | melhor {v.max():.2f} | desvio {v.std(ddof=1):.3f}"
)
```

```text
cada semente: [0.737 0.751 0.737 0.737 0.751 0.751 0.751 0.751 0.737 0.737]
mediana 0.74 | pior 0.74 | melhor 0.75 | desvio 0.007
```

## 5. E com menos treino?

```py lago.py
for episodios in (1_000, 3_000):
    w = np.array(
        [
            prova(lambda s: int(Q[s].argmax()), 500)
            for Q in (treinar(s, episodios) for s in range(10))
        ]
    )
    print(
        f"{episodios:>5} episódios: mediana {np.median(w):.2f} | pior {w.min():.2f} | melhor {w.max():.2f}"
    )
```

```text
 1000 episódios: mediana 0.56 | pior 0.35 | melhor 0.75
 3000 episódios: mediana 0.74 | pior 0.72 | melhor 0.75
```

## O que concluir

- Ao acaso, chega-se 1 vez em 80. O agente treinado chega em 3 de cada 4 partidas. A diferença é enorme e apareceu nas dez sementes.
- Com 10.000 episódios, as sementes ficaram quase iguais: aprenderam duas políticas, de notas 0,737 e 0,751. Com 1.000, o mesmo método vai de 0,35 a 0,75. Quem mostrasse só a melhor semente diria que 1.000 bastam.
- Algumas sementes passaram um pouco do “teto”. Dois motivos: a conta do teto ignora o limite de 100 passos, e a prova tem 2.000 partidas, com margem de uns 2 pontos para cada lado. Leia como **empate**.

## Limitação

O lago tem 16 casas, e a tabela cabe na tela. Nada aqui diz como o método se sai com milhares de estados. Usamos o conhecimento das regras para calcular o teto, um luxo que quase nenhum problema real oferece. E foram dez sementes de **um** mapa: o agente decorou este lago, e em outro começaria do zero.

## Vá além

1. Troque `is_slippery` para `False`. O que acontece com a nota e com a dispersão?
2. Implemente o SARSA mudando uma linha. Ele fica mais cauteloso?
3. Dê −0,01 por passo. O agente passa a se arriscar mais?

> [!atencao] Guarde a nota da pior semente
>
> Se você vai colocar **um** agente para trabalhar, ele é um sorteio dessa lista. A mediana diz o que esperar do método. A pior semente diz o que pode cair no seu colo.
