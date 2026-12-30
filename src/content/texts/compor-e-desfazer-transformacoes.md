> [!definicao]
>
> Aplicar $B$ e **depois** $A$ é aplicar uma só transformação, de matriz $AB$:

$$
A(B\vec{v}) = (AB)\vec{v}
$$

> [!analogia] A linha de montagem
>
> A peça passa pela máquina que corta, depois pela que dobra. No papel do engenheiro está escrito *dobra(corta(peça))*: a primeira a trabalhar é a que está **mais perto** da peça. E inverter as máquinas não dá o mesmo produto: dobrar e depois cortar faz outra coisa.

```figura
titulo: Girar e esticar, nas duas ordens
plano: -3.4 4.4 -1 4.4
altura: igual
passo: A figura.
poligono neutro: 0 0 2 0 2 1 0 1
passo: Primeiro gira 45°.
poligono neutro: 0 0 1.414 1.414 0.707 2.121 -0.707 0.707
passo: Depois estica 2 na horizontal: os cantos deixaram de ser retos.
poligono neutro: 0 0 1.414 1.414 0.707 2.121 -0.707 0.707
poligono verde: 0 0 2.828 1.414 1.414 2.121 -1.414 0.707
passo: Ao contrário, esticar e depois girar: continua um retângulo.
poligono verde: 0 0 2.828 1.414 1.414 2.121 -1.414 0.707
poligono lilas: 0 0 2.828 2.828 2.121 3.536 -0.707 0.707
```

## Montar a composta

**Primeiro espelhe no eixo $x$, depois gire 90°.**

### 1. Espelho

$B = \begin{pmatrix} 1 & 0 \\ 0 & -1 \end{pmatrix}$

### 2. Giro

$A = \begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix}$

### 3. Produto AB

$\begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}$

### 4. Reconheça

É o espelho em $y = x$

Na ordem contrária, $BA = \begin{pmatrix} 0 & -1 \\ -1 & 0 \end{pmatrix}$: o espelho em $y = -x$. Outro.

> [!nao] A frase e a fórmula andam ao contrário
>
> “Espelhe, depois gire” se escreve **gire · espelhe**. Leia a fórmula da direita para a esquerda.

## Quem comuta

| Par | A ordem importa? |
| --- | --- |
| duas rotações no plano | não |
| duas escalas nos eixos | não |
| escala igual ($2, 2$) com qualquer uma | não |
| rotação e escala desigual | **sim** |
| duas reflexões | **sim**, em geral |
| rotações em 3D | **sim** |

## Combinações com nome

- Dois espelhos: um **giro**, com o dobro do ângulo entre eles.
- Duas projeções na mesma reta: a própria projeção.
- Projetar e depois girar: nunca mais se recupera o original.

O determinante acompanha: $\det(AB) = \det A \cdot \det B$. Dois espelhos, $(-1)(-1) = 1$: tinha de ser giro.

## Desfazer

Existe volta quando $\det \neq 0$, e a volta é a [inversa](/conceitos/matriz-inversa):

| Fez | Desfaz |
| --- | --- |
| girar $\theta$ | girar $-\theta$ |
| esticar por $s$ | esticar por $\frac{1}{s}$ |
| cisalhar $k$ | cisalhar $-k$ |
| espelhar | espelhar de novo |
| projetar | **impossível** |

E para uma sequência, o filme ao contrário:

$$
(ABC)^{-1} = C^{-1}B^{-1}A^{-1}
$$

## Agrupar vale dinheiro

Um boneco tem ombro, braço, antebraço, mão. A posição do dedo é o produto de várias matrizes: $M = M_{\text{ombro}}M_{\text{braço}}M_{\text{antebraço}}M_{\text{mão}}$. Multiplica-se **uma vez** e aplica-se o resultado aos milhares de pontos da mão. Como o produto é associativo, dá no mesmo.

> [!sim] Por que uma rede neural precisa de dobras
>
> Cem camadas lineares seguidas são $A_{100} \cdots A_2A_1$: **uma** matriz só. Seria uma camada fantasiada de cem. A dobra entre elas, como “negativo vira zero”, impede a fusão, e é isso que dá poder à rede.

## Partir em vez de juntar

O caminho contrário é o tema do fim do módulo: dada uma matriz, escrevê-la como sequência de movimentos simples. Toda matriz, sem exceção, é **girar, esticar nos eixos, girar**. É a [SVD](/conceitos/decomposicao-em-valores-singulares).

## Treine

**1.** Gire 90° três vezes. Que matriz é?

> [!resposta] Ver a resposta
>
> $R^3$: giro de 270°, ou $-90°$: $\begin{pmatrix} 0 & 1 \\ -1 & 0 \end{pmatrix}$.

**2.** Quero cisalhar com $C$ e depois projetar com $P$. Que produto escrevo?

> [!resposta] Ver a resposta
>
> $PC$.

**3.** Como desfazer “estique por 3 e depois gire 20°”?

> [!resposta] Ver a resposta
>
> Gire $-20°$ e **depois** encolha por 3.
