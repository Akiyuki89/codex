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

E $z = \sqrt{r^2 - x^2 - y^2}$ é a metade de cima da **esfera**.

## Mover e virar

- $z = x^2 + y^2 + 3$: tigela 3 acima.
- $z = (x - 1)^2 + (y + 2)^2$: fundo em $(1, -2)$.
- $z = 4 - x^2 - y^2$: tigela **de cabeça para baixo**, com o topo em 4.

São as [transformações](/conceitos/deslocar-esticar-e-refletir-graficos) de sempre, com uma direção a mais.

> [!nao] Achar que x² + y² = 4 é sempre círculo
>
> Pergunte: estamos no plano ou no espaço? Em integrais triplas, é quase sempre o **cilindro**.

> [!sim] Na dúvida, complete quadrados
>
> $x^2 + y^2 + z^2 - 4x + 2z = 4$ vira $(x - 2)^2 + y^2 + (z + 1)^2 = 9$: esfera de centro $(2, 0, -1)$ e raio 3.

## Indo mais fundo: a batata frita e a torre

A **sela** é a única da lista que se curva para lados opostos no mesmo ponto. Isso a torna muito rígida: para dobrá-la, é preciso esticar o material. A batata de pacote empilhável tem esse formato em parte por isso: resiste sem quebrar e encaixa na vizinha.

E ela guarda uma surpresa. A sela é toda torta e, mesmo assim, por cada ponto dela passam **duas retas** inteiramente contidas na superfície. Dá para construí-la só com varetas **retas**. Arquitetos aproveitam: coberturas de concreto em forma de sela são moldadas com tábuas comuns. As torres de usina, com a cintura fina, usam uma prima dela, o hiperboloide, com a mesma propriedade. Formas curvas, feitas de peças retas.

## Treine

Diga a superfície.

**1.** $z = 9 - x^2 - y^2$

> [!resposta] Ver a resposta
>
> Paraboloide virado para baixo, com topo em 9.

**2.** $y^2 + z^2 = 1$, no espaço

> [!resposta] Ver a resposta
>
> Cilindro na direção do eixo $x$.

**3.** $x^2 + 4y^2 + z^2 = 4$

> [!resposta] Ver a resposta
>
> Elipsoide, achatado na direção $y$.
