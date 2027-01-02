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

```conta
Suspeitos e comparação
f'(x) = 6x^2 - 18x + 12 | derive
6(x^2 - 3x + 2) = 6(x - 1)(x - 2) = 0 | evidência; produto 2 e soma 3
x = 1 \text{ e } x = 2 | os críticos; junte as pontas, **0** e **3**
f(0) = 0 \qquad f(1) = 2 - 9 + 12 = 5 | calcule a função **original** nos quatro
f(2) = 16 - 36 + 24 = 4 \qquad f(3) = 54 - 81 + 36 = 9 | o menor e o maior da lista decidem
\text{mínimo } 0 \text{ em } x = 0; \text{ máximo } 9 \text{ em } x = 3 | os dois estão nas pontas
```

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

No exemplo:

```conta
O teste nos dois críticos
f''(x) = (6x^2 - 18x + 12)' = 12x - 18 | derive a derivada
f''(1) = 12 - 18 = -6 | negativa, boné: **máximo local** em 1
f''(2) = 24 - 18 = 6 | positiva, tigela: **mínimo local** em 2
```

Por que funciona? Se $f'(c) = 0$ e $f''(c) > 0$, a derivada está **crescendo** e passa por zero em $c$: era negativa antes e é positiva depois. Desceu e subiu: vale.

> [!sim] Positivo é um sorriso
>
> Segunda derivada positiva, curva sorrindo: o ponto é o **fundo** do sorriso, um mínimo. Negativa, triste: o ponto é o **alto** da boca.

> [!nao] “f'' = 0, então não é extremo”
>
> $x^4$ tem $f''(0) = 0$ e um mínimo em 0. $x^3$ tem $f''(0) = 0$ e nada. O teste apenas **não decide**.

## Sem intervalo fechado

Pode não haver máximo ou mínimo. Além dos pontos críticos, veja para onde a função vai nas bordas.

**$f(x) = x^2 e^{-x}$ para $x \ge 0$.**

```conta
Críticos, ponta e infinito
f'(x) = 2xe^{-x} - x^2e^{-x} | produto com cadeia
= xe^{-x}(2 - x) = 0 \Rightarrow x = 0 \text{ ou } x = 2 | $e^{-x}$ nunca zera
f(0) = 0 \qquad f(2) = 4e^{-2} \approx 0,54 | os valores
\lim_{x \to \infty} \frac{x^2}{e^x} = 0 | a borda sem ponta: a exponencial vence
\text{máximo } 0,54 \text{ e mínimo } 0 | nenhum valor passa disso, nem lá longe
```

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
> $f' = 3x^2 - 3 = 0$ dá $x = 1$ e $x = -1$; só o 1 está em $[0, 2]$.
>
> $f(0) = 0$, $f(1) = 1 - 3 = -2$, $f(2) = 8 - 6 = 2$.
>
> **Mínimo $-2$** em $x = 1$; **máximo $2$** em $x = 2$.

**2.** Classifique os críticos de $f(x) = x^4 - 2x^2$ pela segunda derivada.

> [!resposta] Ver a resposta
>
> $f' = 4x^3 - 4x = 4x(x^2 - 1)$: críticos $0$, $1$ e $-1$. E $f'' = 12x^2 - 4$.
>
> $f''(0) = -4$: **máximo local**. $f''(\pm 1) = 12 - 4 = 8$: **mínimos locais**.

**3.** $f(x) = x^3$ tem máximo global na reta toda?

> [!resposta] Ver a resposta
>
> Não. Dê um candidato qualquer, como 1.000: em $x = 11$ ela já vale $1.331$. Cresce sem parar.
