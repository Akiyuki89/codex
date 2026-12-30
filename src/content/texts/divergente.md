> [!definicao]
>
> O **divergente** mede, em cada ponto, quanto o campo **se espalha**: o que sai menos o que entra, por unidade de volume.

$$
\operatorname{div} \vec{F} = \nabla \cdot \vec{F} = \frac{\partial P}{\partial x} + \frac{\partial Q}{\partial y} + \frac{\partial R}{\partial z}
$$

> [!analogia] A roda de gente na praça
>
> Desenhe um círculo de giz no chão de uma praça movimentada e conte: quantos entram, quantos saem. Se entram 10 e saem 10, é só passagem. Se saem mais do que entram, há uma **saída de metrô** lá dentro. Se entram mais do que saem, há uma **entrada**. O divergente é essa contagem, com o círculo encolhido até um ponto.

```figura
titulo: O que sai do círculo menos o que entra
plano: -2.6 2.6 -2.1 2.1
altura: igual
passo: Fonte: só sai. Divergente positivo.
campo verde: x y 0.65
circulo ambar: 0 0 0.9
passo: Ralo: só entra. Divergente negativo.
campo erro: -x -y 0.65
circulo ambar: 0 0 0.9
passo: Passagem: entra e sai igual. Divergente zero.
campo lilas: 1 0.4 0.65
circulo ambar: 0 0 0.9
passo: Giro: nada atravessa a borda. Zero também.
campo lilas: -y x 0.65
circulo ambar: 0 0 0.9
```

## Calcular

Cada componente é derivada na **própria** variável. O resultado é um **número**, não um vetor.

**$\vec{F} = (x^2,\, xy,\, 3z)$.**

### 1. P em x

$2x$

### 2. Q em y

$x$

### 3. R em z

$3$

### 4. Some

$\operatorname{div} \vec{F} = 3x + 3$

Em $x = 2$, é 9: fonte forte. Em $x = -1$, zero. Em $x = -3$, $-6$: ralo.

> [!nao] Somar todas as derivadas
>
> $P$ só é derivada em $x$, $Q$ só em $y$, $R$ só em $z$. As cruzadas pertencem ao [rotacional](/conceitos/rotacional).

> [!nao] Dar um vetor como resposta
>
> $(2x, x, 3)$ não é o divergente. Falta **somar**.

## De onde vem a fórmula

Uma caixinha de largura $dx$. Na parede esquerda entra $P$. Na direita sai $P + P_x\, dx$. Saldo: $P_x\, dx$. O mesmo vale para as outras duas direções. Some, e divida pelo volume.

```figura
titulo: Setas que crescem: sai mais do que entra
plano: -2.6 2.6 -1.5 1.5
altura: igual
eixos: nenhum
retangulo neutro: -0.7 -0.8 1.4 1.6
passo: Entra pela esquerda.
seta verde: -1.4 -0.4 -0.75 -0.4
seta verde: -1.4 0.4 -0.75 0.4
texto verde: -1.7 0 | entra 2
passo: Sai pela direita, mais forte. A diferença nasceu lá dentro.
seta verde: -1.4 -0.4 -0.75 -0.4
seta verde: -1.4 0.4 -0.75 0.4
texto verde: -1.7 0 | entra 2
seta ambar: 0.75 -0.4 2.1 -0.4
seta ambar: 0.75 0.4 2.1 0.4
texto ambar: 1.6 0 | sai 4
texto lilas: 0 0 | + 2
```

## O que o sinal conta

| Divergente | Nome | Exemplo |
| --- | --- | --- |
| $> 0$ | fonte | ar esquentando |
| $< 0$ | sorvedouro | ar esfriando |
| $= 0$ | solenoidal | água, campo magnético |

> [!atencao] Setas compridas não bastam
>
> O campo constante $(100, 0)$ é fortíssimo e tem divergente **zero**. O que conta é a **mudança** de um ponto para o vizinho.

> [!atencao] As setas se abrem, mas dá zero
>
> Em $\frac{(x, y, z)}{r^3}$, o campo da gravidade com sinal trocado, as setas se afastam e **enfraquecem** na medida exata. Divergente zero em todo ponto, menos na origem. Toda a fonte está concentrada lá.

## Propriedades

- $\operatorname{div}(\vec{F} + \vec{G}) = \operatorname{div}\vec{F} + \operatorname{div}\vec{G}$
- $\operatorname{div}(k\vec{F}) = k\operatorname{div}\vec{F}$
- $\operatorname{div}(g\vec{F}) = g\operatorname{div}\vec{F} + \nabla g \cdot \vec{F}$

A lista completa está em [propriedades do nabla](/conceitos/propriedades-do-operador-nabla).

## Indo mais fundo: o engarrafamento fantasma

Em uma estrada, chame de $\rho$ quantos carros há por quilômetro e de $\vec{v}$ a velocidade deles. Carros não surgem nem somem. Então, se saem mais carros de um trecho do que entram, a densidade ali **cai**:

$$
\frac{\partial \rho}{\partial t} + \operatorname{div}(\rho\, \vec{v}) = 0
$$

É a **equação da continuidade**. Ela não fala de carros: fala de tudo o que se conserva. Vale para água, ar, carga elétrica e até para a probabilidade na física quântica. Na estrada, junte a ela o fato de que motoristas freiam quando está cheio, e surge uma surpresa: **ondas** de congestionamento que andam para **trás**, sem acidente nem obra. Você fica parado, a fila anda e, no fim, não havia nada. Em 2008, pesquisadores japoneses reproduziram o efeito com 22 carros em uma pista circular. Bastou pedir que todos andassem à mesma velocidade.

## Treine

**1.** Divergente de $(x^3,\, y^3)$.

> [!resposta] Ver a resposta
>
> $3x^2 + 3y^2$.

**2.** Divergente de $(yz,\, xz,\, xy)$.

> [!resposta] Ver a resposta
>
> Zero.

**3.** Ache $a$ para que $(ax,\, 3y,\, -5z)$ tenha divergente zero.

> [!resposta] Ver a resposta
>
> $a + 3 - 5 = 0$: $a = 2$.
