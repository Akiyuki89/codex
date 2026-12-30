> [!definicao]
>
> O **ângulo entre duas retas** é o menor dos ângulos que elas formam, de 0° a 90°. Com as inclinações:

$$
\tan\theta = \left|\frac{m_1 - m_2}{1 + m_1 m_2}\right|
$$

> [!analogia] A tesoura aberta
>
> Olhe uma tesoura aberta. As lâminas formam um ângulo apertado na frente e outro, aberto, do lado. Os dois somam 180°. Quando alguém pergunta “quanto ela está aberta?”, você responde pelo da **frente**, o apertado. Com retas é o mesmo combinado.

```figura
titulo: O ângulo apertado e o aberto
plano: -4 4 -3 3
altura: igual
controle: m -3 3 2 0.25
leitura: ângulo agudo = {abs(atan(abs((m-0.25)/(1+0.25*m+0.00001))))*180/pi}°
curva verde: 0.25*x
curva lilas: m*x
arco ambar: 0 0 1 atan(0.25)*180/pi atan(m)*180/pi
```

A leitura dá sempre o agudo. O arco vai de uma reta à outra e pode passar de 90°: aí o agudo é o do lado.

## Passo a passo

**$y = 3x + 1$ e $y = \frac{1}{2}x - 4$.**

### 1. Diferença

$3 - 0,5 = 2,5$

### 2. Um mais o produto

$1 + 1,5 = 2,5$

### 3. Divida

$\tan\theta = 1$

### 4. Arco tangente

$\theta = 45°$

Repare que o 1 e o $-4$ das equações **não entram**. Deslizar uma reta não muda o ângulo.

## De onde vem

Cada reta faz um ângulo com o eixo $x$: $\alpha_1$ e $\alpha_2$. O ângulo entre elas é a **diferença**. A [tangente da diferença](/conceitos/soma-e-diferenca-de-angulos) é

$$
\tan(\alpha_1 - \alpha_2) = \frac{\tan\alpha_1 - \tan\alpha_2}{1 + \tan\alpha_1 \tan\alpha_2}
$$

Troque cada tangente pela inclinação. As barras de módulo escolhem o lado agudo.

## Os casos especiais

- **$1 + m_1 m_2 = 0$:** o produto é $-1$. São [perpendiculares](/conceitos/retas-perpendiculares), e não há tangente de 90°.
- **$m_1 = m_2$:** dá zero. São paralelas.
- **Uma está em pé:** não há $m$. Use o próximo jeito.

## Com vetores, sem exceção

Pegue uma direção de cada reta e use o [ângulo entre vetores](/conceitos/angulo-entre-vetores), com o módulo no numerador:

$$
\cos\theta = \frac{|\vec{v}_1 \cdot \vec{v}_2|}{\lVert \vec{v}_1 \rVert \lVert \vec{v}_2 \rVert}
$$

**Entre $x = 3$ e $y = x$:** direções $(0, 1)$ e $(1, 1)$. $\cos\theta = \frac{1}{\sqrt{2}}$, então 45°.

> [!nao] Por que o módulo aqui e não lá
>
> Vetores têm sentido: podem formar 150°. Retas **não têm** ponta: 150° e 30° são o mesmo cruzamento, e se fica com o 30°.

> [!sim] Os normais também servem
>
> Na forma geral, $(a, b)$ de cada reta. O ângulo entre os cabos é o ângulo entre os rodos.

## Que retas fazem 45° com esta?

**Com $y = 2x$, por qualquer ponto.** Quer-se $\left|\frac{m - 2}{1 + 2m}\right| = 1$. Há dois jeitos:

$$
m - 2 = 1 + 2m \;\Rightarrow\; m = -3 \qquad\qquad m - 2 = -(1 + 2m) \;\Rightarrow\; m = \frac{1}{3}
$$

São **duas** respostas, uma de cada lado. E entre si elas são perpendiculares: $-3 \cdot \frac{1}{3} = -1$. Faz sentido: 45° mais 45°.

## Onde aparece

- **Curvas que se cruzam:** o ângulo entre elas é o ângulo entre as [tangentes](/conceitos/reta-tangente-e-reta-normal) no ponto.
- **Sinuca e espelhos:** a bola sai com o mesmo ângulo com que entrou.
- **Rampas e telhados:** a diferença entre duas inclinações, em graus.

## Treine

**1.** $y = x$ e $y = 0$.

> [!resposta] Ver a resposta
>
> $\tan\theta = 1$: 45°.

**2.** $y = 2x$ e $y = -\frac{1}{2}x + 3$.

> [!resposta] Ver a resposta
>
> Produto $-1$: 90°.

**3.** $y = \sqrt{3}\,x$ e o eixo $x$.

> [!resposta] Ver a resposta
>
> $\tan\theta = \sqrt{3}$: 60°.
