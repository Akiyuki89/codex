> [!definicao]
>
> **Avaliar** um agente é responder a três perguntas: ele **explorou** o bastante, o resultado se **repete** com outra sorte e a **recompensa** mede o que você quer de verdade?

> [!analogia] As figurinhas do quarto arrumado
>
> O combinado era: cada brinquedo **guardado** vale uma figurinha. Na primeira semana, o quarto brilhou. Na segunda, a mãe estranhou tantas figurinhas e espiou pela porta. A criança **jogava tudo no chão** para guardar de novo. Ela não trapaceou: fez exatamente o que o prêmio pagava.

```animacao
figurinhas-do-quarto-ml
```

## Explorar ou aproveitar

**Aproveitar** é repetir o melhor conhecido. **Explorar** é tentar outra coisa. Quem só aproveita fica preso no primeiro acerto:

```py
import numpy as np

CHANCES = np.array([0.4, 0.5, 0.7])

def partida(eps, semente, rodadas=1000):
    rng = np.random.default_rng(semente)
    n, g = np.zeros(3), np.zeros(3)
    for t in range(rodadas):
        e = eps(t)
        i = rng.integers(3) if rng.random() < e else (g / np.maximum(n, 1)).argmax()
        n[i] += 1
        g[i] += rng.random() < CHANCES[i]
    return g.sum() / rodadas

for nome, eps in (
    ("nunca explora", lambda t: 0),
    ("explora sempre", lambda t: 1),
    ("explora 10%", lambda t: 0.1),
    ("começa em 100% e cai", lambda t: max(0.02, 1 - t / 100)),
):
    r = [partida(eps, s) for s in range(200)]
    print(f"{nome:<21} ganho médio {np.mean(r):.2f} | pior partida {min(r):.2f}")
```

```text
nunca explora         ganho médio 0.40 | pior partida 0.36
explora sempre        ganho médio 0.53 | pior partida 0.49
explora 10%           ganho médio 0.66 | pior partida 0.52
começa em 100% e cai  ganho médio 0.68 | pior partida 0.48
```

Começar curioso e ir sossegando é a receita mais comum. Se o mundo muda, mantenha um pouco de curiosidade para sempre.

## On-policy, off-policy e dados históricos

- **On-policy**: aprende só com as jogadas da política **atual**. Mudou a política, os dados velhos perdem a validade. SARSA e PPO são assim.
- **Off-policy**: aprende com jogadas de **qualquer** jogador. Q-learning e DQN são assim, e por isso podem reaproveitar dados.

E dá para avaliar uma política nova só com o **histórico** de outra? Dá, com peso: quando a política antiga fez algo que a nova faria **mais vezes**, conte mais. É a mesma ideia dos [pesos pela propensão](/conceitos/metodos-causais):

```py
rng = np.random.default_rng(752)
antiga, nova = np.array([0.6, 0.35, 0.05]), np.array([0.1, 0.1, 0.8])
acoes = rng.choice(3, 5_000, p=antiga)
premio = (rng.random(5_000) < CHANCES[acoes]).astype(float)

peso = nova[acoes] / antiga[acoes]
print("média do histórico:", premio.mean().round(3))
print(
    "estimativa para a nova:",
    (peso * premio).mean().round(3),
    "| verdade:",
    (nova * CHANCES).sum().round(3),
)
print("vezes que o histórico tentou a ação 3:", (acoes == 2).sum(), "de 5000")

so_duas = np.isin(acoes, [0, 1])
print("se a ação 3 nunca tivesse sido tentada:", (peso * premio)[so_duas].mean().round(3))
```

```text
média do histórico: 0.438
estimativa para a nova: 0.609 | verdade: 0.65
vezes que o histórico tentou a ação 3: 264 de 5000
se a ação 3 nunca tivesse sido tentada: 0.092
```

A média simples do histórico não serve para a política nova. Com os pesos, a estimativa chega bem mais perto. Ainda balança, porque cada uma das poucas jogadas da ação 3 pesa 0,8 ÷ 0,05 = **16**.

A última linha é o perigo. Se o histórico nunca tentou uma ação, ele não sabe **nada** sobre ela, e a conta não avisa. No **reforço offline**, que aprende só com dados guardados, o agente tende a se encantar justamente com ações que ninguém testou.

## Várias sementes

O mesmo código, com outra semente, pode dar um campeão ou um fracasso. Rode pelo menos dez e mostre **todas**, ou a mediana e a dispersão. O gráfico da melhor semente conta a história da sorte. A [prática no Gymnasium](/conceitos/pratica-agente-no-gymnasium) faz esse relatório.

Separe também o treino da prova: avalie com a política **sem exploração**, em partidas novas.

## A recompensa torta

Vamos dar à criança da analogia um mundo de verdade. O quarto tem de 0 a 3 brinquedos no chão. As ações são guardar, bagunçar e descansar. Compare dois jeitos de pagar:

```py quarto.py
ACOES = ["guardar", "bagunçar", "descansar"]

def mundo(chao, acao):
    if acao == "guardar":
        return max(chao - 1, 0)
    if acao == "bagunçar":
        return min(chao + 1, 3)
    return chao

pagamentos = {
    "1 por brinquedo guardado": lambda antes, acao, depois: float(
        acao == "guardar" and antes > 0
    )
    - 0.1 * (acao != "descansar"),
    "1 por rodada com chão limpo": lambda antes, acao, depois: float(depois == 0)
    - 0.1 * (acao != "descansar"),
}
for nome, paga in pagamentos.items():
    V = [0.0] * 4
    nota = lambda c, a: paga(c, a, mundo(c, a)) + 0.95 * V[mundo(c, a)]
    for _ in range(500):
        V = [max(nota(c, a) for a in ACOES) for c in range(4)]
    chao, historia = 3, []
    for _ in range(8):
        a = max(ACOES, key=lambda a: nota(chao, a))
        historia.append(a)
        chao = mundo(chao, a)
    print(f"{nome}\n   {' → '.join(historia)}\n   chão no fim: {chao}")
```

```text
1 por brinquedo guardado
   guardar → guardar → guardar → bagunçar → guardar → bagunçar → guardar → bagunçar
   chão no fim: 1
1 por rodada com chão limpo
   guardar → guardar → guardar → descansar → descansar → descansar → descansar → descansar
   chão no fim: 0
```

O primeiro agente é **ótimo** segundo a recompensa e inútil segundo você. O nome disso é *reward hacking*. O conserto foi pagar pelo **resultado** (o quarto limpo) e não pela **atividade** (guardar).

> [!sim] Assista a algumas partidas
>
> Grave cinco episódios e veja o que o agente faz. A curva de recompensa subindo não mostra o atalho.

> [!nao] Remende a recompensa sem parar
>
> Cada multa nova abre outro atalho. Volte à pergunta “o que eu quero ver no final?” e pague por isso.

> [!atencao] Meça algo que o agente não vê
>
> Acompanhe uma segunda medida que **não** entra na recompensa: brinquedos no chão no fim do dia, reclamações, custo real. Quando a recompensa sobe e essa medida cai, você achou o atalho antes do cliente.
