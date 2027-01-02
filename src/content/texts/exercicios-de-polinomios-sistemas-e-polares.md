> [!analogia] A caixa de ferramentas
>
> Esta lista mistura cinco ferramentas. O treino mais importante é **escolher**: potência de uma soma, binômio. Duas incógnitas, sistema. Distância e direção, polares. “Chegar cada vez mais perto”, limite. Diga o nome da ferramenta antes de usar.

## Um exercício feito do começo ao fim

Um sistema com duas incógnitas se resolve fazendo **uma delas sumir**. Nem sempre ela some de primeira: às vezes é preciso multiplicar uma equação antes.

Resolva $\begin{cases} 2x + 3y = 16 \\ 5x - y = 6 \end{cases}$.

```conta
Fazer o $y$ sumir
15x - 3y = 18 | multiplique a 2ª equação **inteira** por 3, para aparecer $-3y$
(2x + 3y) + (15x - 3y) = 16 + 18 | some com a 1ª: lado esquerdo com esquerdo, direito com direito
17x = 34 | $3y - 3y = 0$: o $y$ sumiu, e $2x + 15x = 17x$
x = 2 | divida os dois lados por 17
2 \cdot 2 + 3y = 16 | volte à 1ª equação com $x = 2$, para achar o $y$
3y = 12 | tire 4 dos dois lados
y = 4 | divida por 3: a solução é o par $(2, 4)$
```

Confira nas **duas** equações do começo: $2 \cdot 2 + 3 \cdot 4 = 4 + 12 = 16$ e $5 \cdot 2 - 4 = 10 - 4 = 6$. As duas fecham.

## Fácil

**1.** Abra $(x + 2)^3$.

> [!resposta] Ver a resolução
>
> Uma soma ao cubo tem 4 termos. Os coeficientes saem da linha 3 do triângulo de Pascal: $1, 3, 3, 1$. O expoente do $x$ desce de 3 a 0, e o do 2 sobe de 0 a 3:
>
> $$
> 1 \cdot x^3 + 3 \cdot x^2 \cdot 2 + 3 \cdot x \cdot 2^2 + 1 \cdot 2^3
> $$
>
> Faça as contas de cada termo: $3 \cdot 2 = 6$, $3 \cdot 4 = 12$ e $2^3 = 8$.
>
> $$
> (x + 2)^3 = x^3 + 6x^2 + 12x + 8
> $$
>
> Confira com $x = 1$: $(1 + 2)^3 = 27$ e $1 + 6 + 12 + 8 = 27$.

**2.** Qual é o resto da divisão de $x^3 + 2x - 5$ por $x - 2$?

> [!resposta] Ver a resolução
>
> Há um atalho para divisor do tipo $x - a$. Dividir quer dizer:
>
> $$
> p(x) = (x - 2) \cdot q(x) + R
> $$
>
> Se $x = 2$, o $(x - 2)$ vira zero e leva junto o $q(x)$. Sobra só o resto: $R = p(2)$.
>
> Então troque $x$ por 2:
>
> $$
> 2^3 + 2 \cdot 2 - 5 = 8 + 4 - 5 = 7
> $$
>
> O resto é **7**.
>
> Confira pela divisão inteira: o quociente é $x^2 + 2x + 6$. De volta, $(x - 2)(x^2 + 2x + 6) = x^3 + 2x - 12$, e $-12 + 7 = -5$.

**3.** Resolva $\begin{cases} x + y = 10 \\ x - y = 4 \end{cases}$.

> [!resposta] Ver a resolução
>
> O $y$ aparece com $+$ em uma e com $-$ na outra. Some as duas equações, e ele some:
>
> $$
> (x + y) + (x - y) = 10 + 4
> $$
>
> $$
> 2x = 14
> $$
>
> Divida por 2: $x = 7$.
>
> Agora volte à primeira equação com $x = 7$:
>
> $$
> 7 + y = 10 \quad \Rightarrow \quad y = 3
> $$
>
> A solução é **$x = 7$ e $y = 3$**.
>
> Confira na segunda: $7 - 3 = 4$.

**4.** Passe $(4;\ 90°)$ para coordenadas cartesianas.

> [!resposta] Ver a resolução
>
> Em polares, o primeiro número é a **distância** até o centro, $r = 4$. O segundo é a **direção**, $\theta = 90°$.
>
> Para o lado, use o cosseno. Para cima, o seno:
>
> $$
> x = r\cos \theta = 4 \cdot \cos 90° = 4 \cdot 0 = 0
> $$
>
> $$
> y = r\sen \theta = 4 \cdot \sen 90° = 4 \cdot 1 = 4
> $$
>
> É o ponto **$(0, 4)$**.
>
> Confira no desenho: $90°$ aponta direto para cima. Andar 4 nessa direção para em $(0, 4)$.

**5.** De quantos jeitos se escolhem 2 pessoas entre 8?

> [!resposta] Ver a resolução
>
> Escolha uma pessoa de cada vez. A primeira pode ser qualquer uma das 8. A segunda, qualquer uma das 7 que sobraram:
>
> $$
> 8 \cdot 7 = 56
> $$
>
> Assim, a dupla “Ana e Bia” foi contada duas vezes: Ana primeiro, e Bia primeiro. Como a ordem não importa, divida por 2:
>
> $$
> \frac{56}{2} = 28
> $$
>
> São **28** jeitos. É o número que se escreve $\binom{8}{2}$.
>
> Confira em um caso que dá para listar, com 3 pessoas: $\frac{3 \cdot 2}{2} = 3$ duplas, que são AB, AC e BC.

## Médio

**6.** Ache o coeficiente de $x^2$ em $(3x - 1)^4$.

> [!resposta] Ver a resolução
>
> Abrir $(3x - 1)^4$ é multiplicar 4 parênteses iguais. Cada termo escolhe, em cada parêntese, o $3x$ ou o $-1$.
>
> Para dar $x^2$, escolha o $3x$ em 2 dos 4 parênteses. De quantos jeitos?
>
> $$
> \binom{4}{2} = \frac{4 \cdot 3}{2} = 6
> $$
>
> Nos outros 2, fica o $-1$. Cada jeito vale:
>
> $$
> (3x)^2 \cdot (-1)^2 = 9x^2 \cdot 1 = 9x^2
> $$
>
> São 6 iguais:
>
> $$
> 6 \cdot 9x^2 = 54x^2
> $$
>
> O coeficiente é **54**. Cuidado: o quadrado pega o 3 também, e dá 9.
>
> Confira com a expansão toda: $81x^4 - 108x^3 + 54x^2 - 12x + 1$. Em $x = 1$ ela dá $16$, igual a $2^4$.

**7.** Divida $2x^3 - 3x^2 - 11x + 6$ por $x - 3$.

> [!resposta] Ver a resolução
>
> Use Briot-Ruffini, com o número que zera o divisor: $x - 3 = 0$ dá $3$. Os coeficientes são $2, -3, -11, 6$.
>
> Desça o primeiro, **2**. Depois repita: multiplique por 3 e some ao próximo.
>
> $2 \cdot 3 + (-3) = 3$
>
> $3 \cdot 3 + (-11) = -2$
>
> $-2 \cdot 3 + 6 = 0$
>
> O último é o resto: **0**. Os outros, $2, 3, -2$, são os coeficientes do quociente, que tem um grau a menos:
>
> $$
> 2x^2 + 3x - 2
> $$
>
> A divisão é exata:
>
> $$
> 2x^3 - 3x^2 - 11x + 6 = (x - 3)(2x^2 + 3x - 2)
> $$
>
> Confira com $x = 1$. Esquerda: $2 - 3 - 11 + 6 = -6$. Direita: $(-2) \cdot 3 = -6$.

**8.** Uma lanchonete vendeu 50 itens, entre sucos de R\$ 8 e salgados de R\$ 6, e recebeu R\$ 340. Quantos de cada?

> [!resposta] Ver a resolução
>
> Dê nomes: $s$ sucos e $g$ salgados. Uma equação conta os itens, e a outra, o dinheiro.
>
> $$
> s + g = 50
> $$
>
> $$
> 8s + 6g = 340
> $$
>
> Da primeira, $g = 50 - s$. Troque na segunda, para sobrar só o $s$:
>
> $$
> 8s + 6(50 - s) = 340
> $$
>
> Abra o parêntese: $6 \cdot 50 = 300$ e $6 \cdot (-s) = -6s$.
>
> $$
> 2s + 300 = 340
> $$
>
> Tire 300 e divida por 2: $s = 20$. Então $g = 50 - 20 = 30$.
>
> São **20 sucos e 30 salgados**.
>
> Confira: $20 \cdot 8 + 30 \cdot 6 = 160 + 180 = 340$.

**9.** Passe $(-3, 3)$ para polares.

> [!resposta] Ver a resolução
>
> **Distância** até o centro, por Pitágoras:
>
> $$
> r = \sqrt{(-3)^2 + 3^2} = \sqrt{18} = 3\sqrt{2} \approx 4,24
> $$
>
> porque $18 = 9 \cdot 2$.
>
> **Direção.** O ponto está 3 para a esquerda e 3 para cima: 2º quadrante, entre $90°$ e $180°$. A tangente é $\frac{3}{-3} = -1$.
>
> Na calculadora, $\arctg(-1)$ dá $-45°$, que aponta para a direita e para baixo. É o lado **errado**. A outra direção com essa tangente está meia volta adiante:
>
> $$
> -45° + 180° = 135°
> $$
>
> Resposta: **$(3\sqrt{2};\ 135°)$**.
>
> Confira voltando: $3\sqrt{2} \cdot \cos 135° = 3\sqrt{2} \cdot \left(-\frac{\sqrt{2}}{2}\right) = -3$, e com o seno dá $3$.

**10.** Calcule $\displaystyle\lim_{x \to 3} \frac{x^2 - 9}{x - 3}$.

> [!resposta] Ver a resolução
>
> Tente trocar $x$ por 3: dá $\frac{9 - 9}{3 - 3} = \frac{0}{0}$. Isso não é resposta. É o sinal de que há algo para cortar.
>
> Em cima há uma diferença de quadrados:
>
> $$
> x^2 - 9 = (x - 3)(x + 3)
> $$
>
> Troque na fração e corte o $(x - 3)$. Pode cortar porque $x$ **chega perto** de 3, mas não é 3:
>
> $$
> \frac{(x - 3)(x + 3)}{x - 3} = x + 3
> $$
>
> Agora não há mais zero embaixo. Chegando perto de 3:
>
> $$
> \lim_{x \to 3}(x + 3) = 6
> $$
>
> Confira com um número próximo, $x = 3,01$: $\frac{9,0601 - 9}{0,01} = 6,01$.

## Difícil

**11.** Quanto é a soma dos coeficientes de $(2x + 3y)^5$?

> [!resposta] Ver a resolução
>
> Não é preciso abrir nada. Veja em um caso menor: $(2x + 3y)^2 = 4x^2 + 12xy + 9y^2$. Com $x = 1$ e $y = 1$, cada letra vira 1 e sobram só os números: $4 + 12 + 9 = 25$. É a soma dos coeficientes.
>
> E o lado esquerdo com $x = y = 1$ dá $(2 + 3)^2 = 25$, direto.
>
> Faça o mesmo com o expoente 5:
>
> $$
> (2 \cdot 1 + 3 \cdot 1)^5 = 5^5
> $$
>
> $$
> 5^5 = 25 \cdot 25 \cdot 5 = 3125
> $$
>
> A soma é **3125**.
>
> Confira abrindo: $32 + 240 + 720 + 1080 + 810 + 243 = 3125$.

**12.** Um polinômio deixa resto 5 na divisão por $x - 1$ e resto 11 na divisão por $x - 3$. Qual é o resto na divisão por $(x - 1)(x - 3)$?

> [!resposta] Ver a resolução
>
> O divisor $(x - 1)(x - 3)$ tem grau 2, e o resto tem sempre grau menor. Então ele é do tipo $ax + b$:
>
> $$
> p(x) = (x - 1)(x - 3) \cdot q(x) + ax + b
> $$
>
> Em $x = 1$ e em $x = 3$, o primeiro pedaço vira zero. Sobra só o resto.
>
> Dividir por $x - 1$ deixa resto 5, e isso quer dizer $p(1) = 5$. Do mesmo jeito, $p(3) = 11$:
>
> $$
> a + b = 5
> $$
>
> $$
> 3a + b = 11
> $$
>
> Subtraia a primeira da segunda, e o $b$ some: $2a = 6$, então $a = 3$.
>
> Volte à primeira: $3 + b = 5$, então $b = 2$.
>
> O resto é **$3x + 2$**.
>
> Confira: em $x = 1$ ele dá $5$, e em $x = 3$ dá $11$.

**13.** Para que valores de $k$ o sistema $\begin{cases} x + ky = 1 \\ kx + 4y = 2 \end{cases}$ tem uma solução só?

> [!resposta] Ver a resolução
>
> Cada equação é uma reta. Duas retas se cruzam em um ponto só quando **não** têm a mesma inclinação.
>
> Tente fazer o $x$ sumir. Multiplique a primeira por $k$ e tire da segunda:
>
> $$
> (kx + 4y) - (kx + k^2y) = 2 - k
> $$
>
> $$
> (4 - k^2)\,y = 2 - k
> $$
>
> Dá para dividir e achar um $y$ só se $4 - k^2$ não for zero:
>
> $$
> k^2 \ne 4 \quad \Rightarrow \quad k \ne 2 \text{ e } k \ne -2
> $$
>
> Essa é a resposta: qualquer $k$, menos $2$ e $-2$.
>
> E nesses dois? Com $k = 2$ fica $0 \cdot y = 0$, sempre verdade: as retas são a mesma, com **infinitas** soluções.
>
> Com $k = -2$ fica $0 \cdot y = 4$, impossível: são paralelas, com **nenhuma** solução.
>
> Confira um $k$ bom, $k = 0$: $x = 1$ e $4y = 2$, uma solução só.

**14.** Que figura é $r = 6\cos\theta$, em polares?

> [!resposta] Ver a resolução
>
> Passe para $x$ e $y$, que são mais familiares. As pontes são $x = r\cos \theta$ e $x^2 + y^2 = r^2$.
>
> Falta um $r$ ao lado do cosseno. Multiplique os dois lados por $r$:
>
> $$
> r^2 = 6r\cos \theta
> $$
>
> Troque pelas pontes:
>
> $$
> x^2 + y^2 = 6x
> $$
>
> Passe o $6x$ e complete o quadrado. A metade de 6 é 3, e $3^2 = 9$. Some 9 dos dois lados:
>
> $$
> x^2 - 6x + 9 + y^2 = 9
> $$
>
> $$
> (x - 3)^2 + y^2 = 9
> $$
>
> É um **círculo** de centro $(3, 0)$ e raio $\sqrt{9} = 3$.
>
> Confira dois pontos da original. $\theta = 0°$ dá $r = 6$, o ponto $(6, 0)$. $\theta = 90°$ dá $r = 0$, a origem. Os dois estão a 3 do centro.

**15.** Calcule $\displaystyle\lim_{x \to \infty} \left(\sqrt{x^2 + 6x} - x\right)$.

> [!resposta] Ver a resolução
>
> Quando $x$ cresce, a raiz e o $x$ crescem os dois. “Infinito menos infinito” não diz nada: é preciso mudar a cara da conta.
>
> Use $(a - b)(a + b) = a^2 - b^2$, que faz a raiz sumir. Multiplique e divida por $\sqrt{x^2 + 6x} + x$:
>
> $$
> \frac{(x^2 + 6x) - x^2}{\sqrt{x^2 + 6x} + x} = \frac{6x}{\sqrt{x^2 + 6x} + x}
> $$
>
> Divida em cima e embaixo por $x$. Para entrar na raiz, o $x$ vira $x^2$:
>
> $$
> = \frac{6}{\sqrt{1 + \frac{6}{x}} + 1}
> $$
>
> Com $x$ enorme, $\frac{6}{x}$ vai a zero, e a raiz vai a $\sqrt{1} = 1$:
>
> $$
> \frac{6}{1 + 1} = 3
> $$
>
> O limite é **3**.
>
> Confira com $x = 1000$: $\sqrt{1.006.000} \approx 1002,996$. Menos 1000, dá $2,996$.

## Muito difícil

**16.** Resolva o sistema $\begin{cases} x + y = 5 \\ x^2 + y^2 = 13 \end{cases}$.

> [!resposta] Ver a resolução
>
> A segunda equação tem quadrados. Eleve a primeira ao quadrado, para eles aparecerem:
>
> $$
> (x + y)^2 = 25
> $$
>
> $$
> x^2 + y^2 + 2xy = 25
> $$
>
> O pedaço $x^2 + y^2$ vale 13. Troque:
>
> $$
> 13 + 2xy = 25
> $$
>
> Tire 13 e divida por 2: $xy = 6$.
>
> Agora procure dois números com **soma 5 e produto 6**: são 2 e 3.
>
> Qualquer um pode ser o $x$. As soluções são **$(2, 3)$ e $(3, 2)$**.
>
> Confira: $2 + 3 = 5$ e $2^2 + 3^2 = 4 + 9 = 13$.

**17.** Qual é o termo sem $x$ em $\left(x^2 + \dfrac{1}{x}\right)^9$?

> [!resposta] Ver a resolução
>
> São 9 parênteses iguais. Cada termo escolhe $\frac{1}{x}$ em $k$ deles e $x^2$ nos outros $9 - k$:
>
> $$
> \binom{9}{k}(x^2)^{9 - k}\left(\frac{1}{x}\right)^k
> $$
>
> Junte os expoentes do $x$. $(x^2)^{9 - k} = x^{18 - 2k}$ e $\frac{1}{x^k} = x^{-k}$:
>
> $$
> x^{18 - 2k - k} = x^{18 - 3k}
> $$
>
> “Sem $x$” quer dizer expoente zero:
>
> $$
> 18 - 3k = 0 \quad \Rightarrow \quad k = 6
> $$
>
> O termo é o número que fica na frente:
>
> $$
> \binom{9}{6} = \binom{9}{3} = \frac{9 \cdot 8 \cdot 7}{3 \cdot 2 \cdot 1} = \frac{504}{6} = 84
> $$
>
> Escolher 6 entre 9 é o mesmo que escolher os 3 que ficam de fora.
>
> Confira o expoente: $(x^2)^3 \cdot \frac{1}{x^6} = \frac{x^6}{x^6} = 1$. O $x$ some mesmo.

**18.** Ache $a$ e $b$ para $x^4 + ax^2 + b$ ser divisível por $x^2 + x + 1$.

> [!resposta] Ver a resolução
>
> Ser divisível é ser igual a $(x^2 + x + 1)$ vezes outro fator. Esse outro tem grau 2, para o total dar 4:
>
> $$
> (x^2 + x + 1)(x^2 + cx + d)
> $$
>
> Multiplique cada termo por cada termo e junte por potência:
>
> $x^4$: coeficiente $1$
>
> $x^3$: $c + 1$
>
> $x^2$: $d + c + 1$
>
> $x$: $d + c$
>
> Sem $x$: $d$
>
> O polinômio do enunciado não tem $x^3$ nem $x$. Esses coeficientes têm de ser zero:
>
> $$
> c + 1 = 0 \quad \Rightarrow \quad c = -1
> $$
>
> $$
> d + c = 0 \quad \Rightarrow \quad d = 1
> $$
>
> Agora leia os outros dois: $a = d + c + 1 = 1$ e $b = d = 1$.
>
> Resposta: **$a = 1$ e $b = 1$**.
>
> Confira com $x = 2$: $16 + 4 + 1 = 21$, e $(4 + 2 + 1)(4 - 2 + 1) = 7 \cdot 3 = 21$.

**19.** Um navio está em $(10;\ 30°)$, em polares, e um farol em $(6;\ 90°)$. Que distância há entre eles?

> [!resposta] Ver a resolução
>
> Desenhe o centro, o navio e o farol. Formam um triângulo. Dois lados são as distâncias até o centro, 10 e 6. O ângulo entre eles é a diferença das direções:
>
> $$
> 90° - 30° = 60°
> $$
>
> Dois lados e o ângulo entre eles: lei dos cossenos, com $\cos 60° = 0,5$.
>
> $$
> d^2 = 10^2 + 6^2 - 2 \cdot 10 \cdot 6 \cdot 0,5
> $$
>
> $$
> d^2 = 100 + 36 - 60 = 76
> $$
>
> $$
> d = \sqrt{76} \approx 8,72
> $$
>
> Confira em cartesianas. Navio: $(10\cos 30°, 10\sen 30°) \approx (8,66;\ 5)$. Farol: $(0, 6)$. Distância: $\sqrt{75 + 1} = \sqrt{76}$.

**20.** As raízes de $x^3 - 6x^2 + 11x - 6 = 0$ são $a$, $b$ e $c$. Sem achá-las, calcule $a^2 + b^2 + c^2$.

> [!resposta] Ver a resolução
>
> As relações de Girard ligam os coeficientes às raízes. Em $x^3 - 6x^2 + 11x - 6$, o número do $x^2$ com o sinal trocado é a soma, e o número do $x$ é a soma dos produtos dois a dois:
>
> $$
> a + b + c = 6
> $$
>
> $$
> ab + ac + bc = 11
> $$
>
> Para aparecerem os quadrados, eleve a soma ao quadrado:
>
> $$
> (a + b + c)^2 = a^2 + b^2 + c^2 + 2(ab + ac + bc)
> $$
>
> Troque o que já se sabe:
>
> $$
> 36 = (a^2 + b^2 + c^2) + 2 \cdot 11
> $$
>
> Tire 22 dos dois lados:
>
> $$
> a^2 + b^2 + c^2 = 36 - 22 = 14
> $$
>
> Confira com as raízes, que são 1, 2 e 3: $1 + 4 + 9 = 14$.

## Errou algum? Volte aqui

- **1, 5, 6, 11 e 17:** [Binômio de Newton](/conceitos/binomio-de-newton)
- **2, 7, 12, 18 e 20:** [Divisão de polinômios](/conceitos/divisao-de-polinomios)
- **3, 8, 13 e 16:** [Sistemas de equações](/conceitos/sistemas-de-equacoes)
- **4, 9, 14 e 19:** [Coordenadas polares](/conceitos/coordenadas-polares)
- **10 e 15:** [A ideia de limite](/conceitos/a-ideia-de-limite)
