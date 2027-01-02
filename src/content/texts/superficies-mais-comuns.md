> [!definicao]
>
> Poucas superfícies aparecem o tempo todo em Cálculo 3. Reconhecer cada uma **pela equação** poupa metade do trabalho dos exercícios.

> [!analogia] Reconhecer pela sombra
>
> Você reconhece um amigo pela silhueta. Com superfícies, a silhueta é o **corte**. Fatie com um plano deitado: deu círculo? Fatie em pé: deu parábola? Então é a tigela. Dois cortes bastam para identificar quase todas.

```figura
titulo: Seis formas para reconhecer de longe
plano: -3.2 3.2 -2.6 3.4
altura: igual
eixos: nenhum
passo: Plano: tudo com expoente 1.
superficie verde: 0.8+0.3*x-0.25*y -2 2 -2 2
passo: Paraboloide, a tigela: z = x² + y².
superficie3 verde: u*cos(v) u*sen(v) u^2*0.9 0 1.7 0 2*pi
passo: Sela: z = x² − y². Sobe para um lado, desce para o outro.
superficie lilas: 0.6+0.35*x^2-0.35*y^2 -2 2 -2 2
passo: Cone: z² = x² + y².
superficie3 ambar: u*cos(v) u*sen(v) 1.4*u-0.6 0 1.8 0 2*pi
passo: Cilindro: x² + y² = r². O z está livre.
superficie3 verde: 1.4*cos(u) 1.4*sen(u) v 0 2*pi -0.8 2
passo: Esfera: x² + y² + z² = r².
superficie3 lilas: 1.8*sen(u)*cos(v) 1.8*sen(u)*sen(v) 0.5+1.8*cos(u) 0 pi 0 2*pi
```

## A tabela

| Superfície | Equação |
| --- | --- |
| plano | $ax + by + cz = d$ |
| esfera | $x^2 + y^2 + z^2 = r^2$ |
| paraboloide | $z = x^2 + y^2$ |
| sela | $z = x^2 - y^2$ |
| cone | $z^2 = x^2 + y^2$ |
| cilindro | $x^2 + y^2 = r^2$ |
| elipsoide | $\frac{x^2}{a^2} + \frac{y^2}{b^2} + \frac{z^2}{c^2} = 1$ |

## Desenhar um plano

**$2x + 3y + z = 6$.** Ache onde ele fura cada eixo, zerando as outras duas letras:

### 1. Eixo x

$2x = 6$: $(3, 0, 0)$

### 2. Eixo y

$3y = 6$: $(0, 2, 0)$

### 3. Eixo z

$z = 6$: $(0, 0, 6)$

### 4. Ligue

O triângulo é o pedaço visível

```conta
Por que zerar duas letras funciona
2\verde{x} + 3\lilas{y} + \ambar{z} = 6 | no eixo $x$, todo ponto é do tipo $(x, 0, 0)$
2\verde{x} + 3 \cdot \lilas{0} + \ambar{0} = 6 \Rightarrow x = 3 | dois pedaços somem; divida por 2
2 \cdot \verde{0} + 3\lilas{y} + \ambar{0} = 6 \Rightarrow y = 2 | no eixo $y$ sobrevive o $y$; divida por 3
2 \cdot \verde{0} + 3 \cdot \lilas{0} + \ambar{z} = 6 \Rightarrow z = 6 | no eixo $z$ sobra o $z$ sozinho
```

Um quarto ponto para conferir: em $(1, 1, 1)$, $2 + 3 + 1 = 6$. Ele também está no plano, no meio do triângulo.

```figura
titulo: Três furos, um triângulo
plano: -3 3 -2.2 6.2
altura: igual
eixos: nenhum
eixos3 neutro: 3.6 2.9 6.5 | x y z
poligono3 verde: 3 0 0 0 2 0 0 0 6
ponto3 ambar: 3 0 0
ponto3 ambar: 0 2 0
ponto3 ambar: 0 0 6
```

## Falta uma letra?

No **plano**, $x^2 + y^2 = 4$ é um círculo. No **espaço**, a mesma equação é um **cilindro**: o $z$ não aparece, então pode ser qualquer um. O círculo se arrasta para cima e para baixo.

Vale para qualquer curva. $z = \operatorname{sen} x$, sem $y$, é a onda arrastada na direção $y$: uma telha.

```figura
titulo: Uma onda arrastada na direção y: uma telha
plano: -5 5 -2.6 2.6
altura: igual
eixos: nenhum
vista: 60 30
superficie3 verde: u v 0.8*sen(1.5*u) -3.6 3.6 -2 2
```

## Tigela ou cone?

Os dois têm cortes redondos quando fatiados deitados. A diferença está no **bico**.

- $z = x^2 + y^2$: de lado, é uma parábola. Fundo **liso**.
- $z = \sqrt{x^2 + y^2}$: de lado, é $\lvert x \rvert$. Ponta **aguda**, sem derivada.

Veja a diferença nos números, perto do fundo, andando no eixo $x$:

| $x$ | tigela, $x^2$ | cone, $\lvert x \rvert$ |
| --- | --- | --- |
| $-0,1$ | 0,01 | 0,1 |
| 0 | 0 | 0 |
| 0,1 | 0,01 | 0,1 |

E $z = \sqrt{r^2 - x^2 - y^2}$ é a metade de cima da **esfera**:

```conta
Da raiz até a esfera
z = \sqrt{r^2 - x^2 - y^2} | a raiz nunca é negativa, então $z \ge 0$
z^2 = r^2 - x^2 - y^2 | eleve os dois lados ao quadrado
x^2 + y^2 + z^2 = r^2 | junte os quadrados: a distância até a origem é sempre $r$
```

## Reconhecer pelos cortes, com contas

Troque $z$ por um número e olhe a curva que sobra.

```conta
Cortar o cone $z^2 = x^2 + y^2$
z = 2: \; x^2 + y^2 = 4 | deitado, na altura 2: círculo de raio 2
z = 5: \; x^2 + y^2 = 25 | na altura 5, raio 5: o raio cresce no mesmo ritmo da altura
y = 0: \; z^2 = x^2 \Rightarrow z = \pm x | em pé, pelo meio: duas retas que se cruzam no bico
```

```conta
Cortar a sela $z = x^2 - y^2$
y = 0: \; z = x^2 | um corte em pé: parábola para cima
x = 0: \; z = -y^2 | o outro corte em pé: parábola para baixo
z = 1: \; x^2 - y^2 = 1 | deitado: uma hipérbole, nunca um círculo
```

## Mover e virar

- $z = x^2 + y^2 + 3$: tigela 3 acima.
- $z = (x - 1)^2 + (y + 2)^2$: fundo em $(1, -2)$.
- $z = 4 - x^2 - y^2$: tigela **de cabeça para baixo**, com o topo em 4.

São as [transformações](/conceitos/deslocar-esticar-e-refletir-graficos) de sempre, com uma direção a mais.

> [!nao] Achar que x² + y² = 4 é sempre círculo
>
> Pergunte: estamos no plano ou no espaço? Em integrais triplas, é quase sempre o **cilindro**.

## Na dúvida, complete quadrados

Que superfície é $x^2 + y^2 + z^2 - 4x + 2z = 4$? Junte as letras iguais e monte quadrados perfeitos:

```conta
Achar o centro e o raio da esfera
(\verde{x^2 - 4x}) + y^2 + (\lilas{z^2 + 2z}) = 4 | agrupe cada letra com a sua
x^2 - 4x + 4 = (x - 2)^2 | falta 4 para fechar: metade de $-4$, ao quadrado
z^2 + 2z + 1 = (z + 1)^2 | falta 1: metade de 2, ao quadrado
(x - 2)^2 + y^2 + (z + 1)^2 = 4 + 4 + 1 | o que entrou de um lado entra do outro
(x - 2)^2 + y^2 + (z + 1)^2 = 3^2 | esfera de centro $(2, 0, -1)$ e raio 3
```

Prova: o ponto $(5, 0, -1)$ está a 3 do centro. Na equação do começo: $25 + 0 + 1 - 20 - 2 = 4$. Confere.

## Indo mais fundo: a batata frita e a torre

A **sela** é a única da lista que se curva para lados opostos no mesmo ponto. Isso a torna muito rígida: para dobrá-la, é preciso esticar o material. A batata de pacote empilhável tem esse formato em parte por isso: resiste sem quebrar e encaixa na vizinha.

E ela guarda uma surpresa. A sela é toda torta e, mesmo assim, por cada ponto dela passam **duas retas** inteiramente contidas na superfície. Dá para construí-la só com varetas **retas**. Arquitetos aproveitam: coberturas de concreto em forma de sela são moldadas com tábuas comuns. As torres de usina, com a cintura fina, usam uma prima dela, o hiperboloide, com a mesma propriedade. Formas curvas, feitas de peças retas.

```conta
As duas retas da sela pelo ponto $(0, 0, 0)$
z = x^2 - y^2 = (x - y)(x + y) | a diferença de quadrados vira um produto
y = x: \; z = 0 \cdot 2x = 0 | o primeiro fator zera: a altura é 0 na diagonal inteira
y = -x: \; z = 2x \cdot 0 = 0 | o segundo zera: outra reta deitada, dentro da superfície torta
```

## Treine

Diga a superfície.

**1.** $z = 9 - x^2 - y^2$

> [!resposta] Ver a resposta
>
> Deitado, em $z = 0$: $x^2 + y^2 = 9$, um círculo de raio 3. Em pé, com $y = 0$: $z = 9 - x^2$, parábola para baixo.
>
> **Paraboloide virado para baixo**, com topo em 9, onde $x = y = 0$.

**2.** $y^2 + z^2 = 1$, no espaço

> [!resposta] Ver a resposta
>
> Falta o $x$: ele pode ser qualquer número.
>
> Em $x = 0$, em $x = 5$ ou em $x = -3$, o corte é o mesmo círculo de raio 1.
>
> **Cilindro** na direção do eixo $x$.

**3.** $x^2 + 4y^2 + z^2 = 4$

> [!resposta] Ver a resposta
>
> Divida tudo por 4: $\frac{x^2}{4} + y^2 + \frac{z^2}{4} = 1$.
>
> Semieixos: $\sqrt{4} = 2$ no $x$, $\sqrt{1} = 1$ no $y$ e 2 no $z$.
>
> **Elipsoide**, achatado na direção $y$.
