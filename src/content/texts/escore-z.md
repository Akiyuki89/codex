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

$$
E(Z) = \frac{\mu - \mu}{\sigma} = 0 \qquad \text{Var}(Z) = \frac{\sigma^2}{\sigma^2} = 1
$$

Se os dados eram normais, $Z$ é a **normal padrão** $N(0, 1)$. Uma única [tabela](/conceitos/tabela-da-normal) serve para todas as normais do mundo.

## O caminho de volta

**Alturas com média 173 e desvio 7. Que altura separa os 10% mais altos?**

### 1. O z que deixa 90% abaixo

$z \approx 1{,}28$

### 2. Volte

$173 + 1{,}28 \cdot 7 \approx 182$ cm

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
> $\frac{12}{8} = 1{,}5$.

**2.** $z = -0{,}5$, média 200, desvio 30. Qual o valor?

> [!resposta] Ver a resposta
>
> $200 - 15 = 185$.

**3.** Um corredor fez 50 s (média 55, desvio 2,5) e um saltador, 7 m (média 6,2 e desvio 0,5). Quem foi melhor?

> [!resposta] Ver a resposta
>
> $z = -2$ (menos tempo é bom) contra $1{,}6$: o corredor.
