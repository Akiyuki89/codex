> [!definicao]
>
> Em $n$ tentativas independentes, cada uma cai na categoria $i$ com chance $p_i$. A chance de as contagens serem $x_1, x_2, \dots, x_k$ é

$$
P = \frac{n!}{x_1!\,x_2!\cdots x_k!}\;p_1^{x_1}\,p_2^{x_2}\cdots p_k^{x_k}
$$

> [!analogia] A urna da eleição
>
> Na binomial, o voto é “sim” ou “não”. Na eleição há três candidatos. Entre 10 eleitores, qual a chance de dar 5, 3 e 2? O raciocínio é o mesmo: a chance de **uma** ordem de votos, vezes **quantas** ordens dão esse placar.

```figura
titulo: As contagens balançam em volta do esperado
plano: 0 10 -1 9.4
altura: 270
eixos: nenhum
controle: n 1 10 10 1
leitura: com {n} eleitores, espera-se {0.5*n}, {0.3*n} e {0.2*n} votos
segmento neutro: 0.5 0 9.5 0
retangulo verde: 1 0 2 0.5*n*1.6
retangulo lilas: 4 0 2 0.3*n*1.6
retangulo ambar: 7 0 2 0.2*n*1.6
texto verde: 2 -0.6 | A: 50%
texto lilas: 5 -0.6 | B: 30%
texto ambar: 8 -0.6 | C: 20%
```

## Passo a passo

**Os candidatos têm 50%, 30% e 20%. Entre 10 eleitores ao acaso, chance de 5, 3 e 2 votos?**

### 1. Quantas ordens

$\frac{10!}{5!\,3!\,2!} = 2520$

### 2. A chance de uma ordem

$0{,}5^5 \cdot 0{,}3^3 \cdot 0{,}2^2 = 0{,}00003375$

### 3. Multiplique

$\approx 8{,}5\%$

É o resultado **mais provável** de todos, e mesmo assim só sai em 8,5% das vezes. Com poucas pessoas, a pesquisa quase nunca acerta em cheio.

## Olhando uma categoria só

Junte B e C em “não A”. Sobram duas categorias: os votos de A são **binomiais** com $n = 10$ e $p = 0{,}5$. Então, para cada uma:

$$
E(X_i) = np_i \qquad \text{Var}(X_i) = np_i(1 - p_i)
$$

## As contagens brigam entre si

Os votos somam sempre 10. Se A ganhou mais, sobrou menos para os outros. A [covariância](/conceitos/covariancia) é negativa:

$$
\text{Cov}(X_i, X_j) = -np_ip_j
$$

No exemplo, entre A e B: $-10 \cdot 0{,}5 \cdot 0{,}3 = -1{,}5$.

> [!atencao] As chances somam 1
>
> Se a soma dos $p_i$ não der 1, falta uma categoria. Quase sempre é “outros” ou “não respondeu”.

> [!sim] Para que serve de verdade
>
> Quando os dados são contagens por categoria e você tem um palpite para as chances, a multinomial diz se o palpite é razoável. Na prática se usa um atalho dela, o [teste qui-quadrado](/conceitos/teste-qui-quadrado).

## Treine

**1.** Seis lançamentos de um dado: chance de sair cada face uma vez?

> [!resposta] Ver a resposta
>
> $\frac{6!}{6^6} \approx 1{,}5\%$.

**2.** Um time vence 50%, empata 30% e perde 20%. Em 3 jogos, chance de um de cada?

> [!resposta] Ver a resposta
>
> $6 \cdot 0{,}5 \cdot 0{,}3 \cdot 0{,}2 = 18\%$.

**3.** Em 100 eleitores da figura, média e desvio dos votos de C?

> [!resposta] Ver a resposta
>
> $20$ e $\sqrt{16} = 4$.
