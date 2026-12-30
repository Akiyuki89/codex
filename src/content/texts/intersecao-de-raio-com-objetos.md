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

$$
t = \frac{k - \vec{n} \cdot O}{\vec{n} \cdot \vec{d}}
$$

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

$$
(\vec{d} \cdot \vec{d})\,t^2 + 2(\vec{m} \cdot \vec{d})\,t + (\vec{m} \cdot \vec{m} - r^2) = 0
$$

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

Se $t_{\text{entra}} \leq t_{\text{sai}}$, e $t_{\text{sai}}$ não é negativo, acertou. Só divisões e comparações: é baratíssimo.

## Raio e triângulo

1. Fure o plano do triângulo e ache o ponto $P$.
2. Veja se $P$ está **do mesmo lado** dos três lados, com o sinal da conta em xis dos [três pontos alinhados](/conceitos/tres-pontos-alinhados). Se os três sinais combinam, está dentro.

Outro jeito é escrever $P = A + u\,\overrightarrow{AB} + v\,\overrightarrow{AC}$. Está dentro se $u \geq 0$, $v \geq 0$ e $u + v \leq 1$. Esses mesmos $u$ e $v$ dizem que pedaço da textura pintar ali.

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
> $10 - 2t = 0$: $t = 5$.

**2.** Raio de $(-5, 3, 0)$ na direção $(1, 0, 0)$, esfera de raio 3 na origem.

> [!resposta] Ver a resposta
>
> $(t - 5)^2 + 9 = 9$: $t = 5$, **raspão** em $(0, 3, 0)$.

**3.** E se a direção fosse $(-1, 0, 0)$?

> [!resposta] Ver a resposta
>
> $t = -5$: a esfera está atrás. **Não** acerta.
