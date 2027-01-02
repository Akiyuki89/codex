> [!definicao]
>
> Uma página de **consulta** para retas e circunferências, com o link de cada assunto.

> [!analogia] A caixa de ferramentas aberta
>
> Na oficina, ninguém relê o manual da chave de fenda. Abre a caixa, pega a peça certa e fecha. Aqui, a primeira coluna diz o serviço e a segunda é a ferramenta.

```figura
titulo: Três encontros
plano: -4.4 4.4 -3.4 3.4
altura: igual
passo: Secante: a distância ao centro é menor que o raio.
circulo verde: 0 0 2.5
curva ambar: 0.4*x+0.8
passo: Tangente: a distância é igual ao raio, em ângulo reto.
circulo verde: 0 0 2.5
segmento lilas: 0 0 1.5 2
curva ambar: 2-0.75*(x-1.5)
ponto ambar: 1.5 2
passo: Externa: a distância é maior.
circulo verde: 0 0 2.5
curva ambar: 3.4-0.25*(x+1.5)
```

## As formas da reta

| Forma | Equação |
| --- | --- |
| [ponto e $m$](/conceitos/achar-a-equacao-de-uma-reta), para montar | $y - y_0 = m(x - x_0)$ |
| [reduzida](/conceitos/equacao-reduzida-da-reta), para desenhar | $y = mx + n$ |
| [geral](/conceitos/equacao-geral-da-reta), para distâncias | $ax + by + c = 0$ |
| [segmentária](/conceitos/equacao-segmentaria-da-reta), para os cortes | $\frac{x}{p} + \frac{y}{q} = 1$ |
| [paramétrica](/conceitos/equacoes-parametricas-da-reta), para movimento | $P_0 + t\,\vec{v}$ |

$$
m = \frac{y_2 - y_1}{x_2 - x_1} = \tan\theta = -\frac{a}{b}
$$

## Duas retas

| O que | Condição |
| --- | --- |
| [paralelas](/conceitos/retas-paralelas) | $m_1 = m_2$ |
| [perpendiculares](/conceitos/retas-perpendiculares) | $m_1 m_2 = -1$ |
| [encontro](/conceitos/intersecao-de-duas-retas) | resolva o sistema |

**[Ângulo entre elas](/conceitos/angulo-entre-duas-retas):**

$$
\tan\theta = \left|\frac{m_1 - m_2}{1 + m_1 m_2}\right|
$$

## Distâncias

**[Ponto a reta](/conceitos/distancia-de-ponto-a-reta):**

$$
d = \frac{|ax_0 + by_0 + c|}{\sqrt{a^2 + b^2}}
$$

**[Entre paralelas](/conceitos/retas-paralelas):**

$$
d = \frac{|c_1 - c_2|}{\sqrt{a^2 + b^2}}
$$

## A circunferência

| O que | Fórmula |
| --- | --- |
| [reduzida](/conceitos/equacao-reduzida-da-circunferencia) | $(x - a)^2 + (y - b)^2 = r^2$ |
| [geral](/conceitos/equacao-geral-da-circunferencia) | $x^2 + y^2 + Dx + Ey + F = 0$ |
| centro | $\left(-\frac{D}{2}, -\frac{E}{2}\right)$ |
| raio | $r^2 = a^2 + b^2 - F$ |
| [tangente](/conceitos/reta-tangente-a-circunferencia) na origem | $x_0 x + y_0 y = r^2$ |
| tangente de fora, tamanho | $\sqrt{d^2 - r^2}$ |
| corda | $2\sqrt{r^2 - d^2}$ |

## Encontros

| Comparação | [Reta](/conceitos/reta-e-circunferencia) | [Ponto](/conceitos/ponto-e-circunferencia) |
| --- | --- | --- |
| $d < r$ | corta em 2 | dentro |
| $d = r$ | tangente | em cima |
| $d > r$ | não toca | fora |

[Duas circunferências](/conceitos/duas-circunferencias): compare $d$ com $R + r$ e $R - r$.

## Os erros mais caros

> [!nao] Leia antes de entregar
>
> Todos são de sinal ou de quadrado.

- Ler $m$ sem isolar o $y$.
- Fazer a perpendicular só trocando o sinal, sem inverter.
- Usar a fórmula da distância sem passar para a forma geral.
- Ler $(x + 3)^2$ como centro 3, quando é $-3$.
- Dizer que o raio é 25 em vez de 5.
- Esquecer a reta em pé, que não tem $m$.

## Treine

**1.** Reta por $(0, 2)$ e perpendicular a $y = 4x$.

> [!resposta] Ver a resposta
>
> Inverso e oposto de 4: $m = -\frac{1}{4}$.
>
> O ponto $(0, 2)$ já é o corte no eixo $y$: $n = 2$.
>
> **$y = -\frac{1}{4}x + 2$**.

**2.** Centro e raio de $x^2 + y^2 - 8x + 7 = 0$.

> [!resposta] Ver a resposta
>
> $a = -\frac{-8}{2} = 4$ e $b = 0$.
>
> $r^2 = 16 + 0 - 7 = 9$.
>
> Centro **$(4, 0)$**, raio **3**.

**3.** $y = x + 6$ toca $x^2 + y^2 = 9$?

> [!resposta] Ver a resposta
>
> Forma geral: $x - y + 6 = 0$.
>
> $$
> d = \frac{|6|}{\sqrt{1 + 1}} = \frac{6}{\sqrt{2}} \approx 4,24
> $$
>
> O raio é 3, e $4,24 > 3$. **Não** toca.
