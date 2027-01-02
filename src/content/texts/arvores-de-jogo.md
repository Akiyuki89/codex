> [!definicao]
>
> Em uma **árvore de jogo**, os vértices são **posições** e as arestas são **jogadas**. Em um jogo sem sorte, sem segredo e que sempre termina, com um vencedor, toda posição é **ganhadora** ou **perdedora** para quem vai jogar.

> [!analogia] O futuro do pretérito
>
> “Se eu tirar dois, ele tira um, eu tiro o último e ganho.” Quem joga bem conversa sozinho assim. A árvore de jogo é essa conversa **inteira**, com todos os “se”. Quem a desenhou até o fim não joga mais: só lê.

```figura
titulo: Palitos: tire 1 ou 2; quem tira o último ganha
plano: 0 10 0 5.2
altura: 220
eixos: nenhum
passo: 0 palitos na sua vez: você já perdeu.
retangulo erro: 0.3 2.2 1.17 1.2
texto erro: 0.89 2.8 | 0
retangulo neutro: 1.47 2.2 1.17 1.2
texto neutro: 2.05 2.8 | 1
retangulo neutro: 2.64 2.2 1.17 1.2
texto neutro: 3.22 2.8 | 2
retangulo neutro: 3.81 2.2 1.17 1.2
texto neutro: 4.39 2.8 | 3
retangulo neutro: 4.98 2.2 1.17 1.2
texto neutro: 5.56 2.8 | 4
retangulo neutro: 6.15 2.2 1.17 1.2
texto neutro: 6.73 2.8 | 5
retangulo neutro: 7.32 2.2 1.17 1.2
texto neutro: 7.9 2.8 | 6
retangulo neutro: 8.49 2.2 1.17 1.2
texto neutro: 9.07 2.8 | 7
passo: Com 1 ou 2, tire tudo e ganhe.
retangulo erro: 0.3 2.2 1.17 1.2
texto erro: 0.89 2.8 | 0
retangulo verde: 1.47 2.2 1.17 1.2
texto verde: 2.05 2.8 | 1
retangulo verde: 2.64 2.2 1.17 1.2
texto verde: 3.22 2.8 | 2
retangulo neutro: 3.81 2.2 1.17 1.2
texto neutro: 4.39 2.8 | 3
retangulo neutro: 4.98 2.2 1.17 1.2
texto neutro: 5.56 2.8 | 4
retangulo neutro: 6.15 2.2 1.17 1.2
texto neutro: 6.73 2.8 | 5
retangulo neutro: 7.32 2.2 1.17 1.2
texto neutro: 7.9 2.8 | 6
retangulo neutro: 8.49 2.2 1.17 1.2
texto neutro: 9.07 2.8 | 7
passo: Com 3, qualquer jogada dá a vitória ao outro.
retangulo erro: 0.3 2.2 1.17 1.2
texto erro: 0.89 2.8 | 0
retangulo verde: 1.47 2.2 1.17 1.2
texto verde: 2.05 2.8 | 1
retangulo verde: 2.64 2.2 1.17 1.2
texto verde: 3.22 2.8 | 2
retangulo erro: 3.81 2.2 1.17 1.2
texto erro: 4.39 2.8 | 3
retangulo neutro: 4.98 2.2 1.17 1.2
texto neutro: 5.56 2.8 | 4
retangulo neutro: 6.15 2.2 1.17 1.2
texto neutro: 6.73 2.8 | 5
retangulo neutro: 7.32 2.2 1.17 1.2
texto neutro: 7.9 2.8 | 6
retangulo neutro: 8.49 2.2 1.17 1.2
texto neutro: 9.07 2.8 | 7
passo: O padrão: perde quem recebe múltiplo de 3.
retangulo erro: 0.3 2.2 1.17 1.2
texto erro: 0.89 2.8 | 0
retangulo verde: 1.47 2.2 1.17 1.2
texto verde: 2.05 2.8 | 1
retangulo verde: 2.64 2.2 1.17 1.2
texto verde: 3.22 2.8 | 2
retangulo erro: 3.81 2.2 1.17 1.2
texto erro: 4.39 2.8 | 3
retangulo verde: 4.98 2.2 1.17 1.2
texto verde: 5.56 2.8 | 4
retangulo verde: 6.15 2.2 1.17 1.2
texto verde: 6.73 2.8 | 5
retangulo erro: 7.32 2.2 1.17 1.2
texto erro: 7.9 2.8 | 6
retangulo verde: 8.49 2.2 1.17 1.2
texto verde: 9.07 2.8 | 7
```

## As duas regras

- **Perdedora:** **todas** as jogadas levam a uma posição ganhadora (para o adversário).
- **Ganhadora:** **existe** uma jogada para uma posição perdedora.

Comece pelas posições finais e suba. É [recursão](/conceitos/o-que-e-recursao) pura.

```conta
Suba posição por posição
0: \; \text{perdedora} | não há jogada, e o outro tirou o último
1 \to 0, \quad 2 \to 0 | existe jogada para perdedora: **ganhadoras**
3 \to 2 \text{ ou } 1 | todas levam a ganhadoras: **perdedora**
4 \to 3, \quad 5 \to 3 | existe jogada para perdedora: **ganhadoras**
6 \to 5 \text{ ou } 4 | todas ganhadoras: **perdedora**
7 \to 6 | tire 1: **ganhadora**
```

```conta
Por que o múltiplo de 3 sempre perde
3k | ele recebe um múltiplo de 3
3k - x | tira $x$, que é 1 ou 2
3k - x - (3 - x) | você tira $3 - x$, que é 2 ou 1: sempre permitido
= 3k - 3 = 3(k - 1) | ele recebe **de novo** um múltiplo de 3, até chegar ao 0
```

**Com 7 palitos:** tire **1**, deixe 6. Ele tira $x$; você tira $3 - x$. Ele sempre recebe múltiplo de 3.

## E se há empate? Minimax

Dê nota ao fim do jogo: $+1$ eu ganho, $0$ empate, $-1$ eu perco. Subindo:

- na **minha** vez, a posição vale o **máximo** dos filhos;
- na vez **dele**, o **mínimo**.

Eu escolho o melhor para mim, supondo que ele fará o pior para mim.

```figura
titulo: Eu maximizo, ele minimiza
plano: -0.15 8.15 -0.35 5.15
altura: igual
eixos: nenhum
passo: As notas do fim.
segmento neutro: 3.62 4.08 1.98 2.72
segmento neutro: 4.38 4.08 6.02 2.72
segmento neutro: 1.38 1.95 0.82 0.85
segmento neutro: 1.82 1.95 2.38 0.85
segmento neutro: 6.18 1.95 5.62 0.85
segmento neutro: 6.62 1.95 7.18 0.85
disco neutro: 4 4.4 0.5 | eu
disco neutro: 1.6 2.4 0.5 | ele
disco neutro: 6.4 2.4 0.5 | ele
disco verde: 0.6 0.4 0.5 | 3
disco verde: 2.6 0.4 0.5 | 9
disco verde: 5.4 0.4 0.5 | 5
disco verde: 7.4 0.4 0.5 | 6
passo: Ele fica com o menor de cada lado.
segmento neutro: 3.62 4.08 1.98 2.72
segmento neutro: 4.38 4.08 6.02 2.72
segmento ambar: 1.38 1.95 0.82 0.85
segmento neutro: 1.82 1.95 2.38 0.85
segmento ambar: 6.18 1.95 5.62 0.85
segmento neutro: 6.62 1.95 7.18 0.85
disco neutro: 4 4.4 0.5 | eu
disco ambar: 1.6 2.4 0.5 | 3
disco ambar: 6.4 2.4 0.5 | 5
disco neutro: 0.6 0.4 0.5 | 3
disco neutro: 2.6 0.4 0.5 | 9
disco neutro: 5.4 0.4 0.5 | 5
disco neutro: 7.4 0.4 0.5 | 6
passo: Eu fico com o maior: 5. Vou para a direita.
segmento neutro: 3.62 4.08 1.98 2.72
segmento verde: 4.38 4.08 6.02 2.72
segmento neutro: 1.38 1.95 0.82 0.85
segmento neutro: 1.82 1.95 2.38 0.85
segmento verde: 6.18 1.95 5.62 0.85
segmento neutro: 6.62 1.95 7.18 0.85
disco verde: 4 4.4 0.5 | 5
disco neutro: 1.6 2.4 0.5 | 3
disco verde: 6.4 2.4 0.5 | 5
disco neutro: 0.6 0.4 0.5 | 3
disco neutro: 2.6 0.4 0.5 | 9
disco verde: 5.4 0.4 0.5 | 5
disco neutro: 7.4 0.4 0.5 | 6
```

```conta
As notas da figura, de baixo para cima
\min(3, 9) = 3 | esquerda: a vez é dele, fica o menor
\min(5, 6) = 5 | direita: também
\max(3, 5) = 5 | a vez é minha: fica o **maior**
```

> [!atencao] Não conte com o erro dele
>
> O 9 é tentador. Mas quem escolhe ali é o adversário, e ele escolhe 3.

## O jogo da velha e o xadrez

A velha tem 255.168 partidas possíveis. A árvore cabe no computador, e o valor é **empate**: jogando bem, ninguém perde.

O xadrez também é ganhadora, perdedora ou empate **desde o começo**. Só não sabemos qual: há mais partidas do que átomos no universo. Os programas olham alguns lances à frente e dão uma **nota estimada**.

> [!sim] Cortar galhos
>
> Se um ramo já garante 5, e no outro o adversário já achou uma resposta que vale 3, nem termine de olhar esse outro. É a **poda alfa-beta**.

> [!nao] Nim
>
> Várias pilhas; tire quantos quiser de **uma**. Escreva os tamanhos em binário e faça o [ou exclusivo](/conceitos/portas-logicas) de todos. Deu zero? Quem joga perde. Com 3, 5 e 6: zero. Não aceite começar.

```conta
Nim com pilhas 3, 4 e 5
3 = 011, \quad 4 = 100, \quad 5 = 101 | os tamanhos em binário
011 \oplus 100 = 111 | diferentes dão 1, iguais dão 0
111 \oplus 101 = 010 | não é zero: quem joga **ganha**
011 \oplus 010 = 001 | a pilha de 3 tem de virar 1
1, \; 4, \; 5: \; 001 \oplus 100 \oplus 101 = 000 | tire **2** da pilha de 3: o outro recebe zero
```

## Treine

**1.** Palitos, tirando 1, 2 ou 3. Com 10, o que você faz?

> [!resposta] Ver a resposta
>
> Tirando até 3, perde quem recebe múltiplo de $3 + 1 = 4$.
>
> $10 = 4 \cdot 2 + 2$: tire **2** e deixe 8.

**2.** E se são 12 na sua vez?

> [!resposta] Ver a resposta
>
> $12 = 4 \cdot 3$: você recebeu múltiplo de 4.
>
> Você tira $x$, ele tira $4 - x$: 8, 4, 0. Você **perde**, se o outro jogar certo.

**3.** Em um vértice do adversário, os filhos valem 4, −1 e 7. Quanto vale?

> [!resposta] Ver a resposta
>
> Na vez dele, fica o menor: $\min(4, -1, 7) =$ **−1**
