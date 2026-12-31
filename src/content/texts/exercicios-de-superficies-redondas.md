> [!analogia] O torno do oleiro
>
> Encoste o dedo no barro girando e nasce um **vaso**: um perfil que deu a volta. Lata, funil, bola e rosquinha saem assim. Então, para medir quase qualquer coisa redonda, basta conhecer o **perfil** e a distância dele até o eixo.

```figura
titulo: Um plano corta a esfera de raio 2,5
plano: -3.6 3.6 -3 3
altura: igual
eixos: nenhum
controle: h -2.4 2.4 1.5 0.1
leitura: corte na altura {h}, círculo de raio {raiz(6.25-h^2)}
superficie3 neutro: 2.5*sen(u)*cos(v) 2.5*sen(u)*sen(v) 2.5*cos(u) 0 pi 0 2*pi
curva3 ambar: raiz(6.25-h^2)*cos(t) raiz(6.25-h^2)*sen(t) h 0 2*pi
```

## Fácil

**1.** Diga o centro e o raio de $(x - 1)^2 + (y + 4)^2 + z^2 = 36$.

> [!resposta] Ver a resolução
>
> Centro $(1, -4, 0)$ e raio 6.

**2.** O que é $x^2 + y^2 = 25$ no espaço?

> [!resposta] Ver a resolução
>
> Falta o $z$: a circunferência se repete em toda altura.
>
> **Cilindro** de raio 5 em torno do eixo $z$.

**3.** $(1, 2, 2)$ está dentro, fora ou em cima da esfera de raio 3 na origem?

> [!resposta] Ver a resolução
>
> $1 + 4 + 4 = 9 = 3^2$: **em cima**.

**4.** Que figura aparece ao girar a reta $x = 2$ em torno do eixo $z$?

> [!resposta] Ver a resolução
>
> Ela fica sempre a 2 do eixo: **cilindro** de raio 2.

**5.** Quantos lados e quantas bordas tem uma fita de Möbius?

> [!resposta] Ver a resolução
>
> **Um** lado e **uma** borda. Uma formiga passa por tudo sem pular.

## Médio

**6.** Ache o centro e o raio de $x^2 + y^2 + z^2 - 2x + 6y - 4z = 11$.

> [!resposta] Ver a resolução
>
> $(x - 1)^2 + (y + 3)^2 + (z - 2)^2 = 11 + 1 + 9 + 4 = 25$
>
> Centro $(1, -3, 2)$ e raio 5.

**7.** O plano $z = 3$ corta a esfera $x^2 + y^2 + z^2 = 25$ em quê?

> [!resposta] Ver a resolução
>
> $x^2 + y^2 = 16$: **círculo** de raio 4.

**8.** Um cone tem raio 3 e altura 4. Ache o volume e a área lateral.

> [!resposta] Ver a resolução
>
> Volume: $\frac{\pi \cdot 9 \cdot 4}{3} = 12\pi$.
>
> Lado inclinado: $\sqrt{9 + 16} = 5$. Área: $\pi \cdot 3 \cdot 5 = 15\pi$.

**9.** Uma boia tem $R = 5$ e $r = 2$ (toro). Qual é o volume?

> [!resposta] Ver a resolução
>
> O círculo de área $\pi r^2$ anda $2\pi R$: $4\pi \cdot 10\pi = 40\pi^2 \approx 395$.

**10.** Gire a reta $z = 2x$ em torno do eixo $z$. Qual é a equação?

> [!resposta] Ver a resolução
>
> Troque $x$ pela distância ao eixo: $z^2 = 4(x^2 + y^2)$.
>
> É um **cone** duplo.

## Difícil

**11.** Ache o plano tangente a $x^2 + y^2 + z^2 = 169$ em $(3, 4, 12)$.

> [!resposta] Ver a resolução
>
> A normal é o próprio raio: $(3, 4, 12)$.
>
> $3x + 4y + 12z = 169$

**12.** Ache a esfera por $(0, 0, 0)$, $(2, 0, 0)$, $(0, 4, 0)$ e $(0, 0, 6)$.

> [!resposta] Ver a resolução
>
> Pela origem: $x^2 + y^2 + z^2 + ax + by + cz = 0$.
>
> Os outros dão $a = -2$, $b = -4$, $c = -6$.
>
> Centro $(1, 2, 3)$ e raio $\sqrt{14}$.

**13.** Onde $x^2 + y^2 + z^2 = 25$ e $x^2 + y^2 + (z - 6)^2 = 13$ se encontram?

> [!resposta] Ver a resolução
>
> Subtraia: $12z - 36 = 12$, então $z = 4$.
>
> $x^2 + y^2 = 9$: **círculo** de raio 3 na altura 4.

**14.** Recorte um cone de raio 3 e lado inclinado 5 e abra em uma folha. Que ângulo tem o setor?

> [!resposta] Ver a resolução
>
> A borda do cone, $2\pi \cdot 3$, vira arco de um círculo de raio 5.
>
> $\frac{3}{5}$ da volta: $216°$.

**15.** Ache a maior esfera que cabe em um cone de raio 3 e altura 4. Que fração do volume ela ocupa?

> [!resposta] Ver a resolução
>
> Olhe de lado: um círculo dentro do triângulo de lados 6, 5, 5.
>
> $r = \frac{\text{área}}{\text{metade do perímetro}} = \frac{12}{8} = 1,5$.
>
> Volume: $\frac{4}{3}\pi \cdot 3,375 = 4,5\pi$, de $12\pi$: $\frac{3}{8}$.

## Muito difícil

**16.** Uma montanha é um cone com raio 1 km na base e lado inclinado de 6 km. Saindo de um ponto da base, qual é a trilha mais curta que dá a volta e retorna ao mesmo ponto?

> [!resposta] Ver a resolução
>
> Abra o cone: setor de raio 6 e ângulo $360° \cdot \frac{1}{6} = 60°$.
>
> O ponto aparece nas duas pontas do arco, e a reta entre elas fecha um triângulo equilátero.
>
> **6 km**, menos que os $2\pi \approx 6,28$ da base. A trilha **sobe** e desce.

**17.** Fatie uma laranja em rodelas da mesma grossura. Mostre que todas têm a **mesma quantidade de casca**.

> [!resposta] Ver a resolução
>
> Na altura $z$, o raio é $r = \sqrt{R^2 - z^2}$, e a casca inclinada tem largura $\frac{R}{r}\, dz$.
>
> Área: $2\pi r \cdot \frac{R}{r}\, dz = 2\pi R\, dz$. O $r$ sumiu!
>
> Só a grossura conta. Perto da ponta o anel é menor, mas mais inclinado. Arquimedes já sabia.

**18.** Uma corda abraça a Terra pelo equador. Ponha 1 metro a mais e levante-a por igual. Passa um gato por baixo? E em volta de uma bola de gude?

> [!resposta] Ver a resolução
>
> $2\pi(R + h) = 2\pi R + 1$, então $h = \frac{1}{2\pi} \approx 0,16$ m.
>
> O raio **não importa**: 16 cm na Terra e 16 cm na bola de gude. O gato passa.

**19.** A esfera $x^2 + y^2 + z^2 = 4$ e o cilindro $(x - 1)^2 + y^2 = 1$ se cruzam em uma curva em forma de 8. Escreva-a com um parâmetro.

> [!resposta] Ver a resolução
>
> No cilindro: $x = 1 + \cos t$, $y = \operatorname{sen} t$.
>
> $z^2 = 4 - (2 + 2\cos t) = 2 - 2\cos t = 4\operatorname{sen}^2\frac{t}{2}$.
>
> $z = 2\operatorname{sen}\frac{t}{2}$, com $t$ de $0$ a $4\pi$. É a curva de Viviani.

**20.** Três bolas de raio 1 estão no chão, encostadas, e uma quarta fica em cima, no vão. Qual é a altura da pilha?

> [!resposta] Ver a resolução
>
> Os quatro centros formam um tetraedro regular de aresta 2.
>
> Altura dele: $\sqrt{4 - \left(\frac{2}{\sqrt{3}}\right)^2} = \sqrt{\frac{8}{3}} \approx 1,63$.
>
> Mais um raio embaixo e um em cima: $\approx 3,63$.

## Errou algum? Volte aqui

- **1, 3, 6, 7, 11 e 17:** [Esfera](/conceitos/esfera)
- **2, 8, 14, 16 e 18:** [Cilindros e cones](/conceitos/cilindros-e-cones)
- **4, 10 e 15:** [Superfícies de revolução](/conceitos/superficies-de-revolucao)
- **12 e 20:** [Esfera por quatro pontos](/conceitos/esfera-por-quatro-pontos)
- **9:** [Toro](/conceitos/toro)
- **13 e 19:** [Interseção de superfícies](/conceitos/intersecao-de-superficies)
- **5:** [Superfícies de um lado só](/conceitos/superficies-de-um-lado-so)
