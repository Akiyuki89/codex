> [!analogia] Trocar notas de dinheiro
>
> Uma nota de 100 e duas de 50 valem o mesmo, com cara diferente. **Identidade** é essa troca: outra cara, mesmo valor, **sempre**. **Equação** é outra pergunta: “em que ângulos isto dá certo?”. Saiba qual das duas você está resolvendo.

## Um exercício feito do começo ao fim

Veja uma equação que mistura seno e cosseno. A saída é usar a relação $\sen^2 x + \cos^2 x = 1$ para ficar com **uma letra só**.

Resolva $2\cos^2 x = 3\sen x$, entre $0°$ e $360°$.

```conta
Resolver $2\cos^2 x = 3\sen x$
2(1 - \sen^2 x) = 3\sen x | troque $\cos^2 x$ por $1 - \sen^2 x$: agora só há seno
2 - 2\sen^2 x - 3\sen x = 0 | abra o parêntese e passe o $3\sen x$ para a esquerda
2u^2 + 3u - 2 = 0 | chame $\sen x$ de $u$ e troque todos os sinais
u = \frac{-3 \pm \sqrt{9 + 16}}{4} = \frac{-3 \pm 5}{4} | Bhaskara, com $\Delta = 3^2 - 4 \cdot 2 \cdot (-2) = 25$
u = \frac{1}{2} \quad \text{ou} \quad u = -2 | as duas contas: $\frac{2}{4}$ e $\frac{-8}{4}$
\sen x = \frac{1}{2} | o $-2$ cai fora: o seno nunca é menor que $-1$
x = 30° \quad \text{ou} \quad x = 150° | o seno é positivo no 1º e no 2º quadrantes: $180° - 30° = 150°$
```

Confira com $30°$. Esquerda: $2 \cdot \left(\frac{\sqrt{3}}{2}\right)^2 = 2 \cdot \frac{3}{4} = 1,5$. Direita: $3 \cdot \frac{1}{2} = 1,5$. Com $150°$ o cosseno troca de sinal, mas o quadrado apaga isso, e a conta é a mesma.

## Fácil

**1.** $\operatorname{sen} \theta = \dfrac{7}{25}$, com $\theta$ agudo. Quanto vale $\cos \theta$?

> [!resposta] Ver a resolução
>
> Seno e cosseno do mesmo ângulo estão sempre ligados por $\sen^2 \theta + \cos^2 \theta = 1$. Isole o cosseno:
>
> $$
> \cos^2 \theta = 1 - \sen^2 \theta
> $$
>
> Troque pelo número dado. $7^2 = 49$ e $25^2 = 625$:
>
> $$
> \cos^2 \theta = 1 - \frac{49}{625} = \frac{625 - 49}{625} = \frac{576}{625}
> $$
>
> Tire a raiz em cima e embaixo. $\theta$ é agudo, então o cosseno é positivo:
>
> $$
> \cos \theta = \frac{\sqrt{576}}{\sqrt{625}} = \frac{24}{25}
> $$
>
> Confira: $7^2 + 24^2 = 49 + 576 = 625 = 25^2$. É o triângulo retângulo 7, 24 e 25.

**2.** Simplifique $\dfrac{\operatorname{sen} x}{\tg x}$.

> [!resposta] Ver a resolução
>
> Quando travar, troque tudo por seno e cosseno. A tangente é $\frac{\sen x}{\cos x}$:
>
> $$
> \frac{\sen x}{\frac{\sen x}{\cos x}}
> $$
>
> Dividir por uma fração é multiplicar pela invertida:
>
> $$
> \sen x \cdot \frac{\cos x}{\sen x}
> $$
>
> O $\sen x$ está em cima e embaixo, e corta:
>
> $$
> = \cos x
> $$
>
> Vale onde a conta existe, ou seja, com $\sen x \ne 0$ e $\cos x \ne 0$.
>
> Confira com $60°$: $\frac{0,866}{1,732} = 0,5$, que é o cosseno de $60°$.

**3.** $\operatorname{sen}(30° + 60°)$ é igual a $\operatorname{sen} 30° + \operatorname{sen} 60°$?

> [!resposta] Ver a resolução
>
> Faça os dois lados separados.
>
> **O primeiro:** some os ângulos e depois tire o seno.
>
> $$
> \sen(30° + 60°) = \sen 90° = 1
> $$
>
> **O segundo:** tire os senos e depois some.
>
> $$
> \sen 30° + \sen 60° \approx 0,5 + 0,87 = 1,37
> $$
>
> Deram números diferentes: **não** são iguais. O seno nem pode passar de 1.
>
> A conta certa é a do seno da soma, com quatro pedaços: $\sen 30°\cos 60° + \cos 30°\sen 60° = \frac{1}{4} + \frac{3}{4} = 1$.

**4.** Resolva $\operatorname{sen} x = \dfrac{1}{2}$ entre $0°$ e $360°$.

> [!resposta] Ver a resolução
>
> Comece pelo ângulo conhecido: $\sen 30° = \frac{1}{2}$. Já temos $x = 30°$.
>
> Agora procure outros. O seno é a **altura** no círculo. Outro ponto tem a mesma altura: o espelho do lado esquerdo, no 2º quadrante.
>
> $$
> 180° - 30° = 150°
> $$
>
> No 3º e no 4º quadrantes a altura é negativa, então não há mais nenhum.
>
> Resposta: **$x = 30°$ ou $x = 150°$**.

**5.** Quanto é $\operatorname{sen} 22,5° \cdot \cos 22,5°$?

> [!resposta] Ver a resolução
>
> A fórmula do seno do dobro tem esse produto dentro:
>
> $$
> \sen 2x = 2\sen x \cos x
> $$
>
> Divida os dois lados por 2, para o produto ficar sozinho:
>
> $$
> \sen x \cos x = \frac{\sen 2x}{2}
> $$
>
> Com $x = 22,5°$, o dobro é $45°$:
>
> $$
> \frac{\sen 45°}{2} = \frac{\frac{\sqrt{2}}{2}}{2} = \frac{\sqrt{2}}{4} \approx 0,354
> $$
>
> Confira com a calculadora: $0,3827 \cdot 0,9239 \approx 0,354$.

## Médio

**6.** Prove que $\dfrac{1}{\cos^2 x} - 1 = \tg^2 x$.

> [!resposta] Ver a resolução
>
> Comece por um lado e chegue ao outro. O lado esquerdo tem mais coisa para arrumar. Escreva o 1 com o mesmo denominador, $1 = \frac{\cos^2 x}{\cos^2 x}$:
>
> $$
> \frac{1}{\cos^2 x} - \frac{\cos^2 x}{\cos^2 x} = \frac{1 - \cos^2 x}{\cos^2 x}
> $$
>
> A relação fundamental, $\sen^2 x + \cos^2 x = 1$, diz que $1 - \cos^2 x = \sen^2 x$:
>
> $$
> = \frac{\sen^2 x}{\cos^2 x}
> $$
>
> Seno dividido por cosseno é a tangente. Os dois estão ao quadrado, então a tangente também fica:
>
> $$
> = \tg^2 x
> $$
>
> Chegamos ao lado direito. Está provado.
>
> Confira com $45°$: $\frac{1}{1/2} - 1 = 1$, e $\tg^2 45° = 1$.

**7.** Calcule o valor exato de $\operatorname{sen} 105°$.

> [!resposta] Ver a resolução
>
> $105°$ não está na tabela, mas é a soma de dois que estão: $60° + 45°$. Use o seno da soma:
>
> $$
> \sen(a + b) = \sen a\cos b + \cos a\sen b
> $$
>
> $$
> \sen 105° = \sen 60°\cos 45° + \cos 60°\sen 45°
> $$
>
> Troque pelos valores da tabela:
>
> $$
> \frac{\sqrt{3}}{2} \cdot \frac{\sqrt{2}}{2} + \frac{1}{2} \cdot \frac{\sqrt{2}}{2}
> $$
>
> Multiplique em cima e embaixo, com $\sqrt{3} \cdot \sqrt{2} = \sqrt{6}$:
>
> $$
> \frac{\sqrt{6}}{4} + \frac{\sqrt{2}}{4} = \frac{\sqrt{6} + \sqrt{2}}{4}
> $$
>
> Confira com decimais: $\frac{2,449 + 1,414}{4} \approx 0,966$. É perto de 1, como deve ser para um ângulo perto de $90°$.

**8.** Se $\operatorname{sen} x = \dfrac{1}{3}$, quanto vale $\cos 2x$?

> [!resposta] Ver a resolução
>
> O cosseno do dobro tem três formas. Como só conhecemos o seno, escolha a que só tem seno:
>
> $$
> \cos 2x = 1 - 2\sen^2 x
> $$
>
> Troque $\sen x$ por $\frac{1}{3}$. O quadrado vem primeiro: $\left(\frac{1}{3}\right)^2 = \frac{1}{9}$.
>
> $$
> \cos 2x = 1 - 2 \cdot \frac{1}{9} = 1 - \frac{2}{9}
> $$
>
> $$
> = \frac{9}{9} - \frac{2}{9} = \frac{7}{9}
> $$
>
> Confira por outra forma, $\cos^2 x - \sen^2 x$. Aqui $\cos^2 x = 1 - \frac{1}{9} = \frac{8}{9}$, e $\frac{8}{9} - \frac{1}{9} = \frac{7}{9}$.

**9.** Resolva $2\cos x + 1 = 0$ entre $0°$ e $360°$.

> [!resposta] Ver a resolução
>
> Deixe o cosseno sozinho. Tire 1 dos dois lados e divida por 2:
>
> $$
> 2\cos x = -1 \quad \Rightarrow \quad \cos x = -\frac{1}{2}
> $$
>
> **Referência:** esqueça o sinal por um momento. Que ângulo agudo tem cosseno $\frac{1}{2}$? É $60°$.
>
> **Quadrantes:** o cosseno é negativo do lado esquerdo do círculo, no 2º e no 3º. Saia de $180°$ e ande $60°$ para cada lado:
>
> $$
> 180° - 60° = 120°
> $$
>
> $$
> 180° + 60° = 240°
> $$
>
> Resposta: **$120°$ e $240°$**.
>
> Confira: $2 \cdot \left(-\frac{1}{2}\right) + 1 = 0$.

**10.** Resolva $\cos x > \dfrac{1}{2}$ entre $0°$ e $360°$.

> [!resposta] Ver a resolução
>
> Primeiro ache onde é **igual**: $\cos x = \frac{1}{2}$ em $x = 60°$ e em $x = 360° - 60° = 300°$.
>
> Esses dois ângulos dividem o círculo em dois arcos. Teste um ponto de cada.
>
> No arco da esquerda, $x = 180°$: $\cos 180° = -1$, que não é maior que $\frac{1}{2}$. Não serve.
>
> No arco da direita, $x = 0°$: $\cos 0° = 1$, que é maior. **Serve.**
>
> O arco da direita passa pelo $0°$, então na lista de $0°$ a $360°$ ele aparece partido em dois pedaços:
>
> $$
> 0° \le x < 60° \quad \text{ou} \quad 300° < x \le 360°
> $$
>
> Os ângulos $60°$ e $300°$ ficam de fora, porque neles é igual, e não maior.

## Difícil

**11.** Resolva $2\operatorname{sen}^2 x - \operatorname{sen} x - 1 = 0$ entre $0°$ e $360°$.

> [!resposta] Ver a resolução
>
> O seno aparece ao quadrado e sozinho. Chame $\sen x$ de $u$, e vira uma equação do 2º grau:
>
> $$
> 2u^2 - u - 1 = 0
> $$
>
> $\Delta = (-1)^2 - 4 \cdot 2 \cdot (-1) = 1 + 8 = 9$, com raiz 3:
>
> $$
> u = \frac{1 \pm 3}{4}
> $$
>
> As duas contas: $u = \frac{4}{4} = 1$ e $u = \frac{-2}{4} = -\frac{1}{2}$.
>
> Volte para o $x$.
>
> **$\sen x = 1$:** só no ponto mais alto do círculo, $x = 90°$.
>
> **$\sen x = -\frac{1}{2}$:** referência $30°$, abaixo do eixo, no 3º e no 4º quadrantes.
>
> $$
> 180° + 30° = 210° \qquad 360° - 30° = 330°
> $$
>
> Três soluções: **$90°$, $210°$ e $330°$**.
>
> Confira o 210: $2 \cdot \frac{1}{4} - \left(-\frac{1}{2}\right) - 1 = \frac{1}{2} + \frac{1}{2} - 1 = 0$.

**12.** Resolva $\operatorname{sen} 2x = \cos x$ entre $0°$ e $360°$.

> [!resposta] Ver a resolução
>
> Os ângulos são diferentes, $2x$ e $x$. Abra o dobro para ficar só com $x$:
>
> $$
> 2\sen x\cos x = \cos x
> $$
>
> Dá vontade de dividir por $\cos x$. **Não faça isso:** ele pode ser zero, e as soluções com zero sumiriam. Passe tudo para um lado:
>
> $$
> 2\sen x\cos x - \cos x = 0
> $$
>
> O $\cos x$ está nos dois termos. Ponha em evidência:
>
> $$
> \cos x\,(2\sen x - 1) = 0
> $$
>
> Um dos dois pedaços é zero.
>
> **$\cos x = 0$:** em cima e embaixo do círculo, $90°$ e $270°$.
>
> **$2\sen x - 1 = 0$:** $\sen x = \frac{1}{2}$, em $30°$ e $150°$.
>
> São quatro: **$30°$, $90°$, $150°$ e $270°$**. Quem dividiu perdeu $90°$ e $270°$.
>
> Confira o $90°$: $\sen 180° = 0$ e $\cos 90° = 0$. Iguais.

**13.** Prove que $\dfrac{1 - \cos 2x}{\operatorname{sen} 2x} = \tg x$.

> [!resposta] Ver a resolução
>
> Comece pelo lado esquerdo e deixe tudo com o ângulo $x$.
>
> **Em cima.** Use a forma do cosseno do dobro que cancela o 1: $\cos 2x = 1 - 2\sen^2 x$.
>
> $$
> 1 - \cos 2x = 1 - (1 - 2\sen^2 x) = 2\sen^2 x
> $$
>
> **Embaixo.** O seno do dobro:
>
> $$
> \sen 2x = 2\sen x\cos x
> $$
>
> Monte a fração. Há $2\sen x$ em cima e embaixo, então corta:
>
> $$
> \frac{2\sen x \cdot \sen x}{2\sen x \cdot \cos x} = \frac{\sen x}{\cos x} = \tg x
> $$
>
> Está provado, para todo $x$ em que $\sen 2x \ne 0$.
>
> Confira com $45°$: $\frac{1 - \cos 90°}{\sen 90°} = \frac{1}{1} = 1$, e $\tg 45° = 1$.

**14.** Calcule sem calculadora: $\cos 75° + \cos 15°$.

> [!resposta] Ver a resolução
>
> Há uma fórmula que troca a soma de cossenos por um produto:
>
> $$
> \cos a + \cos b = 2\cos\frac{a + b}{2}\cos\frac{a - b}{2}
> $$
>
> Ache a metade da soma e a metade da diferença:
>
> $$
> \frac{75° + 15°}{2} = 45° \qquad \frac{75° - 15°}{2} = 30°
> $$
>
> Os dois estão na tabela:
>
> $$
> 2\cos 45°\cos 30° = 2 \cdot \frac{\sqrt{2}}{2} \cdot \frac{\sqrt{3}}{2}
> $$
>
> O 2 corta com um dos de baixo:
>
> $$
> = \frac{\sqrt{2} \cdot \sqrt{3}}{2} = \frac{\sqrt{6}}{2} \approx 1,22
> $$
>
> Confira com a calculadora: $0,259 + 0,966 = 1,225$.

**15.** $\operatorname{sen} x + \cos x = 1,2$. Quanto vale $\operatorname{sen} 2x$?

> [!resposta] Ver a resolução
>
> O que se pede é $\sen 2x = 2\sen x\cos x$. Esse produto aparece quando se eleva a soma ao quadrado. Faça isso nos dois lados:
>
> $$
> (\sen x + \cos x)^2 = 1,2^2
> $$
>
> Abra o quadrado da soma:
>
> $$
> \sen^2 x + 2\sen x\cos x + \cos^2 x = 1,44
> $$
>
> O primeiro e o último somam 1, pela relação fundamental. O do meio é $\sen 2x$:
>
> $$
> 1 + \sen 2x = 1,44
> $$
>
> $$
> \sen 2x = 0,44
> $$
>
> Não foi preciso achar o ângulo.
>
> Confira achando-o na calculadora: um deles é $x \approx 13,05°$, com $\sen x + \cos x \approx 0,226 + 0,974 = 1,2$.

## Muito difícil

**16.** Prove que $\operatorname{sen} 3x = 3\operatorname{sen} x - 4\operatorname{sen}^3 x$.

> [!resposta] Ver a resolução
>
> Escreva $3x$ como $2x + x$ e use o seno da soma:
>
> $$
> \sen 3x = \sen 2x\cos x + \cos 2x\sen x
> $$
>
> Abra os dobros. $\sen 2x = 2\sen x\cos x$, e escolha $\cos 2x = 1 - 2\sen^2 x$, porque a resposta só tem seno.
>
> $$
> 2\sen x\cos^2 x + (1 - 2\sen^2 x)\sen x
> $$
>
> Ainda há um $\cos^2 x$. Troque por $1 - \sen^2 x$. Para escrever menos, chame $\sen x$ de $s$:
>
> $$
> 2s(1 - s^2) + (1 - 2s^2)s
> $$
>
> Abra os parênteses:
>
> $$
> 2s - 2s^3 + s - 2s^3
> $$
>
> Junte os parecidos: $2s + s = 3s$ e $-2s^3 - 2s^3 = -4s^3$.
>
> $$
> \sen 3x = 3\sen x - 4\sen^3 x
> $$
>
> Confira com $30°$: $\sen 90° = 1$, e $3 \cdot \frac{1}{2} - 4 \cdot \frac{1}{8} = 1,5 - 0,5 = 1$.

**17.** Calcule $\cos 20° \cdot \cos 40° \cdot \cos 80°$ sem calculadora.

> [!resposta] Ver a resolução
>
> Cada ângulo é o dobro do anterior: 20, 40, 80. Isso chama o seno do dobro, na forma $\sen a\cos a = \frac{\sen 2a}{2}$.
>
> Falta um seno. Chame o produto de $P$ e multiplique por $\sen 20°$:
>
> $$
> P\sen 20° = \sen 20°\cos 20°\cos 40°\cos 80°
> $$
>
> Junte os dois primeiros, e o ângulo dobra:
>
> $$
> = \frac{\sen 40°}{2}\cos 40°\cos 80°
> $$
>
> Agora $\sen 40°\cos 40°$ vira $\frac{\sen 80°}{2}$:
>
> $$
> = \frac{\sen 80°}{4}\cos 80°
> $$
>
> Mais uma vez:
>
> $$
> = \frac{\sen 160°}{8}
> $$
>
> $160° = 180° - 20°$, e ângulos assim têm a mesma altura: $\sen 160° = \sen 20°$.
>
> $$
> P\sen 20° = \frac{\sen 20°}{8}
> $$
>
> Divida os dois lados por $\sen 20°$, que não é zero: $P = \frac{1}{8}$.
>
> Confira: $0,940 \cdot 0,766 \cdot 0,174 \approx 0,125$.

**18.** Resolva $\operatorname{sen} x + \cos x = 1$ entre $0°$ e $360°$, sem perder nem inventar solução.

> [!resposta] Ver a resolução
>
> Junte as duas ondas em uma. O tamanho é $\sqrt{1^2 + 1^2} = \sqrt{2}$, e o deslocamento é $45°$:
>
> $$
> \sen x + \cos x = \sqrt{2}\sen(x + 45°)
> $$
>
> (Abrindo o seno da soma, $\sqrt{2}\left(\sen x \cdot \frac{\sqrt{2}}{2} + \cos x \cdot \frac{\sqrt{2}}{2}\right)$ volta ao começo.)
>
> A equação fica $\sqrt{2}\sen(x + 45°) = 1$. Divida por $\sqrt{2}$:
>
> $$
> \sen(x + 45°) = \frac{1}{\sqrt{2}} = \frac{\sqrt{2}}{2}
> $$
>
> Como $x$ vai de $0°$ a $360°$, o ângulo $x + 45°$ vai de $45°$ a $405°$. Nesse trecho, esse seno aparece em $45°$, em $135°$ e, depois de uma volta, em $405°$.
>
> Tire $45°$ de cada:
>
> $$
> x = 0°, \quad x = 90°, \quad x = 360°
> $$
>
> Confira: $0 + 1 = 1$, $1 + 0 = 1$ e $0 + 1 = 1$.
>
> Quem eleva ao quadrado acha $\sen 2x = 0$, que também dá $180°$ e $270°$. Nesses dois a soma é $-1$: são **falsas**.

**19.** Em um triângulo, mostre que $\tg A + \tg B + \tg C = \tg A \cdot \tg B \cdot \tg C$ (sem ângulo reto).

> [!resposta] Ver a resolução
>
> Em um triângulo, $A + B + C = 180°$. Então $C = 180° - (A + B)$.
>
> A tangente de $180°$ menos um ângulo é a tangente dele com o sinal trocado:
>
> $$
> \tg C = -\tg(A + B)
> $$
>
> Abra a tangente da soma:
>
> $$
> \tg C = -\frac{\tg A + \tg B}{1 - \tg A\tg B}
> $$
>
> Multiplique os dois lados pelo de baixo, para acabar com a fração:
>
> $$
> \tg C - \tg A\tg B\tg C = -\tg A - \tg B
> $$
>
> Passe o produto para a direita, e $\tg A$ e $\tg B$ para a esquerda:
>
> $$
> \tg A + \tg B + \tg C = \tg A\tg B\tg C
> $$
>
> Está provado. Sem ângulo reto todas as tangentes existem. E o de baixo não é zero: ele só zeraria com $A + B = 90°$, ou seja, $C = 90°$.
>
> Confira no triângulo de três ângulos de $60°$: a soma é $3\sqrt{3}$, e o produto, $(\sqrt{3})^3 = 3\sqrt{3}$.

**20.** Resolva $\operatorname{sen}^4 x + \cos^4 x = \dfrac{1}{2}$.

> [!resposta] Ver a resolução
>
> Quarta potência é o quadrado do quadrado. Parta da relação fundamental e eleve ao quadrado:
>
> $$
> (\sen^2 x + \cos^2 x)^2 = 1^2
> $$
>
> Abra o quadrado da soma:
>
> $$
> \sen^4 x + 2\sen^2 x\cos^2 x + \cos^4 x = 1
> $$
>
> Passe o do meio para a direita:
>
> $$
> \sen^4 x + \cos^4 x = 1 - 2\sen^2 x\cos^2 x
> $$
>
> Como $\sen x\cos x = \frac{\sen 2x}{2}$, o quadrado é $\frac{\sen^2 2x}{4}$. Duas vezes isso dá $\frac{\sen^2 2x}{2}$. A equação fica:
>
> $$
> 1 - \frac{\sen^2 2x}{2} = \frac{1}{2}
> $$
>
> Passe o 1, multiplique por $-2$:
>
> $$
> \sen^2 2x = 1
> $$
>
> Então $\sen 2x$ é $1$ ou $-1$. Isso acontece em $90°$ e em $270°$, e depois a cada meia volta:
>
> $$
> 2x = 90° + 180°k
> $$
>
> Divida por 2: **$x = 45° + 90°k$**, com $k$ inteiro.
>
> Confira em $45°$: $\sen^2$ e $\cos^2$ valem $\frac{1}{2}$, e $\frac{1}{4} + \frac{1}{4} = \frac{1}{2}$.

## Errou algum? Volte aqui

- **1:** [Relação fundamental da trigonometria](/conceitos/relacao-fundamental-da-trigonometria)
- **2, 6, 13 e 16:** [Identidades trigonométricas: o que são e como provar](/conceitos/identidades-trigonometricas)
- **3, 7 e 19:** [Soma e diferença de ângulos](/conceitos/soma-e-diferenca-de-angulos)
- **5, 8, 15, 17 e 20:** [Ângulo duplo e ângulo metade](/conceitos/angulo-duplo-e-angulo-metade)
- **14:** [Transformar soma em produto](/conceitos/transformar-soma-em-produto)
- **4, 9, 11, 12 e 18:** [Equações trigonométricas](/conceitos/equacoes-trigonometricas)
- **10:** [Inequações trigonométricas](/conceitos/inequacoes-trigonometricas)
