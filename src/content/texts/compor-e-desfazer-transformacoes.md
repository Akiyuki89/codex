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

---

```conta
O produto $AB$, casa a casa
0 \cdot 1 + (-1) \cdot 0 = 0 | linha 1 de $A$, coluna 1 de $B$
0 \cdot 0 + (-1) \cdot (-1) = 1 | linha 1, coluna 2
1 \cdot 1 + 0 \cdot 0 = 1 | linha 2, coluna 1
1 \cdot 0 + 0 \cdot (-1) = 0 | linha 2, coluna 2
AB = \begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix} | o espelho em $y = x$
```

```conta
Seguir o ponto $(3, 1)$
(3, 1) \;\to\; (3, -1) | espelhe no eixo $x$
(3, -1) \;\to\; (1, 3) | gire 90°: $(x, y) \to (-y, x)$
\begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}\begin{pmatrix} 3 \\ 1 \end{pmatrix} = \begin{pmatrix} 1 \\ 3 \end{pmatrix} | pela matriz composta, de uma vez só: igual
```

Na ordem contrária, $BA = \begin{pmatrix} 0 & -1 \\ -1 & 0 \end{pmatrix}$: o espelho em $y = -x$. Outro. O mesmo ponto: $(3, 1) \to (-1, 3) \to (-1, -3)$.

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

```conta
Girar e esticar só na horizontal
R = \begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix} \quad E = \begin{pmatrix} 2 & 0 \\ 0 & 1 \end{pmatrix} | giro de 90° e escala 2, 1
ER(1, 0) = E(0, 1) = (0, 1) | gire primeiro: a seta ficou em pé, e esticar na horizontal não a afeta
RE(1, 0) = R(2, 0) = (0, 2) | estique primeiro: a seta dobrou, e depois girou
```

Com a escala igual, $2I$, não há diferença: $(2I)R = 2R = R(2I)$.

## Combinações com nome

- Dois espelhos: um **giro**, com o dobro do ângulo entre eles.
- Duas projeções na mesma reta: a própria projeção.
- Projetar e depois girar: nunca mais se recupera o original.

```conta
Dois espelhos, com ângulos
\varphi \;\to\; 2\alpha - \varphi | espelhar na reta de ângulo $\alpha$ leva a seta de ângulo $\varphi$ para aqui
2\alpha - \varphi \;\to\; 2\beta - (2\alpha - \varphi) | agora espelhe na reta de ângulo $\beta$
= \varphi + 2(\beta - \alpha) | abra: o sinal do $\varphi$ voltou
2(\beta - \alpha) | todo ângulo ganhou o mesmo tanto: é um **giro**, do dobro do ângulo entre os espelhos
```

Nos espelhos do eixo $x$ ($0°$) e da reta $y = x$ ($45°$), o giro é de $2 \cdot 45° = 90°$.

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

```conta
Por que a ordem se inverte
C^{-1}B^{-1}A^{-1} \cdot ABC | multiplique pela sequência original
= C^{-1}B^{-1}(A^{-1}A)BC | no meio, $A^{-1}$ encontra $A$
= C^{-1}(B^{-1}B)C | viraram identidade; agora $B^{-1}$ encontra $B$
= C^{-1}C = I | sobrou nada: desfez tudo
```

```conta
Ida e volta com $(1, 2)$
(1, 2) \;\to\; (1 + 3 \cdot 2, \; 2) = (7, 2) | cisalhe com $k = 3$
(7, 2) \;\to\; (-2, 7) | gire 90°
(-2, 7) \;\to\; (7, 2) | para voltar, o **último** sai primeiro: gire $-90°$, $(x, y) \to (y, -x)$
(7, 2) \;\to\; (7 - 3 \cdot 2, \; 2) = (1, 2) | e cisalhe com $k = -3$
```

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
> $R^2$ é o giro de 180°, que vale $-I$.
>
> $R^3 = R^2 \cdot R = -R$: troque todos os sinais de $R$.
>
> $$
> \begin{pmatrix} 0 & 1 \\ -1 & 0 \end{pmatrix}
> $$
>
> É o giro de 270°, ou $-90°$.

**2.** Quero cisalhar com $C$ e depois projetar com $P$. Que produto escrevo?

> [!resposta] Ver a resposta
>
> No ponto, $C$ age primeiro: $C\vec{v}$. Depois $P$ age no resultado: $P(C\vec{v}) = (PC)\vec{v}$.
>
> O produto é $PC$.

**3.** Como desfazer “estique por 3 e depois gire 20°”?

> [!resposta] Ver a resposta
>
> O que se fez foi $RE$: esticar, depois girar. A volta é $(RE)^{-1} = E^{-1}R^{-1}$.
>
> Lido da direita para a esquerda: gire $-20°$ e **depois** encolha por 3.
>
> Aqui a escala é igual nas duas direções, então a ordem nem faria diferença. Com fatores diferentes, faria.
