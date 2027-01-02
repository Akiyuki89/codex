> [!definicao]
>
> Os dois eixos cortam o círculo em quatro partes, os **quadrantes**. O quadrante em que o ponto está diz, sozinho, o **sinal** do seno, do cosseno e da tangente.

> [!analogia] O prédio no nível da rua
>
> Pense no eixo deitado como o térreo. Acima dele são os andares, com números positivos. Abaixo, as garagens, com números **negativos**. O **seno** é o andar. E o **cosseno** é a posição na rua: à direita da portaria, positivo; à esquerda, negativo.

```figura
titulo: O sinal vem do lugar
plano: -1.9 1.9 -1.5 1.5
altura: igual
marcas: 0 0
circulo neutro: 0 0 1
passo: 1º quadrante: em cima e à direita. Tudo positivo.
ponto verde: 0.77 0.64
segmento verde: 0 0 0.77 0
segmento verde: 0.77 0 0.77 0.64
texto verde: 1.3 1.2 | cos + sen +
passo: 2º: em cima, mas à esquerda. Só o seno é positivo.
ponto lilas: -0.77 0.64
segmento erro: 0 0 -0.77 0
segmento verde: -0.77 0 -0.77 0.64
texto lilas: -1.3 1.2 | cos − sen +
passo: 3º: embaixo e à esquerda. Os dois negativos.
ponto lilas: -0.77 -0.64
segmento erro: 0 0 -0.77 0
segmento erro: -0.77 0 -0.77 -0.64
texto lilas: -1.3 -1.2 | cos − sen −
passo: 4º: embaixo e à direita. Só o cosseno é positivo.
ponto ambar: 0.77 -0.64
segmento verde: 0 0 0.77 0
segmento erro: 0.77 0 0.77 -0.64
texto ambar: 1.3 -1.2 | cos + sen −
```

## Onde começa cada um

| Quadrante | Graus | Radianos | Lugar |
| --- | --- | --- | --- |
| 1º | $0°$ a $90°$ | $0$ a $\frac{\pi}{2}$ | cima, direita |
| 2º | $90°$ a $180°$ | $\frac{\pi}{2}$ a $\pi$ | cima, esquerda |
| 3º | $180°$ a $270°$ | $\pi$ a $\frac{3\pi}{2}$ | baixo, esquerda |
| 4º | $270°$ a $360°$ | $\frac{3\pi}{2}$ a $2\pi$ | baixo, direita |

Os ângulos exatos $0°$, $90°$, $180°$ e $270°$ estão **em cima dos eixos** e não pertencem a nenhum quadrante.

## Os sinais

| | 1º | 2º | 3º | 4º |
| --- | --- | --- | --- | --- |
| seno | $+$ | $+$ | $-$ | $-$ |
| cosseno | $+$ | $-$ | $-$ | $+$ |
| tangente | $+$ | $-$ | $+$ | $-$ |

```conta
A tabela em números, com o parente de $30°$ em cada quadrante
30°: \; \frac{0,5}{0,87} \approx 0,58 | 1.º: seno e cosseno positivos, tangente positiva
150°: \; \frac{0,5}{-0,87} \approx -0,58 | 2.º: mais com menos dá menos
210°: \; \frac{-0,5}{-0,87} \approx 0,58 | 3.º: menos com menos dá mais
330°: \; \frac{-0,5}{0,87} \approx -0,58 | 4.º: menos com mais dá menos
```

Você não precisa desta tabela, porque sabe **reconstruí-la**:

- **Seno:** estou em cima ou embaixo?
- **Cosseno:** estou à direita ou à esquerda?
- **Tangente:** é a divisão dos dois. Sinais **iguais**, positiva. **Diferentes**, negativa.

> [!sim] Uma pergunta por função
>
> Não tente lembrar da tabela inteira na prova. Faça um círculo pequeno no canto da folha, ponha o ponto e olhe.

## Usar

**Qual é o sinal de $\operatorname{sen} 200°$?** $200°$ está entre $180°$ e $270°$: 3º quadrante, embaixo. **Negativo.**

**E de $\cos 1000°$?** Primeiro [reduza](/conceitos/arcos-congruos): $1000° - 2 \cdot 360° = 280°$. Quarto quadrante, à direita. **Positivo.**

**E de $\tg(-100°)$?** Some uma volta: $-100° + 360° = 260°$. Terceiro quadrante: os dois negativos. **Positiva.**

> [!atencao] Radianos sem π
>
> Em que quadrante está **2 radianos**? Compare com $\frac{\pi}{2} \approx 1,57$ e $\pi \approx 3,14$: está entre eles, no **2º**. Não confunda com $2°$.

## Descobrir o quadrante pelos sinais

O caminho de volta aparece muito: “$\operatorname{sen} \theta < 0$ e $\cos \theta > 0$. Em que quadrante está $\theta$?”

- seno negativo: **embaixo**, 3º ou 4º;
- cosseno positivo: **à direita**, 1º ou 4º.

O único que cumpre as duas é o **4º**.

## Indo mais fundo: para que servem os sinais

Os sinais guardam a **direção**. Sabendo só que $\operatorname{sen} \theta = 0,5$, há **dois** pontos possíveis no círculo, na mesma altura: $30°$, à direita, e $180° - 30° = 150°$, à esquerda. O sinal do cosseno desempata.

Um único número não basta para dizer onde você está em um círculo. São precisos dois. É por isso que mapas, jogos e robôs guardam o **par** $(\cos \theta, \operatorname{sen} \theta)$ quando precisam lembrar uma direção sem dúvida nenhuma.

## Treine

**1.** Qual é o sinal de cada um: $\operatorname{sen} 95°$, $\cos 95°$, $\tg 95°$?

> [!resposta] Ver a resposta
>
> $90° < 95° < 180°$: 2º quadrante, em cima e à esquerda.
>
> Seno **positivo** e cosseno **negativo**.
>
> Tangente é a divisão, com sinais diferentes: **negativa**.

**2.** Em que quadrantes o seno e a tangente têm o **mesmo** sinal?

> [!resposta] Ver a resposta
>
> A tangente é seno sobre cosseno. O sinal só se mantém se o cosseno for **positivo**: 1º e 4º.

**3.** O produto $\operatorname{sen} 130° \cdot \cos 220°$ é positivo ou negativo?

> [!resposta] Ver a resposta
>
> $130°$ está no 2º quadrante, em cima: seno positivo.
>
> $220°$ está no 3º, à esquerda: cosseno negativo.
>
> Mais vezes menos: produto **negativo**. Em números, $0,77 \cdot (-0,77) \approx -0,59$.
