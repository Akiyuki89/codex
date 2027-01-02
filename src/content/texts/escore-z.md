> [!definicao]
>
> O **escore z** de um valor $x$ diz a quantos desvios padrão ele está da média:

$$
z = \frac{x - \mu}{\sigma} \qquad x = \mu + z\,\sigma
$$

> [!analogia] Qual nota foi melhor?
>
> Você tirou 7 em Matemática e 8 em História. Parece que foi melhor em História. Mas em Matemática a turma teve média 5, e em História, média 8. O 7 foi um feito, e o 8, o **comum**. O escore z tira a turma da frente: ele responde “quão longe você está **dos outros**”.

```figura
titulo: Outra régua, a mesma curva
plano: -3.8 3.8 -0.16 0.45
altura: 280
eixos: x
marcas: 1 0
controle: z -3 3 1 0.25
leitura: z = {z}: altura {173+7*z} cm, QI {100+15*z}, nota {6+1.5*z}
area verde: 0.3989*exp(-x^2/2) -3.8 z
curva lilas: 0.3989*exp(-x^2/2)
segmento ambar: z 0 z 0.3989*exp(-z^2/2)
texto ambar: 0 -0.12 | z: quantos desvios
```

## Passo a passo

**Matemática: nota 7, média 5, desvio 1. História: nota 8, média 8, desvio 1,5.**

### 1. Tire a média

$7 - 5 = 2$ e $8 - 8 = 0$

### 2. Divida pelo desvio

$z = 2$ e $z = 0$

### 3. Compare

Matemática foi muito melhor

Se as notas forem normais, $z = 2$ deixa quase 98% da turma para trás.

## O que acontece com os dados todos

Padronize **todos** os valores de uma lista: a nova média é **0** e o novo desvio é **1**. O formato do gráfico não muda. Uma lista torta continua torta.

```conta
Por que a média vira 0 e o desvio vira 1
Z = \frac{X - \mu}{\sigma} = \frac{1}{\sigma}X - \frac{\mu}{\sigma} | o escore z é uma reta, com $a = \frac{1}{\sigma}$
E(Z) = \frac{1}{\sigma}\mu - \frac{\mu}{\sigma} = 0 | a média passa pela reta
\text{Var}(Z) = \frac{1}{\sigma^2} \cdot \sigma^2 = 1 | $a$ sai ao quadrado; a constante que se subtrai não conta
```

```conta
Com a lista 2, 4, 6
\mu = 4, \qquad \sigma^2 = \frac{4 + 0 + 4}{3} = \frac{8}{3}, \qquad \sigma \approx 1,633 | média e desvio da lista
z = -1,225, \quad 0, \quad 1,225 | tire 4 e divida por 1,633
\frac{-1,225 + 0 + 1,225}{3} = 0 | a nova média
\frac{1,5 + 0 + 1,5}{3} = 1 | a nova variância: $1,225^2 \approx 1,5$
```

Se os dados eram normais, $Z$ é a **normal padrão** $N(0, 1)$. Uma única [tabela](/conceitos/tabela-da-normal) serve para todas as normais do mundo.

## O caminho de volta

**Alturas com média 173 e desvio 7. Que altura separa os 10% mais altos?**

### 1. O z que deixa 90% abaixo

$z \approx 1{,}28$

### 2. Volte

$173 + 1{,}28 \cdot 7 \approx 182$ cm

```conta
Isolar o $x$
z = \frac{x - \mu}{\sigma} | a fórmula de ida
z\,\sigma = x - \mu | multiplique por $\sigma$
x = \mu + z\,\sigma | some $\mu$: é a fórmula de volta
x = 173 + 1,28 \cdot 7 = 173 + 8,96 = 181,96 | com os números: 182 cm
```

> [!atencao] Padronizar não torna normal
>
> O escore z pode ser calculado com qualquer dado. Mas ler “$z = 2$ quer dizer 98% abaixo” **só** vale se o formato for de sino.

> [!nao] Unidade nenhuma
>
> Centímetros divididos por centímetros: o $z$ não tem unidade. É por isso que ele permite comparar altura com nota.

> [!sim] Em aprendizado de máquina
>
> Antes de treinar, é comum padronizar cada coluna. Senão, “renda em reais” (milhares) esmaga “número de filhos” (unidades) só por causa da escala.

## Treine

**1.** Média 50, desvio 8. Escore z de 62?

> [!resposta] Ver a resposta
>
> Tire a média e divida pelo desvio:
>
> $$
> z = \frac{62 - 50}{8} = \frac{12}{8} = 1{,}5
> $$

**2.** $z = -0{,}5$, média 200, desvio 30. Qual o valor?

> [!resposta] Ver a resposta
>
> Use $x = \mu + z\,\sigma$:
>
> $$
> 200 + (-0{,}5) \cdot 30 = 200 - 15 = 185
> $$

**3.** Um corredor fez 50 s (média 55, desvio 2,5) e um saltador, 7 m (média 6,2 e desvio 0,5). Quem foi melhor?

> [!resposta] Ver a resposta
>
> Corredor: $\frac{50 - 55}{2{,}5} = \frac{-5}{2{,}5} = -2$. Na corrida, menos tempo é melhor: 2 desvios a favor.
>
> Saltador: $\frac{7 - 6{,}2}{0{,}5} = \frac{0{,}8}{0{,}5} = 1{,}6$ a favor.
>
> $2 > 1{,}6$: **o corredor**.
