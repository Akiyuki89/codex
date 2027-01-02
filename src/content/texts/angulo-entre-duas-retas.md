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

```conta
Da trigonometria para a fórmula
\theta = \alpha_1 - \alpha_2 | o que uma reta gira a mais que a outra
\tan\alpha_1 = m_1 \qquad \tan\alpha_2 = m_2 | a inclinação é a tangente do ângulo com o eixo $x$
\tan\theta = \frac{m_1 - m_2}{1 + m_1 m_2} | troque cada tangente pela inclinação
\tan\theta = \left|\frac{m_1 - m_2}{1 + m_1 m_2}\right| | o módulo fica com o ângulo agudo, que tem tangente positiva
```

Confira com duas retas de ângulo conhecido, $y = \sqrt{3}\,x$, a 60°, e $y = x$, a 45°. A diferença tem de dar 15°:

```conta
60° menos 45°
m_1 - m_2 = \sqrt{3} - 1 \approx 0,732 | a diferença das inclinações
1 + m_1m_2 = 1 + \sqrt{3} \approx 2,732 | um mais o produto
\frac{0,732}{2,732} \approx 0,268 | divida
\theta \approx 15° | o arco tangente de 0,268
```

## Os casos especiais

- **$1 + m_1 m_2 = 0$:** o produto é $-1$. São [perpendiculares](/conceitos/retas-perpendiculares), e não há tangente de 90°.
- **$m_1 = m_2$:** dá zero. São paralelas.
- **Uma está em pé:** não há $m$. Use o próximo jeito.

## Com vetores, sem exceção

Pegue uma direção de cada reta e use o [ângulo entre vetores](/conceitos/angulo-entre-vetores), com o módulo no numerador:

$$
\cos\theta = \frac{|\vec{v}_1 \cdot \vec{v}_2|}{\lVert \vec{v}_1 \rVert \lVert \vec{v}_2 \rVert}
$$

```conta
Entre $x = 3$ e $y = x$
\vec{v}_1 = (0, 1) \qquad \vec{v}_2 = (1, 1) | em pé só sobe; $y = x$ anda 1 e sobe 1
|\vec{v}_1 \cdot \vec{v}_2| = |0 \cdot 1 + 1 \cdot 1| = 1 | o produto escalar, sem sinal
\lVert \vec{v}_1 \rVert = 1 \qquad \lVert \vec{v}_2 \rVert = \sqrt{2} | os tamanhos
\cos\theta = \frac{1}{1 \cdot \sqrt{2}} \approx 0,71 | divida
\theta = 45° | é o cosseno de 45°
```

> [!nao] Por que o módulo aqui e não lá
>
> Vetores têm sentido: podem formar 150°. Retas **não têm** ponta: 150° e 30° são o mesmo cruzamento, e se fica com o 30°.

> [!sim] Os normais também servem
>
> Na forma geral, $(a, b)$ de cada reta. O ângulo entre os cabos é o ângulo entre os rodos.

## Que retas fazem 45° com esta?

**Com $y = 2x$, por qualquer ponto.** Quer-se $\left|\frac{m - 2}{1 + 2m}\right| = 1$. Um módulo igual a 1 tem dois jeitos: a fração vale $1$ ou vale $-1$.

```conta
Os dois casos
m - 2 = 1 + 2m | caso 1: a fração vale 1, então cima é igual a baixo
m = -3 | passe $2m$ para a esquerda e o $-2$ para a direita: $-m = 3$
m - 2 = -(1 + 2m) | caso 2: a fração vale $-1$
m - 2 = -1 - 2m | o menos troca os dois sinais
3m = 1 \;\Rightarrow\; m = \frac{1}{3} | junte os $m$ e divida por 3
```

São **duas** respostas, uma de cada lado. E entre si elas são perpendiculares: $-3 \cdot \frac{1}{3} = -1$. Faz sentido: 45° mais 45°.

## Onde aparece

- **Curvas que se cruzam:** o ângulo entre elas é o ângulo entre as [tangentes](/conceitos/reta-tangente-e-reta-normal) no ponto.
- **Sinuca e espelhos:** a bola sai com o mesmo ângulo com que entrou.
- **Rampas e telhados:** a diferença entre duas inclinações, em graus.

## Treine

**1.** $y = x$ e $y = 0$.

> [!resposta] Ver a resposta
>
> Inclinações 1 e 0.
>
> $$
> \tan\theta = \left|\frac{1 - 0}{1 + 1 \cdot 0}\right| = 1
> $$
>
> **45°**.

**2.** $y = 2x$ e $y = -\frac{1}{2}x + 3$.

> [!resposta] Ver a resposta
>
> O produto é $2 \cdot \left(-\frac{1}{2}\right) = -1$.
>
> O denominador é $1 + (-1) = 0$: não há tangente.
>
> **90°**.

**3.** $y = \sqrt{3}\,x$ e o eixo $x$.

> [!resposta] Ver a resposta
>
> O eixo $x$ tem $m = 0$.
>
> $$
> \tan\theta = \left|\frac{\sqrt{3} - 0}{1 + 0}\right| = \sqrt{3}
> $$
>
> **60°**.
