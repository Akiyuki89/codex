> [!definicao]
>
> **Cilíndricas** são as polares com altura: $(r, \theta, z)$. **Esféricas** usam a distância até a origem e dois ângulos: $(\rho, \varphi, \theta)$.

$$
dV = \ambar{r}\, dz\, dr\, d\theta \qquad\qquad dV = \ambar{\rho^2\operatorname{sen}\varphi}\, d\rho\, d\varphi\, d\theta
$$

> [!analogia] Dois jeitos de dar um endereço
>
> No **prédio redondo**: tantos passos do centro, vire tanto, suba ao 5º andar. São as cilíndricas. No **planeta**: tal distância do centro da Terra, tal latitude, tal longitude. São as esféricas. Ninguém dá o endereço do Japão com três réguas perpendiculares. Cada forma tem o seu jeito natural.

```figura
titulo: As esféricas: mude cada número e veja o ponto andar
plano: -2.9 2.9 -1.7 3
altura: igual
eixos: nenhum
controle: rho 0.8 2.6 2.2 0.1
controle: phi 5 175 50 5
controle: theta 0 355 60 5
leitura: ρ = {rho}   φ = {phi}°   θ = {theta}°
eixos3 neutro: 2.6 2.6 2.7 | x y z
seta3 verde: 0 0 0 rho*sen(phi*pi/180)*cos(theta*pi/180) rho*sen(phi*pi/180)*sen(theta*pi/180) rho*cos(phi*pi/180)
curva3 lilas: 0.7*sen(t)*cos(theta*pi/180) 0.7*sen(t)*sen(theta*pi/180) 0.7*cos(t) 0 phi*pi/180
curva3 ambar: 0.9*cos(t) 0.9*sen(t) 0 0 theta*pi/180
tracejado3 neutro: 0 0 0 rho*sen(phi*pi/180)*cos(theta*pi/180) rho*sen(phi*pi/180)*sen(theta*pi/180) 0
tracejado3 neutro: rho*sen(phi*pi/180)*cos(theta*pi/180) rho*sen(phi*pi/180)*sen(theta*pi/180) 0 rho*sen(phi*pi/180)*cos(theta*pi/180) rho*sen(phi*pi/180)*sen(theta*pi/180) rho*cos(phi*pi/180)
```

Em lilás, $\varphi$: quanto se desce a partir do **alto**. Em âmbar, $\theta$: quanto se gira no chão.

## Os dicionários

| | Cilíndricas | Esféricas |
| --- | --- | --- |
| $x$ | $r\cos\theta$ | $\rho\operatorname{sen}\varphi\cos\theta$ |
| $y$ | $r\operatorname{sen}\theta$ | $\rho\operatorname{sen}\varphi\operatorname{sen}\theta$ |
| $z$ | $z$ | $\rho\cos\varphi$ |
| soma | $x^2 + y^2 = r^2$ | $\ldots + z^2 = \rho^2$ |

Limites das esféricas: $\rho \ge 0$, $0 \le \varphi \le \pi$, $0 \le \theta \le 2\pi$.

> [!atencao] Por que φ só vai até π?
>
> Do polo norte ao polo sul é meia volta. Com o giro completo de $\theta$, isso já cobre tudo. Ir até $2\pi$ contaria cada ponto **duas vezes**.

> [!atencao] Os nomes variam
>
> Em muitos livros de física, $\theta$ e $\varphi$ trocam de papel. Confira a figura do livro antes de copiar uma fórmula.

## Cilíndricas em ação

**Volume entre $z = x^2 + y^2$ e $z = 4$.**

### 1. z, do chão ao teto

De $r^2$ a $4$

### 2. A sombra

Disco: $r$ de 0 a 2

### 3. Monte

$\int_0^{2\pi}\int_0^2\int_{r^2}^4 r\, dz\, dr\, d\theta$

### 4. Calcule

$2\pi\int_0^2 (4r - r^3)\, dr = 8\pi$

## Esféricas em ação

**Volume da esfera de raio $R$:**

$$
\int_0^{2\pi} d\theta \cdot \int_0^{\pi} \operatorname{sen}\varphi\, d\varphi \cdot \int_0^R \rho^2\, d\rho = 2\pi \cdot 2 \cdot \frac{R^3}{3} = \frac{4}{3}\pi R^3
$$

Três integrais de uma linha. A “caixa” em esféricas é uma bola: todos os limites são números.

**A casquinha de sorvete:** dentro da esfera de raio 2 e acima do cone $z = \sqrt{x^2 + y^2}$. O cone é $\varphi = \frac{\pi}{4}$:

$$
2\pi \cdot \int_0^{\frac{\pi}{4}} \operatorname{sen}\varphi\, d\varphi \cdot \int_0^2 \rho^2\, d\rho = \frac{16\pi}{3}\left(1 - \frac{\sqrt{2}}{2}\right)
$$

## De onde vem o ρ² sen φ

O tijolinho esférico tem três lados:

- para fora: $d\rho$;
- descendo o meridiano: um arco de raio $\rho$, $\rho\, d\varphi$;
- girando no paralelo: um arco de raio $\rho\operatorname{sen}\varphi$, $\rho\operatorname{sen}\varphi\, d\theta$.

Multiplique os três. O $\operatorname{sen}\varphi$ existe porque os paralelos **encolhem** perto dos polos.

> [!nao] Esquecer o fator
>
> $r$ nas cilíndricas, $\rho^2\operatorname{sen}\varphi$ nas esféricas. Escreva o fator **antes** de qualquer outra coisa.

## Qual usar?

| Aparece | Use |
| --- | --- |
| esfera, $x^2 + y^2 + z^2$ | esféricas |
| cone com esfera | esféricas |
| cilindro, $x^2 + y^2$ | cilíndricas |
| paraboloide | cilíndricas |
| caixa, plano | cartesianas |

## Indo mais fundo: por que a Groenlândia parece gigante

No globo, um grau de longitude mede 111 km no Equador, 55 km na latitude 60° e **zero** no polo. É o $\operatorname{sen}\varphi$. O mapa retangular mais usado, o de **Mercator**, desenha todos os graus com a mesma largura: estica os paralelos para cima e para baixo do Equador. Nele, a Groenlândia parece do tamanho da África. Na realidade, a África é cerca de **14 vezes** maior.

O mapa jogou fora o fator $\operatorname{sen}\varphi$, e o resultado é o mesmo de quem o esquece em uma integral: as áreas perto dos polos saem enormes. E o mesmo fator explica por que, se você sortear uma latitude e uma longitude ao acaso, os pontos se **amontoam** nos polos. Para espalhar por igual em uma esfera, é preciso sortear o $\cos\varphi$, e não o $\varphi$. Programadores de jogos descobrem isso da pior maneira.

## Treine

**1.** Escreva $z = \sqrt{x^2 + y^2}$ em cilíndricas e em esféricas.

> [!resposta] Ver a resposta
>
> $z = r$ e $\varphi = \frac{\pi}{4}$.

**2.** Volume do cilindro de raio 3 e altura 5.

> [!resposta] Ver a resposta
>
> $\int_0^{2\pi}\int_0^3\int_0^5 r\, dz\, dr\, d\theta = 45\pi$.

**3.** $\iiint (x^2 + y^2 + z^2)\, dV$ na bola de raio 1.

> [!resposta] Ver a resposta
>
> $4\pi\int_0^1 \rho^4\, d\rho = \frac{4\pi}{5}$.
