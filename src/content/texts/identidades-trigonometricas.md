> [!definicao]
>
> Uma **identidade** é uma igualdade verdadeira para **todos** os ângulos em que os dois lados existem. Uma **equação** é verdadeira só para **alguns**. A equação se resolve. A identidade se **usa**, para trocar um lado pelo outro.

> [!analogia] Apelidos
>
> “Francisco” e “Chico” são a mesma pessoa. Dependendo da conversa, um nome é mais prático. Trocar um pelo outro não muda quem ele é. Uma identidade é um **apelido** entre expressões: $1 - \operatorname{sen}^2 x$ e $\cos^2 x$ são sempre o mesmo número, com roupas diferentes.

```figura
titulo: Equação corta em pontos, identidade cobre a curva
plano: 0 2*pi -1.6 1.6
altura: 220
marcas: pi/2 1
passo: sen x = 0,5 é uma equação: as duas linhas se encontram só em alguns pontos.
curva verde: sen(x)
curva lilas: 0.5
ponto ambar: pi/6 0.5
ponto ambar: 5*pi/6 0.5
passo: cos x = sen(x + 90°) é uma identidade: uma curva fica exatamente em cima da outra.
curva verde: cos(x)
ponto lilas: 0*pi/4 sen(0*pi/4+pi/2)
ponto lilas: 1*pi/4 sen(1*pi/4+pi/2)
ponto lilas: 2*pi/4 sen(2*pi/4+pi/2)
ponto lilas: 3*pi/4 sen(3*pi/4+pi/2)
ponto lilas: 4*pi/4 sen(4*pi/4+pi/2)
ponto lilas: 5*pi/4 sen(5*pi/4+pi/2)
ponto lilas: 6*pi/4 sen(6*pi/4+pi/2)
ponto lilas: 7*pi/4 sen(7*pi/4+pi/2)
ponto lilas: 8*pi/4 sen(8*pi/4+pi/2)
texto lilas: pi 0.9 | duas fórmulas, uma curva só
```

## Equação ou identidade?

| Igualdade | Tipo | Vale para |
| --- | --- | --- |
| $\operatorname{sen} x = 0,5$ | equação | $30°$, $150°$… |
| $\operatorname{sen}^2 x + \cos^2 x = 1$ | identidade | todo $x$ |
| $\operatorname{sen} x = \cos x$ | equação | $45°$, $225°$… |

**Um teste rápido:** escolha um ângulo qualquer e calcule os dois lados. Se forem diferentes, **não é** identidade, e acabou. Se forem iguais, *talvez* seja: teste não é [prova](/conceitos/tipos-de-demonstracao).

## A caixa de ferramentas

Quase toda prova usa só estas:

$$
\operatorname{sen}^2 x + \cos^2 x = 1 \qquad \tg x = \frac{\operatorname{sen} x}{\cos x}
$$

$$
\sec x = \frac{1}{\cos x} \qquad \operatorname{cossec} x = \frac{1}{\operatorname{sen} x} \qquad \operatorname{cotg} x = \frac{\cos x}{\operatorname{sen} x}
$$

E a álgebra de sempre: juntar frações, pôr em evidência, [fatorar](/conceitos/expressoes-algebricas-e-fatoracao).

## O método

1. Comece pelo lado **mais complicado**. É mais fácil simplificar do que enfeitar.
2. Troque tudo por **seno e cosseno**, se não vir nada melhor.
3. **Junte** as frações.
4. Procure um $\operatorname{sen}^2 + \cos^2$ escondido.
5. Olhe para o outro lado de vez em quando: ele é o destino.

## Prova 1: trocar e cortar

**Mostre que $\dfrac{1 - \cos^2 x}{\operatorname{sen} x \cos x} = \tg x$.**

$$
\frac{\overbrace{1 - \cos^2 x}^{\operatorname{sen}^2 x}}{\operatorname{sen} x \cos x} = \frac{\operatorname{sen}^2 x}{\operatorname{sen} x \cos x} = \frac{\operatorname{sen} x}{\cos x} = \tg x
$$

O lado esquerdo virou o direito. Está provado.

## Prova 2: juntar frações

**Mostre que $\tg x + \operatorname{cotg} x = \sec x \cdot \operatorname{cossec} x$.**

Passe para seno e cosseno e junte:

$$
\frac{\operatorname{sen} x}{\cos x} + \frac{\cos x}{\operatorname{sen} x} = \frac{\operatorname{sen}^2 x + \cos^2 x}{\operatorname{sen} x \cos x} = \frac{1}{\operatorname{sen} x \cos x}
$$

E $\frac{1}{\operatorname{sen} x \cos x}$ é $\frac{1}{\cos x} \cdot \frac{1}{\operatorname{sen} x}$, que é $\sec x \cdot \operatorname{cossec} x$. Provado.

## Prova 3: multiplicar pelo parceiro

**Mostre que $\dfrac{\operatorname{sen} x}{1 - \cos x} = \dfrac{1 + \cos x}{\operatorname{sen} x}$.**

O $1 - \cos x$ embaixo incomoda. Multiplique em cima e embaixo por $1 + \cos x$. Aparece uma diferença de quadrados:

$$
\frac{\operatorname{sen} x (1 + \cos x)}{(1 - \cos x)(1 + \cos x)} = \frac{\operatorname{sen} x(1 + \cos x)}{1 - \cos^2 x} = \frac{\operatorname{sen} x(1 + \cos x)}{\operatorname{sen}^2 x}
$$

Corte um seno: $\frac{1 + \cos x}{\operatorname{sen} x}$. Provado.

> [!nao] Passar termos de um lado para o outro
>
> Na equação, pode. Na **prova**, não: ao mover termos, você já está supondo que a igualdade é verdadeira, e é isso que se quer mostrar. Transforme **um** lado, ou os dois separadamente, até se encontrarem.

## Indo mais fundo: o detalhe do domínio

A identidade vale onde os **dois lados existem**. Em $\frac{1 - \cos^2 x}{\operatorname{sen} x \cos x} = \tg x$, o lado esquerdo não existe em $x = 0$, porque divide por $\operatorname{sen} 0 = 0$. O direito existe e vale 0.

Isso não derruba a identidade, mas obriga a dizer: “para todo $x$ em que os dois lados estão definidos”. É o mesmo cuidado de cortar um fator em uma [função racional](/conceitos/funcoes-racionais): a fórmula simplificada pode aceitar pontos que a original não aceitava.

## Treine

**1.** $\operatorname{sen} 2x = 2\operatorname{sen} x$ é identidade?

> [!resposta] Ver a resposta
>
> Teste $x = 30°$: $\operatorname{sen} 60° \approx 0,87$ e $2 \cdot 0,5 = 1$. Diferentes: **não é**.

**2.** Prove que $\cos x \cdot \tg x = \operatorname{sen} x$.

> [!resposta] Ver a resposta
>
> $\cos x \cdot \frac{\operatorname{sen} x}{\cos x} = \operatorname{sen} x$.

**3.** Prove que $(\operatorname{sen} x + \cos x)^2 = 1 + 2\operatorname{sen} x \cos x$.

> [!resposta] Ver a resposta
>
> Abra o quadrado: $\operatorname{sen}^2 x + 2\operatorname{sen} x \cos x + \cos^2 x$. O primeiro e o último somam 1.
