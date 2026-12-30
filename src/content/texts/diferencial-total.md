> [!definicao]
>
> A **diferencial total** soma o efeito de pequenas mudanças em **todas** as variáveis:

$$
dz = \frac{\partial f}{\partial x}\, dx + \frac{\partial f}{\partial y}\, dy
$$

> [!analogia] A conta do supermercado
>
> O preço do arroz subiu 2 reais, e você leva 3 pacotes. O do café caiu 1 real, e você leva 2. Quanto muda a conta? $3 \cdot 2 + 2 \cdot (-1) = 4$ reais. Cada mudança entra com um **peso**, e no fim se soma. As parciais são os pesos.

```figura
titulo: Área de um retângulo: duas tiras e um cantinho
plano: -0.7 7.4 -1 5
altura: igual
eixos: nenhum
retangulo neutro: 0 0 5 3 | x · y
passo: Aumente x um pouquinho: uma tira de y·dx.
retangulo verde: 5 0 0.8 3
texto verde: 6.7 1.5 | y·dx
passo: Aumente y: outra tira, de x·dy.
retangulo verde: 5 0 0.8 3
texto verde: 6.7 1.5 | y·dx
retangulo lilas: 0 3 5 0.6
texto lilas: 2.5 4.1 | x·dy
passo: O cantinho dx·dy é pequeno demais, e a diferencial o ignora.
retangulo verde: 5 0 0.8 3
texto verde: 6.7 1.5 | y·dx
retangulo lilas: 0 3 5 0.6
texto lilas: 2.5 4.1 | x·dy
retangulo erro: 5 3 0.8 0.6
```

## Usar

**Um cilindro tem raio 5 cm e altura 10 cm, com erros de até 0,1 cm em cada medida. Qual o erro no volume?**

### 1. Fórmula

$V = \pi r^2 h$

### 2. Parciais

$V_r = 2\pi rh = 100\pi$ e $V_h = \pi r^2 = 25\pi$

### 3. Monte

$dV = 100\pi \cdot 0,1 + 25\pi \cdot 0,1$

### 4. Resultado

$12,5\pi \approx 39$ cm³, em 785

O raio pesa **quatro vezes** mais que a altura. Se puder caprichar em uma medida só, capriche nele. Essa informação vale mais que o erro em si.

## Erro máximo

Os erros podem ter sinais opostos e se compensar, mas não conte com a sorte. Para o **pior caso**, some os módulos:

$$
\lvert dz \rvert \le \lvert f_x \rvert\,\lvert dx \rvert + \lvert f_y \rvert\,\lvert dy \rvert
$$

## Em porcentagem, tudo fica fácil

Divida $dV = 2\pi rh\, dr + \pi r^2\, dh$ por $V = \pi r^2 h$:

$$
\frac{dV}{V} = 2\frac{dr}{r} + \frac{dh}{h}
$$

| Fórmula | Erro percentual máximo |
| --- | --- |
| $xy$ ou $\frac{x}{y}$ | $\%x + \%y$ |
| $x^n$ | $n \cdot \%x$ |
| $\sqrt{x}$ | $\frac{1}{2}\%x$ |
| $\pi r^2 h$ | $2\,\%r + \%h$ |

No cilindro: 2% no raio e 1% na altura dão $4 + 1 = 5\%$. Confere: $\frac{39}{785} = 5\%$.

> [!sim] Expoente vira multiplicador
>
> É a [derivada logarítmica](/conceitos/derivacao-logaritmica) em ação: ela transforma produto em soma e expoente em fator.

## Um caso perigoso: subtrair

$x = 100,0 \pm 0,1$ e $y = 99,0 \pm 0,1$. A diferença é $1,0 \pm 0,2$: erro de **20%**, a partir de medidas com erro de 0,1%. Subtrair números parecidos destrói a precisão. Computadores sofrem do mesmo mal, e ele tem nome: **cancelamento catastrófico**.

> [!nao] Diferencial não é a mudança exata
>
> $dz$ é a mudança **no plano tangente**. A exata, $\Delta z$, é um pouco diferente. Para mudanças pequenas, dá quase no mesmo.

## Indo mais fundo: o pêndulo que mediu a Terra

O período de um pêndulo, $T = 2\pi\sqrt{\frac{\ell}{g}}$, permite medir a gravidade: $g = \frac{4\pi^2 \ell}{T^2}$. Quanto erro há em $g$?

$$
\frac{dg}{g} = \frac{d\ell}{\ell} - 2\frac{dT}{T}
$$

O tempo pesa o **dobro** do comprimento. A mão no cronômetro erra uns 0,2 s. Em uma oscilação de 2 s, são 10%, que viram **20%** em $g$. Um desastre. Mas cronometre **100** oscilações: o mesmo 0,2 s se espalha por 200 s e vira 0,1%, ou 0,2% em $g$.

O instrumento é o mesmo, a mão é a mesma. Quem apontou onde gastar o esforço foi uma derivada parcial. Com pêndulos assim, no século XVII, viu-se que o relógio atrasava perto do Equador. A gravidade ali é menor, em parte porque a Terra é achatada.

## Treine

**1.** $dz$ para $z = x^2 y$.

> [!resposta] Ver a resposta
>
> $2xy\, dx + x^2\, dy$.

**2.** Um terreno mede 20 m por 30 m, com erro de até 0,1 m em cada lado. Qual o erro máximo na área?

> [!resposta] Ver a resposta
>
> $30 \cdot 0,1 + 20 \cdot 0,1 = 5$ m².

**3.** $E = \frac{1}{2}mv^2$, com 1% de erro em $m$ e 2% em $v$. Qual o erro em $E$?

> [!resposta] Ver a resposta
>
> $1 + 2 \cdot 2 = 5\%$.
