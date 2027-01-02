> [!definicao]
>
> Um **raio** é a semirreta $P(t) = O + t\,\vec{d}$, com $t \geq 0$. Interceptar um objeto é pôr $P(t)$ na equação dele e achar o **menor $t$ positivo**.

> [!analogia] A bengala branca
>
> Quem não enxerga estica a bengala e ela para no **primeiro** obstáculo. O que está atrás não interessa por enquanto. O computador “vê” assim: para cada ponto da tela, estica uma bengala infinita e anota em que bateu, a que distância, e que cor tinha.

```figura
titulo: Dois furos, um raspão ou nada
plano: -5.4 4.6 -3.4 3.4
altura: igual
controle: g -45 45 12 1
leitura: Δ = {100*cos(g*pi/180)^2-84}   (positivo: acertou)
circulo verde: 0 0 2
seta lilas: -5 0 -5+9.4*cos(g*pi/180) 9.4*sen(g*pi/180)
ponto neutro: -5 0 | olho @ -4.7 0.6
ponto ambar: -5+(5*cos(g*pi/180)-raiz(25*cos(g*pi/180)^2-21))*cos(g*pi/180) (5*cos(g*pi/180)-raiz(25*cos(g*pi/180)^2-21))*sen(g*pi/180)
```

## Raio e plano

Já se sabe de [reta e plano](/conceitos/reta-e-plano). Para $\vec{n} \cdot P = k$:

```conta
Isolar o $t$
\vec{n} \cdot (O + t\,\vec{d}) = k | ponha o raio no plano
\vec{n} \cdot O + t\,(\vec{n} \cdot \vec{d}) = k | distribua o escalar
t\,(\vec{n} \cdot \vec{d}) = k - \vec{n} \cdot O | passe o que não tem $t$
t = \frac{k - \vec{n} \cdot O}{\vec{n} \cdot \vec{d}} | divida
```

```conta
Raio de $(1, 1, 6)$ na direção $(1, 0, -2)$ e o plano $x + y + z = 5$
\vec{n} \cdot O = 1 + 1 + 6 = 8 | com $\vec{n} = (1, 1, 1)$
\vec{n} \cdot \vec{d} = 1 + 0 - 2 = -1 | não é zero: fura
t = \frac{5 - 8}{-1} = 3 | positivo: está na frente
(1 + 3,\; 1,\; 6 - 6) = (4, 1, 0) | o ponto; confira: $4 + 1 + 0 = 5$
```

Se o denominador é zero, o raio corre paralelo. Se $t < 0$, o plano está **atrás** do olho.

## Raio e esfera

**Olho em $(0, 0, 5)$, direção $(0, 0, -1)$, esfera de raio 2 na origem.**

### 1. Ponha o raio na esfera

$(5 - t)^2 = 4$

### 2. Resolva

$5 - t = \pm 2$

### 3. Dois valores

$t = 3$ e $t = 7$

### 4. Fique com o menor

$t = 3$: em $(0, 0, 2)$

O 7 é a saída, do outro lado da bola.

No caso geral, com $\vec{m} = O - C$, a seta do centro ao olho:

```conta
De onde vem o segundo grau
\lVert P - C \rVert^2 = r^2 | a esfera: distância ao centro igual ao raio
\lVert \vec{m} + t\,\vec{d} \rVert^2 = r^2 | $P - C = O + t\,\vec{d} - C$
(\vec{m} + t\,\vec{d}) \cdot (\vec{m} + t\,\vec{d}) = r^2 | tamanho ao quadrado é escalar consigo mesmo
\vec{m} \cdot \vec{m} + 2t\,\vec{m} \cdot \vec{d} + t^2\,\vec{d} \cdot \vec{d} = r^2 | distribua: os do meio são iguais
(\vec{d} \cdot \vec{d})\,t^2 + 2(\vec{m} \cdot \vec{d})\,t + (\vec{m} \cdot \vec{m} - r^2) = 0 | ponha em ordem de $t$
```

Com um raio que não passa pelo centro:

```conta
Olho em $(-4, 1, 1)$, direção $(1, 0, 0)$, esfera de raio 3 na origem
\vec{d} \cdot \vec{d} = 1 | o número de $t^2$
\vec{m} \cdot \vec{d} = -4 | aqui $\vec{m} = O$, pois o centro é a origem
\vec{m} \cdot \vec{m} - 9 = 18 - 9 = 9 | $16 + 1 + 1 = 18$
t^2 - 8t + 9 = 0 | a equação
\Delta = 64 - 36 = 28 | positivo: entra e sai
t = \frac{8 \pm 5,29}{2} | $\sqrt{28} \approx 5,29$
t \approx 1,35 \quad\text{e}\quad 6,65 | vale o menor: **1,35**
```

É o [segundo grau](/conceitos/equacoes-do-segundo-grau) de sempre. **Delta** negativo: passou longe. Zero: raspou. Positivo: entrou e saiu.

| Os dois $t$ | O olho está |
| --- | --- |
| ambos positivos | fora, de frente |
| um de cada | **dentro** da esfera |
| ambos negativos | de costas para ela |

> [!nao] O menor, mas positivo
>
> Com $t = -1$ e $t = 4$, a resposta é 4, e não $-1$. O raio só anda para a frente. Esquecer isso faz aparecer na tela o que está nas suas costas.

## Raio e caixa

A caixa são três pares de paredes. Para cada par, calcule quando o raio entra e quando sai. Ele está na caixa quando está dentro dos **três** pares ao mesmo tempo:

$$
t_{\text{entra}} = \text{o maior dos três “entra”} \qquad t_{\text{sai}} = \text{o menor dos três “sai”}
$$

```conta
Raio de $(-2, 1, 1)$ na direção $(2, 1, 0)$, caixa de 0 a 4 nos três eixos
x: \quad -2 + 2t = 0 \text{ e } 4 | paredes do $x$: entra em $t = 1$, sai em $t = 3$
y: \quad 1 + t = 0 \text{ e } 4 | paredes do $y$: entra em $t = -1$, sai em $t = 3$
z: \quad 1 \text{ está entre } 0 \text{ e } 4 | não anda no $z$, e já está dentro
t_{\text{entra}} = 1 \qquad t_{\text{sai}} = 3 | o maior “entra” e o menor “sai”
1 \leq 3: \quad \text{em } (0, 2, 1) | **acertou**
```

Se $t_{\text{entra}} \leq t_{\text{sai}}$, e $t_{\text{sai}}$ não é negativo, acertou. Só divisões e comparações: é baratíssimo.

## Raio e triângulo

1. Fure o plano do triângulo e ache o ponto $P$.
2. Veja se $P$ está **do mesmo lado** dos três lados, com o sinal da conta em xis dos [três pontos alinhados](/conceitos/tres-pontos-alinhados). Se os três sinais combinam, está dentro.

Outro jeito é escrever $P = A + u\,\overrightarrow{AB} + v\,\overrightarrow{AC}$. Está dentro se $u \geq 0$, $v \geq 0$ e $u + v \leq 1$. Esses mesmos $u$ e $v$ dizem que pedaço da textura pintar ali.

```conta
$P = (1, 1, 0)$ está no triângulo $(0,0,0)$, $(4,0,0)$, $(0,4,0)$?
(1, 1, 0) = u\,(4, 0, 0) + v\,(0, 4, 0) | escreva com os dois lados
4u = 1 \;\Rightarrow\; u = 0,25 | do $x$
4v = 1 \;\Rightarrow\; v = 0,25 | do $y$
u + v = 0,5 \leq 1 | nenhum negativo, e a soma não passa de 1: **dentro**
```

Já $(3, 3, 0)$ dá $u = v = 0,75$, com soma $1,5$: está no plano, e fora do triângulo.

## Milhões de triângulos

Testar todos seria impossível. Põe-se cada grupo em uma **caixa**, e caixas dentro de caixas. Errou a caixa grande, descartam-se mil triângulos com **uma** conta. É o mesmo raciocínio de procurar uma palavra no dicionário abrindo no meio.

## Para que se usa

- **Clique em 3D:** o mouse vira um raio. O primeiro objeto atingido é o escolhido.
- **Tiros:** acertou alguém? Em que parte?
- **Sombras:** do ponto até a lâmpada, solte outro raio. Se bater em algo antes, está na sombra.
- **Reflexos:** ao bater em um espelho, [reflita a direção](/conceitos/normal-de-uma-superficie) e solte um raio novo. Repetindo, é o **ray tracing** do cinema.

> [!sim] O empurrãozinho
>
> O raio de sombra sai de cima de uma face e, por arredondamento, pode “bater” nela mesma em $t = 0,0000001$. A tela fica com pontinhos pretos. Solução: comece um pouquinho afastado, ou exija $t$ maior que um valor mínimo.

## Treine

**1.** Raio de $(0, 0, 10)$ na direção $(0, 0, -2)$ e o chão. Que $t$?

> [!resposta] Ver a resposta
>
> A altura no raio é $10 - 2t$, e o chão é $z = 0$.
>
> $10 - 2t = 0$, então $t = 5$.
>
> Fura em $(0, 0, 0)$.

**2.** Raio de $(-5, 3, 0)$ na direção $(1, 0, 0)$, esfera de raio 3 na origem.

> [!resposta] Ver a resposta
>
> O raio é $(-5 + t,\; 3,\; 0)$. Na esfera: $(t - 5)^2 + 9 = 9$.
>
> $(t - 5)^2 = 0$: um valor só, $t = 5$.
>
> **Raspão** em $(0, 3, 0)$.

**3.** E se a direção fosse $(-1, 0, 0)$?

> [!resposta] Ver a resposta
>
> O raio é $(-5 - t,\; 3,\; 0)$: $(-5 - t)^2 + 9 = 9$.
>
> $t = -5$, negativo: a esfera está atrás.
>
> **Não** acerta.
