> [!definicao]
>
> O teorema fundamental do cálculo e os de Green, Stokes e Gauss são o **mesmo** teorema, em dimensões diferentes:

$$
\text{soma da derivada no } \textbf{interior} = \text{valor na } \textbf{borda}
$$

> [!analogia] O extrato do banco
>
> Para saber quanto o saldo mudou no mês, some **todos** os lançamentos, um por um. Ou olhe só o **primeiro** e o **último** saldo. O que acontece no meio se cancela, e a informação aparece inteira nas pontas. Os cinco teoremas são essa conta. O “mês” pode ser um intervalo, uma curva, um terreno, uma casca ou um sólido.

```figura
titulo: O interior e a borda, em cada dimensão
plano: -2.6 2.6 -1.5 2.5
altura: igual
eixos: nenhum
passo: Intervalo: a borda são dois pontos.
segmento3 lilas: 0 -1.8 0.4 0 1.8 0.4
ponto3 ambar: 0 -1.8 0.4 | a
ponto3 ambar: 0 1.8 0.4 | b
passo: Curva: a borda também são dois pontos.
curva3 lilas: 0.6*cos(1.5*t) t 0.6+0.5*sen(1.3*t) -1.7 1.7
ponto3 ambar: 0.6*cos(2.55) -1.7 0.6-0.5*sen(2.21) | A
ponto3 ambar: 0.6*cos(2.55) 1.7 0.6+0.5*sen(2.21) | B
passo: Região plana: a borda é uma curva fechada.
superficie3 lilas: u*cos(v) u*sen(v) 0 0 1.7 0 2*pi
curva3 ambar: 1.7*cos(t) 1.7*sen(t) 0 0 2*pi
passo: Superfície torta: a borda ainda é uma curva fechada.
superficie3 lilas: 1.7*sen(u)*cos(v) 1.7*sen(u)*sen(v) 1.7*cos(u) 0 pi/2 0 2*pi
curva3 ambar: 1.7*cos(t) 1.7*sen(t) 0 0 2*pi
passo: Sólido: a borda é a casca inteira.
superficie3 ambar: 1.4*sen(u)*cos(v) 1.4*sen(u)*sen(v) 0.5+1.4*cos(u) 0 pi 0 2*pi
```

## Os cinco, lado a lado

| Teorema | Interior | Borda |
| --- | --- | --- |
| [Fundamental](/conceitos/teorema-fundamental-do-calculo) | intervalo | 2 pontos |
| [De linha](/conceitos/teorema-fundamental-das-integrais-de-linha) | curva | 2 pontos |
| [Green](/conceitos/teorema-de-green) | região | curva |
| [Stokes](/conceitos/teorema-de-stokes) | superfície | curva |
| [Gauss](/conceitos/teorema-de-gauss) | sólido | casca |

E as fórmulas, do interior para a borda:

$$
\int_a^b f'\, dx = f(b) - f(a)
$$

$$
\int_C \nabla f \cdot d\vec{r} = f(B) - f(A)
$$

$$
\iint_D (Q_x - P_y)\, dA = \oint_C \vec{F} \cdot d\vec{r}
$$

$$
\iint_S (\nabla \times \vec{F}) \cdot \vec{n}\, dS = \oint_C \vec{F} \cdot d\vec{r}
$$

$$
\iiint_E \nabla \cdot \vec{F}\, dV = \iint_S \vec{F} \cdot \vec{n}\, dS
$$

Do lado esquerdo, sempre uma **derivada**: $f'$, gradiente, rotacional, divergente. Do lado direito, a função **sem** derivar.

## Por que todos funcionam

Divida o interior em pedacinhos. Cada pedacinho tem a sua borda. Onde dois se encostam, a borda comum é contada **duas vezes, em sentidos opostos**, e se cancela. Só sobra a borda do todo.

No caso mais simples, um intervalo cortado em três, dá para ver o cancelamento inteiro:

```conta
Uma soma que se desmonta
[f(1) - f(0)] + [f(2) - f(1)] + [f(3) - f(2)] | a mudança em cada pedaço: direita menos esquerda
= -f(0) + \verde{f(1) - f(1)} + \lilas{f(2) - f(2)} + f(3) | cada ponto do meio aparece com mais e com menos
= f(3) - f(0) | só as pontas sobrevivem
```

Com $f(x) = x^2$: $1 + 3 + 5 = 9$, e $f(3) - f(0) = 9$. Em Green, o papel dos pontos do meio é das **linhas** do meio. Em Gauss, das **paredes**.

## O mesmo campo nas três dimensões

Veja a frase funcionando com contas curtas:

```conta
Interior de um lado, borda do outro
\int_0^2 2x\, dx = 4 \quad \text{e} \quad 2^2 - 0^2 = 4 | intervalo: derivada de $x^2$ e as duas pontas
\iint_D 2\, dA = 2\pi \quad \text{e} \quad \oint -y\, dx + x\, dy = 2\pi | disco de raio 1: rotacional 2 e a volta na borda
\iiint_E 3\, dV = 4\pi \quad \text{e} \quad \iint_S (x, y, z) \cdot \vec{n}\, dS = 4\pi | bola de raio 1: divergente 3 e a casca de área $4\pi$
```

## Qual usar?

### 1. O que o enunciado pede?

Integral de linha ou fluxo?

### 2. Linha, campo conservativo

Potencial: chegada menos partida

### 3. Linha, curva fechada

No plano, Green. No espaço, Stokes

### 4. Fluxo, superfície fechada

Gauss

### 5. Fluxo, superfície aberta

É de um rotacional? Stokes. Senão, tampe e use Gauss

> [!sim] O teste de dez segundos
>
> Antes de qualquer conta, calcule o rotacional ou o divergente. Se der **zero** ou constante, o problema acabou.

```conta
O roteiro em um problema: fluxo de $(x + e^{yz},\; 2y,\; z)$ para fora de uma bola de raio 3
\text{fluxo, casca fechada} \Rightarrow \text{Gauss} | o passo 4 do roteiro
\nabla \cdot \vec{F} = 1 + 2 + 1 = 4 | $e^{yz}$ não tem $x$ e some
\iiint 4\, dV = 4 \cdot \frac{4}{3}\pi \cdot 27 | constante vezes o volume
= 4 \cdot 36\pi = 144\pi | direto na casca, seria uma página de conta
```

## A borda da borda

A borda de um disco é um círculo, e o círculo não tem pontas: a borda dele é **vazia**. A borda de uma bola é uma esfera, sem borda. Sempre: **a borda de uma borda é vazia**.

Traduzindo pelos teoremas, isso vira “derivar duas vezes dá zero”:

$$
\nabla \times \nabla f = \vec{0} \qquad\qquad \nabla \cdot (\nabla \times \vec{F}) = 0
$$

As duas [identidades do nabla](/conceitos/propriedades-do-operador-nabla), que pareciam coincidência, são um fato de **geometria**.

> [!nao] Esquecer as condições
>
> O campo e as derivadas precisam existir em **todo** o interior. Um ponto ruim lá dentro, e a igualdade quebra. Curva e casca precisam ser fechadas.

## Indo mais fundo: uma linha para todos

No século XX, com a linguagem das **formas diferenciais**, o matemático Élie Cartan e outros escreveram os cinco teoremas, e os de qualquer dimensão, em uma linha:

$$
\int_M d\omega = \int_{\partial M} \omega
$$

$M$ é o interior, $\partial M$ a borda, e $d$ a derivada certa para cada caso. É considerada uma das fórmulas mais bonitas da matemática.

E não é só estética. As quatro **equações de Maxwell**, que descrevem toda a eletricidade, o magnetismo e a luz, são frases sobre divergentes e rotacionais. Os teoremas traduzem cada uma para fluxos e circulações, que se medem com aparelhos. Combinando-as no papel, Maxwell calculou, na década de 1860, a velocidade das ondas que previam. Deu um valor muito próximo ao da **luz**. Foi assim, com cálculo vetorial, que a humanidade descobriu o que a luz é.

## Treine

**1.** Que teorema usar para o fluxo para fora de uma lata fechada?

> [!resposta] Ver a resposta
>
> É fluxo, e a lata com fundo e tampa é uma superfície fechada: **Gauss**.
>
> Uma integral tripla do divergente no lugar de três superfícies: lateral, fundo e tampa.

**2.** E para a circulação em um triângulo no plano?

> [!resposta] Ver a resposta
>
> É uma volta fechada, e no plano: **Green**.
>
> Uma integral dupla no lugar de três segmentos.

**3.** Qual é a borda de um cilindro sem tampas?

> [!resposta] Ver a resposta
>
> Em cima ele termina em um círculo, e embaixo, em outro: **dois círculos**.
>
> Pela regra da mão direita, eles são percorridos em sentidos opostos.
