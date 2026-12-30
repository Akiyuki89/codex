> [!definicao]
>
> Se os dados são normais e o desvio $s$ foi **estimado** pela amostra de tamanho $n$, a conta

$$
t = \frac{\bar{x} - \mu}{s/\sqrt{n}}
$$

segue a distribuição **t de Student** com $n - 1$ graus de liberdade.

> [!analogia] A trena de borracha
>
> Medir com uma trena de metal: você confia na marca. Com uma trena de **borracha**, que estica um pouco, dá para medir, mas é bom deixar folga. O desvio $s$ calculado de 5 dados é a trena de borracha. A t é a normal **com folga**: as mesmas ideias, limites mais largos.

```figura
titulo: Poucos dados, caudas grossas
plano: -5.2 5.2 -0.04 0.44
altura: 260
eixos: x
marcas: 1 0
controle: v 1 30 3 1
leitura: verde: t com {v} graus de liberdade. Cinza: normal
curva neutro: 0.3989*exp(-x^2/2)
curva verde: gama((v+1)/2)/(raiz(v*pi)*gama(v/2))*(1+x^2/v)^(0-(v+1)/2)
```

## A tabela t

Valor de $t$ que deixa 95% no **meio** (2,5% em cada ponta):

| Graus | $t$ | Graus | $t$ |
| --- | --- | --- | --- |
| 1 | 12,71 | 9 | 2,26 |
| 2 | 4,30 | 10 | 2,23 |
| 3 | 3,18 | 15 | 2,13 |
| 4 | 2,78 | 20 | 2,09 |
| 5 | 2,57 | 30 | 2,04 |
| 7 | 2,36 | $\infty$ | 1,96 |

Na normal bastam $1{,}96$ desvios. Com 5 dados (4 graus), são precisos $2{,}78$. É o preço de não conhecer o $\sigma$.

## Passo a passo

**Cinco medidas: média 12, desvio $s = 2$. A média verdadeira pode ser 10?**

### 1. Erro padrão

$\frac{2}{\sqrt{5}} \approx 0{,}894$

### 2. Calcule t

$\frac{12 - 10}{0{,}894} \approx 2{,}24$

### 3. Graus de liberdade

$4$: limite $2{,}78$

### 4. Compare

$2{,}24 < 2{,}78$: ainda pode ser 10

Com a normal, o limite seria $1{,}96$, e você teria concluído errado que a média não é 10.

## Por que as caudas engordam

Na fração, o **numerador** balança, como sempre. Agora o **denominador** também: em algumas amostras, $s$ sai pequeno demais por azar, e a divisão dispara. Esses disparos enchem as pontas.

$$
t = \frac{Z}{\sqrt{\chi^2_\nu / \nu}}
$$

É uma normal dividida pela raiz de uma [qui-quadrado](/conceitos/distribuicao-qui-quadrado) média.

> [!sim] Quem era Student
>
> William Gosset trabalhava na cervejaria Guinness, em Dublin, testando cevada com amostras de 3 ou 4 lotes. A empresa não deixava funcionários publicarem. Em 1908, ele publicou com o apelido “Student”.

> [!atencao] t não conserta tudo
>
> Ela supõe dados **normais** (ou quase). Com 5 dados muito tortos, a t também erra. Com 40, o [teorema central do limite](/conceitos/teorema-central-do-limite) já ajuda.

## Treine

**1.** Amostra de 10: quantos graus, e qual o limite de 95%?

> [!resposta] Ver a resposta
>
> 9 graus, $2{,}26$.

**2.** Se $\sigma$ for **conhecido**, usa-se t ou normal?

> [!resposta] Ver a resposta
>
> Normal.

**3.** $\bar{x} = 52$, $s = 6$, $n = 16$. Calcule $t$ para $\mu = 50$.

> [!resposta] Ver a resposta
>
> $\frac{2}{1{,}5} \approx 1{,}33$: dentro do comum.
