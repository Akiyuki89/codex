> [!definicao]
>
> Um **cilindro** se forma arrastando uma curva em linha reta: na equação, **falta uma letra**. Um **cone** se forma ligando uma curva a um ponto, o vértice:

$$
\text{cilindro: } x^2 + y^2 = r^2 \qquad\qquad \text{cone: } x^2 + y^2 = k^2 z^2
$$

> [!analogia] O macarrão e o funil
>
> A máquina de macarrão tem um furo redondo e a massa sai em **tubo**: o mesmo desenho, repetido. Troque o furo por uma estrela e sai um tubo estrelado. Já o funil não repete: a cada altura o círculo é **maior**, na mesma proporção. São os dois jeitos de encher o espaço com uma curva só.

```figura
titulo: O tubo e o funil
plano: -3.4 3.4 -2.8 3
altura: igual
eixos: nenhum
passo: Cilindro: o mesmo círculo em toda altura.
superficie3 verde: 1.5*cos(u) 1.5*sen(u) v 0 2*pi -1.8 1.8
curva3 ambar: 1.5*cos(t) 1.5*sen(t) 0 0 2*pi
passo: Cone: o raio cresce com a altura.
superficie3 lilas: v*cos(u) v*sen(u) v 0 2*pi -1.9 1.9
curva3 ambar: cos(t) sen(t) 1 0 2*pi
passo: Cilindro parabólico: o tubo de uma parábola, z = x².
superficie3 verde: u v u^2-1.4 -1.7 1.7 -2 2
curva3 ambar: t 2 t^2-1.4 -1.7 1.7
```

## Letra que falta

No plano, $x^2 + y^2 = 4$ é um círculo. No **espaço**, o $z$ não aparece, então pode ser qualquer um. O círculo se repete em toda altura: um cano sem fim.

| Equação | O perfil | A figura |
| --- | --- | --- |
| $x^2 + y^2 = 4$ | círculo | cano em pé |
| $y^2 + z^2 = 4$ | círculo | cano deitado, no eixo $x$ |
| $z = x^2$ | parábola | calha |
| $z = \operatorname{sen} x$ | onda | telha ondulada |

O cano fica **ao longo** da letra ausente.

> [!nao] Diga sempre onde você está
>
> “O que é $x^2 + y^2 = 4$?” Depende: no plano, um círculo. No espaço, um cilindro. A equação é a mesma, e a resposta muda.

## Limitar o cano

Cano de verdade tem fim: $x^2 + y^2 = 4$ **com** $0 \leq z \leq 5$. As tampas são discos: $x^2 + y^2 \leq 4$ em $z = 0$ e em $z = 5$.

## O cone

**Que cone tem raio 3 na altura 6?**

### 1. Proporção

raio $= \frac{3}{6} z = \frac{z}{2}$

### 2. O raio é

$\sqrt{x^2 + y^2}$

### 3. Iguale

$\sqrt{x^2 + y^2} = \frac{z}{2}$

### 4. Ao quadrado

$x^2 + y^2 = \frac{z^2}{4}$

Ao elevar ao quadrado, apareceu também a parte de **baixo**, com $z$ negativo: o cone duplo, dois funis pelas pontas. Se quiser só o de cima, acrescente $z \geq 0$.

Se $k = 1$, o lado do cone tem 45°. $k$ maior, mais aberto.

## Cortar revela a figura

Trave uma letra e veja que curva aparece. É o melhor método para entender qualquer superfície.

- **Cone, $z = 2$:** $x^2 + y^2 = 4k^2$, círculo.
- **Cone, $x = 0$:** $y = \pm kz$, duas retas cruzadas.
- **Cone, $x = 1$:** $k^2 z^2 - y^2 = 1$, uma [hipérbole](/conceitos/hiperbole).

Cortando um cone aparecem todas as [cônicas](/conceitos/de-onde-vem-as-conicas). Foi daí que veio o nome.

## Superfícies que se desenrolam

Cilindro e cone têm uma qualidade rara: são feitos de **retas** e podem ser abertos em uma folha sem rasgar. O rótulo da lata vira um retângulo de $2\pi r$ por $h$. A casquinha vira uma fatia de pizza. Com a esfera não dá: por isso todo mapa-múndi plano distorce alguma coisa.

> [!sim] Área sem decorar
>
> Lateral do cilindro: comprimento da volta vezes altura, $2\pi r h$. Lateral do cone: $\pi r g$, com $g$ o comprimento do lado inclinado, $\sqrt{r^2 + h^2}$.

## Treine

**1.** O que é $x^2 + z^2 = 9$ no espaço?

> [!resposta] Ver a resposta
>
> Um cano de raio 3 ao longo do eixo $y$.

**2.** Raio do cone $x^2 + y^2 = 9z^2$ na altura 2.

> [!resposta] Ver a resposta
>
> $\sqrt{36} = 6$.

**3.** Área do rótulo de uma lata de raio 4 e altura 10.

> [!resposta] Ver a resposta
>
> $80\pi \approx 251$.
