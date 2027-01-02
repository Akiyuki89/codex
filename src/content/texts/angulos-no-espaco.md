> [!definicao]
>
> Troque cada objeto por uma seta: a reta pela **direção** $\vec{v}$, o plano pela **normal** $\vec{n}$. Então

$$
\text{reta e reta: } \cos\theta = \frac{|\vec{v}_1 \cdot \vec{v}_2|}{\lVert \vec{v}_1 \rVert \lVert \vec{v}_2 \rVert} \qquad \text{planos: } \cos\theta = \frac{|\vec{n}_1 \cdot \vec{n}_2|}{\lVert \vec{n}_1 \rVert \lVert \vec{n}_2 \rVert}
$$

$$
\text{reta e plano: } \operatorname{sen}\theta = \frac{|\vec{v} \cdot \vec{n}|}{\lVert \vec{v} \rVert \lVert \vec{n} \rVert}
$$

> [!analogia] Os crachás
>
> Em uma reunião, cada empresa manda um representante. Não é a empresa que aperta a mão: é a pessoa. A reta manda a direção. O plano é grande demais para comparecer e manda a **normal**. Só cuidado: o representante do plano fica de pé, enquanto o plano está deitado.

```figura
titulo: O ângulo da reta com o plano e com a normal
plano: -4 4.6 -2.4 4.4
altura: igual
eixos: nenhum
controle: g 0 90 40 5
leitura: com o plano {g}°   com a normal {90-g}°
superficie3 verde: u v 0 -2.4 2.4 -2.4 3
seta3 lilas: 0 0 0 0 0 3.2 | normal
seta3 ambar: 0 0 0 0 3*cos(g*pi/180) 3*sen(g*pi/180)
tracejado3 neutro: 0 0 0 0 3*cos(g*pi/180) 0
tracejado3 neutro: 0 3*cos(g*pi/180) 0 0 3*cos(g*pi/180) 3*sen(g*pi/180)
```

Os dois ângulos somam **90°**. É por isso que a fórmula da reta com o plano usa **seno**: ela calcula o cosseno com a normal, que é o seno do que se quer.

```conta
Por que a reta com o plano usa seno
\cos\varphi = \frac{|\vec{v} \cdot \vec{n}|}{\lVert \vec{v} \rVert \lVert \vec{n} \rVert} | $\varphi$ é o ângulo da reta com a **normal**
\theta + \varphi = 90° | $\theta$ é o ângulo com o plano; a normal está em pé
\cos\varphi = \cos(90° - \theta) = \operatorname{sen}\theta | cosseno de um é seno do complemento
\operatorname{sen}\theta = \frac{|\vec{v} \cdot \vec{n}|}{\lVert \vec{v} \rVert \lVert \vec{n} \rVert} | troque na primeira linha
```

## Reta e plano

**Reta de direção $(1, 2, 2)$ e plano $2x + y + 2z = 5$.**

### 1. Produto escalar

$2 + 2 + 4 = 8$

### 2. Os tamanhos

$3$ e $3$

### 3. Seno

$\operatorname{sen}\theta = \frac{8}{9}$

### 4. Ângulo

$\theta \approx 63°$

```conta
Com todas as contas
\vec{v} \cdot \vec{n} = 1 \cdot 2 + 2 \cdot 1 + 2 \cdot 2 = 8 | $\vec{n} = (2, 1, 2)$ são os coeficientes
\lVert \vec{v} \rVert = \sqrt{1 + 4 + 4} = 3 | o tamanho da direção
\lVert \vec{n} \rVert = \sqrt{4 + 1 + 4} = 3 | o tamanho da normal
\operatorname{sen}\theta = \frac{8}{3 \cdot 3} \approx 0,889 | divida
\theta \approx 62,7° | arredondando, 63°
```

> [!nao] Cosseno aqui dá o complemento
>
> $\arccos\frac{8}{9} \approx 27°$ é o ângulo com a **normal**. Some os dois: 90°. Se o desenho mostra uma reta bem em pé e você achou 27°, usou a função errada.

O ângulo da reta com o plano é o que ela faz com a **própria sombra**.

## Dois planos

O ângulo entre as páginas de um livro é o ângulo entre as normais. Meça sempre em um corte **em pé** na lombada.

**$x + y = 3$ e $y + z = 1$.**

```conta
O ângulo entre os dois
\vec{n}_1 = (1, 1, 0) \quad \vec{n}_2 = (0, 1, 1) | as normais: letra ausente vale zero
\vec{n}_1 \cdot \vec{n}_2 = 0 + 1 + 0 = 1 | o escalar
\lVert \vec{n}_1 \rVert = \lVert \vec{n}_2 \rVert = \sqrt{2} | os dois tamanhos
\cos\theta = \frac{1}{\sqrt{2} \cdot \sqrt{2}} = \frac{1}{2} | divida
\theta = 60° | o ângulo de cosseno meio
```

> [!atencao] Diedro
>
> O ângulo entre duas faces de um sólido, medido **por dentro**, se chama diedro e pode passar de 90°. No tetraedro regular é $\approx 70,5°$. No cubo, 90°.

## Resumo do que usar

| Par | Setas | Função |
| --- | --- | --- |
| reta e reta | direção, direção | cosseno |
| plano e plano | normal, normal | cosseno |
| reta e plano | direção, normal | **seno** |

> [!sim] Teste com o caso óbvio
>
> Uma reta em pé, $(0, 0, 1)$, e o chão, normal $(0, 0, 1)$. O produto é 1. O seno dá 90°, que é certo. O cosseno daria 0°, absurdo. Dez segundos e a dúvida acabou.

## Um exemplo de verdade

**O Sol está na direção $(1, 2, 2)$. Um painel solar deitado, de normal $(0, 0, 1)$, pega quanto da luz?** O que conta é o cosseno com a normal: $\frac{(1, 2, 2) \cdot (0, 0, 1)}{3 \cdot 1} = \frac{2}{3}$. Aproveita **67%**. Inclinado com a normal em $(1, 2, 2)$, de frente para o Sol, aproveitaria 100%.

É a mesma conta que pinta as faces em um jogo: quanto mais a face olha para a lâmpada, mais clara fica.

## Reta e reta que não se tocam

Retas [reversas](/conceitos/duas-retas-no-espaco) também têm ângulo. Só as direções importam. A diagonal de um cubo, $(1, 1, 1)$, e uma aresta, $(1, 0, 0)$:

```conta
Diagonal e aresta
(1, 1, 1) \cdot (1, 0, 0) = 1 | o escalar das direções
\lVert (1, 1, 1) \rVert = \sqrt{3} | a aresta mede 1
\cos\theta = \frac{1}{\sqrt{3} \cdot 1} \approx 0,577 | divida
\theta \approx 55° | nem 45°, nem 60°
```

## Treine

**1.** Ângulo entre $x + y + z = 1$ e $x - y = 0$.

> [!resposta] Ver a resposta
>
> Normais $(1, 1, 1)$ e $(1, -1, 0)$.
>
> $1 - 1 + 0 = 0$, então $\cos\theta = 0$.
>
> **90°**.

**2.** Ângulo da reta $(1, 1, 0)$ com o chão.

> [!resposta] Ver a resposta
>
> A normal do chão é $\vec{k} = (0, 0, 1)$.
>
> $(1, 1, 0) \cdot (0, 0, 1) = 0$, então $\operatorname{sen}\theta = 0$.
>
> **0°**: ela está deitada.

**3.** Ângulo da diagonal do cubo com o chão.

> [!resposta] Ver a resposta
>
> $(1, 1, 1) \cdot (0, 0, 1) = 1$, e os tamanhos são $\sqrt{3}$ e 1.
>
> $\operatorname{sen}\theta = \frac{1}{\sqrt{3}} \approx 0,577$.
>
> Cerca de **35°**. Com os 55° da aresta em pé, soma 90°.
