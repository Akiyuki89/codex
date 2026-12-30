> [!definicao]
>
> O **bootstrap** estima a incerteza de qualquer medida sorteando, **com reposição**, novas amostras de tamanho $n$ a partir da própria amostra.

> [!analogia] O barão no pântano
>
> O Barão de Münchhausen contava que saiu do pântano puxando a si mesmo **pelos cabelos**. Em inglês, pelas alças das botas: *bootstraps*. O método parece igual: tirar informação nova dos mesmos dados. Mas não é truque. Se a amostra se parece com a população, sortear **da amostra** se parece com sortear da população. E sortear dela é de graça.

```figura
titulo: Da mesma amostra, mil amostras
plano: 0 10 0 8.6
altura: 290
eixos: nenhum
passo: A amostra original: 2, 5, 6, 9, 13. Média 7.
circulo neutro: 1.0 7.6 0.62 | 2
circulo neutro: 2.5 7.6 0.62 | 5
circulo neutro: 4.0 7.6 0.62 | 6
circulo neutro: 5.5 7.6 0.62 | 9
circulo neutro: 7.0 7.6 0.62 | 13
texto neutro: 9 7.6 | 7
passo: Sorteie 5, com reposição. Repete o 5 e o 13, e falta o 2.
circulo neutro: 1.0 7.6 0.62 | 2
circulo neutro: 2.5 7.6 0.62 | 5
circulo neutro: 4.0 7.6 0.62 | 6
circulo neutro: 5.5 7.6 0.62 | 9
circulo neutro: 7.0 7.6 0.62 | 13
texto neutro: 9 7.6 | 7
circulo verde: 1.0 5.4 0.62 | 5
circulo verde: 2.5 5.4 0.62 | 13
circulo verde: 4.0 5.4 0.62 | 6
circulo verde: 5.5 5.4 0.62 | 5
circulo verde: 7.0 5.4 0.62 | 13
texto verde: 9 5.4 | 8,4
passo: Mais duas vezes. Cada uma tem a sua média.
circulo neutro: 1.0 7.6 0.62 | 2
circulo neutro: 2.5 7.6 0.62 | 5
circulo neutro: 4.0 7.6 0.62 | 6
circulo neutro: 5.5 7.6 0.62 | 9
circulo neutro: 7.0 7.6 0.62 | 13
texto neutro: 9 7.6 | 7
circulo verde: 1.0 5.4 0.62 | 5
circulo verde: 2.5 5.4 0.62 | 13
circulo verde: 4.0 5.4 0.62 | 6
circulo verde: 5.5 5.4 0.62 | 5
circulo verde: 7.0 5.4 0.62 | 13
texto verde: 9 5.4 | 8,4
circulo lilas: 1.0 3.4 0.62 | 9
circulo lilas: 2.5 3.4 0.62 | 2
circulo lilas: 4.0 3.4 0.62 | 2
circulo lilas: 5.5 3.4 0.62 | 6
circulo lilas: 7.0 3.4 0.62 | 9
texto lilas: 9 3.4 | 5,6
circulo ambar: 1.0 1.4 0.62 | 13
circulo ambar: 2.5 1.4 0.62 | 6
circulo ambar: 4.0 1.4 0.62 | 9
circulo ambar: 5.5 1.4 0.62 | 5
circulo ambar: 7.0 1.4 0.62 | 5
texto ambar: 9 1.4 | 7,6
```

## Passo a passo

**Cinco tempos: 2, 5, 6, 9, 13. Qual o intervalo de 95% para a média?**

### 1. Sorteie 5 com reposição

5, 13, 6, 5, 13

### 2. Calcule a média

$8{,}4$

### 3. Repita 10 mil vezes

guarde todas as médias

### 4. Ponha em ordem

pegue a de número 250 e a de número 9750

### 5. Leia

de 4,0 a 10,6: o intervalo de 95%

> [!atencao] Com reposição, sempre
>
> Sem reposição, sortear 5 de 5 devolve **a mesma amostra**, com a mesma média, dez mil vezes.

## O que ele resolve

- **A mediana.** Não há fórmula simples para o erro padrão dela.
- **Razões e correlações.** Por exemplo, o quociente entre duas médias.
- **Qualquer conta esquisita** que seu chefe inventou.

Para a **média**, o bootstrap dá quase o mesmo que $\frac{s}{\sqrt{n}}$: um bom teste para saber se você entendeu.

## Por que funciona

O que se quer: como $\bar{x}$ balança em volta de $\mu$. O que se tem: como $\bar{x}^*$ (do sorteio) balança em volta de $\bar{x}$. As duas balançam de modo parecido, porque a amostra é um **retrato** da população.

$$
\bar{x}^* - \bar{x} \;\;\text{imita}\;\; \bar{x} - \mu
$$

## Um número curioso

Em cada sorteio, a chance de um dado ficar **de fora** é

$$
\left(1 - \frac{1}{n}\right)^n \;\longrightarrow\; \frac{1}{e} \approx 36{,}8\%
$$

As florestas aleatórias usam esses 37% que sobraram para testar o modelo de graça.

## Onde ele falha

- **Amostra minúscula:** com 5 dados, como no exemplo, o intervalo sai estreito demais. Serve para aprender, e não para publicar.
- **Extremos:** o máximo da população nunca aparece se não está na amostra.
- **Dados no tempo:** sortear dias soltos destrói a [dependência](/conceitos/autocorrelacao). Sorteie **blocos**.
- **Amostra torta:** ele copia o defeito com perfeição.

> [!nao] Não cria dados
>
> Dez mil reamostras não equivalem a dez mil pessoas. Elas mostram melhor a incerteza que **já existe**, e não a diminuem.

> [!sim] Quantas repetições?
>
> Para o erro padrão, umas 200 bastam. Para intervalos, de 2 mil a 10 mil.

## Treine

**1.** Amostra 1, 2, 3. Quantas reamostras ordenadas existem?

> [!resposta] Ver a resposta
>
> $3^3 = 27$.

**2.** Nas 10 mil medianas, a 250ª é 14 e a 9750ª é 22. O intervalo?

> [!resposta] Ver a resposta
>
> De 14 a 22, com 95%.

**3.** Com $n = 3$, chance de um dado ficar de fora?

> [!resposta] Ver a resposta
>
> $\left(\frac{2}{3}\right)^3 \approx 29{,}6\%$.
