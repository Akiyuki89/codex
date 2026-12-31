> [!analogia] Reconhecer o parente
>
> Em uma festa de família, você descobre quem é quem pelo jeito. Aqui é igual. Sobe **sempre a mesma quantia**? É reta. **Sobe e depois desce**? É parábola. **Dobra a cada passo**? É exponencial. Reconheça a família antes de fazer conta.

## Fácil

**1.** Ache a reta que passa por $(1, 5)$ e $(3, 11)$.

> [!resposta] Ver a resolução
>
> Inclinação: subiu 6 enquanto andou 2. $\frac{6}{2} = 3$.
>
> $y = 3x + b$. Com o ponto $(1, 5)$: $5 = 3 + b$, então $b = 2$.
>
> $$
> y = 3x + 2
> $$

**2.** A parábola $y = -2x^2 + 8x$ abre para cima ou para baixo? Onde ela corta o eixo horizontal?

> [!resposta] Ver a resolução
>
> O número do $x^2$ é negativo: abre para **baixo**.
>
> $-2x(x - 4) = 0$, em $x = 0$ e $x = 4$.

**3.** Calcule $\log_5 125$, $\log_2 \frac{1}{8}$ e $\log 1000$.

> [!resposta] Ver a resolução
>
> Pergunte sempre: “a base elevada a **quanto** dá isso?”
>
> $5^3 = 125$: dá 3.
>
> $2^{-3} = \frac{1}{8}$: dá $-3$.
>
> $10^3 = 1000$: dá 3.

**4.** Resolva $3^{x + 1} = 81$.

> [!resposta] Ver a resolução
>
> Escreva os dois lados na mesma base: $81 = 3^4$.
>
> $x + 1 = 4$, então $x = 3$.

**5.** Uma caixa leva 12 ovos. Quantas caixas são precisas para 100 ovos? Quantos ficam na última?

> [!resposta] Ver a resolução
>
> $\frac{100}{12} \approx 8,33$. Arredonde para **cima**: 9 caixas.
>
> As 8 primeiras levam 96. Sobram **4** ovos na última.

## Médio

**6.** Uma pizzaria vende 40 pizzas por noite a R\$ 50. A cada R\$ 1 de desconto, vende mais 2. Que preço dá o maior faturamento?

> [!resposta] Ver a resolução
>
> Com $x$ reais de desconto: preço $50 - x$ e $40 + 2x$ pizzas.
>
> $$
> (50 - x)(40 + 2x) = -2x^2 + 60x + 2000
> $$
>
> O topo fica em $x = -\frac{60}{2 \cdot (-2)} = 15$.
>
> Preço de **R\$ 35**, com 70 pizzas e R\$ 2.450.

**7.** $x = 2$ é raiz de $x^3 - 7x + 6$. Ache as outras.

> [!resposta] Ver a resolução
>
> Se 2 é raiz, dá para dividir por $(x - 2)$.
>
> $$
> x^3 - 7x + 6 = (x - 2)(x^2 + 2x - 3)
> $$
>
> $x^2 + 2x - 3 = (x + 3)(x - 1)$.
>
> As outras são $-3$ e $1$.

**8.** Ache as assíntotas de $f(x) = \dfrac{6x + 5}{3x - 12}$.

> [!resposta] Ver a resolução
>
> Vertical: onde o de baixo zera. $3x - 12 = 0$, em $x = 4$.
>
> Horizontal: para $x$ enorme, só os termos com $x$ importam. $\frac{6x}{3x} = 2$, então $y = 2$.

**9.** Escreva como um logaritmo só e calcule: $\log_6 4 + \log_6 9$.

> [!resposta] Ver a resolução
>
> Soma de logs de mesma base vira log do **produto**.
>
> $$
> \log_6 (4 \cdot 9) = \log_6 36 = 2
> $$

**10.** R\$ 1.000 rendem 1% ao mês, com juros sobre juros. Quanto há depois de 1 ano?

> [!resposta] Ver a resolução
>
> Cada mês multiplica por $1,01$. São 12 meses.
>
> $$
> 1000 \cdot 1,01^{12} \approx 1126,83
> $$
>
> R\$ 1.126,83: um pouco mais que os R\$ 1.120 da conta “12 vezes 1%”.

## Difícil

**11.** Ache a parábola com vértice em $(2, -3)$ que passa por $(0, 5)$.

> [!resposta] Ver a resolução
>
> Com o vértice, a forma pronta é $y = a(x - 2)^2 - 3$.
>
> No ponto $(0, 5)$: $5 = 4a - 3$, então $a = 2$.
>
> $$
> y = 2(x - 2)^2 - 3
> $$

**12.** Resolva $\log_2 x + \log_2 (x - 2) = 3$.

> [!resposta] Ver a resolução
>
> Junte: $\log_2 \big(x(x - 2)\big) = 3$, então $x^2 - 2x = 8$.
>
> $(x - 4)(x + 2) = 0$: $x = 4$ ou $x = -2$.
>
> Confira: não existe log de negativo, então $-2$ **cai fora**.
>
> Resposta: $x = 4$.

**13.** Um café a 80 °C está em uma sala a 20 °C. A **diferença** cai pela metade a cada 10 minutos. Quando ele chega a 35 °C?

> [!resposta] Ver a resolução
>
> A diferença começa em 60 e precisa chegar a 15.
>
> $60 \to 30 \to 15$: duas metades.
>
> $2 \cdot 10 = 20$ minutos.
>
> Em fórmula: $T(t) = 20 + 60 \cdot 0,5^{\frac{t}{10}}$.

**14.** O que fica maior quando $x$ cresce sem parar: $x^{10}$ ou $1,1^x$? E em $x = 100$?

> [!resposta] Ver a resolução
>
> No fim, a exponencial **sempre** vence, mesmo com base $1,1$.
>
> Mas em $x = 100$: $100^{10} = 10^{20}$ e $1,1^{100} \approx 13.781$. A potência ganha de longe.
>
> “No fim” pode demorar: a virada só vem perto de $x = 686$.

**15.** Resolva $4^x - 6 \cdot 2^x + 8 = 0$.

> [!resposta] Ver a resolução
>
> Repare: $4^x = (2^x)^2$. Chame $2^x$ de $u$.
>
> $u^2 - 6u + 8 = 0$, então $u = 2$ ou $u = 4$.
>
> Volte: $2^x = 2$ dá $x = 1$, e $2^x = 4$ dá $x = 2$.
>
> As duas servem.

## Muito difícil

**16.** Resolva $\log_3 x = \log_9 (x + 6)$.

> [!resposta] Ver a resolução
>
> Passe para a mesma base: $\log_9 A = \frac{\log_3 A}{2}$.
>
> $2\log_3 x = \log_3 (x + 6)$, então $x^2 = x + 6$.
>
> $x = 3$ ou $x = -2$. Só **3** serve: não há log de negativo.

**17.** Para que valores de $k$ a parábola $y = x^2 + kx + 9$ não toca o eixo $x$?

> [!resposta] Ver a resolução
>
> $\Delta < 0$: $k^2 - 36 < 0$.
>
> $-6 < k < 6$

**18.** Um polinômio de grau 3 tem raízes $-1$, $2$ e $5$ e passa por $(0, 20)$. Ache-o e calcule $p(1)$.

> [!resposta] Ver a resolução
>
> $p(x) = a(x + 1)(x - 2)(x - 5)$.
>
> $p(0) = 10a = 20$: $a = 2$.
>
> $p(1) = 2 \cdot 2 \cdot (-1) \cdot (-4) = 16$

**19.** Em 2020, 40 pessoas usavam um aplicativo, e em 2023, 1.080. Se o crescimento é exponencial, quantas em 2024? E quando chega a 10 mil?

> [!resposta] Ver a resolução
>
> Em 3 anos multiplicou por 27: por ano, $\sqrt[3]{27} = 3$.
>
> 2024: $1080 \cdot 3 = 3240$.
>
> $40 \cdot 3^t = 10000$: $t = \frac{\ln 250}{\ln 3} \approx 5,03$. No começo de **2025**.

**20.** Quantos algarismos tem $2^{100}$? Use $\log 2 \approx 0,30103$.

> [!resposta] Ver a resolução
>
> $\log 2^{100} = 100 \cdot 0,30103 = 30,103$.
>
> Então $2^{100} = 10^{30,103}$, entre $10^{30}$ e $10^{31}$.
>
> $10^{30}$ já tem 31 algarismos: são **31**.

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
