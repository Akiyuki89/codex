> [!analogia] Os dominós
>
> Esta lista tem muito de dominó. Na **sequência**, cada peça diz qual é a próxima. Na **indução**, você mostra que a primeira cai e que cada uma derruba a seguinte. No **resto**, as peças formam um círculo, e tudo volta a se repetir. Procure sempre a regra de uma peça para a outra.

## Um exercício feito do começo ao fim

A prova por indução tem três passos fixos. Siga-os sempre na mesma ordem: **testar** a primeira peça, **supor** que uma cai e **mostrar** que ela derruba a próxima.

Prove que $1 + 2 + 4 + \cdots + 2^n = 2^{n + 1} - 1$.

```conta
Uma peça derruba a outra
n = 0: \; 1 = 2^{1} - 1 | **testar**: a soma só com o primeiro termo é 1, e a fórmula dá $2 - 1 = 1$
S_n = 2^{n + 1} - 1 | **supor** que a fórmula vale para um certo $n$; $S_n$ é a soma até $2^n$
S_{n + 1} = S_n + 2^{n + 1} | a próxima soma é a anterior com **mais um** termo
S_{n + 1} = 2^{n + 1} - 1 + 2^{n + 1} | troque $S_n$ pela fórmula que foi suposta
S_{n + 1} = 2 \cdot 2^{n + 1} - 1 | há dois $2^{n + 1}$ iguais: some-os
S_{n + 1} = 2^{n + 2} - 1 | $2 \cdot 2^{n + 1} = 2^{n + 2}$: é a mesma fórmula, com $n + 1$ no lugar de $n$
```

A primeira peça cai, e cada uma derruba a seguinte. Então todas caem. Confira com $n = 4$: $1 + 2 + 4 + 8 + 16 = 31$, e $2^5 - 1 = 31$.

## Fácil

**1.** Em uma PA, $a_1 = 7$ e a razão é 4. Qual é o 20º termo?

> [!resposta] Ver a resolução
>
> Na PA, cada passo **soma** a razão. Conte os passos, e não os termos: do 1º ao 2º é 1 passo, do 1º ao 3º são 2. Do 1º ao 20º são $20 - 1 = 19$.
>
> Cada passo soma 4:
>
> $$
> 19 \cdot 4 = 76
> $$
>
> Parta do primeiro termo:
>
> $$
> a_{20} = 7 + 76 = 83
> $$
>
> Confira o jeito de contar em um termo pequeno: $7, 11, 15$. O 3º é $7 + 2 \cdot 4 = 15$.

**2.** Em uma PG, $a_1 = 5$ e a razão é 2. Qual é o 8º termo?

> [!resposta] Ver a resolução
>
> Na PG, cada passo **multiplica** pela razão. Do 1º ao 8º são $8 - 1 = 7$ passos. Então multiplique por 2 sete vezes:
>
> $$
> a_8 = 5 \cdot 2^7
> $$
>
> $2^7 = 128$:
>
> $$
> 5 \cdot 128 = 640
> $$
>
> Confira escrevendo tudo: $5, 10, 20, 40, 80, 160, 320, 640$. O oitavo é 640.

**3.** Calcule $\displaystyle\sum_{k=1}^{4} (2k + 1)$.

> [!resposta] Ver a resolução
>
> O símbolo $\sum$ manda somar. O $k$ começa no número de baixo, 1, e vai de um em um até o de cima, 4. Calcule $2k + 1$ em cada um:
>
> $k = 1$: $2 \cdot 1 + 1 = 3$
>
> $k = 2$: $2 \cdot 2 + 1 = 5$
>
> $k = 3$: $2 \cdot 3 + 1 = 7$
>
> $k = 4$: $2 \cdot 4 + 1 = 9$
>
> Some:
>
> $$
> 3 + 5 + 7 + 9 = 24
> $$
>
> Confira separando a soma: $2 \cdot (1 + 2 + 3 + 4) + 4 \cdot 1 = 20 + 4 = 24$.

**4.** Calcule $(3 + 2i) + (1 - 5i)$ e $(3 + 2i)(1 - 5i)$.

> [!resposta] Ver a resolução
>
> **Soma.** Junte os números sem $i$ e, separado, os com $i$:
>
> $$
> (3 + 1) + (2i - 5i) = 4 - 3i
> $$
>
> **Produto.** Cada parte de um multiplica cada parte do outro:
>
> $$
> 3 \cdot 1 + 3 \cdot (-5i) + 2i \cdot 1 + 2i \cdot (-5i)
> $$
>
> $$
> = 3 - 15i + 2i - 10i^2
> $$
>
> Por definição, $i^2 = -1$. Então $-10i^2 = -10 \cdot (-1) = +10$:
>
> $$
> = 3 + 10 - 13i = 13 - 13i
> $$
>
> Confira pelos tamanhos, que também se multiplicam: $\sqrt{13} \cdot \sqrt{26} = 13\sqrt{2}$, que é o tamanho de $13 - 13i$.

**5.** Ache o MDC e o MMC de 24 e 36.

> [!resposta] Ver a resolução
>
> Quebre cada número em fatores primos, dividindo por 2 enquanto der e depois por 3:
>
> $$
> 24 = 2 \cdot 2 \cdot 2 \cdot 3 = 2^3 \cdot 3
> $$
>
> $$
> 36 = 2 \cdot 2 \cdot 3 \cdot 3 = 2^2 \cdot 3^2
> $$
>
> **MDC**, o maior que divide os dois: pegue o que eles têm em **comum**, com o menor expoente.
>
> $$
> 2^2 \cdot 3 = 12
> $$
>
> **MMC**, o menor múltiplo dos dois: pegue todos os primos, com o **maior** expoente.
>
> $$
> 2^3 \cdot 3^2 = 8 \cdot 9 = 72
> $$
>
> Confira: MDC vezes MMC é igual ao produto dos dois. $12 \cdot 72 = 864$ e $24 \cdot 36 = 864$.

## Médio

**6.** Em uma PA, $a_3 = 11$ e $a_8 = 31$. Ache a razão e o primeiro termo.

> [!resposta] Ver a resolução
>
> Do 3º ao 8º termo são $8 - 3 = 5$ passos. Nesse trecho o valor subiu:
>
> $$
> 31 - 11 = 20
> $$
>
> Cinco passos iguais somaram 20, então cada um soma:
>
> $$
> r = \frac{20}{5} = 4
> $$
>
> Para o primeiro termo, volte do 3º ao 1º. São 2 passos para trás, e cada um **tira** 4:
>
> $$
> a_1 = 11 - 2 \cdot 4 = 3
> $$
>
> Razão **4** e primeiro termo **3**.
>
> Confira escrevendo: $3, 7, 11, 15, 19, 23, 27, 31$. O 3º é 11 e o 8º é 31.

**7.** Quanto é $1 + \dfrac{1}{3} + \dfrac{1}{9} + \dfrac{1}{27} + \cdots$, sem parar?

> [!resposta] Ver a resolução
>
> Cada número é o anterior multiplicado por $\frac{1}{3}$. É uma PG infinita. Chame a soma toda de $S$:
>
> $$
> S = 1 + \frac{1}{3} + \frac{1}{9} + \frac{1}{27} + \cdots
> $$
>
> Multiplique tudo por $\frac{1}{3}$. Cada termo vira o seguinte:
>
> $$
> \frac{1}{3}S = \frac{1}{3} + \frac{1}{9} + \frac{1}{27} + \cdots
> $$
>
> Subtraia a segunda da primeira. Tudo se cancela, menos o 1:
>
> $$
> S - \frac{1}{3}S = 1 \quad \Rightarrow \quad \frac{2}{3}S = 1
> $$
>
> $$
> S = 1 \div \frac{2}{3} = \frac{3}{2}
> $$
>
> É a fórmula $\frac{a_1}{1 - q}$. Ela só vale porque os termos encolhem até sumir.
>
> Confira somando os quatro primeiros: $1 + 0,333 + 0,111 + 0,037 = 1,481$. Já está perto de $1,5$.

**8.** Que dia da semana será daqui a 100 dias, se hoje é terça?

> [!resposta] Ver a resolução
>
> A semana se repete de 7 em 7 dias. Depois de um número inteiro de semanas, é terça de novo. Então só importa o que **sobra** na divisão por 7.
>
> $$
> 100 = 14 \cdot 7 + 2
> $$
>
> Porque $14 \cdot 7 = 98$ e faltam 2 para 100.
>
> São 14 semanas inteiras, que param na terça, e mais 2 dias: quarta, quinta.
>
> Resposta: **quinta-feira**.

**9.** Prove ou derrube: “se $n$ é ímpar, $n^2 + n$ é par”.

> [!resposta] Ver a resolução
>
> Antes de provar, teste alguns: $n = 1$ dá $2$, $n = 3$ dá $12$, $n = 5$ dá $30$. Todos pares. Parece verdade, mas exemplo não prova. É preciso um motivo que valha para todos.
>
> Ponha $n$ em evidência:
>
> $$
> n^2 + n = n(n + 1)
> $$
>
> São dois números **seguidos** multiplicados. De dois seguidos, um é sempre par. E quem multiplica por um par dá par.
>
> Aqui, como $n$ é ímpar, o par é o $n + 1$.
>
> **Verdade**, e está provado.
>
> O argumento vale até para $n$ par, porque aí o par é o próprio $n$. Exemplo: $4 \cdot 5 = 20$.

**10.** Resolva $x^2 - 4x + 13 = 0$.

> [!resposta] Ver a resolução
>
> Use Bhaskara, com $a = 1$, $b = -4$ e $c = 13$:
>
> $$
> \Delta = (-4)^2 - 4 \cdot 1 \cdot 13 = 16 - 52 = -36
> $$
>
> Nenhum número real tem quadrado negativo, então nos reais não há solução. Nos complexos há, porque $i^2 = -1$:
>
> $$
> \sqrt{-36} = \sqrt{36} \cdot \sqrt{-1} = 6i
> $$
>
> Continue a fórmula:
>
> $$
> x = \frac{4 \pm 6i}{2} = 2 \pm 3i
> $$
>
> Confira com $2 + 3i$. O quadrado é $4 + 12i + 9i^2 = -5 + 12i$. Então:
>
> $$
> (-5 + 12i) - 4(2 + 3i) + 13
> $$
>
> $$
> = -5 + 12i - 8 - 12i + 13 = 0
> $$

## Difícil

**11.** Prove por indução que $1 + 3 + 5 + \cdots + (2n - 1) = n^2$.

> [!resposta] Ver a resolução
>
> **Testar a primeira peça.** Com $n = 1$, a soma só tem o 1, e a fórmula dá $1^2 = 1$. Certo.
>
> **Supor.** Imagine que a fórmula vale para um certo $n$:
>
> $$
> 1 + 3 + \cdots + (2n - 1) = n^2
> $$
>
> **Mostrar que derruba a próxima.** O ímpar depois de $2n - 1$ é $2n + 1$. Some-o dos dois lados:
>
> $$
> 1 + 3 + \cdots + (2n - 1) + (2n + 1) = n^2 + (2n + 1)
> $$
>
> Olhe o lado direito: $n^2 + 2n + 1$ é um quadrado da soma.
>
> $$
> n^2 + 2n + 1 = (n + 1)^2
> $$
>
> É a mesma fórmula, com $n + 1$ no lugar de $n$. A primeira cai, e cada uma derruba a seguinte: vale para **todos**.
>
> Confira com $n = 5$: $1 + 3 + 5 + 7 + 9 = 25 = 5^2$.

**12.** Qual é o último algarismo de $7^{2026}$?

> [!resposta] Ver a resolução
>
> O último algarismo de uma multiplicação só depende do último algarismo dos números. Então acompanhe só o final:
>
> $7^1 = 7$, termina em 7.
>
> $7^2 = 49$, termina em 9.
>
> $7^3$: $9 \cdot 7 = 63$, termina em 3.
>
> $7^4$: $3 \cdot 7 = 21$, termina em 1.
>
> $7^5$: $1 \cdot 7 = 7$, e recomeça.
>
> O ciclo é $7, 9, 3, 1$, de 4 em 4. Veja quanto sobra de 2026:
>
> $$
> 2026 = 506 \cdot 4 + 2
> $$
>
> Sobram 2, então é o segundo do ciclo: **9**.
>
> Confira com um menor do mesmo tipo: $6 = 4 + 2$, e $7^6 = 117649$ termina mesmo em 9.

**13.** Prove que não existe o maior número primo.

> [!resposta] Ver a resolução
>
> Prove por **contradição**: suponha o contrário e veja que dá errado.
>
> Suponha que exista um maior primo, $p$. Então a lista completa dos primos tem fim: $2, 3, 5, 7, \ldots, p$.
>
> Multiplique **todos** eles e some 1. Chame o resultado de $N$:
>
> $$
> N = 2 \cdot 3 \cdot 5 \cdot 7 \cdots p + 1
> $$
>
> Divida $N$ por qualquer primo da lista. O produto é múltiplo dele, então sobra sempre o 1. Nenhum primo da lista divide $N$.
>
> Mas todo inteiro maior que 1 é divisível por algum primo. Então existe um primo que divide $N$ e **não está** na lista.
>
> A lista era para ser completa, e não é. Contradição. Logo, não existe o maior primo.
>
> Veja com uma lista pequena, 2, 3 e 5: $N = 2 \cdot 3 \cdot 5 + 1 = 31$, que é primo e não estava nela.

**14.** Multiplicar por $i$ gira um ponto em quantos graus? Calcule $(1 + i)^8$ usando giros.

> [!resposta] Ver a resolução
>
> **O giro.** Pegue o número 1, que fica no ponto $(1, 0)$. Multiplicado por $i$, vira $i$, no ponto $(0, 1)$. Ele saiu da direita e foi para cima: girou **$90°$**.
>
> Em geral, ao multiplicar complexos, os **tamanhos se multiplicam** e os **ângulos se somam**.
>
> **$1 + i$ no desenho.** Está no ponto $(1, 1)$. O tamanho, por Pitágoras, e o ângulo:
>
> $$
> \sqrt{1^2 + 1^2} = \sqrt{2} \qquad \text{ângulo } 45°
> $$
>
> **Na potência 8.** O tamanho é multiplicado 8 vezes, e o ângulo, somado 8 vezes:
>
> $$
> (\sqrt{2})^8 = 2^4 = 16
> $$
>
> $$
> 8 \cdot 45° = 360°
> $$
>
> Uma volta inteira termina na direita, sobre o eixo. O resultado é **16**.
>
> Confira multiplicando: $(1 + i)^2 = 1 + 2i - 1 = 2i$. Depois $(2i)^2 = -4$. Depois $(-4)^2 = 16$.

**15.** Um cofre pede um número entre 1 e 100 que deixa resto 2 na divisão por 3, resto 3 na divisão por 5 e resto 2 na divisão por 7. Quais servem?

> [!resposta] Ver a resolução
>
> Comece pelas duas regras com o mesmo resto: resto 2 por 3 **e** resto 2 por 7. Tirando 2 do número, ele fica divisível por 3 e por 7. Então fica divisível por 21:
>
> $$
> n = 21k + 2
> $$
>
> Entre 1 e 100: $2, 23, 44, 65, 86$.
>
> Agora a regra que falta: resto 3 por 5. Teste cada um.
>
> $2$: resto 2. $44 = 8 \cdot 5 + 4$: resto 4. $65 = 13 \cdot 5$: resto 0. $86 = 17 \cdot 5 + 1$: resto 1.
>
> $23 = 4 \cdot 5 + 3$: resto **3**. É ele.
>
> Só o **23** serve. O padrão se repete a cada $3 \cdot 5 \cdot 7 = 105$, então o próximo é $128$, que passa de 100.
>
> Confira: $23 = 7 \cdot 3 + 2$, $23 = 4 \cdot 5 + 3$ e $23 = 3 \cdot 7 + 2$.

## Muito difícil

**16.** Calcule $\displaystyle\sum_{k=1}^{100} \frac{1}{k(k + 1)}$.

> [!resposta] Ver a resolução
>
> Somar 100 frações diferentes seria longo. Parta cada uma em duas:
>
> $$
> \frac{1}{k} - \frac{1}{k + 1} = \frac{(k + 1) - k}{k(k + 1)} = \frac{1}{k(k + 1)}
> $$
>
> Leia ao contrário: cada termo da soma é uma subtração. Escreva os primeiros e o último:
>
> $$
> \left(1 - \tfrac{1}{2}\right) + \left(\tfrac{1}{2} - \tfrac{1}{3}\right) + \left(\tfrac{1}{3} - \tfrac{1}{4}\right) + \cdots
> $$
>
> O $-\frac{1}{2}$ cancela com o $+\frac{1}{2}$, o $-\frac{1}{3}$ com o $+\frac{1}{3}$, e assim por diante. O último termo é $\frac{1}{100} - \frac{1}{101}$. Sobram só as pontas:
>
> $$
> 1 - \frac{1}{101} = \frac{100}{101}
> $$
>
> Confira com 3 termos: $\frac{1}{2} + \frac{1}{6} + \frac{1}{12} = \frac{9}{12} = \frac{3}{4}$, e a fórmula dá $1 - \frac{1}{4} = \frac{3}{4}$.

**17.** Prove que $\sqrt{3}$ é irracional.

> [!resposta] Ver a resolução
>
> Prove por contradição. Suponha que $\sqrt{3}$ seja uma fração, já simplificada ao máximo:
>
> $$
> \sqrt{3} = \frac{p}{q}
> $$
>
> Eleve ao quadrado e multiplique por $q^2$:
>
> $$
> 3 = \frac{p^2}{q^2} \quad \Rightarrow \quad p^2 = 3q^2
> $$
>
> Então $p^2$ é múltiplo de 3. Como 3 é primo, o próprio $p$ é múltiplo de 3: se $p$ deixasse resto 1 ou 2, $p^2$ deixaria resto 1.
>
> Escreva $p = 3m$ e troque:
>
> $$
> 9m^2 = 3q^2 \quad \Rightarrow \quad q^2 = 3m^2
> $$
>
> Dividimos os dois lados por 3. Agora $q^2$ é múltiplo de 3, e pelo mesmo motivo $q$ também é.
>
> Se $p$ e $q$ são ambos múltiplos de 3, a fração ainda podia ser simplificada por 3. Mas ela já estava no máximo. Contradição.
>
> Logo, $\sqrt{3}$ não é fração: é **irracional**.

**18.** Ache o resto de $3^{100}$ na divisão por 7.

> [!resposta] Ver a resolução
>
> Só o resto importa. Multiplique por 3 a cada passo e fique só com o resto por 7:
>
> $3^1$: resto 3.
>
> $3^2$: $3 \cdot 3 = 9$, resto 2.
>
> $3^3$: $2 \cdot 3 = 6$, resto 6.
>
> $3^4$: $6 \cdot 3 = 18$, resto 4.
>
> $3^5$: $4 \cdot 3 = 12$, resto 5.
>
> $3^6$: $5 \cdot 3 = 15$, resto 1. Daqui em diante recomeça.
>
> O ciclo tem 6 números: $3, 2, 6, 4, 5, 1$. Veja quanto sobra de 100:
>
> $$
> 100 = 16 \cdot 6 + 4
> $$
>
> É o quarto do ciclo: resto **4**.
>
> Por outro jeito: $3^{100} = (3^6)^{16} \cdot 3^4$. O primeiro pedaço deixa resto 1, e $3^4 = 81 = 11 \cdot 7 + 4$.

**19.** Resolva $z^4 = -16$ nos complexos.

> [!resposta] Ver a resolução
>
> Pense em tamanho e ângulo. Na potência 4, o tamanho é elevado à quarta e o ângulo é multiplicado por 4.
>
> **Tamanho.** O de $-16$ é 16. Então $r^4 = 16$, e $r = 2$, porque $2^4 = 16$.
>
> **Ângulo.** $-16$ está à esquerda, em $180°$. Mas também em $180° + 360°$, e assim por diante. Divida por 4:
>
> $$
> \frac{180°}{4} = 45° \qquad \frac{360°}{4} = 90°
> $$
>
> Os ângulos são $45°$ e os que vêm de $90°$ em $90°$: $45°, 135°, 225°, 315°$.
>
> **O primeiro.** Com tamanho 2 e ângulo $45°$:
>
> $$
> 2(\cos 45° + i\sen 45°) = \sqrt{2} + i\sqrt{2}
> $$
>
> Os outros trocam os sinais. As quatro soluções são $\pm\sqrt{2} \pm i\sqrt{2}$, os cantos de um quadrado.
>
> Confira: $(\sqrt{2} + i\sqrt{2})^2 = 2 + 4i - 2 = 4i$, e $(4i)^2 = -16$.

**20.** Uma loja só vende caixas de 6, 9 e 20 bombons. Qual é o maior número que **não** dá para comprar?

> [!resposta] Ver a resolução
>
> Separe os números pelo resto na divisão por 3, porque 6 e 9 são múltiplos de 3.
>
> **Só com 6 e 9:** saem 6, 9, 12, 15 e todos os múltiplos de 3 dali em diante. Ou seja, todo múltiplo de 3, menos o 3.
>
> **Resto 2:** 20 deixa resto 2. Precisa de uma caixa de 20 e o resto em múltiplos de 3. Saem $20$, e depois $20 + 6 = 26$, $29$, $32$ e assim por diante. O último que falha é o $23$, porque $23 - 20 = 3$.
>
> **Resto 1:** $20 + 20 = 40$ deixa resto 1. Precisa de duas caixas de 20. Saem $40$, e depois $46$, $49$, $52$ e assim por diante. O último que falha é o $43$, porque $43 - 40 = 3$.
>
> Compare os últimos que falham: 3, 23 e 43. O maior é o **43**.
>
> Confira os seguintes: $44 = 20 + 24$, $45 = 36 + 9$ e $46 = 40 + 6$. Com três seguidos garantidos, os demais saem somando 3 a 3.

## Errou algum? Volte aqui

- **1, 2, 6 e 7:** [Progressão aritmética e geométrica](/conceitos/progressao-aritmetica-e-geometrica)
- **3 e 16:** [Somatórios](/conceitos/somatorios)
- **11:** [Indução matemática](/conceitos/inducao-matematica)
- **9, 13 e 17:** [Tipos de demonstração](/conceitos/tipos-de-demonstracao)
- **4, 10, 14 e 19:** [Números complexos](/conceitos/numeros-complexos)
- **8, 12, 15, 18 e 20:** [Aritmética modular](/conceitos/aritmetica-modular)
- **5:** [Números primos e MDC](/conceitos/numeros-primos-e-mdc)
