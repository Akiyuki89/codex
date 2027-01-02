> [!definicao]
>
> O **limite lateral** olha para um lado só. Pela **esquerda**, $x$ é um pouco **menor** que $a$. Pela **direita**, um pouco **maior**.

$$
\lim_{x \to a^{\verde{-}}} f(x) \quad\text{(esquerda)} \qquad\qquad \lim_{x \to a^{\lilas{+}}} f(x) \quad\text{(direita)}
$$

> [!analogia] O corredor com duas portas
>
> Uma sala tem uma porta em cada ponta. Quem entra pela esquerda sai no 2º andar. Quem entra pela direita sai no 4º, porque há um degrau enorme no meio. Se alguém pergunta “em que andar fica o meio da sala?”, as duas pessoas **discordam**. Só há resposta quando as duas portas levam ao mesmo andar.

```figura
titulo: Um degrau em x = 2
plano: -0.5 5 -0.5 5
altura: 270
passo: Pela esquerda, a curva chega na altura 2.
curva verde: 0.5*x+1 0 2
seta verde: 0.9 0.5 1.8 0.5
aberto verde: 2 2 | 2 @ 2.35 1.8
passo: Pela direita, chega na altura 4.
curva lilas: 5-0.5*x 2 5
seta lilas: 3.1 0.5 2.2 0.5
ponto lilas: 2 4 | 4 @ 1.65 4.2
passo: 2 não é 4: os laterais existem, mas o limite não.
curva verde: 0.5*x+1 0 2
curva lilas: 5-0.5*x 2 5
aberto verde: 2 2 | 2 @ 2.35 1.8
ponto lilas: 2 4 | 4 @ 1.65 4.2
segmento erro: 2 2.2 2 3.8 | sem acordo @ 3.1 2.7
```

## A regra do acordo

$$
\lim_{x \to a} f(x) = L \quad\Leftrightarrow\quad \lim_{x \to a^-} f(x) = \lim_{x \to a^+} f(x) = L
$$

São duas exigências: os dois laterais **existem**, e são o **mesmo** número.

## Quando vale a pena separar os lados

Na maioria das funções, os dois lados concordam, e ninguém precisa separar. Separe quando a **regra muda** no ponto:

- funções [definidas por partes](/conceitos/funcoes-por-partes);
- [módulos](/conceitos/modulo-valor-absoluto), que trocam de regra quando o de dentro zera;
- divisões em que o de baixo vai a **zero**;
- raízes, que só existem de um lado.

## Exemplo 1: por partes

$$
f(x) = \begin{cases} x^2 & \text{se } x < 3 \\ 2x + 3 & \text{se } x \ge 3 \end{cases}
$$

```conta
Um lado de cada vez
\lim_{x \to 3^-} f(x) = \lim_{x \to 3^-} x^2 = 3^2 = 9 | à esquerda, $x < 3$: vale a regra de cima
\lim_{x \to 3^+} f(x) = \lim_{x \to 3^+} (2x + 3) = 2 \cdot 3 + 3 = 9 | à direita, $x > 3$: vale a de baixo
9 = 9 | os dois lados concordam
\lim_{x \to 3} f(x) = 9 | então o limite existe
```

Com números: $f(2,99) = 2,99^2 = 8,94$ e $f(3,01) = 2 \cdot 3,01 + 3 = 9,02$.

As duas curvas são diferentes e se **emendam** na mesma altura.

## Exemplo 2: módulo

```conta
Abrir o módulo: $\lim_{x \to 0} \frac{\lvert x \rvert}{x}$
x > 0: \; \lvert x \rvert = x \Rightarrow \frac{x}{x} = 1 | à direita, o módulo não muda nada. Ex.: $\frac{0,1}{0,1} = 1$
x < 0: \; \lvert x \rvert = -x \Rightarrow \frac{-x}{x} = -1 | à esquerda, ele troca o sinal. Ex.: $\frac{0,1}{-0,1} = -1$
1 \neq -1 | sem acordo: o limite **não existe**
```

## Exemplo 3: descobrir o número que emenda

**Que valor de $k$ faz o limite em 1 existir?**

$$
f(x) = \begin{cases} kx + 2 & \text{se } x < 1 \\ x^2 + 4 & \text{se } x \ge 1 \end{cases}
$$

```conta
Forçar o acordo
\lim_{x \to 1^-} (kx + 2) = k \cdot 1 + 2 = k + 2 | à esquerda, a regra de cima
\lim_{x \to 1^+} (x^2 + 4) = 1 + 4 = 5 | à direita, a de baixo
k + 2 = 5 | os dois lados precisam dar o mesmo número
k = 3 | passe o 2. Confira: $3 \cdot 1 + 2 = 5$
```

```figura
titulo: Mexa no k até as duas partes se encontrarem
plano: -1 3 -2 9
altura: 270
controle: k -1 6 0 0.5
leitura: esquerda = {k+2}   direita = 5
curva verde: k*x+2 -1 1
curva lilas: x^2+4 1 3
aberto verde: 1 k+2
ponto lilas: 1 5
```

> [!nao] $a^-$ não é um número negativo
>
> $\lim_{x \to 5^-}$ usa valores como $4,9$ e $4,99$, todos positivos. O sinalzinho diz **de que lado** se chega. Para chegar a $-5$ pela esquerda, use $-5,1$, que é menor.

## Quando um dos lados nem existe

$\sqrt{x}$ só existe a partir do zero. Não há como chegar a 0 pela esquerda. Nesse caso, só o lateral da direita faz sentido:

$$
\lim_{x \to 0^+} \sqrt{x} = 0
$$

Nas **pontas** de um domínio, trabalha-se com o lado que existe.

## Indo mais fundo: preços que saltam

Uma transportadora cobra 20 reais até 5 kg, e 32 reais acima disso. O custo de um pacote de $5,000$ kg é 20. O de $5,001$ kg é 32.

$$
\lim_{p \to 5^-} C(p) = 20 \qquad\qquad \lim_{p \to 5^+} C(p) = 32
$$

A diferença, 12 reais, é o **tamanho do salto**. Quem despacha um pacote com quase 5 kg quer saber de que lado está. Faixas de imposto, tarifas e classificações saltam assim, e nelas uma balança levemente errada muda tudo.

O imposto de renda por faixas é feito para **não** saltar: cada alíquota incide só sobre a parte que passou do limite. Os laterais concordam, e ninguém perde dinheiro por ganhar um real a mais.

## Treine

**1.** $f(x) = x + 1$ se $x < 2$, e $f(x) = 5 - x$ se $x \ge 2$. Existe limite em 2?

> [!resposta] Ver a resposta
>
> Esquerda ($x < 2$): $2 + 1 = 3$. Direita ($x \ge 2$): $5 - 2 = 3$.
>
> Os dois concordam: existe e vale **3**.

**2.** Quanto é $\lim_{x \to 4^-} \frac{\lvert x - 4 \rvert}{x - 4}$?

> [!resposta] Ver a resposta
>
> À esquerda de 4, $x - 4$ é negativo. Ex.: $3,9 - 4 = -0,1$.
>
> O módulo de um negativo troca o sinal: $\lvert x - 4 \rvert = -(x - 4)$.
>
> $$
> \frac{-(x - 4)}{x - 4} = -1
> $$
>
> O lateral é **−1**.

**3.** O piso de $x$ é o inteiro logo abaixo. Quanto valem os laterais dele em 3?

> [!resposta] Ver a resposta
>
> Pela esquerda: $2,9$; $2,99$; $2,999$ têm piso 2. O lateral é **2**.
>
> Pela direita: $3,1$; $3,01$; $3,001$ têm piso 3. O lateral é **3**.
>
> Como $2 \neq 3$, o limite em 3 não existe.
