> [!analogia] Raio X da figura
>
> O médico não abre o paciente: tira **fatias** de imagem e monta o corpo na cabeça. Faça igual com a equação. Fixe $z$ e veja a fatia deitada; fixe $x$ e veja a de lado. Círculo embaixo e parábola de lado? É uma tigela. Círculo embaixo e hipérbole de lado? É uma torre de usina.

```figura
titulo: O número do lado direito muda a figura
plano: -4 4 -3.4 3.4
altura: igual
eixos: nenhum
controle: k 0 2 1 0.25
leitura: x² + y² − z² = {k}
superficie3 verde: raiz(k+u^2)*cos(v) raiz(k+u^2)*sen(v) u -2 2 0 2*pi
```

## Um exercício feito do começo ao fim

Uma quádrica fora do lugar tem termos como $8x$ e $4y$. **Complete o quadrado**, divida até sobrar 1 do lado direito, e só então conte os sinais.

Reconheça $4x^2 + y^2 + 4z^2 - 8x + 4y = 8$ e ache o volume.

```conta
Do jeito bagunçado ao nome da figura
4x^2 - 8x = 4(x - 1)^2 - 4 | ponha o 4 em evidência; metade do $-2$ é $-1$
y^2 + 4y = (y + 2)^2 - 4 | metade do $4$ é $2$
4(x - 1)^2 + (y + 2)^2 + 4z^2 = 16 | $8 + 4 + 4$ do lado direito
\frac{(x - 1)^2}{4} + \frac{(y + 2)^2}{16} + \frac{z^2}{4} = 1 | divida tudo por 16
\text{elipsoide, centro } (1, -2, 0) | três sinais positivos e 1 do lado direito
\text{semieixos } 2, \ 4, \ 2 | as raízes do que está embaixo
V = \frac{4}{3}\pi \cdot 2 \cdot 4 \cdot 2 = \frac{64\pi}{3} \approx 67 | $\frac{4}{3}\pi$ vezes os três semieixos
```

Confira com uma ponta da figura: do centro, ande 4 no $y$ e chegue a $(1, 2, 0)$. Na equação do começo: $4 + 4 + 0 - 8 + 8 = 8$.

## Fácil

**1.** Quais são os semieixos de $\frac{x^2}{9} + \frac{y^2}{4} + z^2 = 1$?

> [!resposta] Ver a resolução
>
> Com 1 do lado direito, cada semieixo é a **raiz** do número que está embaixo:
>
> $$
> \sqrt{9} = 3 \qquad \sqrt{4} = 2 \qquad \sqrt{1} = 1
> $$
>
> O $z^2$ sozinho é $\frac{z^2}{1}$.
>
> Os semieixos são **3, 2 e 1**. Com três sinais positivos, é um **elipsoide**.
>
> Confira com o ponto $(3, 0, 0)$: $\frac{9}{9} = 1$.

**2.** Que figura é $z = x^2 + y^2$?

> [!resposta] Ver a resolução
>
> Corte em fatias.
>
> **Deitadas.** Na altura $z = 4$: $x^2 + y^2 = 4$, um círculo de raio 2. Na altura 9, raio 3. Abaixo de zero, nada.
>
> **De lado.** Com $y = 0$: $z = x^2$, uma parábola.
>
> Círculo embaixo e parábola de lado: é um **paraboloide**, a tigela.

**3.** Que figura é $x^2 + y^2 - z^2 = 1$?

> [!resposta] Ver a resolução
>
> São três quadrados, com 1 do lado direito. Conte os negativos: **um**, o do $z$.
>
> Um sinal negativo é hiperboloide de **uma** folha. A letra negativa mostra o eixo: o $z$.
>
> Confira com as fatias deitadas: $x^2 + y^2 = 1 + z^2$. O lado direito nunca é menor que 1, e há círculo em toda altura. Por isso é uma peça só.

**4.** E $x^2 + y^2 - z^2 = -1$?

> [!resposta] Ver a resolução
>
> O lado direito tem de ser $+1$. Troque todos os sinais:
>
> $$
> -x^2 - y^2 + z^2 = 1
> $$
>
> Agora há **dois** negativos: hiperboloide de **duas** folhas.
>
> **Por que duas?** Isole o que é redondo:
>
> $$
> x^2 + y^2 = z^2 - 1
> $$
>
> Entre $z = -1$ e $z = 1$, o lado direito é negativo, e não há ponto nenhum. Uma tigela fica em cima e a outra, embaixo.

**5.** E $z^2 = x^2 + y^2$?

> [!resposta] Ver a resolução
>
> Na altura $z$, a fatia é $x^2 + y^2 = z^2$: um círculo de raio $\lvert z \rvert$.
>
> O raio é igual à altura. Cresce em linha reta, e não em curva. Em $z = 0$ o raio é zero: há uma ponta.
>
> É um **cone** duplo, um para cima e outro para baixo.
>
> Confira de lado, com $y = 0$: $z^2 = x^2$, as duas retas $z = x$ e $z = -x$.

## Médio

**6.** Corte $z = x^2 + 4y^2$ na altura 4. Que figura aparece?

> [!resposta] Ver a resolução
>
> Na altura 4, troque $z$ por 4:
>
> $$
> x^2 + 4y^2 = 4
> $$
>
> Divida por 4 para sobrar 1 do lado direito:
>
> $$
> \frac{x^2}{4} + y^2 = 1
> $$
>
> É uma **elipse**, com semieixos $\sqrt{4} = 2$ no $x$ e $1$ no $y$.
>
> Confira com as pontas: $(2, 0)$ dá $4 + 0 = 4$, e $(0, 1)$ dá $0 + 4 = 4$.

**7.** Corte $x^2 + y^2 - z^2 = 1$ em $z = 2$ e em $y = 0$.

> [!resposta] Ver a resolução
>
> **Em $z = 2$**, troque o $z$:
>
> $$
> x^2 + y^2 - 4 = 1 \quad \Rightarrow \quad x^2 + y^2 = 5
> $$
>
> É um **círculo** de raio $\sqrt{5} \approx 2,24$.
>
> **Em $y = 0$**, o $y$ some:
>
> $$
> x^2 - z^2 = 1
> $$
>
> Dois quadrados com sinais contrários: é uma **hipérbole**.
>
> Redondo por cima e hipérbole de lado: é a torre de usina.

**8.** Ache o volume de $x^2 + 2y^2 + 3z^2 = 6$.

> [!resposta] Ver a resolução
>
> Divida por 6 para sobrar 1 do lado direito:
>
> $$
> \frac{x^2}{6} + \frac{y^2}{3} + \frac{z^2}{2} = 1
> $$
>
> Os semieixos são as raízes: $\sqrt{6}$, $\sqrt{3}$ e $\sqrt{2}$.
>
> **O produto deles:**
>
> $$
> \sqrt{6 \cdot 3 \cdot 2} = \sqrt{36} = 6
> $$
>
> **O volume** do elipsoide é $\frac{4}{3}\pi$ vezes esse produto:
>
> $$
> \frac{4}{3}\pi \cdot 6 = 8\pi \approx 25,1
> $$
>
> Confira a ideia com a esfera: com os três semieixos iguais a $r$, a fórmula vira $\frac{4}{3}\pi r^3$.

**9.** Em torno de que eixo fica $y = x^2 + z^2$?

> [!resposta] Ver a resolução
>
> A letra que está sozinha, sem quadrado, é o **$y$**.
>
> Corte com $y = 4$: $x^2 + z^2 = 4$, um círculo de raio 2. Os círculos ficam em pé e crescem quando o $y$ cresce.
>
> A tigela gira em torno do **eixo $y$**. Está deitada, com o fundo na origem e a boca virada para o $y$ positivo.

**10.** Reconheça $4x^2 - y^2 + 2z^2 + 4 = 0$.

> [!resposta] Ver a resolução
>
> Passe o 4 para a direita:
>
> $$
> 4x^2 - y^2 + 2z^2 = -4
> $$
>
> O lado direito tem de ser $+1$. Divida tudo por $-4$, e todos os sinais trocam:
>
> $$
> -x^2 + \frac{y^2}{4} - \frac{z^2}{2} = 1
> $$
>
> São **dois** negativos: hiperboloide de **duas** folhas.
>
> O positivo mostra o eixo: o **$y$**. As pontas estão nele, com $x = z = 0$:
>
> $$
> \frac{y^2}{4} = 1 \quad \Rightarrow \quad y = \pm 2
> $$
>
> Confira na equação do começo, com $(0, 2, 0)$: $0 - 4 + 0 + 4 = 0$.

## Difícil

**11.** Reconheça $x^2 + y^2 - 4z^2 - 2x + 8z = 7$ e diga o centro.

> [!resposta] Ver a resolução
>
> Complete os quadrados.
>
> **No $x$:**
>
> $$
> x^2 - 2x = (x - 1)^2 - 1
> $$
>
> **No $z$**, ponha o $-4$ em evidência antes:
>
> $$
> -4z^2 + 8z = -4(z^2 - 2z) = -4(z - 1)^2 + 4
> $$
>
> Cuidado com o último sinal: $-4$ vezes $-1$ dá $+4$.
>
> Junte e passe os números para a direita:
>
> $$
> (x - 1)^2 + y^2 - 4(z - 1)^2 = 7 + 1 - 4 = 4
> $$
>
> Divida por 4:
>
> $$
> \frac{(x - 1)^2}{4} + \frac{y^2}{4} - (z - 1)^2 = 1
> $$
>
> Um negativo: hiperboloide de **uma** folha, com centro **$(1, 0, 1)$**.
>
> A cintura está em $z = 1$: $(x - 1)^2 + y^2 = 4$, um círculo de raio **2**.

**12.** Uma torre de usina é um hiperboloide com cintura de 20 m de raio. A 60 m acima da cintura, o raio é 25 m. Qual é o raio 100 m **abaixo** dela?

> [!resposta] Ver a resolução
>
> Ponha a cintura em $z = 0$. Na altura $z$, o raio cumpre:
>
> $$
> r^2 = 20^2\left(1 + \frac{z^2}{c^2}\right)
> $$
>
> Falta o $c$, que diz o quanto a torre abre.
>
> **Use o dado**, $r = 25$ em $z = 60$:
>
> $$
> 1 + \frac{60^2}{c^2} = \frac{625}{400} = 1,5625
> $$
>
> $$
> \frac{60^2}{c^2} = 0,5625 \quad \Rightarrow \quad \frac{60}{c} = 0,75
> $$
>
> $$
> c = 80
> $$
>
> **Em $z = -100$.** O sinal some no quadrado:
>
> $$
> \frac{100^2}{80^2} = 1,25^2 = 1,5625
> $$
>
> $$
> r = 20\sqrt{1 + 1,5625} = 20 \cdot 1,6008 \approx 32 \text{ m}
> $$
>
> Confira o dado com $c = 80$: $20\sqrt{1 + 0,5625} = 20 \cdot 1,25 = 25$.

**13.** Ache o plano tangente a $x^2 + 2y^2 + 3z^2 = 6$ em $(1, 1, 1)$.

> [!resposta] Ver a resolução
>
> Em uma superfície $F(x, y, z) = 6$, o **gradiente** é perpendicular a ela. Ele serve de normal.
>
> **Derive** $F = x^2 + 2y^2 + 3z^2$ em cada letra:
>
> $$
> \nabla F = (2x, 4y, 6z)
> $$
>
> **No ponto** $(1, 1, 1)$:
>
> $$
> (2, 4, 6) = 2(1, 2, 3)
> $$
>
> A direção é o que importa. Use $(1, 2, 3)$:
>
> $$
> x + 2y + 3z = d
> $$
>
> **O $d$**, com o próprio ponto: $1 + 2 + 3 = 6$.
>
> $$
> x + 2y + 3z = 6
> $$
>
> Confira que o ponto está na superfície: $1 + 2 + 3 = 6$.

**14.** O que é $x^2 + y^2 + kz^2 = 1$, conforme o $k$?

> [!resposta] Ver a resolução
>
> O sinal do $k$ decide. Olhe a fatia de lado e a deitada.
>
> **$k > 0$:** três sinais positivos, **elipsoide**. O semieixo no $z$ é $\frac{1}{\sqrt{k}}$. Com $k = 1$, é a esfera.
>
> **$k = 0$:** o $z$ some da equação. Fica $x^2 + y^2 = 1$ em toda altura: **cilindro**.
>
> **$k < 0$:** um sinal negativo, hiperboloide de **uma** folha.
>
> **A passagem de um para o outro.** Com $k = 0,01$, o semieixo é $\frac{1}{0,1} = 10$. Com $k = 0,0001$, é 100. O elipsoide estica sem fim e, em $k = 0$, vira o cilindro. Passando do zero, a parede começa a abrir para fora.

**15.** Ache a curva em que $z = x^2 + y^2$ e $z = 2 - x^2 - y^2$ se encontram e o volume entre as duas.

> [!resposta] Ver a resolução
>
> **Onde se encontram.** As duas têm o mesmo $z$:
>
> $$
> x^2 + y^2 = 2 - x^2 - y^2
> $$
>
> $$
> 2(x^2 + y^2) = 2 \quad \Rightarrow \quad x^2 + y^2 = 1
> $$
>
> É um **círculo** de raio 1, na altura $z = 1$.
>
> **O volume.** Em cada ponto, a altura é a de cima menos a de baixo. Com $r^2 = x^2 + y^2$:
>
> $$
> (2 - r^2) - r^2 = 2 - 2r^2
> $$
>
> Some em anéis, cada um com área $2\pi r\, dr$:
>
> $$
> 2\pi\int_0^1 (2 - 2r^2)\, r\, dr = 2\pi\int_0^1 (2r - 2r^3)\, dr
> $$
>
> $$
> = 2\pi\left[r^2 - \frac{r^4}{2}\right]_0^1 = 2\pi\left(1 - \frac{1}{2}\right) = \pi
> $$
>
> O volume é **$\pi$**.
>
> Confira por fatias deitadas. De 0 a 1, a fatia é um círculo de área $\pi z$, e a soma é $\frac{\pi}{2}$. A parte de cima é igual: $\frac{\pi}{2} + \frac{\pi}{2} = \pi$.

## Muito difícil

**16.** Que figura é $2xy + z^2 = 1$?

> [!resposta] Ver a resolução
>
> O $2xy$ misturado quer dizer que a figura está **girada**. Gire os eixos $45°$:
>
> $$
> u = \frac{x + y}{\sqrt{2}} \qquad v = \frac{x - y}{\sqrt{2}}
> $$
>
> **O que vira o $2xy$?** Calcule a diferença dos quadrados:
>
> $$
> u^2 - v^2 = \frac{(x + y)^2 - (x - y)^2}{2} = \frac{4xy}{2} = 2xy
> $$
>
> Troque:
>
> $$
> u^2 - v^2 + z^2 = 1
> $$
>
> Um sinal negativo: hiperboloide de **uma** folha.
>
> **O eixo** é o da letra negativa, $v$. É onde $u = 0$ e $z = 0$, ou seja, $y = -x$: a reta na direção **$(1, -1, 0)$**.
>
> Confira: em $v = 0$, a cintura é $u^2 + z^2 = 1$, um círculo de raio 1. O ponto $(0, 0, 1)$ está nela, e na equação do começo dá $0 + 1 = 1$.

**17.** E $xy + yz + zx = 1$?

> [!resposta] Ver a resolução
>
> As três letras entram de forma igual. Então o eixo deve ser a diagonal $(1, 1, 1)$.
>
> **Meça a partir desse eixo.** A altura na direção dele, e a distância $r$ até ele:
>
> $$
> u = \frac{x + y + z}{\sqrt{3}} \qquad u^2 + r^2 = x^2 + y^2 + z^2
> $$
>
> A segunda é Pitágoras.
>
> **Ligue com a equação.** Abra o quadrado da soma:
>
> $$
> (x + y + z)^2 = x^2 + y^2 + z^2 + 2(xy + yz + zx)
> $$
>
> O lado esquerdo é $3u^2$. E $xy + yz + zx$ vale 1:
>
> $$
> 3u^2 = u^2 + r^2 + 2
> $$
>
> $$
> 2u^2 - r^2 = 2 \quad \Rightarrow \quad u^2 - \frac{r^2}{2} = 1
> $$
>
> O $r^2$ vale por dois quadrados, os das duas direções em volta do eixo. São dois negativos: hiperboloide de **duas** folhas, em torno de **$(1, 1, 1)$**.
>
> Confira a ponta, com $r = 0$ e $u = 1$: é $x = y = z = \frac{1}{\sqrt{3}}$, e $3 \cdot \frac{1}{3} = 1$.

**18.** Ache a maior caixa que cabe no elipsoide $\frac{x^2}{a^2} + \frac{y^2}{b^2} + \frac{z^2}{c^2} = 1$.

> [!resposta] Ver a resolução
>
> A caixa tem um canto em $(x, y, z)$ e é simétrica. Cada lado é o dobro:
>
> $$
> V = 2x \cdot 2y \cdot 2z = 8xyz
> $$
>
> **O canto está no elipsoide.** As três parcelas $\frac{x^2}{a^2}$, $\frac{y^2}{b^2}$ e $\frac{z^2}{c^2}$ somam 1. O produto delas é $\frac{(xyz)^2}{(abc)^2}$, que cresce junto com o volume.
>
> **Com soma fixa**, o produto é máximo quando as parcelas são iguais:
>
> $$
> \frac{x^2}{a^2} = \frac{1}{3} \quad \Rightarrow \quad x = \frac{a}{\sqrt{3}}
> $$
>
> E, do mesmo jeito, $y = \frac{b}{\sqrt{3}}$ e $z = \frac{c}{\sqrt{3}}$.
>
> **O volume:**
>
> $$
> 8 \cdot \frac{abc}{\sqrt{3} \cdot \sqrt{3} \cdot \sqrt{3}} = \frac{8abc}{3\sqrt{3}} \approx 1,54\,abc
> $$
>
> O elipsoide tem $\frac{4}{3}\pi\, abc \approx 4,19\,abc$. A caixa ocupa uns **37%** dele.
>
> Confira com a esfera de raio 1: sai um cubo de lado $\frac{2}{\sqrt{3}}$, com diagonal $\frac{2}{\sqrt{3}} \cdot \sqrt{3} = 2$, o diâmetro.

**19.** A torre $x^2 + y^2 - z^2 = 1$ é toda curva. Mostre que por $(1, 0, 0)$ passam duas **retas** inteiras que estão nela.

> [!resposta] Ver a resolução
>
> Uma reta por $(1, 0, 0)$ é esse ponto mais $t$ vezes uma direção. Tente a direção $(0, 1, 1)$:
>
> $$
> (1, t, t)
> $$
>
> **Ponha na equação:**
>
> $$
> 1^2 + t^2 - t^2 = 1
> $$
>
> O $t$ cancelou. A conta dá 1 para **qualquer** $t$: a reta inteira está na torre.
>
> **A outra**, com direção $(0, 1, -1)$:
>
> $$
> 1^2 + t^2 - (-t)^2 = 1
> $$
>
> Também vale sempre. São as duas retas.
>
> **E nos outros pontos?** A torre é redonda em torno do eixo $z$. Gire essas retas e elas continuam nela. Será que cobrem tudo? Na altura $z$, a primeira passa por $(1, z, z)$, a $\sqrt{1 + z^2}$ do eixo. É exatamente o raio da torre naquela altura: **cobrem**.
>
> Por isso se faz uma torre curva com barras retas.

**20.** Que figura formam os pontos à mesma distância das retas $(t, 0, 1)$ e $(0, t, -1)$?

> [!resposta] Ver a resolução
>
> Chame o ponto de $(x, y, z)$ e escreva as duas distâncias ao quadrado.
>
> **Até $(t, 0, 1)$**, que corre na direção do $x$: só contam o $y$ e a altura.
>
> $$
> y^2 + (z - 1)^2
> $$
>
> **Até $(0, t, -1)$**, que corre na direção do $y$:
>
> $$
> x^2 + (z + 1)^2
> $$
>
> **Iguale e abra:**
>
> $$
> y^2 + z^2 - 2z + 1 = x^2 + z^2 + 2z + 1
> $$
>
> O $z^2$ e o 1 somem:
>
> $$
> y^2 - x^2 = 4z \quad \Rightarrow \quad z = \frac{y^2 - x^2}{4}
> $$
>
> Sobe em uma direção e desce na outra: é uma **sela**, o paraboloide hiperbólico.
>
> Confira com $(2, 0, -1)$. Até a primeira: $0 + 4 = 4$. Até a segunda: $4 + 0 = 4$.

## Errou algum? Volte aqui

- **1, 8, 13 e 18:** [Elipsoide](/conceitos/elipsoide)
- **2, 6, 9 e 20:** [Paraboloides](/conceitos/paraboloides)
- **3, 4, 7 e 12:** [Hiperboloides](/conceitos/hiperboloides)
- **5, 10, 11 e 14:** [Reconhecer uma quádrica](/conceitos/reconhecer-uma-quadrica)
- **16 e 17:** [Quádricas fora do lugar e giradas](/conceitos/quadricas-giradas)
- **15:** [Interseção de superfícies](/conceitos/intersecao-de-superficies)
- **19:** [Superfícies regradas](/conceitos/superficies-regradas)
