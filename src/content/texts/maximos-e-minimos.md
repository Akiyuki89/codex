> [!definicao]
>
> Um **máximo local** é um ponto mais alto que os **vizinhos**. Um **máximo global** é mais alto que **todos** os pontos do domínio. Para mínimos, a mesma ideia, ao contrário. Os dois juntos se chamam **extremos**.

> [!analogia] O morro e a serra
>
> O morro do seu bairro é o ponto mais alto **dali**: máximo local. O Pico da Neblina é o mais alto do **Brasil**: máximo global do país. Todo pico de país é também o mais alto da sua vizinhança. Mas quase nenhum morro de bairro é o mais alto do país.

```figura
titulo: Locais e globais
plano: -0.5 7 -0.5 6
altura: 280
curva verde: 3+0.9*sen(2*x)+0.3*x 0 6.6
passo: Os topos: mais altos que os vizinhos.
ponto ambar: 0.869 4.147 | local @ 0.9 4.8
ponto ambar: 4.011 5.089 | global @ 4 5.7
passo: Os vales: mais baixos que os vizinhos.
ponto lilas: 2.273 2.794 | local @ 2.3 2.1
ponto lilas: 5.414 3.736 | local @ 5.4 3.1
passo: O mínimo global é o mais baixo de todos. A ponta esquerda, com 3, perde por pouco.
ponto lilas: 0 3
ponto erro: 2.273 2.794 | é este! @ 2.3 2.1
```

## Global em um intervalo fechado

[Weierstrass](/conceitos/teorema-de-weierstrass) garante que existem. [Fermat](/conceitos/teorema-de-fermat-e-pontos-criticos) dá os suspeitos.

**$f(x) = 2x^3 - 9x^2 + 12x$ em $[0, 3]$.**

### 1. Pontos críticos

$6x^2 - 18x + 12 = 0$: $x = 1$ e $x = 2$

### 2. Junte as pontas

$0$ e $3$

### 3. Calcule f em todos

$f(0) = 0$, $f(1) = 5$, $f(2) = 4$, $f(3) = 9$

### 4. Compare

Mínimo $0$ em $x = 0$; máximo $9$ em $x = 3$

Nem foi preciso saber quais eram topo ou vale. Só **comparar**.

> [!atencao] Calcule f, não f'
>
> No passo 3, use a função **original**. A derivada já fez o trabalho dela.

## Local: dois testes

**Teste da primeira derivada.** Olhe a troca de sinal, como em [crescimento e decrescimento](/conceitos/crescimento-e-decrescimento). Funciona sempre.

**Teste da segunda derivada.** Mais rápido, quando $f'(c) = 0$:

| $f''(c)$ | Forma | No ponto há |
| --- | --- | --- |
| positiva | tigela $\cup$ | mínimo local |
| negativa | boné $\cap$ | máximo local |
| zero | não se sabe | volte ao primeiro teste |

No exemplo, $f''(x) = 12x - 18$. $f''(1) = -6$: máximo local. $f''(2) = 6$: mínimo local.

> [!sim] Positivo é um sorriso
>
> Segunda derivada positiva, curva sorrindo: o ponto é o **fundo** do sorriso, um mínimo. Negativa, triste: o ponto é o **alto** da boca.

> [!nao] “f'' = 0, então não é extremo”
>
> $x^4$ tem $f''(0) = 0$ e um mínimo em 0. $x^3$ tem $f''(0) = 0$ e nada. O teste apenas **não decide**.

## Sem intervalo fechado

Pode não haver máximo ou mínimo. Além dos pontos críticos, veja para onde a função vai nas bordas.

**$f(x) = x^2 e^{-x}$ para $x \ge 0$.** Críticos: $x = 0$ e $x = 2$. Valores: $f(0) = 0$, $f(2) = \frac{4}{e^2} \approx 0,54$. E $\lim_{x \to \infty} f = 0$. Então o máximo global é $0,54$, e o mínimo, 0.

> [!sim] Se há um só crítico
>
> Função contínua em um intervalo, com **um único** ponto crítico, e ele é um mínimo local: é o mínimo **global**. Para haver outro ponto mais baixo, a curva teria de fazer outra virada, e haveria outro ponto crítico.

## Valor ou lugar?

- “Qual é o lucro **máximo**?” pede $f(c)$, em reais.
- “Quantas peças dão o lucro máximo?” pede $c$, em peças.

## Indo mais fundo: presos no morro errado

Imagine andar no nevoeiro procurando o ponto mais **baixo** do terreno. Você sente a inclinação do chão e desce. Quando fica plano, para. Chegou a um **mínimo local**. É o global? No nevoeiro, não há como saber.

Esse é um dos grandes problemas práticos da ciência. Quem projeta rotas, dobra proteínas no computador ou treina uma IA procura o fundo de um terreno com milhões de dimensões. Um truque comum é **chacoalhar**: às vezes dar um passo para cima de propósito, para escapar do vale raso. Outro é começar de muitos lugares diferentes.

Há um caso em que a preocupação some: quando a curva é **uma tigela só**, com $f'' > 0$ em toda parte. Aí todo mínimo local é global. Funções assim se chamam **convexas**, e quem formula um problema torce para que ele seja uma delas.

## Treine

**1.** Ache o máximo e o mínimo de $x^3 - 3x$ em $[0, 2]$.

> [!resposta] Ver a resposta
>
> Crítico $x = 1$. Valores: $0$, $-2$, $2$. Mínimo $-2$, máximo $2$.

**2.** Classifique os críticos de $f(x) = x^4 - 2x^2$ pela segunda derivada.

> [!resposta] Ver a resposta
>
> $f'' = 12x^2 - 4$. Em 0: $-4$, máximo local. Em $\pm 1$: $8$, mínimos locais.

**3.** $f(x) = x^3$ tem máximo global na reta toda?

> [!resposta] Ver a resposta
>
> Não. Cresce sem parar.
