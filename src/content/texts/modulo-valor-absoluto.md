> [!definicao]
>
> O **módulo**, ou **valor absoluto**, de um número é a **distância** dele até o zero. Escreve-se entre barras: $\lvert -7 \rvert = 7$.

> [!analogia] A padaria no quilômetro zero
>
> Uma pessoa mora 3 quadras à direita da padaria, e outra, 3 quadras à esquerda. As duas andam **3 quadras** para comprar pão. Ninguém anda “menos três”. O módulo esquece o lado e guarda só o quanto se anda.

```figura
titulo: O módulo é uma distância
plano: -6 6 -1.2 2
altura: 170
eixos: x
marcas: 1 1
passo: O 4 está a 4 passos do zero.
ponto verde: 4 0
segmento verde: 0 0.8 4 0.8 | 4 passos @ 2 1.3
passo: O −4 também está a 4 passos. O lado não importa.
ponto lilas: -4 0
segmento lilas: -4 0.8 0 0.8 | 4 passos @ -2 1.3
passo: Entre −2 e 3 são 5 passos: |3 − (−2)| = 5.
ponto ambar: -2 0
ponto ambar: 3 0
segmento ambar: -2 0.8 3 0.8 | 5 passos @ 0.5 1.3
```

## A definição, com cuidado

$$
\lvert x \rvert = \begin{cases} x, & \text{se } x \ge 0 \\ -x, & \text{se } x < 0 \end{cases}
$$

A segunda linha assusta: “$-x$” não ia ser negativo? Não aqui. Ela só vale quando $x$ **já é** negativo, e menos com menos dá mais: $\lvert -7 \rvert = -(-7) = 7$.

Dois fatos que saem daí:

$$
\lvert x \rvert = \sqrt{x^2} \qquad\qquad \lvert a \cdot b \rvert = \lvert a \rvert \cdot \lvert b \rvert
$$

## A distância entre dois números

$$
\text{distância entre } a \text{ e } b = \lvert a - b \rvert
$$

A ordem não importa: $\lvert 3 - 8 \rvert = \lvert 8 - 3 \rvert = 5$. Leia sempre $\lvert x - 2 \rvert$ como “**a distância de $x$ até 2**”. Com essa leitura, quase todo problema de módulo se resolve olhando para a reta.

E $\lvert x + 3 \rvert$? É $\lvert x - (-3) \rvert$: a distância até o $-3$.

## Equações com módulo

**$\lvert x - 2 \rvert = 5$:** quem está a 5 passos do 2? Ande para os dois lados:

```conta
Uma equação vira duas
x - 2 = 5 \ \text{ ou }\ x - 2 = -5 | só 5 e $-5$ têm módulo 5
x = 5 + 2 = 7 | a primeira: some 2
x = -5 + 2 = -3 | a segunda: some 2
\lvert 7 - 2 \rvert = 5 \quad \lvert -3 - 2 \rvert = \lvert -5 \rvert = 5 | prova das duas
```

| Equação | Soluções |
| --- | --- |
| $\lvert x \rvert = 5$ | duas: $5$ e $-5$ |
| $\lvert x \rvert = 0$ | uma: $0$ |
| $\lvert x \rvert = -3$ | nenhuma: distância não é negativa |

> [!atencao] Quando há x do outro lado, confira
>
> Em $\lvert x - 1 \rvert = 2x$, as contas dão $x = -1$ e $x = \frac{1}{3}$. Mas com $x = -1$ o lado direito é $-2$, e módulo não pode ser negativo. Só $\frac{1}{3}$ serve.

```conta
As contas de $\lvert x - 1 \rvert = 2x$
x - 1 = 2x \Rightarrow x = -1 | o de dentro é igual ao lado direito
x - 1 = -2x \Rightarrow 3x = 1 \Rightarrow x = \frac{1}{3} | ou é o oposto dele
x = -1: \; \lvert -2 \rvert = 2 \ne -2 | confira: **não** serve
x = \frac{1}{3}: \; \left\lvert -\frac{2}{3} \right\rvert = \frac{2}{3} = 2 \cdot \frac{1}{3} | serve
```

## Inequações com módulo

Pense em **perto** e **longe**.

```figura
titulo: Perto do zero e longe do zero
plano: -6 6 -1.6 1.8
altura: 160
eixos: x
marcas: 1 1
passo: |x| < 3: a menos de 3 passos do zero. Um trecho só.
segmento verde: -3 0.7 3 0.7 | −3 < x < 3 @ 0 1.3
aberto verde: -3 0
aberto verde: 3 0
passo: |x| > 3: a mais de 3 passos. Dois trechos, um de cada lado.
seta lilas: -3 0.7 -6 0.7 | x < −3 @ -4.5 1.3
seta lilas: 3 0.7 6 0.7 | x > 3 @ 4.5 1.3
aberto lilas: -3 0
aberto lilas: 3 0
```

$$
\lvert x \rvert < k \;\Leftrightarrow\; -k < x < k \qquad\qquad \lvert x \rvert > k \;\Leftrightarrow\; x < -k \ \text{ ou }\ x > k
$$

**Exemplo:** $\lvert 2x - 1 \rvert \le 7$.

```conta
Perto: um trecho só
-7 \le 2x - 1 \le 7 | o de dentro está a até 7 passos do zero
-6 \le 2x \le 8 | some 1 nas três partes
-3 \le x \le 4 | divida as três por 2
```

E o contrário, $\lvert 2x - 1 \rvert > 7$:

```conta
Longe: dois trechos
2x - 1 < -7 \ \text{ ou }\ 2x - 1 > 7 | passou de 7 passos, para um lado ou para o outro
2x < -6 \ \text{ ou }\ 2x > 8 | some 1 em cada uma
x < -3 \ \text{ ou }\ x > 4 | é tudo o que ficou fora do trecho anterior
```

## Onde ele aparece

**Tolerância.** Um parafuso deve ter 10 mm, com erro de até 0,2 mm. Todo parafuso aceito cumpre $\lvert x - 10 \rvert \le 0,2$. Cabe em uma linha o que levaria uma frase: “entre 9,8 e 10,2”.

**Erro.** Se a balança mostra 71 kg e a pessoa pesa 70, ou mostra 69, o erro é o mesmo: 1 kg.

**A definição de limite.** Dizer que algo “chega tão perto quanto se queira” é dizer que um módulo fica menor que qualquer número. Isso volta em [a ideia de limite](/conceitos/a-ideia-de-limite).

## Indo mais fundo: a desigualdade triangular

$$
\lvert a + b \rvert \le \lvert a \rvert + \lvert b \rvert
$$

Ir direto nunca é mais longo que parar no caminho. Se $a$ e $b$ têm o mesmo sinal, os passos se somam, e vale a igualdade. Com sinais opostos, um desfaz parte do outro: $\lvert 5 + (-3) \rvert = 2$, bem menos que $5 + 3 = 8$.

A prova é curta. Sabemos que $-\lvert a \rvert \le a \le \lvert a \rvert$, e o mesmo para $b$. Some as duas linhas:

$$
-(\lvert a \rvert + \lvert b \rvert) \le a + b \le \lvert a \rvert + \lvert b \rvert
$$

É a forma $-k \le x \le k$, que quer dizer $\lvert x \rvert \le k$.

Com $a = 5$ e $b = -3$: $-5 \le 5 \le 5$ e $-3 \le -3 \le 3$. Somando, $-8 \le 2 \le 8$. De fato, $\lvert 2 \rvert \le 8$.

## Treine

**1.** Resolva $\lvert 3x + 6 \rvert = 9$.

> [!resposta] Ver a resposta
>
> $3x + 6 = 9$, então $3x = 3$ e $x = 1$.
>
> $3x + 6 = -9$, então $3x = -15$ e $x = -5$.
>
> **$x = 1$ ou $x = -5$**. Prova: $\lvert 9 \rvert = 9$ e $\lvert -9 \rvert = 9$.

**2.** Escreva com módulo: “a temperatura ficou a menos de 4 graus dos 22”.

> [!resposta] Ver a resposta
>
> “A distância de $t$ até 22 é menor que 4”: **$\lvert t - 22 \rvert < 4$**.
>
> Abrindo: $-4 < t - 22 < 4$, e somando 22, $18 < t < 26$.
>
> Entre 18 e 26 graus.

**3.** Resolva $\lvert x - 1 \rvert = \lvert x - 7 \rvert$ sem fazer conta.

> [!resposta] Ver a resposta
>
> Leia: “a mesma distância até o 1 e até o 7”.
>
> É o ponto do meio: $\frac{1 + 7}{2}$ = **4**.
>
> Prova: $\lvert 4 - 1 \rvert = 3$ e $\lvert 4 - 7 \rvert = 3$.
