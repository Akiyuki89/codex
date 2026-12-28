> [!definicao]
>
> No **aprendizado por reforço**, um **agente** aprende **agindo**. Ninguém mostra a resposta certa. Ele tenta, recebe uma **recompensa** (boa ou ruim) e descobre, aos poucos, que ações levam à maior soma no fim.

> [!analogia] O jogo de tabuleiro
>
> Em cada rodada, você está numa **casa**, escolhe uma **jogada** e anda. Algumas casas dão moedas, outras tiram. Ninguém sopra a jogada certa: você só vê quantas moedas tem. Depois de muitas partidas, você olha uma casa sem moeda nenhuma e pensa “esta é **boa**”, porque dela se chega depressa ao tesouro.

```animacao
jogo-de-tabuleiro-ml
```

## Estado, ação e recompensa

| Peça | No tabuleiro | Num sistema |
| --- | --- | --- |
| **Estado** | A casa em que você está | Fila atual, hora, servidores ligados |
| **Ação** | A jogada | Ligar ou desligar um servidor |
| **Recompensa** | Moedas ganhas ou perdidas | − custo − multa por demora |
| **Política** | O seu jeito de jogar | A regra: neste estado, faça isto |
| **Episódio** | Uma partida | Um dia de operação |

A diferença para a classificação é o **tempo**. A ação de agora muda o estado seguinte, e a jogada que ganhou o jogo pode ter sido feita dez rodadas antes.

## Processo de decisão de Markov

Um **processo de decisão de Markov** (*MDP*) é a lista completa das regras do jogo: os estados, as ações, a chance de ir de uma casa a outra e a recompensa de cada passo.

“De Markov” é uma exigência sobre o estado: ele precisa trazer **tudo o que importa** para o futuro. Num jogo de carro, a posição sozinha não basta, porque falta a **velocidade**. Se o agente parece perdido, desconfie: talvez falte informação no estado.

Nosso jogo tem seis casas em fila. A casa 5 é o tesouro (+10). A casa 0 é um buraco (−10). Cada passo custa 1. E o chão é liso: em 20% das vezes, você escorrega para o outro lado.

```py tabuleiro.py
FIM = {0: -10, 5: 10}  # casas que encerram a partida
ACOES = {"←": -1, "→": +1}
LISO = 0.2

def resultados(casa, acao):
    """Lista de (chance, próxima casa, recompensa)."""
    passo = ACOES[acao]
    return [
        (p, casa + a, -1 + FIM.get(casa + a, 0)) for p, a in ((1 - LISO, passo), (LISO, -passo))
    ]

print(resultados(4, "→"))
```

```text
[(0.8, 5, 9), (0.2, 3, -1)]
```

Da casa 4, andar para a direita dá +9 em 80% das vezes: o tesouro, menos o passo.

## Quanto vale um prêmio que demora?

O **retorno** é a soma das recompensas daqui até o fim. Em geral, cada passo de espera **desconta** um pouco, com um fator chamado gama (γ), entre 0 e 1:

```text
retorno = r₁ + γ·r₂ + γ²·r₃ + …
```

```py
for gama in (1.0, 0.9, 0.5):
    print(f"gama {gama}: 10 moedas daqui a 5 passos valem {10 * gama**5:.2f} hoje")
```

```text
gama 1.0: 10 moedas daqui a 5 passos valem 10.00 hoje
gama 0.9: 10 moedas daqui a 5 passos valem 5.90 hoje
gama 0.5: 10 moedas daqui a 5 passos valem 0.31 hoje
```

Com γ = 0,5, o agente é **impaciente** e só enxerga o que está perto. Com γ perto de 1, ele aceita sofrer agora para ganhar depois.

## A equação de Bellman

Quanto vale **estar** em cada casa, jogando bem dali em diante? A resposta parece exigir olhar todas as partidas possíveis. A **equação de Bellman** quebra o problema:

```text
valor(casa) = o maior, entre as ações, de: média de [ recompensa do passo + γ × valor(próxima casa) ]
```

Em palavras: uma casa vale o que o passo rende **mais** o que vale o lugar aonde ele leva. Comece com zero em tudo e repita a conta até parar de mudar. Isso se chama **iteração de valor**:

```py tabuleiro.py
def conta(V, casa, acao, gama):
    return sum(p * (r + gama * V[prox]) for p, prox, r in resultados(casa, acao))

def resolver(gama, voltas=200, mostrar=()):
    V = [0.0] * 6                                             # valor de cada casa
    for volta in range(1, voltas + 1):
        V = [0.0 if c in FIM else max(conta(V, c, a, gama) for a in ACOES) for c in range(6)]
        if volta in mostrar: print(f"volta {volta:>3}:", [round(v, 1) for v in V[1:5]])
    return V, [max(ACOES, key=lambda a: conta(V, c, a, gama)) for c in range(1, 5)]

V, politica = resolver(0.95, mostrar=(1, 2, 3, 200))
print("melhor jogada nas casas 1 a 4:", politica)
```

```text
volta   1: [-3.0, -1.0, -1.0, 7.0]
volta   2: [-3.8, -2.3, 4.1, 6.8]
volta   3: [-4.8, 1.4, 3.7, 7.8]
volta 200: [-0.5, 3.3, 5.8, 8.1]
melhor jogada nas casas 1 a 4: ['→', '→', '→', '→']
```

Na primeira volta, só quem está **colado** numa ponta sabe de algo. A cada volta, a notícia do tesouro anda uma casa para trás. No fim, a melhor jogada sai de graça: vá para onde a conta é maior.

Aqui, conhecíamos as regras do jogo. Quase nunca é assim. Os [algoritmos de reforço](/conceitos/algoritmos-de-aprendizado-por-reforco) aprendem esses valores **jogando**.

> [!sim] Escreva o MDP no papel antes do código
>
> Estado, ações, recompensa, quando acaba. Se você não consegue preencher a tabela, o problema ainda não é de reforço.

> [!nao] Use reforço para uma decisão isolada
>
> Se a ação de hoje não muda o estado de amanhã, um classificador com [limiar de custo](/conceitos/limiar-e-custo-do-erro) ou um teste A/B resolve com muito menos trabalho.

> [!atencao] A recompensa é o pedido inteiro
>
> O agente não conhece a sua intenção, só o número. Sem o custo de 1 por passo, ele não teria pressa nenhuma de chegar. Os estragos que isso causa estão em [avaliar aprendizado por reforço](/conceitos/avaliar-aprendizado-por-reforco).
