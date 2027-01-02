> [!analogia] O velocímetro
>
> A viagem de 200 km em 2 horas teve **média** de 100 km/h. Mas o velocímetro, naquele segundo, marcava 80. A taxa média olha a viagem inteira. A **derivada** é o velocímetro: olha um instante só.

```figura
titulo: A inclinação em cada ponto
plano: -0.4 4.4 -0.8 4.8
altura: 240
controle: a 0 4 1 0.25
leitura: em x = {a}, a derivada é {4-2*a}
curva verde: 4*x-x^2
curva ambar: (4-2*a)*(x-a)+4*a-a^2
ponto lilas: a 4*a-a^2
```

## Um exercício feito do começo ao fim

Derivar pela definição tem sempre os mesmos quatro passos: **andar** um pouquinho $h$, ver **quanto mudou**, **dividir** por $h$ e fazer **$h$ sumir**.

Derive $f(x) = x^2 - 3x$ pela definição e use o resultado em $x = 4$.

```conta
Derivar $f(x) = x^2 - 3x$ pela definição
f(x + h) = (x + h)^2 - 3(x + h) | **andar**: $x + h$ no lugar de cada $x$
= x^2 + 2xh + h^2 - 3x - 3h | abra o quadrado da soma e o parêntese
f(x + h) - f(x) = 2xh + h^2 - 3h | **quanto mudou**: $x^2$ e $-3x$ aparecem nos dois e se cancelam
\frac{2xh + h^2 - 3h}{h} = 2x + h - 3 | **dividir**: todos os termos têm $h$, então ele corta
f'(x) = 2x - 3 | **$h$ vai a zero**: o que sobrou de $h$ desaparece
f'(4) = 2 \cdot 4 - 3 = 5 | em $x = 4$, a curva sobe 5 para cada 1 que anda
```

Confira com um passo pequeno de verdade. $f(4) = 4$ e $f(4,01) = 16,0801 - 12,03 = 4,0501$. Mudou $0,0501$ em $0,01$: a taxa é $5,01$, colada no 5.

## Fácil

**1.** Uma planta tinha 12 cm na semana 2 e 27 cm na semana 7. Qual foi a taxa média?

> [!resposta] Ver a resolução
>
> Taxa média é quanto mudou dividido pelo tempo que passou.
>
> **Quanto mudou:** $27 - 12 = 15$ cm.
>
> **Quanto tempo:** $7 - 2 = 5$ semanas.
>
> $$
> \frac{15}{5} = 3
> $$
>
> **3 cm por semana**, em média.
>
> Confira andando de 3 em 3: $12, 15, 18, 21, 24, 27$. Chegou a 27 em 5 passos.

**2.** $f'(10) = 0$. O que a curva faz em $x = 10$?

> [!resposta] Ver a resolução
>
> A derivada é a inclinação da curva naquele ponto. Inclinação zero quer dizer que a tangente está **deitada**: nem sobe, nem desce.
>
> Então, em $x = 10$, a curva está **plana** por um instante. Só com isso não dá para saber o que vem depois. Pode ser:
>
> um **topo**, como em $-(x - 10)^2$, que subia e vai descer;
>
> um **fundo**, como em $(x - 10)^2$, que descia e vai subir;
>
> uma **pausa**, como em $(x - 10)^3$, que subia, descansou e continua subindo.
>
> As três têm derivada zero em $x = 10$.

**3.** $C(x)$ é o custo, em reais, de fazer $x$ bolos. O que quer dizer $C'(50) = 8$?

> [!resposta] Ver a resolução
>
> $C$ é em reais e $x$ é em bolos. A derivada é uma mudança em reais dividida por uma mudança em bolos: a unidade é **reais por bolo**.
>
> $C'(50) = 8$ diz que, quando já se fazem 50 bolos, o custo está subindo a 8 reais por bolo.
>
> Em número: se fazer 50 bolos custa, por exemplo, R\$ 600, fazer 51 custa cerca de R\$ 608. O próximo bolo custa **cerca de R\$ 8**.
>
> Cuidado com duas confusões. Não é o custo de 50 bolos. E não é o custo médio de cada um, que no exemplo seria $\frac{600}{50} = 12$.

**4.** Qual é a derivada de $f(x) = -4x + 9$ em qualquer ponto?

> [!resposta] Ver a resolução
>
> $-4x + 9$ é uma reta, e a derivada é a inclinação. Em uma reta ela é a mesma em todo lugar: o número que multiplica o $x$.
>
> Veja com a definição. Ande $h$:
>
> $$
> f(x + h) - f(x) = -4(x + h) + 9 - (-4x + 9) = -4h
> $$
>
> Divida por $h$:
>
> $$
> \frac{-4h}{h} = -4
> $$
>
> $f'(x) = -4$ em qualquer ponto. O 9 só muda a altura, não a inclinação.

**5.** Onde $f(x) = \lvert x + 2 \rvert$ não tem derivada?

> [!resposta] Ver a resolução
>
> O módulo muda de jeito onde o de dentro é zero: $x + 2 = 0$, em $x = -2$.
>
> **À direita**, $x + 2$ é positivo, e a função é $x + 2$: uma reta com inclinação $1$.
>
> **À esquerda**, é negativo, e o módulo troca o sinal: $-x - 2$, com inclinação $-1$.
>
> Em $x = -2$ as duas se encontram em um **bico**. De um lado a inclinação é $-1$ e do outro é $1$. Não há uma tangente só.
>
> Resposta: não tem derivada em **$x = -2$**. Nos outros pontos, tem.

## Médio

**6.** Derive $f(x) = 3x^2$ pela definição.

> [!resposta] Ver a resolução
>
> **Ande** $h$ e abra o quadrado:
>
> $$
> f(x + h) = 3(x + h)^2 = 3x^2 + 6xh + 3h^2
> $$
>
> **Quanto mudou?** Tire $f(x) = 3x^2$, que se cancela:
>
> $$
> f(x + h) - f(x) = 6xh + 3h^2
> $$
>
> **Divida por $h$**, que está nos dois termos:
>
> $$
> \frac{6xh + 3h^2}{h} = 6x + 3h
> $$
>
> **Faça $h$ ir a zero.** O $3h$ some:
>
> $$
> f'(x) = 6x
> $$
>
> Confira em $x = 1$, com $h = 0,01$: $\frac{3 \cdot 1,0201 - 3}{0,01} = 6,03$, perto de $6$.

**7.** Ache a tangente a $y = x^2 + 1$ em $x = 2$. Use $y' = 2x$.

> [!resposta] Ver a resolução
>
> Para escrever uma reta, são precisos um ponto e a inclinação.
>
> **Ponto.** Troque $x$ por 2 na curva: $y = 2^2 + 1 = 5$. É $(2, 5)$.
>
> **Inclinação.** Troque $x$ por 2 na derivada: $y' = 2 \cdot 2 = 4$.
>
> Monte a reta com a forma ponto e inclinação:
>
> $$
> y - 5 = 4(x - 2)
> $$
>
> Abra e isole o $y$:
>
> $$
> y = 4x - 8 + 5 = 4x - 3
> $$
>
> Confira: em $x = 2$ a reta dá $8 - 3 = 5$, o ponto da curva. Em $x = 2,1$, a reta dá $5,4$ e a curva dá $5,41$: quase coladas.

**8.** Ache a reta normal no mesmo ponto do exercício 7.

> [!resposta] Ver a resolução
>
> A normal passa pelo mesmo ponto, $(2, 5)$, mas em **ângulo reto** com a tangente.
>
> Duas retas em ângulo reto têm inclinações que, multiplicadas, dão $-1$. A tangente tem inclinação 4, então:
>
> $$
> 4 \cdot m = -1 \quad \Rightarrow \quad m = -\frac{1}{4}
> $$
>
> Monte a reta:
>
> $$
> y - 5 = -\frac{1}{4}(x - 2)
> $$
>
> Abra o parêntese: $-\frac{1}{4} \cdot (-2) = \frac{2}{4} = \frac{1}{2}$.
>
> $$
> y = -\frac{x}{4} + \frac{1}{2} + 5 = -\frac{x}{4} + \frac{11}{2}
> $$
>
> Confira em $x = 2$: $-0,5 + 5,5 = 5$.

**9.** $f$ sobe até $x = 1$, fica plana até $x = 3$ e desce depois. Descreva $f'$.

> [!resposta] Ver a resolução
>
> A derivada é a inclinação. Ela não liga para a altura da curva, só para o que ela está fazendo.
>
> **Antes de $x = 1$**, $f$ sobe: $f'$ é **positiva**, e o gráfico dela fica acima do eixo.
>
> **Entre $1$ e $3$**, $f$ está parada na mesma altura: a mudança é zero, e $f'$ é **zero**. O gráfico dela fica em cima do eixo.
>
> **Depois de $3$**, $f$ desce: $f'$ é **negativa**, abaixo do eixo.
>
> Um erro comum é achar que, no trecho plano, $f'$ vale a altura de $f$. Não: uma estrada plana no alto da serra tem inclinação zero.

**10.** Para que valores de $x$ a tangente a $y = x^3 - 3x$ é paralela a $y = 9x$? Use $y' = 3x^2 - 3$.

> [!resposta] Ver a resolução
>
> Retas paralelas têm a **mesma inclinação**. A reta $y = 9x$ tem inclinação 9. A inclinação da tangente é a derivada:
>
> $$
> 3x^2 - 3 = 9
> $$
>
> Some 3 dos dois lados e divida por 3:
>
> $$
> 3x^2 = 12 \quad \Rightarrow \quad x^2 = 4
> $$
>
> Dois números têm quadrado 4:
>
> $$
> x = 2 \quad \text{ou} \quad x = -2
> $$
>
> Confira: $3 \cdot 4 - 3 = 9$, tanto para $2$ quanto para $-2$. Os pontos da curva são $(2, 2)$ e $(-2, -2)$.

## Difícil

**11.** Derive $f(x) = \dfrac{1}{x}$ pela definição.

> [!resposta] Ver a resolução
>
> **Ande e veja quanto mudou:**
>
> $$
> \frac{1}{x + h} - \frac{1}{x}
> $$
>
> Junte em uma fração só. O de baixo comum é $x(x + h)$:
>
> $$
> \frac{x - (x + h)}{x(x + h)} = \frac{-h}{x(x + h)}
> $$
>
> **Divida por $h$.** O $h$ de cima corta:
>
> $$
> \frac{-h}{h \cdot x(x + h)} = \frac{-1}{x(x + h)}
> $$
>
> **Faça $h$ ir a zero.** Embaixo fica $x \cdot x$:
>
> $$
> f'(x) = -\frac{1}{x^2}
> $$
>
> Ela é sempre negativa: em cada lado do zero, a curva só desce.
>
> Confira em $x = 2$, com $h = 0,01$: $\frac{0,497512 - 0,5}{0,01} \approx -0,2488$, perto de $-\frac{1}{4}$.

**12.** Ache $a$ e $b$ para $f$ ser derivável em $x = 1$: $f(x) = \begin{cases} x^2, & x \le 1 \\ ax + b, & x > 1 \end{cases}$

> [!resposta] Ver a resolução
>
> Cada pedaço, sozinho, tem derivada. O risco está na emenda, em $x = 1$. São duas exigências.
>
> **Sem salto:** as alturas têm de bater.
>
> $$
> 1^2 = a \cdot 1 + b \quad \Rightarrow \quad a + b = 1
> $$
>
> **Sem bico:** as inclinações têm de bater. A de $x^2$ é $2x$, que em 1 vale 2. A da reta é $a$:
>
> $$
> a = 2
> $$
>
> Troque na primeira: $2 + b = 1$, então **$b = -1$**.
>
> A reta é $y = 2x - 1$. Ela é justamente a tangente a $x^2$ em $x = 1$: a curva sai pela tangente, sem solavanco.
>
> Confira a altura: $2 \cdot 1 - 1 = 1$.

**13.** De que função, e em que ponto, é esta derivada? $\displaystyle\lim_{h \to 0} \frac{(2 + h)^5 - 32}{h}$

> [!resposta] Ver a resolução
>
> A definição de derivada em um ponto $a$ tem este molde:
>
> $$
> f'(a) = \lim_{h \to 0} \frac{f(a + h) - f(a)}{h}
> $$
>
> Encaixe a expressão dada, parte por parte. $(2 + h)^5$ faz o papel de $f(a + h)$: a conta é “elevar à quinta”, e o ponto é 2.
>
> Confira o resto: $f(a) = 2^5 = 32$. É o número que está sendo subtraído. Encaixou.
>
> Então é a derivada de **$f(x) = x^5$ no ponto $a = 2$**.
>
> O valor sai da regra da potência, $f'(x) = 5x^4$:
>
> $$
> f'(2) = 5 \cdot 2^4 = 5 \cdot 16 = 80
> $$
>
> Foi um limite inteiro resolvido sem abrir $(2 + h)^5$.

**14.** Que tangentes de $y = x^2$ passam pelo ponto $(0, -4)$, que está fora da curva?

> [!resposta] Ver a resolução
>
> Não sabemos onde a tangente toca a curva. Dê um nome: o ponto de toque é $(a, a^2)$. Ali, a inclinação é $2a$:
>
> $$
> y - a^2 = 2a(x - a)
> $$
>
> Abra e isole o $y$: $2a \cdot (-a) = -2a^2$, e $-2a^2 + a^2 = -a^2$.
>
> $$
> y = 2ax - a^2
> $$
>
> Agora use a exigência: a reta passa em $(0, -4)$. Troque $x$ por 0 e $y$ por $-4$:
>
> $$
> -4 = 2a \cdot 0 - a^2 \quad \Rightarrow \quad a^2 = 4
> $$
>
> $a = 2$ ou $a = -2$. São **duas** tangentes:
>
> $$
> y = 4x - 4 \qquad y = -4x - 4
> $$
>
> Confira a primeira: em $x = 2$ ela vale $4$, que é o ponto $(2, 4)$ da curva. E em $x = 0$ vale $-4$.

**15.** $f(x) = \sqrt[3]{x}$ é contínua em 0. É derivável em 0?

> [!resposta] Ver a resolução
>
> **Contínua:** $\sqrt[3]{0} = 0$, e perto de 0 a raiz cúbica também fica perto de 0. Sem quebra.
>
> **Derivável:** faça a conta da definição no ponto 0.
>
> $$
> \frac{f(0 + h) - f(0)}{h} = \frac{\sqrt[3]{h} - 0}{h} = \frac{h^{1/3}}{h}
> $$
>
> Divisão de mesma base subtrai os expoentes, $\frac{1}{3} - 1 = -\frac{2}{3}$:
>
> $$
> = h^{-2/3} = \frac{1}{\sqrt[3]{h^2}}
> $$
>
> Com $h$ indo a 0, o de baixo vai a zero, sempre positivo. A fração explode. Com $h = 0,001$:
>
> $$
> \frac{0,1}{0,001} = 100
> $$
>
> Não há número nenhum para ser a derivada. **Não é derivável** em 0: a tangente ali fica em pé.
>
> Ser contínua não garante ter derivada.

## Muito difícil

**16.** $f(x) = x\lvert x \rvert$ é derivável em 0? Qual é a derivada?

> [!resposta] Ver a resolução
>
> **No zero**, use a definição. $f(0) = 0$:
>
> $$
> \frac{f(h) - f(0)}{h} = \frac{h\lvert h \rvert}{h} = \lvert h \rvert
> $$
>
> Com $h \to 0$, $\lvert h \rvert \to 0$, pelos dois lados. Então **é derivável**, e $f'(0) = 0$.
>
> **À direita do zero**, $\lvert x \rvert = x$, então $f(x) = x^2$ e $f'(x) = 2x$.
>
> **À esquerda**, $\lvert x \rvert = -x$, então $f(x) = -x^2$ e $f'(x) = -2x$. Como $x$ é negativo ali, $-2x$ é positivo.
>
> Os três casos cabem em uma fórmula:
>
> $$
> f'(x) = 2\lvert x \rvert
> $$
>
> Confira em $x = -3$: $f'(-3) = -2 \cdot (-3) = 6$, e $2\lvert -3 \rvert = 6$.
>
> Curioso: $\lvert x \rvert$ sozinho tem um bico em 0. Multiplicado por $x$, o bico some.

**17.** Sabendo que $f'(3) = 5$, calcule $\displaystyle\lim_{h \to 0} \frac{f(3 + 2h) - f(3 - h)}{h}$.

> [!resposta] Ver a resolução
>
> O que conhecemos é $f'(3)$, e a definição compara sempre com $f(3)$. Aqui ele não aparece. Faça-o aparecer: tire $f(3)$ e some de volta.
>
> $$
> \frac{f(3 + 2h) - f(3)}{h} + \frac{f(3) - f(3 - h)}{h}
> $$
>
> **Primeiro pedaço.** O passo é $2h$, mas embaixo está $h$. Multiplique em cima e embaixo por 2:
>
> $$
> 2 \cdot \frac{f(3 + 2h) - f(3)}{2h} \to 2 \cdot f'(3) = 2 \cdot 5 = 10
> $$
>
> **Segundo pedaço.** O passo é $-h$. Troque o sinal em cima e embaixo:
>
> $$
> \frac{f(3 - h) - f(3)}{-h} \to f'(3) = 5
> $$
>
> Some:
>
> $$
> 10 + 5 = 15
> $$
>
> Confira com a função mais comum que tem $f'(3) = 5$, a reta $f(x) = 5x$: $\frac{5(3 + 2h) - 5(3 - h)}{h} = \frac{15h}{h} = 15$.

**18.** Ache a reta tangente às duas parábolas $y = x^2$ e $y = (x - 2)^2 + 4$ ao mesmo tempo.

> [!resposta] Ver a resolução
>
> A tangente toca a primeira em algum $a$ e a segunda em algum $b$. Escreva a reta de cada lado.
>
> **Na primeira**, $y = x^2$, com inclinação $2a$ (a mesma conta do exercício 14):
>
> $$
> y = 2ax - a^2
> $$
>
> **Na segunda**, $y = (x - 2)^2 + 4 = x^2 - 4x + 8$, com inclinação $2b - 4$:
>
> $$
> y = (2b - 4)x - b^2 + 8
> $$
>
> São a **mesma** reta, então as inclinações são iguais, e as alturas também.
>
> $$
> 2a = 2b - 4 \quad \Rightarrow \quad a = b - 2
> $$
>
> $$
> -a^2 = -b^2 + 8 \quad \Rightarrow \quad a^2 = b^2 - 8
> $$
>
> Troque $a$ na segunda:
>
> $$
> (b - 2)^2 = b^2 - 8 \quad \Rightarrow \quad b^2 - 4b + 4 = b^2 - 8
> $$
>
> O $b^2$ cancela: $-4b = -12$, então $b = 3$ e $a = 1$.
>
> A reta é $y = 2 \cdot 1 \cdot x - 1^2$, ou seja, **$y = 2x - 1$**.
>
> Confira: em $x = 1$ ela vale 1, que é $1^2$. Em $x = 3$ vale 5, que é $(3 - 2)^2 + 4$.

**19.** Mostre que a derivada de uma função par é ímpar.

> [!resposta] Ver a resolução
>
> Par quer dizer $f(-x) = f(x)$. Queremos mostrar que $f'(-x) = -f'(x)$. Comece pela definição no ponto $-x$:
>
> $$
> f'(-x) = \lim_{h \to 0} \frac{f(-x + h) - f(-x)}{h}
> $$
>
> Use que $f$ é par, trocando o sinal do que entra. $-x + h$ vira $x - h$, e $-x$ vira $x$:
>
> $$
> = \lim_{h \to 0} \frac{f(x - h) - f(x)}{h}
> $$
>
> Isso é quase a definição em $x$, mas o passo é $-h$. Chame $k = -h$. Então $h = -k$:
>
> $$
> = \lim_{k \to 0} \frac{f(x + k) - f(x)}{-k}
> $$
>
> O sinal de menos sai para a frente, e o que sobra é a definição de $f'(x)$:
>
> $$
> f'(-x) = -f'(x)
> $$
>
> Está provado: a derivada é **ímpar**.
>
> Exemplo: $x^2$ é par, e a derivada, $2x$, é ímpar. No desenho: se à direita sobe, à esquerda desce com a mesma força.

**20.** $f(x) = x^2\operatorname{sen}\frac{1}{x}$, com $f(0) = 0$. É derivável em 0? A derivada é contínua ali?

> [!resposta] Ver a resolução
>
> **Derivável em 0?** Use a definição, com $f(0) = 0$:
>
> $$
> \frac{f(h) - f(0)}{h} = \frac{h^2\sen\frac{1}{h}}{h} = h\sen\frac{1}{h}
> $$
>
> O seno fica entre $-1$ e $1$, então isso fica entre $-\lvert h \rvert$ e $\lvert h \rvert$. As duas pontas vão a 0, e o do meio também. **Sim:** $f'(0) = 0$.
>
> **A derivada fora do zero.** Use produto e cadeia. A derivada de $\frac{1}{x}$ é $-\frac{1}{x^2}$:
>
> $$
> f'(x) = 2x\sen\frac{1}{x} + x^2\cos\frac{1}{x} \cdot \left(-\frac{1}{x^2}\right)
> $$
>
> O $x^2$ cancela:
>
> $$
> f'(x) = 2x\sen\frac{1}{x} - \cos\frac{1}{x}
> $$
>
> **Contínua em 0?** O limite de $f'(x)$ teria de ser $f'(0) = 0$. O primeiro pedaço vai a 0. Mas $\cos\frac{1}{x}$ balança entre $-1$ e $1$ sem parar.
>
> Em $x = \frac{1}{2\pi n}$, o cosseno vale 1, e $f' = -1$, por mais perto de 0 que se esteja. O limite não existe.
>
> A derivada existe em todo lugar, mas **não é contínua** em 0.

## Errou algum? Volte aqui

- **1 e 3:** [Taxa de variação média e instantânea](/conceitos/taxa-de-variacao)
- **2 e 4:** [O que é a derivada](/conceitos/o-que-e-a-derivada)
- **6, 11, 13 e 17:** [Calcular a derivada pela definição](/conceitos/derivada-pela-definicao)
- **7, 8, 10, 14 e 18:** [Reta tangente e reta normal](/conceitos/reta-tangente-e-reta-normal)
- **5, 12, 15, 16 e 20:** [Quando a derivada não existe](/conceitos/quando-a-derivada-nao-existe)
- **9 e 19:** [Do gráfico da função ao gráfico da derivada](/conceitos/grafico-da-derivada)
