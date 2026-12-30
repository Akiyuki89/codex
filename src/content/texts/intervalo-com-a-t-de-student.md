> [!definicao]
>
> Com média $\bar{x}$ e desvio amostral $s$ de $n$ dados quase normais, o intervalo de confiança é

$$
\bar{x} \pm t_{n-1}\,\frac{s}{\sqrt{n}}
$$

com $t_{n-1}$ tirado da [tabela t](/conceitos/distribuicao-t-de-student).

> [!analogia] O pedreiro cauteloso
>
> Com fita métrica nova, ele corta a madeira com 2 mm de folga. Com uma fita velha, meio esticada, deixa 5 mm. A madeira é a mesma. A folga paga pela **desconfiança na ferramenta**. O $s$ calculado de poucos dados é a fita velha.

```figura
titulo: O multiplicador cai até 1,96
plano: -1 31 -0.4 5
altura: 250
marcas: 5 1
controle: v 2 30 4 1
leitura: {v+1} dados: o multiplicador é cerca de {1.96+2.372/v+2.823/v^2+2.556/v^3+2/v^4}
curva verde: 1.96+2.372/x+2.823/x^2+2.556/x^3+2/x^4 1.6 31
tracejado neutro: 0 1.96 31 1.96
ponto ambar: v 1.96+2.372/v+2.823/v^2+2.556/v^3+2/v^4
```

## Passo a passo

**Nove entregas: média de 34 minutos, desvio de 6.**

### 1. Graus de liberdade

$9 - 1 = 8$

### 2. Tabela, 95%

$t = 2{,}31$

### 3. Erro padrão

$\frac{6}{\sqrt{9}} = 2$

### 4. Margem

$2{,}31 \cdot 2 = 4{,}62$

### 5. Intervalo

de $29{,}4$ a $38{,}6$ minutos

Com 1,96, daria de 30,1 a 37,9: mais bonito e **falso**. Um intervalo assim só acertaria uns 91% das vezes, e não 95%.

## Quando usar cada um

| Desvio $\sigma$ | Use |
| --- | --- |
| conhecido (raro) | $z = 1{,}96$ |
| estimado, $n$ pequeno | t |
| estimado, $n > 30$ | t, quase igual a $z$ |

Na dúvida, use a **t**: ela nunca está errada quando o $z$ está certo.

## Precisa ser normal?

- **$n < 15$:** os dados devem ser quase simétricos, sem [atípicos](/conceitos/valores-atipicos).
- **$n$ de 15 a 40:** aguenta alguma assimetria.
- **$n > 40$:** o [teorema central do limite](/conceitos/teorema-central-do-limite) segura quase tudo.

Fora disso, use o [bootstrap](/conceitos/bootstrap-em-estatistica) ou trabalhe com o logaritmo.

> [!atencao] Use n − 1, e não n
>
> Nove dados, linha **8** da tabela. Errar a linha não muda muito com 30 dados. Com 4, muda de 3,18 para 2,78.

> [!sim] Dois dados já dão intervalo
>
> Com $n = 2$, o multiplicador é **12,7**. Medidas 10 e 12: $11 \pm 12{,}7$. O método é honesto: com dois dados, você não sabe quase nada.

## Treine

**1.** $n = 16$, média 100, $s = 8$. Intervalo de 95% (t com 15 graus: 2,13)?

> [!resposta] Ver a resposta
>
> $100 \pm 4{,}26$.

**2.** Por que o intervalo com t é mais largo?

> [!resposta] Ver a resposta
>
> Porque também paga pela incerteza no desvio.

**3.** Cinco dados: 4, 6, 5, 7, 3. Intervalo de 95%?

> [!resposta] Ver a resposta
>
> Média 5, $s \approx 1{,}58$, erro $0{,}71$: $5 \pm 1{,}96$ (aqui, por coincidência: $2{,}78 \cdot 0{,}707$).
