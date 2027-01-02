> [!definicao]
>
> **Provar com coordenadas** é pôr a figura em um par de eixos, dar **letras** aos pontos, e mostrar por conta que a afirmação vale sempre.

> [!analogia] Tirar a foto do ângulo certo
>
> O prédio é o mesmo. De um lado, a foto sai torta e cheia de fios. Do outro, retinha. Você não muda o prédio: muda **onde fica**. Escolher os eixos é escolher de onde fotografar.

```figura
titulo: Junte os meios dos lados
plano: -0.8 8 -1.4 6.4
altura: igual
controle: a 0.5 6 1.5 0.5
controle: b 2 5.5 5 0.5
leitura: mova um canto: a figura verde continua com os lados opostos paralelos
poligono neutro: 0 0 6 -1 7.5 4 a b
poligono verde: 3 -0.5 6.75 1.5 (7.5+a)/2 (4+b)/2 a/2 b/2
ponto ambar: a b
```

## O método

### 1. Escolha os eixos

um canto na origem, um lado no eixo $x$

### 2. Dê letras

e use a figura para economizar

### 3. Traduza

“meio”, “perpendicular”, “igual” viram contas

### 4. Calcule

até a afirmação aparecer

## Primeiro: a mediana do triângulo retângulo

**A mediana até a hipotenusa mede metade dela.**

O ângulo reto na origem, catetos nos eixos: $A(2a, 0)$, $B(0, 2b)$. O meio é $M(a, b)$.

```conta
Medir a mediana e a hipotenusa
M = \left(\frac{2a + 0}{2},\; \frac{0 + 2b}{2}\right) = (a, b) | o meio de $A$ e $B$
OM = \sqrt{a^2 + b^2} | distância da origem até $M$
AB = \sqrt{(0 - 2a)^2 + (2b - 0)^2} | distância entre as pontas da hipotenusa
AB = \sqrt{4a^2 + 4b^2} | os quadrados de $2a$ e $2b$
AB = \sqrt{4(a^2 + b^2)} = 2\sqrt{a^2 + b^2} | ponha 4 em evidência; $\sqrt{4} = 2$
AB = 2 \cdot OM | a mediana é metade da hipotenusa
```

Com catetos 6 e 8: a hipotenusa vai de $(6, 0)$ a $(0, 8)$ e mede 10. O meio é $(3, 4)$, a $\sqrt{9 + 16} = 5$ da origem. Metade.

> [!sim] Escreva $2a$, não $a$
>
> Se vai tirar meios, comece com o dobro, e as frações somem. É o tipo de esperteza que se aprende na segunda vez.

## Segundo: o quadrilátero de Varignon

**Os meios dos lados de qualquer quadrilátero formam um paralelogramo.** (É a figura.)

Cantos $2A, 2B, 2C, 2D$, como vetores. Meios: $A + B$, $B + C$, $C + D$, $D + A$.

```conta
Dois lados opostos da figura de dentro
\frac{2A + 2B}{2} = A + B | o meio do primeiro lado; os outros saem do mesmo jeito
(B + C) - (A + B) = C - A | a seta do primeiro meio ao segundo: o $B$ cancela
(C + D) - (D + A) = C - A | a seta do quarto meio ao terceiro: o $D$ cancela
C - A = C - A | o **mesmo** vetor: mesma direção e mesmo tamanho. É paralelogramo
```

Com números, no quadrilátero $(0, 0)$, $(6, 0)$, $(8, 6)$, $(2, 4)$: os meios são $(3, 0)$, $(7, 3)$, $(5, 5)$ e $(1, 2)$. Do primeiro ao segundo há $(4, 3)$. Do quarto ao terceiro, $(4, 3)$.

Nem usamos que os pontos estão em um plano. Vale para um quadrilátero **torto no espaço**.

## Terceiro: a lei do paralelogramo

**A soma dos quadrados das diagonais é a soma dos quadrados dos quatro lados.** Um canto na origem, vizinhos em $\vec{u}$ e $\vec{v}$. As diagonais são $\vec{u} + \vec{v}$ e $\vec{u} - \vec{v}$:

```conta
Somar os quadrados das diagonais
|\vec{u} + \vec{v}|^2 = |\vec{u}|^2 + 2\,\vec{u}\cdot\vec{v} + |\vec{v}|^2 | o quadrado da soma
|\vec{u} - \vec{v}|^2 = |\vec{u}|^2 - 2\,\vec{u}\cdot\vec{v} + |\vec{v}|^2 | o quadrado da diferença
\text{soma} = 2|\vec{u}|^2 + 2|\vec{v}|^2 | some as duas linhas: os termos $2\,\vec{u}\cdot\vec{v}$ se cancelam
```

O lado direito é a soma dos quatro lados ao quadrado, porque cada lado aparece duas vezes. Com $\vec{u} = (3, 1)$ e $\vec{v} = (1, 2)$: as diagonais são $(4, 3)$ e $(2, -1)$, e $25 + 5 = 30$. Os lados dão $2 \cdot 10 + 2 \cdot 5 = 30$.

> [!nao] Exemplo não é prova
>
> Mostrar que vale para $(3, 4)$ diz que vale para $(3, 4)$. A letra é o que faz valer para **todos**.

> [!nao] Não escolha um caso especial sem querer
>
> Pôr o triângulo em $(0, 0)$, $(2a, 0)$, $(a, b)$ parece geral, e é só o **isósceles**. O terceiro canto tem de ter letra própria nas duas casas.

## Coordenadas ou régua?

| Coordenadas | Geometria pura |
| --- | --- |
| sempre dá para começar | exige uma ideia |
| a conta pode ser longa | a prova é curta |
| garante a resposta | mostra o **porquê** |

Descartes inventou o método em 1637 justamente para trocar inspiração por rotina. Hoje, programas de computador provam teoremas de geometria assim, resolvendo os sistemas que aparecem.

## Treine

**1.** Prove que as diagonais de um retângulo são iguais.

> [!resposta] Ver a resposta
>
> Cantos $(0, 0)$, $(a, 0)$, $(a, b)$ e $(0, b)$.
>
> De $(0, 0)$ a $(a, b)$: $\sqrt{a^2 + b^2}$.
>
> De $(a, 0)$ a $(0, b)$: $\sqrt{(-a)^2 + b^2} = \sqrt{a^2 + b^2}$.
>
> As duas são **iguais**, para qualquer $a$ e $b$.

**2.** Prove que o segmento entre os meios de dois lados é metade do terceiro.

> [!resposta] Ver a resposta
>
> Cantos $(0, 0)$, $(2a, 0)$ e $(2b, 2c)$.
>
> O meio do lado que sai da origem até $(2b, 2c)$ é $(b, c)$. O do outro lado é $\left(\frac{2a + 2b}{2},\; \frac{0 + 2c}{2}\right) = (a + b,\; c)$.
>
> A mesma altura $c$: o segmento é **horizontal**, paralelo ao chão.
>
> Comprimento: $(a + b) - b = a$, **metade** de $2a$.

**3.** Que eixos usar para um losango?

> [!resposta] Ver a resposta
>
> As diagonais de um losango se cortam no meio e em ângulo reto, como os eixos.
>
> Ponha os eixos nas **diagonais**: cantos $(\pm a, 0)$ e $(0, \pm b)$.
>
> Confira: de $(a, 0)$ a $(0, b)$ há $\sqrt{a^2 + b^2}$, e os outros três lados dão o mesmo.
