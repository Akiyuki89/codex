> [!definicao]
>
> A **evolvente** (ou involuta) de um círculo de raio $r$ é o caminho da ponta de um fio **esticado** que se desenrola dele:

$$
x = r(\cos t + t\operatorname{sen}t) \qquad y = r(\operatorname{sen}t - t\cos t)
$$

> [!analogia] O cachorro no poste
>
> O cachorro enrolou a guia inteira no poste. Agora anda no sentido contrário, com a guia sempre esticada. A cada volta, ele está mais longe, e sempre a mesma quantidade a mais: **uma volta de poste**.

```figura
titulo: Desenrole o fio
plano: -7.6 5.4 -5.6 5.6
altura: igual
eixos: nenhum
controle: g 0 6.2 3.6 0.1
leitura: fio solto = arco desenrolado = {g}
circulo neutro: 0 0 1
parametrica verde: cos(t)+t*sen(t) sen(t)-t*cos(t) 0 g+0.001
segmento lilas: cos(g) sen(g) cos(g)+g*sen(g) sen(g)-g*cos(g)
ponto ambar: cos(g)+g*sen(g) sen(g)-g*cos(g)
```

## De onde vem

### 1. O ponto em que o fio se solta

$(r\cos t,\; r\operatorname{sen}t)$

### 2. A direção do fio

[tangente](/conceitos/reta-tangente-a-circunferencia): $(\operatorname{sen}t,\; -\cos t)$

### 3. O tamanho

o arco já desenrolado: $rt$

### 4. Some

ponto mais tamanho vezes direção

```conta
Somar
x = r\cos t + rt \cdot \operatorname{sen}t = r(\cos t + t\operatorname{sen}t) | ponto mais fio, na horizontal
y = r\operatorname{sen}t + rt \cdot (-\cos t) = r(\operatorname{sen}t - t\cos t) | e na vertical
t = 0: \quad (r, 0) | no começo, a ponta está encostada no carretel
t = \pi: \quad (-r,\; \pi r) | meia volta: o fio tem $\pi r$ e aponta para cima
```

## O que ela tem de especial

- O fio é **perpendicular** à curva em todo ponto. A ponta anda sempre de lado, nunca na direção do fio.
- Duas voltas seguidas distam sempre $2\pi r$.
- O comprimento até $t$ é $\frac{1}{2}rt^2$.

```conta
Por que o fio é perpendicular à curva
x' = r(-\operatorname{sen}t + \operatorname{sen}t + t\cos t) = rt\cos t | derive; $t\operatorname{sen}t$ é um produto
y' = r(\cos t - \cos t + t\operatorname{sen}t) = rt\operatorname{sen}t | o mesmo
(\operatorname{sen}t,\; -\cos t) \cdot (\cos t,\; \operatorname{sen}t) = 0 | fio e movimento: ângulo reto
```

```conta
O comprimento e a distância entre voltas
\sqrt{(x')^2 + (y')^2} = rt | a velocidade da ponta é o tamanho do fio
\int_0^t ru\,du = \frac{1}{2}rt^2 | some os passos
r(t + 2\pi) - rt = 2\pi r | uma volta depois, o fio na mesma direção é maior: **uma volta de carretel**
```

Com $r = 2$ e três voltas, $t = 6\pi$: o comprimento é $\frac{1}{2} \cdot 2 \cdot 36\pi^2 \approx 355$.

> [!nao] Parecida, e não é, a espiral de Arquimedes
>
> Na [espiral](/conceitos/espirais) $r = a\theta$, a distância ao **centro** cresce por igual. Na evolvente, isso só é quase verdade, e melhora longe do carretel. De perto são bem diferentes: a evolvente sai **reta para fora** do círculo.

## Por que os dentes têm essa forma

Duas engrenagens com dentes em evolvente se tocam em um ponto que anda sobre uma **reta** fixa, como se um fio esticado passasse de um carretel para o outro. Consequências:

- a velocidade de uma é **exatamente** proporcional à da outra, sem trancos;
- se os eixos ficarem um pouco mais longe do que deviam, **continua** funcionando igual.

Quem propôs foi Euler, no século 18. Caixa de câmbio, relógio, furadeira: quase todas.

```figura
titulo: O perfil de um dente
plano: -2.6 2.6 1.6 5
altura: igual
eixos: nenhum
circulo neutro: 0 0 3
parametrica verde: 3*(cos(2-t)-t*sen(2-t)) 3*(sen(2-t)+t*cos(2-t)) 0 0.85
parametrica verde: 3*(cos(1.1416+t)+t*sen(1.1416+t)) 3*(sen(1.1416+t)-t*cos(1.1416+t)) 0 0.85
parametrica verde: 3.937*cos(t) 3.937*sen(t) 1.2872 1.8544
```

## O caminho de volta: a evoluta

De que curva ela foi desenrolada? O ponto de contato do fio é o **centro** do círculo que melhor abraça a curva ali: o centro de curvatura. O conjunto desses centros é a **evoluta**. Evolvente e evoluta são uma o contrário da outra, quase como derivada e integral.

```conta
Conferir em $t = 2$, com $r = 1$
\text{raio de curvatura} = \frac{\text{velocidade}}{\text{giro da direção}} | quanto se anda para cada radiano de virada
\text{velocidade} = rt = 2 | já calculada
\text{giro} = 1 | a direção é $(\cos t, \operatorname{sen}t)$: vira 1 radiano por radiano
\frac{2}{1} = 2 | é o tamanho do fio: o centro está no ponto em que ele se solta
```

> [!sim] O relógio de Huygens
>
> A evolvente de uma [cicloide](/conceitos/cicloide) é outra cicloide igual. Huygens, em 1659, pôs o fio do pêndulo entre duas chapas em forma de cicloide. O peso passou a descrever outra cicloide, e aí o período não depende do balanço. Um pêndulo perfeito, feito de curvas.

## Treine

**1.** Carretel de raio 2 cm. Distância entre voltas?

> [!resposta] Ver a resposta
>
> A distância é uma volta do carretel: $2\pi r = 2\pi \cdot 2$.
>
> $= 4\pi \approx 12,6$ cm.

**2.** Fio solto depois de meia volta, $r = 1$.

> [!resposta] Ver a resposta
>
> O fio solto é o arco: $rt$.
>
> Meia volta é $t = \pi$: $1 \cdot \pi = \pi \approx 3,14$.

**3.** Evolvente de um quadrado: que curvas formam o desenho?

> [!resposta] Ver a resposta
>
> Enquanto o fio gira em torno de um canto, a ponta faz um arco com centro nele.
>
> No canto seguinte, o fio ganhou um lado a mais.
>
> **Quartos de círculo**, de raios $L, 2L, 3L, 4L$…
