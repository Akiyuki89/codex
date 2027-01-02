> [!definicao]
>
> Uma **variável aleatória** $X$ é uma regra que dá um **número** a cada resultado de um experimento ao acaso.

> [!analogia] O placar do jogo
>
> O jogo tem chutes, faltas, defesas, torcida. O placar joga tudo isso fora e guarda um número: quantos gols. Antes do apito, o placar já existe, mas **ainda não se sabe** o que vai marcar. A variável aleatória é o placar. Cada jogo põe nele um número diferente.

```figura
titulo: De resultado para número
plano: 0 10 0 6
altura: 270
eixos: nenhum
passo: Duas moedas: quatro resultados.
texto verde: 1.6 5.2 | CC
texto verde: 1.6 3.8 | CK
texto verde: 1.6 2.4 | KC
texto verde: 1.6 1 | KK
passo: X = quantas caras. Cada resultado vira um número.
texto verde: 1.6 5.2 | CC
texto verde: 1.6 3.8 | CK
texto verde: 1.6 2.4 | KC
texto verde: 1.6 1 | KK
seta lilas: 2.5 5.2 7 5.2
seta lilas: 2.5 3.8 7 3.2
seta lilas: 2.5 2.4 7 3
seta lilas: 2.5 1 7 1
texto ambar: 7.7 5.2 | 2
texto ambar: 7.7 3.1 | 1
texto ambar: 7.7 1 | 0
passo: Agora some as chances de cada número: 1/4, 2/4, 1/4.
texto neutro: 1.6 5.2 | CC
texto neutro: 1.6 3.8 | CK
texto neutro: 1.6 2.4 | KC
texto neutro: 1.6 1 | KK
seta neutro: 2.5 5.2 7 5.2
seta neutro: 2.5 3.8 7 3.2
seta neutro: 2.5 2.4 7 3
seta neutro: 2.5 1 7 1
texto ambar: 7.7 5.2 | 2
texto ambar: 7.7 3.1 | 1
texto ambar: 7.7 1 | 0
texto verde: 9 5.2 | 1/4
texto verde: 9 3.1 | 2/4
texto verde: 9 1 | 1/4
```

## Dois tipos

| | Discreta | Contínua |
| --- | --- | --- |
| Você | conta | mede |
| Valores | separados | todos do intervalo |
| Exemplo | gols, filhos | peso, tempo |
| Chance vem de | [soma](/conceitos/distribuicao-de-uma-variavel-discreta) | [área](/conceitos/funcao-densidade) |

**Teste rápido:** entre dois valores possíveis, sempre cabe outro? Entre 2 e 3 filhos, não: discreta. Entre 1,70 m e 1,71 m, sim: contínua.

## Ler a escrita

- $X$ (maiúsculo): a variável. “O número que vai sair no dado.”
- $x$ (minúsculo): um valor. “4.”
- $P(X = 4)$: a chance de sair 4.
- $P(X \le 4)$: a chance de sair 4 ou menos.

**No dado:** $P(X = 4) = \frac{1}{6}$ e $P(X \le 4) = \frac{4}{6}$.

```conta
Os casos, um por um
P(X \le 4) = P(1) + P(2) + P(3) + P(4) | 4 ou menos: o próprio 4 entra
= \frac{1}{6} + \frac{1}{6} + \frac{1}{6} + \frac{1}{6} = \frac{4}{6} | quatro lados, cada um com um sexto
P(X < 4) = P(1) + P(2) + P(3) = \frac{3}{6} | menos que 4: o 4 fica fora
```

> [!atencao] Menor ou menor e igual
>
> Na discreta, $P(X < 4) = \frac{3}{6}$ e $P(X \le 4) = \frac{4}{6}$ são diferentes. Na contínua, são iguais, porque um valor exato tem chance zero.

## O mesmo jogo, várias variáveis

De dois dados você pode tirar: $X$ = a soma, $Y$ = o maior, $Z$ = a diferença. O experimento é um só. A variável é a **pergunta** que você faz a ele.

**Chance de o maior dos dois ser 3?** Os casos: (1,3), (2,3), (3,3), (3,2), (3,1). São $\frac{5}{36}$.

```conta
Montar a variável “o maior dos dois dados”
Y(1, 3) = 3 \qquad Y(3, 2) = 3 \qquad Y(4, 4) = 4 | a regra: olhe o par e escreva o maior número
Y \le 3:\quad 3 \cdot 3 = 9 \text{ pares} | os dois dados mostram 1, 2 ou 3
Y \le 2:\quad 2 \cdot 2 = 4 \text{ pares} | os dois mostram 1 ou 2
Y = 3:\quad 9 - 4 = 5 \text{ pares} | no máximo 3, mas não no máximo 2
P(Y = 3) = \frac{5}{36} \approx 13,9\% | sobre os 36 pares possíveis
```

> [!nao] Não é incógnita
>
> Na equação $x + 2 = 5$, o $x$ tem um valor escondido e você o acha. Aqui, $X$ não tem um valor: tem **vários possíveis**, cada um com a sua chance.

> [!sim] Para que serve transformar em número
>
> Com número dá para tirar [média](/conceitos/valor-esperado), medir [espalhamento](/conceitos/variancia-de-uma-variavel-aleatoria) e comparar. “CK” não tem média. “1 cara” tem.

## Treine

**1.** Discreta ou contínua: o número de mensagens que você recebe hoje.

> [!resposta] Ver a resposta
>
> Discreta: conta-se.

**2.** Discreta ou contínua: o tempo até a próxima mensagem.

> [!resposta] Ver a resposta
>
> Contínua: mede-se.

**3.** Três moedas, $X$ = caras menos coroas. Que valores são possíveis?

> [!resposta] Ver a resposta
>
> Conte as caras e tire as coroas:
>
> 0 cara: $0 - 3 = -3$.
>
> 1 cara: $1 - 2 = -1$.
>
> 2 caras: $2 - 1 = 1$.
>
> 3 caras: $3 - 0 = 3$.
>
> São **$-3$, $-1$, $1$ e $3$**.
