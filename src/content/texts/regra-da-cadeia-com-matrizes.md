> [!definicao]
>
> Se $\vec{x} \to \vec{y} \to \vec{z}$, a derivada do caminho inteiro é o **produto** das [jacobianas](/conceitos/jacobiano):

$$
\frac{\partial \vec{z}}{\partial \vec{x}} = \frac{\partial \vec{z}}{\partial \vec{y}}\,\frac{\partial \vec{y}}{\partial \vec{x}}
$$

> [!analogia] O telefone sem fio, ao contrário
>
> A mensagem passou por dez pessoas e saiu errada. Para saber de quem é a culpa, você vai do **último** ao primeiro: “quanto do erro veio de você, e quanto você já recebeu torto?”. Cada um responde uma vez. Ir do primeiro ao último exigiria repetir a brincadeira inteira para cada suspeito.

```figura
titulo: A conta vai, a culpa volta
plano: -0.4 10.6 -0.8 4.4
altura: igual
eixos: nenhum
passo: Ida: cada etapa transforma e passa adiante.
disco verde: 1 2 0.6
disco verde: 4 2 0.6
disco verde: 7 2 0.6
disco ambar: 9.8 2 0.45
seta neutro: 1.7 2 3.3 2 | A @ 2.5 2.5
seta neutro: 4.7 2 6.3 2 | σ @ 5.5 2.5
seta neutro: 7.7 2 9.3 2 | erro @ 8.5 2.5
passo: Volta: a derivada do erro atravessa as mesmas etapas, de trás para a frente.
disco verde: 1 2 0.6
disco verde: 4 2 0.6
disco verde: 7 2 0.6
disco ambar: 9.8 2 0.45
seta erro: 9.3 1.7 7.7 1.7 | começa aqui @ 8.6 1.1
seta erro: 6.3 1.7 4.7 1.7
seta erro: 3.3 1.7 1.7 1.7
```

## Passo a passo

**$\vec{y} = A\vec{x}$ e $E = \lVert \vec{y} - \vec{t} \rVert^2$, com $A = \begin{pmatrix} 1 & 2 \\ 0 & 3 \end{pmatrix}$, $\vec{x} = (1, 1)$, $\vec{t} = (2, 5)$.**

### 1. Ida

$\vec{y} = (3, 3)$, erro $(1, -2)$, $E = 5$

### 2. Derivada em y

$2(1, -2) = (2, -4)$

### 3. Atravessa A

$A^T(2, -4) = (2, -8)$: derivada em $\vec{x}$

### 4. E em A

$(2, -4)\,\vec{x}^{\,T} = \begin{pmatrix} 2 & 2 \\ -4 & -4 \end{pmatrix}$

As duas regras da volta, para $\vec{y} = A\vec{x}$ e $\vec{g} = \frac{\partial E}{\partial \vec{y}}$:

$$
\frac{\partial E}{\partial \vec{x}} = A^T\vec{g} \qquad \frac{\partial E}{\partial A} = \vec{g}\,\vec{x}^{\,T}
$$

São só essas. O resto é repetição.

## Funções casa a casa

Se $\vec{y} = \sigma(\vec{x})$ aplica a mesma função em cada casa, a jacobiana é **diagonal**, e multiplicar por ela é um [Hadamard](/conceitos/produto-de-hadamard):

$$
\frac{\partial E}{\partial \vec{x}} = \sigma'(\vec{x}) \odot \vec{g}
$$

> [!nao] A ordem importa agora
>
> Com números, $f'g' = g'f'$. Com matrizes, não. A etapa **de fora** fica à esquerda. Trocou, ou o formato não encaixa, ou encaixa e está errado.

## Por que de trás para a frente

O produto é $J_4J_3J_2J_1$, e a saída final é **um número**: $J_4$ é uma linha só. Digamos que as outras são $1000 \times 1000$.

| Ordem | Contas |
| --- | --- |
| do começo | cerca de 2 bilhões |
| do fim | cerca de 3 milhões |

É [a ordem dos parênteses](/conceitos/multiplicar-matrizes-mais-rapido): linha vezes matriz é barato, matriz vezes matriz é caro. Todo o aprendizado de máquina moderno depende desta tabelinha. O nome disso é **retropropagação**.

> [!sim] O preço é memória
>
> Na volta, a regra $\vec{g}\,\vec{x}^{\,T}$ precisa do $\vec{x}$ da **ida**. Então é preciso guardar tudo o que passou. Por isso treinar um modelo ocupa muito mais memória que usá-lo.

## Sumir ou explodir

Um produto de 50 matrizes se comporta como uma [potência](/conceitos/potencias-de-matrizes). Se elas costumam encolher, $0,9^{50} \approx 0,005$: a culpa não chega às primeiras camadas, e elas não aprendem. Se costumam esticar, $1,1^{50} \approx 117$: explode. Muita engenharia de redes existe para manter esse produto perto de 1.

## Treine

**1.** Jacobianas $2 \times 3$ (de fora) e $3 \times 5$. Tamanho do produto?

> [!resposta] Ver a resposta
>
> $2 \times 5$: 5 entradas, 2 saídas.

**2.** $\vec{y} = A\vec{x}$, $\vec{g} = (1, 0)$, $A = \begin{pmatrix} 4 & 7 \\ 1 & 2 \end{pmatrix}$. Derivada em $\vec{x}$?

> [!resposta] Ver a resposta
>
> $A^T\vec{g} = (4, 7)$.

**3.** E em $A$, com $\vec{x} = (2, 3)$?

> [!resposta] Ver a resposta
>
> $\begin{pmatrix} 2 & 3 \\ 0 & 0 \end{pmatrix}$.
