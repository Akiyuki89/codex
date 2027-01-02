> [!analogia] A rede de pesca
>
> Fluxo é quanta água passa por uma rede. Rede de frente para o rio: passa muita. De lado: nada. Se a rede é um **saco fechado**, o que sai menos o que entra é o que brota lá dentro. Isso é Gauss, em uma frase.

```figura
titulo: O ângulo da rede muda o fluxo
plano: -3 3 -2 2
altura: 230
eixos: nenhum
controle: g 0 90 30 15
leitura: rede girada {g}°: passa {100*cos(g*pi/180)}% da água
seta verde: -2.6 1 -1.4 1
seta verde: -2.6 0 -1.4 0
seta verde: -2.6 -1 -1.4 -1
segmento ambar: 1.3*sen(g*pi/180) 0-1.3*cos(g*pi/180) 0-1.3*sen(g*pi/180) 1.3*cos(g*pi/180)
seta lilas: 0 0 1.2*cos(g*pi/180) 1.2*sen(g*pi/180)
```

## Um exercício feito do começo ao fim

Fluxo direto tem sempre os mesmos passos: ache o vetor que sai da superfície, faça o produto escalar com o campo e integre na sombra. Depois, quando der, confira com Gauss.

Ache o fluxo de $\vec{F} = (x, y, z)$, para cima, pela cúpula $z = 4 - x^2 - y^2$ acima do chão.

```conta
Direto pela superfície
\vec{N} = (-z_x, -z_y, 1) | vetor que sai de um gráfico $z = z(x, y)$, apontando para cima
\vec{N} = (2x, 2y, 1) | porque $z_x = -2x$ e $z_y = -2y$
\vec{F} \cdot \vec{N} = 2x^2 + 2y^2 + z | produto escalar: parte com parte
= 2r^2 + (4 - r^2) = 4 + r^2 | $x^2 + y^2 = r^2$, e $z = 4 - r^2$ na cúpula
\int_0^{2\pi}\int_0^2 (4 + r^2)\, r\, dr\, d\theta | a sombra é o disco de raio 2; em polares, $dA$ traz um $r$
\int_0^2 (4r + r^3)\, dr = 8 + 4 = 12 | a de dentro: $\big[2r^2 + \frac{r^4}{4}\big]_0^2$
12 \cdot 2\pi = 24\pi | uma volta inteira: esse é o fluxo
```

```conta
A mesma resposta, por Gauss
\nabla \cdot \vec{F} = 1 + 1 + 1 = 3 | o que brota em cada pedacinho
V = \int_0^{2\pi}\int_0^2 (4 - r^2)\, r\, dr\, d\theta = 8\pi | o volume embaixo da cúpula
3 \cdot 8\pi = 24\pi | tudo o que sai: pela cúpula **e** pelo chão
\text{no chão: } (x, y, 0) \cdot (0, 0, -1) = 0 | o campo passa rente ao chão, e nada sai por ali
24\pi - 0 = 24\pi | sobra para a cúpula o mesmo resultado
```

O fecho com o chão é o passo que mais se esquece. Gauss só vale para superfície **fechada**.

## Fácil

**1.** Fluxo de $(0, 0, 5)$, para cima, por um quadrado horizontal de lado 2.

> [!resposta] Ver a resolução
>
> O campo é vertical, e o quadrado está deitado: o campo atravessa de frente. Então o fluxo é a força vezes a área.
>
> Área: $2 \cdot 2 = 4$.
>
> $$
> 5 \cdot 4 = 20
> $$
>
> Confira pela fórmula: a direção de saída é $(0, 0, 1)$, e $(0, 0, 5) \cdot (0, 0, 1) = 5$. Vezes a área 4, dá 20.

**2.** E se o quadrado estiver em pé?

> [!resposta] Ver a resolução
>
> Agora a direção que sai do quadrado é horizontal, por exemplo $(1, 0, 0)$. O produto escalar com o campo:
>
> $$
> (0, 0, 5) \cdot (1, 0, 0) = 0
> $$
>
> O campo corre rente ao quadrado, sem atravessá-lo. O fluxo é **0**.
>
> É a janela paralela ao vento: por mais forte que ele sopre, nada entra.

**3.** Fluxo de $(3x, y, z)$ para fora de uma caixa de volume 4.

> [!resposta] Ver a resolução
>
> A caixa é fechada, então use Gauss: o que sai é o que brota dentro.
>
> **O divergente**, cada parte na sua letra:
>
> $$
> 3 + 1 + 1 = 5
> $$
>
> É constante. Cada unidade de volume produz 5:
>
> $$
> 5 \cdot 4 = 20
> $$
>
> O fluxo é **20**, qualquer que seja o formato da caixa.
>
> Confira com uma caixa de lados 4, 1 e 1, em um canto da origem. Só as faces de longe contam: $12 \cdot 1$, mais $1 \cdot 4$, mais $1 \cdot 4$. Dá 20.

**4.** $\displaystyle\iint_S 2\, dS$ em uma esfera de raio 3.

> [!resposta] Ver a resolução
>
> O $dS$ é um pedacinho de área. Com uma função constante, ela sai da integral, e sobra a área toda.
>
> A área da esfera é $4\pi R^2$:
>
> $$
> 4\pi \cdot 3^2 = 36\pi
> $$
>
> Vezes 2:
>
> $$
> 2 \cdot 36\pi = 72\pi \approx 226
> $$
>
> Seria o peso de uma casca de raio 3 com 2 gramas em cada unidade de área.

**5.** Qual é a borda de uma tigela? E a de uma bola?

> [!resposta] Ver a resolução
>
> A borda é onde a superfície **acaba**: por onde uma formiga andando nela cairia.
>
> **Na tigela**, a formiga anda e chega à beirada. A borda é o **círculo** de cima.
>
> **Na bola**, ela anda para sempre sem encontrar beirada. **Não tem** borda: é uma superfície fechada.
>
> Por isso Stokes, que usa a borda, serve para a tigela. E Gauss, que pede superfície fechada, serve para a bola.

## Médio

**6.** Parametrize o cone $z = \sqrt{x^2 + y^2}$, com $0 \le z \le 2$, e ache a área.

> [!resposta] Ver a resolução
>
> **A parametrização.** Chame de $u$ a distância até o eixo. No cone, a altura é igual a ela:
>
> $$
> (u\cos v,\ u\sen v,\ u) \qquad 0 \le u \le 2, \; 0 \le v \le 2\pi
> $$
>
> **O fator de área** é o tamanho do produto vetorial das derivadas:
>
> $$
> \vec{r}_u = (\cos v, \sen v, 1) \qquad \vec{r}_v = (-u\sen v, u\cos v, 0)
> $$
>
> $$
> \vec{r}_u \times \vec{r}_v = (-u\cos v, -u\sen v, u)
> $$
>
> O tamanho: $\sqrt{u^2 + u^2} = u\sqrt{2}$.
>
> **A área:**
>
> $$
> 2\pi\int_0^2 \sqrt{2}\,u\, du = 2\pi\sqrt{2} \cdot 2 = 4\sqrt{2}\,\pi \approx 17,8
> $$
>
> Confira pela fórmula da lateral do cone, $\pi \cdot \text{raio} \cdot \text{geratriz}$: $\pi \cdot 2 \cdot 2\sqrt{2} = 4\sqrt{2}\,\pi$.

**7.** Fluxo de $(x, y, 0)$ para fora da **lateral** do cilindro de raio 2 e altura 5.

> [!resposta] Ver a resolução
>
> Na lateral do cilindro, a direção de saída é para longe do eixo. O campo $(x, y, 0)$ aponta exatamente para lá: atravessa de frente.
>
> **O tamanho do campo** ali é a distância até o eixo, 2:
>
> $$
> \sqrt{x^2 + y^2} = 2
> $$
>
> **A área da lateral**, desenrolada, é um retângulo: volta vezes altura.
>
> $$
> 2\pi \cdot 2 \cdot 5 = 20\pi
> $$
>
> **O fluxo:**
>
> $$
> 2 \cdot 20\pi = 40\pi \approx 126
> $$

**8.** Confira o exercício 7 com Gauss.

> [!resposta] Ver a resolução
>
> **O divergente** de $(x, y, 0)$:
>
> $$
> 1 + 1 + 0 = 2
> $$
>
> **O volume** do cilindro:
>
> $$
> \pi \cdot 2^2 \cdot 5 = 20\pi
> $$
>
> **Tudo o que sai:** $2 \cdot 20\pi = 40\pi$.
>
> Gauss conta a superfície **fechada**, que inclui as duas tampas. A direção de saída delas é vertical, e o campo é horizontal:
>
> $$
> (x, y, 0) \cdot (0, 0, 1) = 0
> $$
>
> Nas tampas não passa nada. Então os $40\pi$ saem todos pela lateral. **Confere** com o exercício 7.

**9.** Use Stokes: circulação de $(-y, x, z)$ no círculo de raio 3, no chão, anti-horário.

> [!resposta] Ver a resolução
>
> Stokes troca a volta na borda pelo fluxo do rotacional em uma superfície com essa borda. A mais simples é o disco do chão.
>
> **O rotacional**, com $P = -y$, $Q = x$ e $R = z$:
>
> $$
> R_y - Q_z = 0 \qquad P_z - R_x = 0 \qquad Q_x - P_y = 1 + 1 = 2
> $$
>
> É $(0, 0, 2)$. Ele atravessa o disco de frente, com força 2.
>
> **A área do disco** de raio 3 é $9\pi$:
>
> $$
> 2 \cdot 9\pi = 18\pi \approx 56,5
> $$
>
> Confira direto. No círculo, $z = 0$, e $(-3\sen t, 3\cos t)$ vezes o passo $(-3\sen t, 3\cos t)$ dá 9. Em uma volta: $9 \cdot 2\pi = 18\pi$.

**10.** Área do pedaço do plano $z = 5 - x - y$ em cima do quadrado $[0, 1] \times [0, 1]$.

> [!resposta] Ver a resolução
>
> O plano é inclinado. Por isso o pedaço dele é maior que a sombra, que é o quadrado de lado 1.
>
> O fator de aumento de um gráfico é:
>
> $$
> \sqrt{1 + z_x^2 + z_y^2}
> $$
>
> Aqui $z_x = -1$ e $z_y = -1$:
>
> $$
> \sqrt{1 + 1 + 1} = \sqrt{3}
> $$
>
> É constante. Multiplique pela área da sombra:
>
> $$
> \sqrt{3} \cdot 1 = \sqrt{3} \approx 1,73
> $$
>
> Confira com vetores. Os lados do pedaço são $(1, 0, -1)$ e $(0, 1, -1)$. O produto vetorial é $(1, 1, 1)$, de tamanho $\sqrt{3}$.

## Difícil

**11.** Fluxo de $(x^3, y^3, z^3)$ para fora da esfera de raio 1.

> [!resposta] Ver a resolução
>
> Superfície fechada: Gauss.
>
> **O divergente**, cada cubo na sua letra:
>
> $$
> 3x^2 + 3y^2 + 3z^2 = 3\rho^2
> $$
>
> $\rho$ é a distância até o centro. Isso e a bola pedem esféricas, com $dV = \rho^2\sen\varphi\, d\rho\, d\varphi\, d\theta$.
>
> **A parte dos ângulos** dá $4\pi$, porque a função não depende deles:
>
> $$
> \int_0^{2\pi}\int_0^{\pi} \sen\varphi\, d\varphi\, d\theta = 2\pi \cdot 2 = 4\pi
> $$
>
> **A parte de $\rho$:**
>
> $$
> \int_0^1 3\rho^2 \cdot \rho^2\, d\rho = 3\left[\frac{\rho^5}{5}\right]_0^1 = \frac{3}{5}
> $$
>
> **Junte:**
>
> $$
> \frac{3}{5} \cdot 4\pi = \frac{12\pi}{5} \approx 7,54
> $$
>
> Confira o tamanho: na borda o divergente é 3, e o volume, $\frac{4\pi}{3}$. Com 3 em todo lugar daria $4\pi \approx 12,6$. O resultado é menor, como deve ser.

**12.** Fluxo do **rotacional** de $\vec{F} = (y, 0, 0)$ pela meia esfera de cima, de raio 1, para fora.

> [!resposta] Ver a resolução
>
> Stokes diz que o fluxo do rotacional só depende da **borda**. A da meia esfera é o círculo de raio 1 no chão. O disco do chão tem a mesma borda: troque uma pela outra.
>
> **O rotacional** de $(y, 0, 0)$. Só $P = y$ existe, e só tem $y$:
>
> $$
> Q_x - P_y = 0 - 1 = -1
> $$
>
> As outras componentes são 0. Fica $(0, 0, -1)$.
>
> **Pelo disco**, com a direção para cima, a mesma de “para fora” da meia esfera:
>
> $$
> (0, 0, -1) \cdot (0, 0, 1) = -1
> $$
>
> $$
> -1 \cdot \pi \cdot 1^2 = -\pi
> $$
>
> O fluxo é **$-\pi$**.
>
> Confira pela borda: $\oint y\, dx$, com $y = \sen t$ e $dx = -\sen t\, dt$, é $-\int_0^{2\pi} \sen^2 t\, dt = -\pi$.

**13.** Fluxo de $(0, 0, z)$ para fora da meia esfera de cima, de raio 1, **sem** o chão.

> [!resposta] Ver a resolução
>
> Gauss pede superfície fechada, e a meia esfera está aberta embaixo. **Feche** com o disco do chão e depois desconte o que ele deixa passar.
>
> **O total da superfície fechada.** O divergente de $(0, 0, z)$ é 1. O volume é metade da bola:
>
> $$
> 1 \cdot \frac{1}{2} \cdot \frac{4\pi}{3} = \frac{2\pi}{3}
> $$
>
> **O que passa pelo chão.** Lá $z = 0$, e o campo é $(0, 0, 0)$. Fluxo 0.
>
> **O que sobra para a cúpula:**
>
> $$
> \frac{2\pi}{3} - 0 = \frac{2\pi}{3} \approx 2,09
> $$
>
> Confira direto: na esfera, a direção de saída é $(x, y, z)$, e o produto é $z^2$. Por simetria, a média de $z^2$ na esfera é $\frac{1}{3}$. Vezes a área $2\pi$, dá $\frac{2\pi}{3}$.

**14.** Uma carga no centro de um cubo manda fluxo total 12 para fora. Quanto passa por uma face?

> [!resposta] Ver a resolução
>
> O cubo tem 6 faces. Do centro, todas são vistas do mesmo jeito: mesma distância, mesmo tamanho, mesma posição de frente.
>
> Se girarmos o cubo e pusermos uma face no lugar da outra, nada muda. Então o fluxo é igual em todas:
>
> $$
> \frac{12}{6} = 2
> $$
>
> Passam **2** por face.
>
> Nenhuma integral foi preciso. Pela conta direta, seria uma integral dupla bem longa.
>
> Se a carga saísse do centro, o total ainda seria 12, mas as faces deixariam de ser iguais.

**15.** Fluxo de $\dfrac{(x, y, z)}{r^3}$ para fora da esfera de raio $R$. Por que não depende de $R$?

> [!resposta] Ver a resolução
>
> **O tamanho do campo na esfera.** O vetor $(x, y, z)$ tem tamanho $R$. Dividido por $R^3$:
>
> $$
> \frac{R}{R^3} = \frac{1}{R^2}
> $$
>
> Ele aponta direto para fora: atravessa de frente.
>
> **A área** da esfera é $4\pi R^2$. Multiplique:
>
> $$
> \frac{1}{R^2} \cdot 4\pi R^2 = 4\pi
> $$
>
> O $R$ cancela. A força enfraquece na mesma medida em que a área cresce.
>
> **Cuidado com Gauss.** O divergente desse campo é 0 fora da origem. Quem aplicasse Gauss direto diria que o fluxo é 0, e **erraria**: o campo não existe no centro, e Gauss pede que ele exista em toda a região.
>
> Confira: com $R = 1$, tamanho 1 e área $4\pi$. Com $R = 2$, tamanho $\frac{1}{4}$ e área $16\pi$. Os dois dão $4\pi$.

## Muito difícil

**16.** Ache o fluxo de $(x + e^{yz},\ y + \operatorname{sen}(xz),\ z^2)$ para fora do cilindro $x^2 + y^2 \le 1$, $0 \le z \le 2$.

> [!resposta] Ver a resolução
>
> Direto seriam três superfícies e termos como $e^{yz}$. O cilindro é fechado: use Gauss.
>
> **O divergente.** Cada parte na própria letra:
>
> $x + e^{yz}$ em $x$: $1$, porque $e^{yz}$ não tem $x$.
>
> $y + \sen(xz)$ em $y$: $1$, porque $\sen(xz)$ não tem $y$.
>
> $z^2$ em $z$: $2z$.
>
> $$
> 1 + 1 + 2z = 2 + 2z
> $$
>
> **A integral no cilindro.** A função só depende da altura. Cada fatia horizontal é um disco de área $\pi$:
>
> $$
> \pi\int_0^2 (2 + 2z)\, dz = \pi\big[2z + z^2\big]_0^2
> $$
>
> $$
> = \pi(4 + 4) = 8\pi \approx 25,1
> $$
>
> Confira pela média: na altura do meio, $z = 1$, o divergente é 4. O volume é $2\pi$, e $4 \cdot 2\pi = 8\pi$.

**17.** Mostre que o volume de um sólido é $\displaystyle\frac{1}{3}\iint_S (x, y, z) \cdot \vec{n}\, dS$. Use isso para achar o volume da bola a partir da área dela.

> [!resposta] Ver a resolução
>
> **A fórmula.** O divergente de $(x, y, z)$ é $1 + 1 + 1 = 3$. Por Gauss, o fluxo para fora é 3 vezes o volume:
>
> $$
> \iint_S (x, y, z) \cdot \vec{n}\, dS = 3V
> $$
>
> Divida por 3, e está mostrado:
>
> $$
> V = \frac{1}{3}\iint_S (x, y, z) \cdot \vec{n}\, dS
> $$
>
> **A bola.** Na esfera, $\vec{n}$ é o próprio $(x, y, z)$ dividido por $R$:
>
> $$
> (x, y, z) \cdot \frac{(x, y, z)}{R} = \frac{R^2}{R} = R
> $$
>
> É constante. O fluxo é $R$ vezes a área, $4\pi R^2$:
>
> $$
> V = \frac{1}{3} \cdot R \cdot 4\pi R^2 = \frac{4}{3}\pi R^3
> $$
>
> No desenho: a bola é feita de cones finos, com a ponta no centro e a base na casca. Cada um tem volume de um terço da base vezes a altura $R$.

**18.** Ache a área da parte do paraboloide $z = x^2 + y^2$ abaixo de $z = 2$.

> [!resposta] Ver a resolução
>
> **O fator de área.** $z_x = 2x$ e $z_y = 2y$:
>
> $$
> \sqrt{1 + 4x^2 + 4y^2} = \sqrt{1 + 4r^2}
> $$
>
> **A sombra.** A altura vai até 2: $x^2 + y^2 \le 2$, o disco de raio $\sqrt{2}$. Em polares:
>
> $$
> 2\pi\int_0^{\sqrt{2}} \sqrt{1 + 4r^2}\; r\, dr
> $$
>
> **Substitua** $u = 1 + 4r^2$. Então $du = 8r\, dr$, e $r\, dr = \frac{du}{8}$. Os limites viram 1 e 9:
>
> $$
> \frac{2\pi}{8}\int_1^9 \sqrt{u}\, du = \frac{\pi}{4} \cdot \frac{2}{3}\big[u^{3/2}\big]_1^9
> $$
>
> $9^{3/2} = 27$ e $1^{3/2} = 1$:
>
> $$
> \frac{\pi}{6} \cdot 26 = \frac{13\pi}{3} \approx 13,6
> $$
>
> Confira: a sombra tem área $2\pi \approx 6,3$. A superfície é inclinada e tem de ser maior. É.

**19.** Use Stokes: circulação de $(z, x, y)$ no triângulo $(1, 0, 0) \to (0, 1, 0) \to (0, 0, 1) \to (1, 0, 0)$.

> [!resposta] Ver a resolução
>
> **O rotacional** de $(z, x, y)$, com $P = z$, $Q = x$ e $R = y$:
>
> $$
> R_y - Q_z = 1 \qquad P_z - R_x = 1 \qquad Q_x - P_y = 1
> $$
>
> É $(1, 1, 1)$.
>
> **A superfície.** Os três cantos estão no plano $x + y + z = 1$, que tem a direção de saída $(1, 1, 1)$. Com tamanho 1:
>
> $$
> \vec{n} = \frac{(1, 1, 1)}{\sqrt{3}}
> $$
>
> O giro dos cantos, visto de fora, é anti-horário. Combina com esse lado.
>
> **Quanto atravessa** em cada unidade de área:
>
> $$
> (1, 1, 1) \cdot \frac{(1, 1, 1)}{\sqrt{3}} = \frac{3}{\sqrt{3}} = \sqrt{3}
> $$
>
> **A área.** É um triângulo de lados iguais a $\sqrt{2}$: $\frac{\sqrt{3}}{4} \cdot 2 = \frac{\sqrt{3}}{2}$.
>
> $$
> \sqrt{3} \cdot \frac{\sqrt{3}}{2} = \frac{3}{2}
> $$
>
> A circulação é **$\frac{3}{2}$**.
>
> Confira pelo primeiro lado, $(1 - t, t, 0)$. O campo é $(0, 1 - t, t)$ e o passo, $(-1, 1, 0)$: $\int_0^1 (1 - t)\, dt = \frac{1}{2}$. Os outros dois são iguais, e somam $\frac{3}{2}$.

**20.** Um corpo de forma qualquer está mergulhado na água. A pressão é $p = \rho g h$, com $h$ a profundidade. Mostre que o empurrão para cima é o peso da água que caberia no lugar dele.

> [!resposta] Ver a resolução
>
> **A força.** A água aperta o corpo de fora para dentro. Em cada pedacinho, a força é $-p\,\vec{n}\, dS$, com $\vec{n}$ para fora.
>
> **A parte vertical** é $-p$ vezes a terceira componente de $\vec{n}$. Isso é o fluxo, para fora, do campo $(0, 0, -p)$:
>
> $$
> \text{empurrão} = \iint_S (0, 0, -p) \cdot \vec{n}\, dS
> $$
>
> **A pressão.** Ponha $z = 0$ na superfície da água, com $z$ para cima. A profundidade é $h = -z$, e $p = -\rho gz$. O campo vira $(0, 0, \rho gz)$.
>
> **O divergente** é $\rho g$, uma constante. Por Gauss:
>
> $$
> \text{empurrão} = \rho g \cdot V
> $$
>
> $\rho V$ é a massa da água que caberia no lugar do corpo, e vezes $g$ é o **peso** dela. É o princípio de Arquimedes.
>
> O formato não entrou na conta: só o volume.
>
> Confira com um cubo de lado 1, com o topo na profundidade $h$. Embaixo a força é $\rho g(h + 1)$ para cima, e em cima, $\rho gh$ para baixo. Sobra $\rho g$, com $V = 1$.

## Errou algum? Volte aqui

- **6 e 10:** [Superfícies paramétricas e sua área](/conceitos/superficies-parametricas)
- **4 e 18:** [Integrais de superfície](/conceitos/integrais-de-superficie)
- **1, 2, 7 e 15:** [Fluxo de um campo por uma superfície](/conceitos/fluxo-de-um-campo)
- **5:** [Os grandes teoremas são um só](/conceitos/um-teorema-so)
- **9, 12 e 19:** [Teorema de Stokes](/conceitos/teorema-de-stokes)
- **3, 8, 11, 13, 14, 16, 17 e 20:** [Teorema da divergência, ou de Gauss](/conceitos/teorema-de-gauss)
