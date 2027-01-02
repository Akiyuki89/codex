> [!analogia] Metade do bolo que sobrou
>
> Coma metade do bolo, depois metade do que sobrou, depois metade de novo, para sempre. São infinitas garfadas, e você nunca passa de **um** bolo. Mas nem toda soma infinita se comporta: tudo depende de as parcelas encolherem **rápido o bastante**.

```figura
titulo: As somas parciais encostam no 1
plano: -0.4 10.6 -0.12 1.25
altura: 220
marcas: 2 0.5
controle: n 1 10 3 1
leitura: depois de {n} garfadas: {1-0.5^n} do bolo
segmento ambar: 0 1 10.6 1
retangulos verde: 1-0.5^x 0.5 n+0.5 n 0.5
```

## Um exercício feito do começo ao fim

Quando uma série é geométrica, três perguntas resolvem tudo: qual é o **primeiro termo**, qual é a **razão**, e se ela é menor que 1 em tamanho.

Quanto vale $\displaystyle\sum_{n=1}^{\infty} \frac{5 \cdot 2^n}{3^{n+1}}$?

```conta
Somar a série geométrica
n = 1: \; \frac{5 \cdot 2}{3^2} = \frac{10}{9} | o **primeiro termo**: troque $n$ por 1
n = 2: \; \frac{5 \cdot 4}{3^3} = \frac{20}{27} | o segundo, para descobrir a razão
q = \frac{20}{27} \div \frac{10}{9} = \frac{2}{3} | a **razão**: o segundo dividido pelo primeiro
\frac{2}{3} < 1 | os termos encolhem rápido o bastante: a soma existe
S = \frac{\text{primeiro termo}}{1 - q} | fórmula da geométrica sem fim
S = \frac{\frac{10}{9}}{\frac{1}{3}} = \frac{10}{9} \cdot 3 = \frac{10}{3} | $1 - \frac{2}{3} = \frac{1}{3}$, e dividir por um terço é multiplicar por 3
```

Confira somando os primeiros: $1,111 + 0,741 + 0,494 + 0,329 = 2,675$. Com 10 termos, já dá $3,276$. Está indo para $\frac{10}{3} \approx 3,333$, sem passar.

## Fácil

**1.** Para onde vai a sequência $a_n = \dfrac{6n + 1}{2n - 3}$?

> [!resposta] Ver a resolução
>
> Com $n$ enorme, o $+1$ e o $-3$ quase não fazem diferença. Para mostrar isso, divida em cima e embaixo por $n$:
>
> $$
> \frac{6n + 1}{2n - 3} = \frac{6 + \frac{1}{n}}{2 - \frac{3}{n}}
> $$
>
> As frações pequenas vão a zero:
>
> $$
> \frac{6 + 0}{2 - 0} = 3
> $$
>
> A sequência vai para **3**.
>
> Confira com $n = 100$: $\frac{601}{197} \approx 3,05$. Com $n = 1000$: $\frac{6001}{1997} \approx 3,005$.

**2.** Quanto vale $1 + \dfrac{1}{5} + \dfrac{1}{25} + \cdots$?

> [!resposta] Ver a resolução
>
> Cada termo é o anterior multiplicado por $\frac{1}{5}$: é uma geométrica. O primeiro termo é 1 e a razão é $\frac{1}{5}$, menor que 1. A soma existe:
>
> $$
> \frac{1}{1 - \frac{1}{5}} = \frac{1}{\frac{4}{5}}
> $$
>
> Dividir por $\frac{4}{5}$ é multiplicar por $\frac{5}{4}$:
>
> $$
> = \frac{5}{4} = 1,25
> $$
>
> Confira somando: $1 + 0,2 + 0,04 + 0,008 = 1,248$. Já está quase lá.

**3.** $\displaystyle\sum \frac{n}{3n + 1}$ converge?

> [!resposta] Ver a resolução
>
> A primeira pergunta é sempre: os termos vão a zero? Divida em cima e embaixo por $n$:
>
> $$
> \frac{n}{3n + 1} = \frac{1}{3 + \frac{1}{n}} \to \frac{1}{3}
> $$
>
> Não vão a zero. Vão a $\frac{1}{3}$.
>
> Isso quer dizer que, longe no caminho, cada parcela soma quase $0,33$. A cada 3 parcelas, o total cresce perto de 1, e isso nunca para.
>
> A série **diverge**.

**4.** $\displaystyle\sum \frac{1}{n^3}$ converge? E $\displaystyle\sum \frac{1}{\sqrt{n}}$?

> [!resposta] Ver a resolução
>
> São séries $p$, do tipo $\sum \frac{1}{n^p}$. Há uma regra pronta: converge quando $p > 1$ e diverge quando $p \le 1$.
>
> **A primeira:** $\frac{1}{n^3}$ tem $p = 3$. Como $3 > 1$, **converge**.
>
> **A segunda:** escreva a raiz como potência:
>
> $$
> \frac{1}{\sqrt{n}} = \frac{1}{n^{1/2}}
> $$
>
> $p = \frac{1}{2}$, que é menor que 1. **Diverge**.
>
> Nas duas os termos vão a zero. A diferença é a pressa: em $n = 100$, um termo vale $0,000001$ e o outro ainda vale $0,1$.

**5.** As somas parciais de uma série são $S_n = 5 - \dfrac{1}{n}$. Quanto vale a série?

> [!resposta] Ver a resolução
>
> $S_n$ é quanto já se somou depois de $n$ parcelas. O valor da série é para onde esse total vai:
>
> $$
> \lim_{n \to \infty}\left(5 - \frac{1}{n}\right) = 5 - 0 = 5
> $$
>
> A série vale **5**.
>
> Confira com os primeiros totais: $S_1 = 4$, $S_2 = 4,5$, $S_{10} = 4,9$, $S_{100} = 4,99$. Cada vez mais perto de 5.
>
> Cuidado: o 5 é o limite dos **totais**. As parcelas vão a zero: a segunda é $4,5 - 4 = 0,5$.

## Médio

**6.** Escreva $0,363636\ldots$ como fração, usando série.

> [!resposta] Ver a resolução
>
> Separe o número em blocos de dois algarismos:
>
> $$
> 0,36 + 0,0036 + 0,000036 + \cdots
> $$
>
> Cada bloco é o anterior dividido por 100. É uma geométrica com primeiro termo $\frac{36}{100}$ e razão $\frac{1}{100}$:
>
> $$
> \frac{\frac{36}{100}}{1 - \frac{1}{100}} = \frac{\frac{36}{100}}{\frac{99}{100}} = \frac{36}{99}
> $$
>
> O 100 cortou. Simplifique dividindo por 9:
>
> $$
> \frac{36}{99} = \frac{4}{11}
> $$
>
> Confira dividindo 4 por 11: dá $0,3636\ldots$

**7.** $\displaystyle\sum_{n=1}^{\infty} \frac{1}{n(n + 2)}$

> [!resposta] Ver a resolução
>
> Parta cada termo em duas frações. Procure $A$ e $B$:
>
> $$
> \frac{1}{n(n + 2)} = \frac{A}{n} + \frac{B}{n + 2}
> $$
>
> $$
> 1 = A(n + 2) + Bn
> $$
>
> Com $n = 0$: $A = \frac{1}{2}$. Com $n = -2$: $B = -\frac{1}{2}$. Então:
>
> $$
> \frac{1}{2}\left(\frac{1}{n} - \frac{1}{n + 2}\right)
> $$
>
> Escreva os primeiros, sem o $\frac{1}{2}$ da frente:
>
> $$
> \left(1 - \tfrac{1}{3}\right) + \left(\tfrac{1}{2} - \tfrac{1}{4}\right) + \left(\tfrac{1}{3} - \tfrac{1}{5}\right) + \cdots
> $$
>
> O $-\frac{1}{3}$ cancela com o $+\frac{1}{3}$ de dois passos à frente, e assim por diante. Só não têm par o $1$ e o $\frac{1}{2}$. No fim sobram dois termos minúsculos, que vão a zero.
>
> $$
> \frac{1}{2}\left(1 + \frac{1}{2}\right) = \frac{1}{2} \cdot \frac{3}{2} = \frac{3}{4}
> $$
>
> Confira com 4 termos: $\frac{1}{3} + \frac{1}{8} + \frac{1}{15} + \frac{1}{24} \approx 0,567$. Está subindo para $0,75$.

**8.** $\displaystyle\sum_{n=0}^{\infty} \frac{2^n + 3^n}{6^n}$

> [!resposta] Ver a resolução
>
> Separe a fração em duas:
>
> $$
> \frac{2^n}{6^n} + \frac{3^n}{6^n} = \left(\frac{2}{6}\right)^n + \left(\frac{3}{6}\right)^n = \left(\frac{1}{3}\right)^n + \left(\frac{1}{2}\right)^n
> $$
>
> São duas geométricas. As duas começam em $n = 0$, então o primeiro termo de cada uma é 1, e as duas razões são menores que 1.
>
> **A primeira:**
>
> $$
> \frac{1}{1 - \frac{1}{3}} = \frac{1}{\frac{2}{3}} = \frac{3}{2}
> $$
>
> **A segunda:**
>
> $$
> \frac{1}{1 - \frac{1}{2}} = 2
> $$
>
> Some:
>
> $$
> \frac{3}{2} + 2 = \frac{7}{2} = 3,5
> $$
>
> Confira com $n = 0, 1, 2$: $2 + 0,833 + 0,361 = 3,194$. Está a caminho.

**9.** Uma bola cai de 2 m e volta a 75% da altura, sempre. Quanto ela percorre ao todo?

> [!resposta] Ver a resolução
>
> Separe a primeira queda do resto, porque ela só desce. Ela vale 2 m.
>
> Depois, a bola sobe a 75% da altura anterior e desce a mesma coisa. Os saltos têm altura:
>
> $$
> 2 \cdot 0,75 = 1,5 \qquad 1,5 \cdot 0,75 = 1,125 \qquad \ldots
> $$
>
> É uma geométrica com primeiro termo $1,5$ e razão $0,75$:
>
> $$
> \frac{1,5}{1 - 0,75} = \frac{1,5}{0,25} = 6
> $$
>
> Cada salto conta **duas vezes**, subida e descida: $2 \cdot 6 = 12$.
>
> $$
> 2 + 12 = 14 \text{ m}
> $$
>
> A bola percorre **14 m** ao todo.
>
> Confira os primeiros trechos: $2 + 3 + 2,25 + 1,69 = 8,94$. Faltam os menores, que somam os outros 5.

**10.** Para onde vai $a_n = \left(1 + \dfrac{2}{n}\right)^n$?

> [!resposta] Ver a resolução
>
> O número $e$ nasce deste limite: $\left(1 + \frac{1}{n}\right)^n \to e$. Aqui há um 2 no lugar do 1. Faça aparecer a forma conhecida, com $m = \frac{n}{2}$. Então $n = 2m$ e $\frac{2}{n} = \frac{1}{m}$:
>
> $$
> \left(1 + \frac{2}{n}\right)^n = \left(1 + \frac{1}{m}\right)^{2m}
> $$
>
> Potência de potência:
>
> $$
> = \left[\left(1 + \frac{1}{m}\right)^m\right]^2
> $$
>
> O colchete vai para $e$. Falta o quadrado:
>
> $$
> e^2 \approx 7,39
> $$
>
> Confira: $n = 10$ dá $1,2^{10} \approx 6,19$, e $n = 1000$ dá $7,374$.

## Difícil

**11.** Mostre que a harmônica $1 + \frac{1}{2} + \frac{1}{3} + \cdots$ diverge, agrupando termos.

> [!resposta] Ver a resolução
>
> Junte os termos em grupos cada vez maiores, e compare cada grupo com $\frac{1}{2}$.
>
> **Grupo de 2:** $\frac{1}{3} + \frac{1}{4}$. Como $\frac{1}{3} > \frac{1}{4}$, trocar os dois por $\frac{1}{4}$ diminui:
>
> $$
> \frac{1}{3} + \frac{1}{4} > \frac{1}{4} + \frac{1}{4} = \frac{1}{2}
> $$
>
> **Grupo de 4:** de $\frac{1}{5}$ a $\frac{1}{8}$. Todos são pelo menos $\frac{1}{8}$:
>
> $$
> \frac{1}{5} + \frac{1}{6} + \frac{1}{7} + \frac{1}{8} > 4 \cdot \frac{1}{8} = \frac{1}{2}
> $$
>
> **Grupo de 8:** de $\frac{1}{9}$ a $\frac{1}{16}$. São 8, cada um pelo menos $\frac{1}{16}$: mais que $\frac{1}{2}$ de novo.
>
> E assim por diante, com 16, 32, 64 termos. Há **infinitos** grupos, e cada um soma mais que $\frac{1}{2}$.
>
> Somar metade infinitas vezes passa de qualquer número. A harmônica **diverge**.
>
> Confira os totais: até $\frac{1}{4}$ dá $2,08$, até $\frac{1}{8}$, $2,72$, e até $\frac{1}{16}$, $3,38$. Cada vez que se dobra o número de termos, sobe mais de $0,5$.

**12.** Quantos termos da harmônica são precisos para passar de 10?

> [!resposta] Ver a resolução
>
> Somar um por um seria longo. A harmônica anda colada no logaritmo: até $n$, a soma é aproximadamente $\ln n + 0,577$.
>
> Queremos que isso passe de 10:
>
> $$
> \ln n + 0,577 = 10
> $$
>
> $$
> \ln n = 9,423
> $$
>
> Para desfazer o logaritmo, use a exponencial:
>
> $$
> n = e^{9,423} \approx 12.370
> $$
>
> São cerca de **12.370 termos**. (A conta exata, no computador, dá 12.367.)
>
> Para passar de 20, seriam $e^{19,423}$, mais de 270 milhões. Ela cresce sem parar, mas com uma preguiça enorme.

**13.** $\displaystyle\sum_{n=1}^{\infty} \ln\frac{n}{n + 1}$ converge?

> [!resposta] Ver a resolução
>
> O logaritmo de uma divisão é uma subtração:
>
> $$
> \ln\frac{n}{n + 1} = \ln n - \ln(n + 1)
> $$
>
> Escreva a soma dos primeiros:
>
> $$
> (\ln 1 - \ln 2) + (\ln 2 - \ln 3) + (\ln 3 - \ln 4) + \cdots
> $$
>
> O $-\ln 2$ cancela com o $+\ln 2$, o $-\ln 3$ com o $+\ln 3$, e assim por diante. Depois de $n$ termos, sobram as pontas, e $\ln 1 = 0$:
>
> $$
> S_n = \ln 1 - \ln(n + 1) = -\ln(n + 1)
> $$
>
> Com $n$ crescendo, $\ln(n + 1)$ vai a infinito, e $S_n$ vai a $-\infty$. **Diverge.**
>
> Repare: os termos vão a zero, porque $\frac{n}{n + 1} \to 1$ e $\ln 1 = 0$. Mesmo assim a soma não para. Termo indo a zero não garante nada.
>
> Confira com 3 termos: $\ln\frac{1}{2} + \ln\frac{2}{3} + \ln\frac{3}{4} = \ln\frac{1}{4} = -\ln 4$.

**14.** Um remédio perde 60% por dia no corpo. Tomando 100 mg todo dia, quanto há logo depois de cada dose, a longo prazo?

> [!resposta] Ver a resolução
>
> Perder 60% é ficar com 40%. Logo depois de uma dose, há os 100 mg novos e mais o que sobrou das antigas.
>
> A dose de ontem: $100 \cdot 0,4 = 40$. A de anteontem passou por duas perdas: $100 \cdot 0,4^2 = 16$. E assim por diante:
>
> $$
> 100 + 40 + 16 + 6,4 + \cdots
> $$
>
> É uma geométrica com primeiro termo 100 e razão $0,4$:
>
> $$
> \frac{100}{1 - 0,4} = \frac{100}{0,6} \approx 166,7 \text{ mg}
> $$
>
> O nível se estabiliza perto de **167 mg**. Não cresce sem fim.
>
> Confira o equilíbrio: de $166,7$ sobram $166,7 \cdot 0,4 = 66,7$ no dia seguinte. Com a dose nova, $66,7 + 100 = 166,7$. Voltou ao mesmo valor.

**15.** $a_1 = 1$ e $a_{n+1} = \sqrt{2 + a_n}$. Para onde vai?

> [!resposta] Ver a resolução
>
> **O candidato.** Se a sequência se acomoda em um número $L$, então $a_n$ e $a_{n+1}$ ficam os dois colados em $L$. Troque os dois na regra:
>
> $$
> L = \sqrt{2 + L}
> $$
>
> Eleve ao quadrado e passe tudo para um lado:
>
> $$
> L^2 - L - 2 = 0 \quad \Rightarrow \quad (L - 2)(L + 1) = 0
> $$
>
> $L = 2$ ou $L = -1$. Raiz quadrada não dá negativo, então só **2** serve.
>
> **Ela se acomoda mesmo?** Se um termo é menor que 2, o seguinte é menor que $\sqrt{2 + 2} = 2$. Começa em 1, então nunca passa de 2.
>
> E ela sobe: para $0 < a < 2$, $2 + a$ é maior que $a^2$, porque $a^2 - a - 2 = (a - 2)(a + 1)$ é negativo. Logo $\sqrt{2 + a} > a$.
>
> Quem sobe sempre e tem um teto precisa se acomodar. Então o limite existe, e é **2**.
>
> Confira: $1 \to 1,732 \to 1,932 \to 1,983 \to 1,996$.

## Muito difícil

**16.** $\displaystyle\sum_{n=1}^{\infty} \frac{2n + 1}{n^2(n + 1)^2}$

> [!resposta] Ver a resolução
>
> O de baixo tem $n^2$ e $(n + 1)^2$. Isso sugere uma diferença de duas frações. Teste:
>
> $$
> \frac{1}{n^2} - \frac{1}{(n + 1)^2} = \frac{(n + 1)^2 - n^2}{n^2(n + 1)^2}
> $$
>
> Abra em cima: $n^2 + 2n + 1 - n^2 = 2n + 1$.
>
> $$
> = \frac{2n + 1}{n^2(n + 1)^2}
> $$
>
> É exatamente o termo da série. Então escreva a soma com as diferenças:
>
> $$
> \left(1 - \tfrac{1}{4}\right) + \left(\tfrac{1}{4} - \tfrac{1}{9}\right) + \left(\tfrac{1}{9} - \tfrac{1}{16}\right) + \cdots
> $$
>
> Cada número cancela com o vizinho. Depois de $n$ termos sobra:
>
> $$
> 1 - \frac{1}{(n + 1)^2} \to 1 - 0 = 1
> $$
>
> A série vale **1**.
>
> Confira com 2 termos: $\frac{3}{4} + \frac{5}{36} = \frac{32}{36} = \frac{8}{9}$, e a fórmula dá $1 - \frac{1}{9} = \frac{8}{9}$.

**17.** Uma formiga anda 1 cm por minuto em um elástico de 1 m. A cada minuto, o elástico estica mais 1 m, por igual. Ela chega à outra ponta?

> [!resposta] Ver a resolução
>
> O segredo é não contar em centímetros, e sim em **fração do elástico** já percorrida. Ao esticar por igual, o pedaço andado estica junto. Se ela estava a um quarto, continua a um quarto.
>
> No minuto 1, o elástico tem 100 cm, e ela anda 1 cm: $\frac{1}{100}$ do total.
>
> No minuto 2, ele tem 200 cm, e ela anda 1 cm: $\frac{1}{200}$. No minuto $n$, $\frac{1}{100n}$.
>
> Some as frações:
>
> $$
> \frac{1}{100}\left(1 + \frac{1}{2} + \frac{1}{3} + \frac{1}{4} + \cdots\right)
> $$
>
> Para chegar, o total tem de alcançar 1, ou seja, o parêntese tem de alcançar 100. Ele é a harmônica, que passa de qualquer número.
>
> Ela **chega**. Quando? A harmônica até $n$ é perto de $\ln n + 0,577$:
>
> $$
> \ln n \approx 99,4 \quad \Rightarrow \quad n \approx e^{99,4}
> $$
>
> É um número com 44 algarismos, em minutos. A idade do universo, em minutos, tem 16.

**18.** Tire da harmônica todos os termos com algarismo 9 no denominador. A soma ainda é infinita?

> [!resposta] Ver a resolução
>
> Conte os que sobram, por tamanho do número, e troque cada um pelo maior valor possível no grupo.
>
> **De 1 a 9:** sem o 9, sobram 8. Cada termo é no máximo $\frac{1}{1} = 1$. O grupo soma no máximo $8$.
>
> **De 10 a 99:** o primeiro algarismo tem 8 opções (1 a 8), e o segundo, 9 (0 a 8). São $8 \cdot 9 = 72$. Cada um é no máximo $\frac{1}{10}$: no máximo $7,2$.
>
> **De 100 a 999:** são $8 \cdot 9 \cdot 9 = 648$, cada um no máximo $\frac{1}{100}$: no máximo $6,48$.
>
> A cada grupo, a quantidade multiplica por 9 e o tamanho divide por 10. Os totais são uma geométrica de razão $\frac{9}{10}$:
>
> $$
> 8 + 7,2 + 6,48 + \cdots = \frac{8}{1 - \frac{9}{10}} = \frac{8}{\frac{1}{10}} = 80
> $$
>
> A soma é menor que 80. **Converge!** Não é mais infinita.
>
> O motivo é que número grande quase sempre tem um 9. Com 100 algarismos, menos de 3 em cada 100 mil escapam.

**19.** Ache $\displaystyle\sum_{n=1}^{\infty} \frac{F_n}{10^n}$, com $F$ de Fibonacci: $1, 1, 2, 3, 5, 8, \ldots$

> [!resposta] Ver a resolução
>
> Chame a soma de $S$. Em Fibonacci, cada número é a soma dos dois anteriores. Use isso dentro da própria soma.
>
> O primeiro termo é $\frac{1}{10}$. Os outros, com $F_n = F_{n-1} + F_{n-2}$, se separam em duas somas.
>
> A que tem $F_{n-1}$ é a própria $S$ com uma casa a mais: $\frac{S}{10}$.
>
> A que tem $F_{n-2}$ é $S$ com duas casas a mais: $\frac{S}{100}$.
>
> $$
> S = \frac{1}{10} + \frac{S}{10} + \frac{S}{100}
> $$
>
> Multiplique tudo por 100, para tirar as frações:
>
> $$
> 100S = 10 + 10S + S
> $$
>
> Junte os $S$:
>
> $$
> 89S = 10 \quad \Rightarrow \quad S = \frac{10}{89} \approx 0,11236
> $$
>
> A soma converge, porque cada número de Fibonacci é no máximo o dobro do anterior, e o de baixo multiplica por 10.
>
> Confira somando: $0,1 + 0,01 + 0,002 + 0,0003 + 0,00005 + 0,000008 = 0,112358$. Os primeiros algarismos são os próprios números de Fibonacci.

**20.** $\displaystyle\lim_{n \to \infty} \sqrt[n]{n!} \cdot \frac{1}{n}$

> [!resposta] Ver a resolução
>
> Há um fatorial e uma raiz. O logaritmo transforma multiplicação em soma e faz a raiz virar divisão. Chame a expressão de $a_n$:
>
> $$
> \ln a_n = \frac{1}{n}\ln(n!) - \ln n
> $$
>
> $\ln(n!)$ é $\ln 1 + \ln 2 + \cdots + \ln n$. E $\ln n$ pode ser escrito como $\frac{1}{n}$ vezes $n$ cópias dele. Junte termo a termo:
>
> $$
> \ln a_n = \frac{1}{n}\sum_{k=1}^{n}(\ln k - \ln n) = \frac{1}{n}\sum_{k=1}^{n}\ln\frac{k}{n}
> $$
>
> É uma soma de Riemann: largura $\frac{1}{n}$, pontos $\frac{k}{n}$ de 0 a 1, altura $\ln x$. Com $n$ sem fim:
>
> $$
> \int_0^1 \ln x\, dx = \big[x\ln x - x\big]_0^1
> $$
>
> Em 1: $0 - 1 = -1$. Perto de 0: $x\ln x \to 0$. A integral vale $-1$.
>
> Isso é o logaritmo. Desfaça:
>
> $$
> a_n \to e^{-1} = \frac{1}{e} \approx 0,368
> $$
>
> Confira com $n = 10$: $\sqrt[10]{3628800} \approx 4,529$, dividido por 10 dá $0,453$. Com $n = 100$, $0,380$. Está descendo para $0,368$.

## Errou algum? Volte aqui

- **1, 10, 15 e 20:** [Limite de uma sequência](/conceitos/limite-de-uma-sequencia)
- **3 e 5:** [O que é uma série infinita](/conceitos/o-que-e-uma-serie)
- **2, 6, 9, 14 e 19:** [Série geométrica](/conceitos/serie-geometrica)
- **7, 13 e 16:** [Séries telescópicas](/conceitos/series-telescopicas)
- **4, 11, 12, 17 e 18:** [Série harmônica e séries p](/conceitos/serie-harmonica-e-series-p)
- **8:** [Propriedades das séries e teste da divergência](/conceitos/propriedades-das-series)
