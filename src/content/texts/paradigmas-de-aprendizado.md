> [!definicao]
>
> Um **paradigma de aprendizado** é o **tipo de pista** que o modelo recebe enquanto aprende. A pergunta que separa os cinco é: **de onde vem a resposta certa?**

> [!analogia] Aprender um idioma
>
> Há quem estude com cartões que têm a tradução no verso. Há quem só escute e vá percebendo que certas palavras andam juntas. Há quem tenha dez cartões e uma pilha de livros. Há quem tampe uma palavra da frase com o dedo e tente adivinhar. E há quem chegue ao balcão, peça um café e descubra, pelo que veio na xícara, se falou certo.

```animacao
aprender-um-idioma-ml
```

## Supervisionado e não supervisionado

**Supervisionado**: cada exemplo vem **com** a resposta. São os cartões com tradução. A maior parte dos modelos usados em empresas é assim, porque dá para medir o acerto diretamente. Regressão e classificação moram aqui.

**Não supervisionado**: só há os dados, **sem** resposta. O modelo procura estrutura: grupos, repetições, coisas fora do lugar.

Um exemplo de cada, com as mesmas esperas de uma API:

```py
esperas = [80, 95, 70, 900, 88, 1100, 91, 950]

# supervisionado: alguém marcou as lentas, e procuramos o melhor corte
marcadas = [0, 0, 0, 1, 0, 1, 0, 1]
acertos = {c: sum((e > c) == bool(m) for e, m in zip(esperas, marcadas))
           for c in (50, 90, 500)}
print("acertos por corte:", acertos)

# não supervisionado: sem marca nenhuma, dois centros se ajeitam sozinhos
c1, c2 = min(esperas), max(esperas)
for _ in range(5):
    g1 = [e for e in esperas if abs(e - c1) <= abs(e - c2)]
    g2 = [e for e in esperas if abs(e - c1) > abs(e - c2)]
    c1, c2 = sum(g1) / len(g1), sum(g2) / len(g2)
print("grupo 1:", g1, "centro", round(c1))
print("grupo 2:", g2, "centro", round(c2))
```

```text
acertos por corte: {50: 3, 90: 6, 500: 8}
grupo 1: [80, 95, 70, 88, 91] centro 85
grupo 2: [900, 1100, 950] centro 983
```

Os dois separaram as mesmas esperas. A diferença: o primeiro sabe que o nome do grupo é “lenta”. O segundo só diz “há dois montes”. O segundo método é o [k-means](/conceitos/k-means-e-misturas-gaussianas).

## Semissupervisionado e autossupervisionado

Rotular custa caro: alguém precisa ler e marcar. Os dois próximos economizam nisso, de jeitos diferentes.

**Semissupervisionado**: **poucos** exemplos com resposta e **muitos** sem. Um caminho comum é treinar com os poucos, pedir palpites sobre os muitos e aproveitar os palpites mais seguros como se fossem respostas. O risco é aprender com os próprios erros.

**Autossupervisionado** (*self-supervised*): a resposta é tirada **do próprio dado**, sem ninguém rotular. Pegue uma frase e esconda um pedaço:

```py
frase = "o cliente abriu um chamado ontem".split()

for i in range(1, len(frase)):
    print(" ".join(frase[:i]), "→", frase[i])
```

```text
o → cliente
o cliente → abriu
o cliente abriu → um
o cliente abriu um → chamado
o cliente abriu um chamado → ontem
```

Uma frase virou cinco exercícios com gabarito. Uma biblioteca inteira vira uma montanha de exercícios, sem ninguém rotular nada. É assim que os grandes [modelos de linguagem](/conceitos/objetivos-de-modelos-de-linguagem) começam: adivinhando a próxima palavra.

## Aprendizado por reforço

Aqui, ninguém diz qual era a resposta certa. Um **agente** escolhe uma **ação**, o mundo reage e devolve uma **recompensa**, que é um número: bom, ruim ou nada. O agente repete o que rendeu mais.

Duas dificuldades são só dele:

- **A recompensa pode demorar.** No xadrez, ela vem no fim. Qual das 40 jogadas ganhou a partida?
- **Explorar ou aproveitar?** Pedir sempre o prato de que você já gosta é seguro. Só que o melhor prato do cardápio pode ser um que você nunca pediu.

Serve para jogos, robôs e controle. Para a maioria dos problemas de negócio, o supervisionado é mais direto. A etapa final da trilha volta ao assunto em [como formular o reforço](/conceitos/formulacao-do-aprendizado-por-reforco).

## Lado a lado

| Paradigma | De onde vem a resposta | Exemplo |
| --- | --- | --- |
| Supervisionado | De uma pessoa ou do histórico | Chamado urgente ou não |
| Não supervisionado | Não há | Grupos de clientes parecidos |
| Semissupervisionado | Poucas de pessoas, o resto deduzido | 200 chamados lidos, 50 mil não |
| Autossupervisionado | Do próprio dado | Próxima palavra da frase |
| Por reforço | Da consequência da ação | Um programa que aprende a jogar |

> [!atencao] O histórico também é um professor
>
> Supervisionado não obriga ninguém a sentar e rotular. Se você quer prever quais clientes vão cancelar, o tempo já rotulou: basta olhar quem cancelou. Rótulos que o próprio sistema registra são os mais baratos. Procure por eles antes de contratar anotadores.
