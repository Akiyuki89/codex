> [!definicao]
>
> O **domínio** é o conjunto de tudo o que pode **entrar** na função. O **contradomínio** é o conjunto de onde as respostas **podem** sair. A **imagem** é o que **sai de fato**.

> [!analogia] A máquina de lanches
>
> O **domínio** são os botões que existem no painel. Apertar um botão que não existe não faz sentido. O **contradomínio** é o catálogo impresso na porta. A **imagem** são os lanches que caem mesmo: se um item do catálogo não tem botão, ele nunca cai.

```figura
titulo: As flechas da função
plano: 0 12 0 8
altura: igual
eixos: nenhum
parametrica verde: 2.6+1.5*cos(t) 4+3.3*sen(t) 0 2*pi | domínio @ 2.6 7.7
parametrica lilas: 9.4+1.5*cos(t) 4+3.3*sen(t) 0 2*pi | contradomínio @ 9.4 7.7
passo: À esquerda, quem entra. À direita, as respostas possíveis.
ponto verde: 2.6 5.8 | 1
ponto verde: 2.6 4 | 2
ponto verde: 2.6 2.2 | 3
ponto lilas: 9.4 6.2 | 1
ponto lilas: 9.4 4.9 | 4
ponto lilas: 9.4 3.3 | 7
ponto lilas: 9.4 1.9 | 9
passo: De cada ponto do domínio sai uma flecha, e só uma: f(x) = x².
ponto verde: 2.6 5.8 | 1
ponto verde: 2.6 4 | 2
ponto verde: 2.6 2.2 | 3
ponto lilas: 9.4 6.2 | 1
ponto lilas: 9.4 4.9 | 4
ponto lilas: 9.4 3.3 | 7
ponto lilas: 9.4 1.9 | 9
seta neutro: 3 5.8 9 6.2
seta neutro: 3 4 9 4.9
seta neutro: 3 2.2 9 1.9
passo: A imagem são só os atingidos: 1, 4 e 9. O 7 ficou sem flecha.
ponto verde: 2.6 5.8 | 1
ponto verde: 2.6 4 | 2
ponto verde: 2.6 2.2 | 3
ponto ambar: 9.4 6.2 | 1
ponto ambar: 9.4 4.9 | 4
ponto erro: 9.4 3.3 | 7
ponto ambar: 9.4 1.9 | 9
seta neutro: 3 5.8 9 6.2
seta neutro: 3 4 9 4.9
seta neutro: 3 2.2 9 1.9
```

## Achar o domínio: três proibições

Quando o exercício dá só a fórmula, a pergunta é: **que números quebram a conta?** Com o que você sabe até agora, são três suspeitos.

### 1. Zero embaixo da fração

$f(x) = \frac{5}{x - 3}$ exige $x - 3 \neq 0$.

Domínio: todos os reais, menos o 3.

### 2. Raiz par de número negativo

$g(x) = \sqrt{x - 4}$ exige $x - 4 \ge 0$.

Domínio: $[4, +\infty)$. Na raiz **cúbica** não há problema: $\sqrt[3]{-8} = -2$.

### 3. Logaritmo de zero ou negativo

$h(x) = \log(x + 2)$ exige $x + 2 > 0$.

Domínio: $(-2, +\infty)$.

### 4. Tudo junto

$p(x) = \frac{\sqrt{x}}{x - 5}$ exige $x \ge 0$ **e** $x \neq 5$. Quando há várias exigências, vale a **interseção**: $[0, 5) \cup (5, +\infty)$.

```conta
As exigências, resolvidas
\frac{5}{x - 3}: \; x - 3 \ne 0 \Rightarrow x \ne 3 | em 3, a conta seria $\frac{5}{0}$
\sqrt{x - 4}: \; x - 4 \ge 0 \Rightarrow x \ge 4 | em 4 a raiz é $\sqrt{0} = 0$: pode
\log(x + 2): \; x + 2 > 0 \Rightarrow x > -2 | em $-2$ seria $\log 0$: não pode
\sqrt{10 - 2x}: \; 10 \ge 2x \Rightarrow x \le 5 | mais um: aqui o $x$ tem um limite em cima
```

> [!atencao] Na vida real há outras proibições
>
> Se $f(x)$ é o preço de $x$ camisetas, a fórmula aceita $x = -2,5$, mas a loja não. O problema também limita o domínio.

## Ler no gráfico

Imagine duas lanternas. Uma ilumina a curva de cima para baixo, e a sombra no chão é o **domínio**. A outra ilumina de lado, e a sombra na parede é a **imagem**.

```figura
titulo: As sombras da curva
plano: -1 7 -1 6
altura: 260
passo: A curva vai de x = 1 até x = 6.
curva neutro: 1+(x-3)^2/2.25 1 6
ponto neutro: 1 1+4/2.25
ponto neutro: 6 5
passo: A sombra no chão é o domínio: [1, 6].
curva neutro: 1+(x-3)^2/2.25 1 6
segmento verde: 1 0 6 0 | domínio @ 3.5 -0.7
tracejado verde: 1 0 1 1+4/2.25
tracejado verde: 6 0 6 5
passo: A sombra na parede é a imagem: [1, 5]. O ponto mais baixo conta, mesmo sem ser ponta.
curva neutro: 1+(x-3)^2/2.25 1 6
segmento lilas: 0 1 0 5 | imagem @ 1 5.4
tracejado lilas: 0 1 3 1
tracejado lilas: 0 5 6 5
```

> [!nao] Calcular só as pontas
>
> Nas pontas, a curva acima vale $2,78$ e $5$. Quem responde “imagem de $2,78$ a $5$” esquece que no meio ela **desce até 1**. Olhe a curva inteira.

## Achar a imagem pela fórmula

Pergunte até onde a expressão consegue ir.

- $f(x) = x^2$: um quadrado nunca é negativo. Imagem: $[0, +\infty)$.
- $f(x) = x^2 + 3$: o menor valor do quadrado é 0. Imagem: $[3, +\infty)$.
- $f(x) = 5 - \sqrt{x}$: a raiz só tira. Imagem: $(-\infty, 5]$.

```conta
Construir a imagem de $5 - \sqrt{x}$
\sqrt{x} \ge 0 | comece do pedaço que você conhece
-\sqrt{x} \le 0 | vezes $-1$: o sinal vira
5 - \sqrt{x} \le 5 | some 5
x = 0: \; 5 \qquad x = 9: \; 2 \qquad x = 100: \; -5 | chega em 5 e desce sem parar
```

Quando não dá para ver, faça o caminho contrário: chame a saída de $y$, isole o $x$ e veja para quais $y$ a conta funciona. Em $y = \frac{x + 1}{x - 2}$:

```conta
Isolar o $x$
y(x - 2) = x + 1 | multiplique os dois lados por $x - 2$
xy - 2y = x + 1 | abra o parêntese
xy - x = 2y + 1 | quem tem $x$ para um lado, o resto para o outro
x(y - 1) = 2y + 1 | $x$ em evidência
x = \frac{2y + 1}{y - 1} | divida por $y - 1$: só dá se $y \ne 1$
y = 3: \; x = \frac{7}{2} \Rightarrow \frac{3,5 + 1}{3,5 - 2} = \frac{4,5}{1,5} = 3 | teste: o 3 é mesmo atingido
```

Só o $y = 1$ quebra. A imagem é $\mathbb{R} - \{1\}$.

## Indo mais fundo: injetora, sobrejetora e bijetora

Três nomes difíceis para ideias simples. Pense em pessoas escolhendo cadeiras:

| Nome | Nas cadeiras | Nas flechas |
| --- | --- | --- |
| **injetora** | ninguém senta no colo de ninguém | saídas nunca se repetem |
| **sobrejetora** | nenhuma cadeira sobra | a imagem é o contradomínio inteiro |
| **bijetora** | uma pessoa por cadeira, sem sobrar | as duas coisas |

Em símbolos, injetora quer dizer:

$$
f(a) = f(b) \;\Rightarrow\; a = b
$$

```conta
Testar duas funções
2a + 1 = 2b + 1 \Rightarrow 2a = 2b \Rightarrow a = b | $f(x) = 2x + 1$: saídas iguais obrigam entradas iguais. **Injetora**
a^2 = b^2 \Rightarrow a = b \text{ ou } a = -b | $f(x) = x^2$: sobra outra saída
3^2 = (-3)^2 = 9 | 3 e $-3$ sentaram na mesma cadeira: **não** é injetora
```

No gráfico, o teste agora é com a régua **deitada**: se alguma reta horizontal toca a curva duas vezes, há saída repetida, e a função **não** é injetora.

A bijetora é a que pode ser **desfeita**, assunto da [função inversa](/conceitos/funcao-inversa). E ela serve para comparar infinitos: se dá para casar os elementos de dois conjuntos um a um, eles têm o mesmo tamanho. Os naturais e os números pares casam por $n \mapsto 2n$. Há tantos pares quanto naturais, mesmo parecendo metade.

## Treine

**1.** Ache o domínio de $f(x) = \sqrt{6 - 2x}$.

> [!resposta] Ver a resposta
>
> A raiz pede $6 - 2x \ge 0$.
>
> Some $2x$: $6 \ge 2x$. Divida por 2: $3 \ge x$.
>
> Domínio: **$(-\infty, 3]$**. Em 3, a raiz é $\sqrt{0}$, que pode.

**2.** Ache o domínio de $g(x) = \dfrac{1}{\sqrt{x - 1}}$.

> [!resposta] Ver a resposta
>
> A raiz pede $x - 1 \ge 0$, e o denominador pede que ela não seja zero. Juntas: $x > 1$. Domínio: $(1, +\infty)$.

**3.** $f(x) = x^2$, dos reais nos reais, é injetora? É sobrejetora?

> [!resposta] Ver a resposta
>
> Injetora? $f(3) = 9$ e $f(-3) = 9$: repete saída. **Não.**
>
> Sobrejetora? $x^2 = -1$ não tem solução real: o $-1$ fica sem flecha, e sobra cadeira. **Não.**
