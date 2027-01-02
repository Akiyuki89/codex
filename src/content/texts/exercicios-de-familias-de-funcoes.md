> [!analogia] Reconhecer o parente
>
> Em uma festa de família, você descobre quem é quem pelo jeito. Aqui é igual. Sobe **sempre a mesma quantia**? É reta. **Sobe e depois desce**? É parábola. **Dobra a cada passo**? É exponencial. Reconheça a família antes de fazer conta.

## Um exercício feito do começo ao fim

O valor de um carro é **multiplicado** por um mesmo número a cada ano. Multiplicação igual por passo é exponencial, e para achar o tempo usamos o logaritmo.

Um carro de R\$ 80 mil perde 15% do valor por ano. Em quanto tempo ele vale R\$ 40 mil?

```conta
Achar o tempo com logaritmo
V(t) = 80 \cdot 0,85^t | perder 15% é ficar com 85%, ou seja, multiplicar por $0,85$ a cada ano
80 \cdot 0,85^t = 40 | queremos o ano em que o valor é 40 mil
0,85^t = 0,5 | divida os dois lados por 80, para a potência ficar sozinha
\log(0,85^t) = \log 0,5 | o $t$ está no expoente: tire o log dos dois lados
t \cdot \log 0,85 = \log 0,5 | o log deixa o expoente descer e virar multiplicação
t = \frac{\log 0,5}{\log 0,85} | divida por $\log 0,85$, que é um número comum
t \approx \frac{-0,3010}{-0,0706} \approx 4,3 | valores da calculadora: uns 4 anos e 3 meses
```

Confira andando ano a ano, em milhares: $80 \to 68 \to 57,8 \to 49,1 \to 41,8 \to 35,5$. Depois de 4 anos ele ainda vale um pouco mais de 40, e depois de 5 já vale menos. O $4,3$ está no lugar certo.

## Fácil

**1.** Ache a reta que passa por $(1, 5)$ e $(3, 11)$.

> [!resposta] Ver a resolução
>
> Uma reta é $y = ax + b$. Primeiro a inclinação $a$: quanto sobe para cada 1 que anda.
>
> De $(1, 5)$ até $(3, 11)$, a altura subiu $11 - 5 = 6$ enquanto o $x$ andou $3 - 1 = 2$:
>
> $$
> a = \frac{11 - 5}{3 - 1} = \frac{6}{2} = 3
> $$
>
> Agora a reta é $y = 3x + b$. Ela passa em $(1, 5)$, então troque $x$ por 1 e $y$ por 5:
>
> $$
> 5 = 3 \cdot 1 + b \quad \Rightarrow \quad b = 5 - 3 = 2
> $$
>
> $$
> y = 3x + 2
> $$
>
> Confira com o outro ponto: $3 \cdot 3 + 2 = 11$. Passou.

**2.** A parábola $y = -2x^2 + 8x$ abre para cima ou para baixo? Onde ela corta o eixo horizontal?

> [!resposta] Ver a resolução
>
> O número que multiplica o $x^2$ é $-2$, negativo. Longe do centro, o $-2x^2$ puxa tudo para baixo. A parábola abre para **baixo**.
>
> No eixo horizontal a altura é zero:
>
> $$
> -2x^2 + 8x = 0
> $$
>
> Os dois termos têm $-2x$. Ponha em evidência: $-2x \cdot x = -2x^2$ e $-2x \cdot (-4) = 8x$.
>
> $$
> -2x(x - 4) = 0
> $$
>
> Uma multiplicação dá zero quando um dos pedaços é zero: $-2x = 0$ dá $x = 0$, e $x - 4 = 0$ dá $x = 4$.
>
> Confira o 4: $-2 \cdot 16 + 8 \cdot 4 = -32 + 32 = 0$.

**3.** Calcule $\log_5 125$, $\log_2 \frac{1}{8}$ e $\log 1000$.

> [!resposta] Ver a resolução
>
> Pergunte sempre: “a base elevada a **quanto** dá esse número?”. A resposta é o logaritmo.
>
> **$\log_5 125$:** $5 \cdot 5 = 25$ e $25 \cdot 5 = 125$. Foram três 5, então $5^3 = 125$ e o log é **3**.
>
> **$\log_2 \frac{1}{8}$:** $2^3 = 8$. Para virar $\frac{1}{8}$, o expoente fica negativo: $2^{-3} = \frac{1}{2^3} = \frac{1}{8}$. O log é **$-3$**.
>
> **$\log 1000$:** sem base escrita, a base é 10. $10 \cdot 10 \cdot 10 = 1000$, então $10^3 = 1000$ e o log é **3**.

**4.** Resolva $3^{x + 1} = 81$.

> [!resposta] Ver a resolução
>
> O $x$ está no expoente. Se os dois lados tiverem a **mesma base**, dá para comparar só os expoentes.
>
> Escreva 81 como potência de 3: $3 \cdot 3 = 9$, $9 \cdot 3 = 27$, $27 \cdot 3 = 81$. São quatro 3:
>
> $$
> 3^{x + 1} = 3^4
> $$
>
> Mesma base e mesmo resultado: os expoentes são iguais.
>
> $$
> x + 1 = 4 \quad \Rightarrow \quad x = 3
> $$
>
> Confira: $3^{3 + 1} = 3^4 = 81$.

**5.** Uma caixa leva 12 ovos. Quantas caixas são precisas para 100 ovos? Quantos ficam na última?

> [!resposta] Ver a resolução
>
> Divida os ovos pelo que cabe em cada caixa:
>
> $$
> \frac{100}{12} \approx 8,33
> $$
>
> Com 8 caixas, sobram ovos para fora. Não existe $0,33$ de caixa, então arredonde para **cima**: **9 caixas**. Esse arredondamento é o **teto**.
>
> Agora a última. As 8 primeiras vão cheias:
>
> $$
> 8 \cdot 12 = 96
> $$
>
> Sobram para a nona:
>
> $$
> 100 - 96 = 4
> $$
>
> A última caixa leva **4 ovos**. Confira: $96 + 4 = 100$.

## Médio

**6.** Uma pizzaria vende 40 pizzas por noite a R\$ 50. A cada R\$ 1 de desconto, vende mais 2. Que preço dá o maior faturamento?

> [!resposta] Ver a resolução
>
> Chame de $x$ o desconto em reais. O preço vira $50 - x$. Cada real de desconto traz 2 pizzas a mais, então vendem-se $40 + 2x$.
>
> Faturamento é preço vezes quantidade:
>
> $$
> F(x) = (50 - x)(40 + 2x)
> $$
>
> Multiplique cada um por cada um: $50 \cdot 40 = 2000$, $50 \cdot 2x = 100x$, $-x \cdot 40 = -40x$ e $-x \cdot 2x = -2x^2$.
>
> $$
> F(x) = -2x^2 + 60x + 2000
> $$
>
> É uma parábola para baixo, então tem um topo. O topo fica em $x = -\frac{b}{2a}$, com $a = -2$ e $b = 60$:
>
> $$
> x = -\frac{60}{2 \cdot (-2)} = \frac{60}{4} = 15
> $$
>
> Com 15 de desconto, o preço é $50 - 15 = 35$ e vendem-se $40 + 30 = 70$ pizzas. Faturamento: $35 \cdot 70 = 2450$.
>
> O melhor preço é **R\$ 35**.
>
> Confira com os vizinhos. A R\$ 36: $36 \cdot 68 = 2448$. A R\$ 34: $34 \cdot 72 = 2448$. Os dois dão menos.

**7.** $x = 2$ é raiz de $x^3 - 7x + 6$. Ache as outras.

> [!resposta] Ver a resolução
>
> Se 2 é raiz, o polinômio divide certinho por $(x - 2)$. Use Briot-Ruffini com os coeficientes $1, 0, -7, 6$. O zero é do $x^2$, que não aparece.
>
> Desça o 1. Depois repita: multiplique por 2 e some ao próximo.
>
> $1 \cdot 2 + 0 = 2$
>
> $2 \cdot 2 - 7 = -3$
>
> $-3 \cdot 2 + 6 = 0$, o resto. Deu zero, como tinha de dar.
>
> Os números $1, 2, -3$ são os coeficientes do quociente:
>
> $$
> x^3 - 7x + 6 = (x - 2)(x^2 + 2x - 3)
> $$
>
> Falta zerar o de grau 2. Dois números com soma $-2$ e produto $-3$: são $-3$ e $1$.
>
> $$
> x^2 + 2x - 3 = (x + 3)(x - 1)
> $$
>
> As outras raízes são **$-3$ e $1$**.
>
> Confira: $(-3)^3 - 7 \cdot (-3) + 6 = -27 + 21 + 6 = 0$ e $1 - 7 + 6 = 0$.

**8.** Ache as assíntotas de $f(x) = \dfrac{6x + 5}{3x - 12}$.

> [!resposta] Ver a resolução
>
> **Vertical.** É a parede onde o de baixo vale zero:
>
> $$
> 3x - 12 = 0 \quad \Rightarrow \quad 3x = 12 \quad \Rightarrow \quad x = 4
> $$
>
> Veja se o de cima não zera junto: $6 \cdot 4 + 5 = 29$. Não zera, então $x = 4$ é mesmo uma parede.
>
> **Horizontal.** É a altura de que a curva se aproxima quando $x$ é enorme. Divida em cima e embaixo por $x$:
>
> $$
> \frac{6x + 5}{3x - 12} = \frac{6 + \frac{5}{x}}{3 - \frac{12}{x}}
> $$
>
> Com $x$ enorme, $\frac{5}{x}$ e $\frac{12}{x}$ ficam quase zero. Sobra:
>
> $$
> \frac{6}{3} = 2
> $$
>
> A horizontal é $y = 2$. Confira com $x = 1000$: $\frac{6005}{2988} \approx 2,01$.

**9.** Escreva como um logaritmo só e calcule: $\log_6 4 + \log_6 9$.

> [!resposta] Ver a resolução
>
> Quando se multiplicam potências de mesma base, os expoentes se somam. O logaritmo é um expoente, então a **soma** de logs de mesma base é o log do **produto**:
>
> $$
> \log_6 4 + \log_6 9 = \log_6 (4 \cdot 9)
> $$
>
> Faça a multiplicação:
>
> $$
> \log_6 36
> $$
>
> Pergunte: 6 elevado a quanto dá 36? $6 \cdot 6 = 36$, então a resposta é **2**.
>
> Confira com decimais: $\log_6 4 \approx 0,774$ e $\log_6 9 \approx 1,226$. A soma é $2$.

**10.** R\$ 1.000 rendem 1% ao mês, com juros sobre juros. Quanto há depois de 1 ano?

> [!resposta] Ver a resolução
>
> Render 1% é ficar com 101%, ou seja, multiplicar por $1,01$. No primeiro mês:
>
> $$
> 1000 \cdot 1,01 = 1010
> $$
>
> No segundo, o rendimento é sobre os 1010, e não mais sobre os 1000:
>
> $$
> 1010 \cdot 1,01 = 1020,10
> $$
>
> Em 1 ano são 12 meses, então multiplique por $1,01$ doze vezes:
>
> $$
> 1000 \cdot 1,01^{12} \approx 1000 \cdot 1,126825 \approx 1126,83
> $$
>
> São **R\$ 1.126,83**.
>
> Confira com uma estimativa: 12 vezes R\$ 10 dariam R\$ 1.120. O valor passou um pouco, por causa do juro sobre o juro. Faz sentido.

## Difícil

**11.** Ache a parábola com vértice em $(2, -3)$ que passa por $(0, 5)$.

> [!resposta] Ver a resolução
>
> Quando o enunciado dá o vértice, comece pela forma que já o mostra. Vértice $(p, q)$ pede $y = a(x - p)^2 + q$:
>
> $$
> y = a(x - 2)^2 - 3
> $$
>
> Falta só o $a$. Use o ponto $(0, 5)$: troque $x$ por 0 e $y$ por 5.
>
> $$
> 5 = a(0 - 2)^2 - 3
> $$
>
> $(-2)^2 = 4$, então:
>
> $$
> 5 = 4a - 3
> $$
>
> Some 3 dos dois lados, $8 = 4a$, e divida por 4: $a = 2$.
>
> $$
> y = 2(x - 2)^2 - 3
> $$
>
> Aberta, fica $y = 2x^2 - 8x + 5$.
>
> Confira: em $x = 0$ dá $2 \cdot 4 - 3 = 5$, e em $x = 2$ dá $-3$.

**12.** Resolva $\log_2 x + \log_2 (x - 2) = 3$.

> [!resposta] Ver a resolução
>
> Antes de tudo: só existe log de número positivo. Então $x > 0$ e $x - 2 > 0$, ou seja, $x > 2$. Guarde isso para o fim.
>
> Soma de logs de mesma base é o log do produto:
>
> $$
> \log_2 \big(x(x - 2)\big) = 3
> $$
>
> Traduza o log: 2 elevado a 3 é igual ao que está dentro.
>
> $$
> x(x - 2) = 2^3 = 8
> $$
>
> Abra e passe o 8 para a esquerda:
>
> $$
> x^2 - 2x - 8 = 0
> $$
>
> Soma 2 e produto $-8$: são 4 e $-2$.
>
> $$
> (x - 4)(x + 2) = 0
> $$
>
> Agora use o aviso do começo. $x = -2$ não passa de 2: **cai fora**. Sobra **$x = 4$**.
>
> Confira: $\log_2 4 + \log_2 2 = 2 + 1 = 3$.

**13.** Um café a 80 °C está em uma sala a 20 °C. A **diferença** cai pela metade a cada 10 minutos. Quando ele chega a 35 °C?

> [!resposta] Ver a resolução
>
> Quem cai pela metade é a **diferença** para a sala, e não a temperatura do café. No começo:
>
> $$
> 80 - 20 = 60
> $$
>
> Quando o café está a 35 °C, a diferença é:
>
> $$
> 35 - 20 = 15
> $$
>
> Quantas metades levam de 60 até 15? $60 \to 30 \to 15$. São **duas**, e cada uma demora 10 minutos:
>
> $$
> 2 \cdot 10 = 20 \text{ minutos}
> $$
>
> Em fórmula, a temperatura é a da sala mais a diferença que sobra:
>
> $$
> T(t) = 20 + 60 \cdot 0,5^{\frac{t}{10}}
> $$
>
> Confira em $t = 20$: $20 + 60 \cdot 0,5^2 = 20 + 60 \cdot 0,25 = 35$.

**14.** O que fica maior quando $x$ cresce sem parar: $x^{10}$ ou $1,1^x$? E em $x = 100$?

> [!resposta] Ver a resolução
>
> No fim, a exponencial **sempre** vence. Ao passar de $x$ para $x + 1$, ela multiplica por $1,1$ toda vez. Já a potência multiplica por $\left(\frac{x + 1}{x}\right)^{10}$, que chega cada vez mais perto de 1. Uma hora, $1,1$ é maior.
>
> Mas “no fim” pode demorar. Em $x = 100$, a potência vale:
>
> $$
> 100^{10} = (10^2)^{10} = 10^{20}
> $$
>
> E a exponencial, com a calculadora:
>
> $$
> 1,1^{100} \approx 13.781
> $$
>
> $10^{20}$ é um 1 com 20 zeros. Em $x = 100$, a **potência** ganha de longe.
>
> Para achar a virada, compare os logaritmos, que são números menores: $10\log x$ contra $x \log 1,1$. Em $x = 685$: $28,36$ contra $28,35$, a potência ainda está na frente. Em $x = 687$: $28,37$ contra $28,44$, e a exponencial passou.
>
> A virada fica perto de $x = 686$.

**15.** Resolva $4^x - 6 \cdot 2^x + 8 = 0$.

> [!resposta] Ver a resolução
>
> Como $4 = 2^2$, a primeira potência é um quadrado disfarçado:
>
> $$
> 4^x = (2^2)^x = (2^x)^2
> $$
>
> Dê um nome a $2^x$, por exemplo $u$. A equação vira uma do 2º grau:
>
> $$
> u^2 - 6u + 8 = 0
> $$
>
> Soma 6 e produto 8: são 2 e 4.
>
> $$
> (u - 2)(u - 4) = 0 \quad \Rightarrow \quad u = 2 \text{ ou } u = 4
> $$
>
> Ainda não acabou: queremos o $x$. Volte para $u = 2^x$.
>
> $2^x = 2$ dá $x = 1$. E $2^x = 4 = 2^2$ dá $x = 2$.
>
> Confira: com $x = 1$, $4 - 12 + 8 = 0$. Com $x = 2$, $16 - 24 + 8 = 0$. As duas servem.

## Muito difícil

**16.** Resolva $\log_3 x = \log_9 (x + 6)$.

> [!resposta] Ver a resolução
>
> As bases são diferentes, 3 e 9. Passe tudo para a base 3. A troca de base diz:
>
> $$
> \log_9 A = \frac{\log_3 A}{\log_3 9} = \frac{\log_3 A}{2}
> $$
>
> porque $3^2 = 9$. Use isso do lado direito:
>
> $$
> \log_3 x = \frac{\log_3 (x + 6)}{2}
> $$
>
> Multiplique os dois lados por 2:
>
> $$
> 2\log_3 x = \log_3 (x + 6)
> $$
>
> O número que multiplica o log pode subir como expoente:
>
> $$
> \log_3 (x^2) = \log_3 (x + 6)
> $$
>
> Logs iguais na mesma base: o de dentro é igual. $x^2 = x + 6$, ou:
>
> $$
> x^2 - x - 6 = 0 \quad \Rightarrow \quad (x - 3)(x + 2) = 0
> $$
>
> $x = 3$ ou $x = -2$. O $\log_3 x$ do começo não aceita negativo, então só o **3** serve.
>
> Confira: $\log_3 3 = 1$ e $\log_9 (3 + 6) = \log_9 9 = 1$.

**17.** Para que valores de $k$ a parábola $y = x^2 + kx + 9$ não toca o eixo $x$?

> [!resposta] Ver a resolução
>
> Não tocar o eixo $x$ é nunca ter altura zero. Ou seja, $x^2 + kx + 9 = 0$ não pode ter solução real. Isso acontece quando $\Delta < 0$.
>
> Aqui $a = 1$, $b = k$ e $c = 9$:
>
> $$
> \Delta = b^2 - 4ac = k^2 - 4 \cdot 1 \cdot 9 = k^2 - 36
> $$
>
> Queremos negativo:
>
> $$
> k^2 - 36 < 0 \quad \Rightarrow \quad k^2 < 36
> $$
>
> O quadrado é menor que 36 quando $k$ está a menos de 6 do zero, dos dois lados:
>
> $$
> -6 < k < 6
> $$
>
> Confira com um de dentro e a ponta. $k = 0$: $x^2 + 9$ vale no mínimo 9, não toca. $k = 6$: $x^2 + 6x + 9 = (x + 3)^2$, que encosta no eixo em $x = -3$. Por isso o 6 fica de fora.

**18.** Um polinômio de grau 3 tem raízes $-1$, $2$ e $5$ e passa por $(0, 20)$. Ache-o e calcule $p(1)$.

> [!resposta] Ver a resolução
>
> Cada raiz dá um fator. Raiz $-1$ dá $(x + 1)$, raiz $2$ dá $(x - 2)$ e raiz $5$ dá $(x - 5)$. Ainda pode haver um número $a$ na frente:
>
> $$
> p(x) = a(x + 1)(x - 2)(x - 5)
> $$
>
> Esse $a$ não muda as raízes, mas muda a altura. Use o ponto $(0, 20)$:
>
> $$
> p(0) = a \cdot 1 \cdot (-2) \cdot (-5) = 10a
> $$
>
> $10a = 20$, então $a = 2$. O polinômio é:
>
> $$
> p(x) = 2(x + 1)(x - 2)(x - 5)
> $$
>
> Aberto, ele fica $2x^3 - 12x^2 + 6x + 20$. Agora troque $x$ por 1:
>
> $$
> p(1) = 2 \cdot 2 \cdot (-1) \cdot (-4) = 16
> $$
>
> Confira pela forma aberta: $2 - 12 + 6 + 20 = 16$.

**19.** Em 2020, 40 pessoas usavam um aplicativo, e em 2023, 1.080. Se o crescimento é exponencial, quantas em 2024? E quando chega a 10 mil?

> [!resposta] Ver a resolução
>
> Exponencial quer dizer: multiplica pelo mesmo número todo ano. De 2020 a 2023 são 3 anos. No total, multiplicou por:
>
> $$
> \frac{1080}{40} = 27
> $$
>
> Se cada ano multiplica por $q$, três anos multiplicam por $q^3$. Então $q^3 = 27$, e $q = 3$, porque $3 \cdot 3 \cdot 3 = 27$.
>
> **Em 2024**, mais um ano:
>
> $$
> 1080 \cdot 3 = 3240
> $$
>
> **Chegar a 10 mil.** Conte $t$ anos desde 2020:
>
> $$
> 40 \cdot 3^t = 10000
> $$
>
> Divida por 40: $3^t = 250$. O $t$ está no expoente, então tire o logaritmo dos dois lados e desça o expoente:
>
> $$
> t = \frac{\ln 250}{\ln 3} \approx \frac{5,521}{1,099} \approx 5,03
> $$
>
> São pouco mais de 5 anos depois de 2020: no começo de **2025**.
>
> Confira: em 5 anos, $40 \cdot 3^5 = 40 \cdot 243 = 9720$, quase os 10 mil.

**20.** Quantos algarismos tem $2^{100}$? Use $\log 2 \approx 0,30103$.

> [!resposta] Ver a resolução
>
> A conta de algarismos é melhor na base 10, porque $10^1 = 10$ tem 2 algarismos, $10^2 = 100$ tem 3, e $10^n$ tem $n + 1$.
>
> Escreva $2^{100}$ como potência de 10. O expoente que falta é o logaritmo. O 100 desce:
>
> $$
> \log 2^{100} = 100 \cdot \log 2 = 100 \cdot 0,30103 = 30,103
> $$
>
> Então:
>
> $$
> 2^{100} = 10^{30,103}
> $$
>
> Esse expoente está entre 30 e 31. Logo, o número está entre $10^{30}$ e $10^{31}$.
>
> $10^{30}$ é o menor número com 31 algarismos, e $10^{31}$ é o menor com 32. Quem fica entre eles tem **31 algarismos**.
>
> Confira o método em um caso pequeno: $\log 2^{10} = 3,01$, e $2^{10} = 1024$ tem mesmo 4 algarismos.

## Errou algum? Volte aqui

- **1:** [Função linear](/conceitos/funcao-linear)
- **2, 6, 11 e 17:** [Função quadrática](/conceitos/funcao-quadratica)
- **7 e 18:** [Polinômios](/conceitos/polinomios)
- **8:** [Funções racionais](/conceitos/funcoes-racionais)
- **4, 10, 13, 15 e 19:** [Função exponencial](/conceitos/funcao-exponencial)
- **3 e 20:** [Potências e logaritmos](/conceitos/potencias-e-logaritmos)
- **9 e 16:** [Propriedades dos logaritmos](/conceitos/propriedades-dos-logaritmos)
- **12:** [Função logarítmica](/conceitos/funcao-logaritmica)
- **5:** [Piso, teto e resto](/conceitos/piso-teto-e-resto)
- **14:** [Crescimento: qual função vence](/conceitos/crescimento-qual-funcao-vence)
