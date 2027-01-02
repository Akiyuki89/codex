> [!definicao]
>
> Se $f$ é **contínua** em $[a, b]$, ela passa por **todas** as alturas entre $f(a)$ e $f(b)$. Escolha uma altura $k$ no meio: existe pelo menos um $c$ entre $a$ e $b$ com $f(c) = k$.

> [!analogia] O termômetro
>
> Às 6 h fazia 15 °C. Ao meio-dia, 25 °C. Em algum momento da manhã fez **exatamente** 20 °C? Sim, com certeza. A temperatura não pula de 19 para 21. Ela não sabe pular. Você não sabe **a que horas** foi, e pode ter sido mais de uma vez. Mas foi.

```figura
titulo: A linha da altura k tem de ser cruzada
plano: -0.5 6 -1 7
altura: 280
curva verde: 1+0.9*x+0.8*sen(1.6*x) 0.5 5
ponto verde: 0.5 1+0.45+0.8*sen(0.8) | f(a) @ 1.05 1.5
ponto verde: 5 5.5+0.8*sen(8) | f(b) @ 5 6.8
passo: A curva sai de baixo e chega em cima.
passo: Escolha uma altura k entre as duas.
tracejado lilas: 0 3.4 6 3.4 | k @ 0.35 3.8
passo: Sem pular, a curva cruza essa linha. Ali está o c.
tracejado lilas: 0 3.4 6 3.4 | k @ 0.35 3.8
ponto ambar: 3.3637 3.4
tracejado ambar: 3.3637 0 3.3637 3.4 | c @ 3.65 0.6
```

## O uso número um: provar que há raiz

Se $f(a)$ é **negativo** e $f(b)$ é **positivo**, o zero está no meio. Logo, a curva cruza o eixo. Essa versão se chama **teorema de Bolzano**:

$$
f(a) \cdot f(b) < 0 \quad\Rightarrow\quad \text{existe raiz entre } a \text{ e } b
$$

**A equação $x^3 + x - 1 = 0$ tem solução?**

### 1. É contínua?

É um polinômio: sim.

### 2. Teste dois valores

$f(0) = 0^3 + 0 - 1 = -1$ e $f(1) = 1^3 + 1 - 1 = 1$
### 3. Mudou de sinal

O zero está entre $-1$ e $1$.

### 4. Conclua

Existe solução entre 0 e 1.

E sem resolver nada, porque a fórmula dessa equação é complicada.

## Localizar: a bissecção

O teorema diz que existe. Para chegar perto, **corte ao meio** e fique com a metade em que o sinal troca:

```conta
Os dois primeiros cortes, com a conta
\frac{0 + 1}{2} = 0,5 | o meio de $[0; 1]$
f(0,5) = 0,125 + 0,5 - 1 = -0,375 | negativo, e em 1 é positivo: a troca está em $[0,5; 1]$
\frac{0,5 + 1}{2} = 0,75 | o meio do novo intervalo
f(0,75) = 0,421875 + 0,75 - 1 \approx 0,172 | positivo, e em $0,5$ é negativo: a troca está em $[0,5; 0,75]$
```

Repetindo:

| Intervalo | Meio | Sinal de $f$ no meio |
| --- | --- | --- |
| $[0; 1]$ | $0,5$ | negativo |
| $[0,5; 1]$ | $0,75$ | positivo |
| $[0,5; 0,75]$ | $0,625$ | negativo |
| $[0,625; 0,75]$ | $0,6875$ | positivo |

A cada passo, o erro cai pela **metade**. Em 10 passos, fica $2^{10} = 1.024$ vezes menor. A raiz é cerca de $0,6823$.

## Equações que não são “igual a zero”

**$\cos x = x$ tem solução?**

```conta
Transformar em “igual a zero”
f(x) = \cos x - x | passe tudo para um lado: $\cos x = x$ quer dizer $f(x) = 0$
f(0) = 1 - 0 = 1 | positivo
f\left(\frac{\pi}{2}\right) = 0 - \frac{\pi}{2} \approx -1,57 | negativo
\text{existe } c \text{ com } \cos c = c | contínua e trocou de sinal: tem solução entre 0 e $\frac{\pi}{2}$
```

A solução fica em cerca de $0,739$: $\cos 0,739 \approx 0,739$.

## Os cuidados

> [!nao] Sem continuidade, não vale
>
> $\frac{1}{x}$ vale $-1$ em $x = -1$ e $1$ em $x = 1$. Trocou de sinal, mas **nunca** vale zero. Ela pula pelo infinito em $x = 0$. Confira a continuidade no intervalo **inteiro**.

> [!atencao] Mesmo sinal não quer dizer que não há raiz
>
> $x^2 - 1$ é positiva em $-2$ e em $2$, e tem duas raízes no meio. Quando o sinal não troca, o teorema **se cala**.

- Ele diz “existe **pelo menos** um”. Podem ser vários.
- Ele não diz **onde**.

## Indo mais fundo: dois lugares opostos com a mesma temperatura

Neste instante, existem dois pontos do equador, em lados **opostos** da Terra, com **exatamente** a mesma temperatura. A prova cabe em três linhas.

Para cada ângulo $\theta$ do equador, seja $d(\theta)$ a temperatura ali **menos** a do ponto oposto. Se $d(0)$ é zero, acabou. Se é, digamos, $+3$ (aqui 28 graus, do outro lado 25), dê meia-volta: no ponto oposto, a conta fica ao contrário, $d(180°) = 25 - 28 = -3$. A temperatura varia sem pular, então $d$ é contínua. De $+3$ para $-3$, passou pelo **zero**. Ali, as duas temperaturas são iguais.

Ninguém mediu nada, e a conclusão é certa. Essa é a força de um teorema de **existência**.

## Treine

**1.** Mostre que $x^5 - 3x + 1 = 0$ tem solução entre 0 e 1.

> [!resposta] Ver a resposta
>
> É um polinômio: contínua.
>
> $f(0) = 0 - 0 + 1 = 1$, positivo. $f(1) = 1 - 3 + 1 = -1$, negativo.
>
> Trocou de sinal: **tem** solução entre 0 e 1.

**2.** Você sobe uma trilha das 8 h às 12 h no sábado e desce pela mesma trilha, das 8 h às 12 h, no domingo. Há um lugar em que passou na mesma hora nos dois dias?

> [!resposta] Ver a resposta
>
> **Sim.** Seja $d$ a altura do sábado menos a do domingo, na mesma hora. Às 8 h você está embaixo no sábado e em cima no domingo: $d$ é negativo. Às 12 h é o contrário: positivo. Passou pelo zero.
>
> Outro jeito: imagine duas pessoas fazendo os dois trajetos no mesmo dia. Elas **se cruzam**.

**3.** Com intervalo inicial de tamanho 1, quantos cortes deixam a raiz presa em menos de $0,01$?

> [!resposta] Ver a resposta
>
> Cada corte divide o tamanho por 2. Depois de $n$ cortes, sobra $\frac{1}{2^n}$.
>
> $$
> \frac{1}{2^n} < \frac{1}{100} \quad\Rightarrow\quad 2^n > 100
> $$
>
> $2^6 = 64$ ainda não chega. $2^7 = 128$ chega: **7 cortes**.
