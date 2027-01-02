> [!analogia] O molho de chaves
>
> Não existe uma chave que abra todas as integrais. Existe um **molho**, e experiência para olhar a fechadura e saber qual testar primeiro. Nesta lista, antes de calcular, escreva ao lado o nome da chave. Errou a chave? Tente a próxima, sem medo.

## Um exercício feito do começo ao fim

Veja as duas chaves mais usadas em uma integral só. Primeiro uma **substituição**, para arrumar o que está dentro. Depois **partes**, para desmanchar o produto que sobrou.

Calcule $\displaystyle\int x^3 e^{x^2}\, dx$.

```conta
Primeiro, a substituição
u = x^2 \qquad du = 2x\, dx | escolha o que está dentro da exponencial e derive
x^3\, dx = x^2 \cdot x\, dx = u \cdot \frac{du}{2} | reparta o $x^3$: um $x^2$ vira $u$, e $x\,dx$ é metade de $du$
\int x^3e^{x^2}\, dx = \frac{1}{2}\int u\,e^u\, du | troque tudo: não sobrou nenhum $x$
```

```conta
Depois, partes em $\int u\,e^u\,du$
a = u \qquad db = e^u\, du | $a$ é quem fica menor quando se deriva
da = du \qquad b = e^u | derive o primeiro e integre o segundo
\int u\,e^u\, du = u\,e^u - \int e^u\, du | fórmula das partes: $ab - \int b\, da$
= u\,e^u - e^u = e^u(u - 1) | a integral de $e^u$ é ela mesma
\frac{1}{2}e^{x^2}(x^2 - 1) + C | volte com o $\frac{1}{2}$ e troque $u$ por $x^2$
```

Prova real: derive a resposta. Pela regra do produto, $\frac{1}{2}\big[2x\,e^{x^2}(x^2 - 1) + e^{x^2} \cdot 2x\big] = x\,e^{x^2}(x^2 - 1 + 1) = x^3e^{x^2}$. Voltou ao que estava dentro da integral.

## Fácil

**1.** $\displaystyle\int (3x + 1)^4\, dx$

> [!resposta] Ver a resolução
>
> Há uma função dentro da potência. Chame o miolo de $u$:
>
> $$
> u = 3x + 1 \qquad du = 3\, dx
> $$
>
> Na integral só há $dx$, e não $3\,dx$. Isole: $dx = \frac{du}{3}$. Troque tudo:
>
> $$
> \int u^4 \cdot \frac{du}{3} = \frac{1}{3}\int u^4\, du
> $$
>
> Agora é uma potência comum. O expoente sobe 1 e divide:
>
> $$
> \frac{1}{3} \cdot \frac{u^5}{5} = \frac{u^5}{15}
> $$
>
> Volte para $x$:
>
> $$
> \frac{(3x + 1)^5}{15} + C
> $$
>
> Confira derivando: $\frac{5(3x + 1)^4 \cdot 3}{15} = (3x + 1)^4$. Voltou.

**2.** $\displaystyle\int 2x\, e^{x^2}\, dx$

> [!resposta] Ver a resolução
>
> Olhe o expoente, $x^2$. A derivada dele é $2x$, e $2x$ está justamente ali, multiplicando. É o sinal da substituição.
>
> $$
> u = x^2 \qquad du = 2x\, dx
> $$
>
> Troque: $e^{x^2}$ vira $e^u$, e $2x\,dx$ inteiro vira $du$.
>
> $$
> \int e^u\, du = e^u + C
> $$
>
> Volte para $x$:
>
> $$
> e^{x^2} + C
> $$
>
> Confira derivando: pela cadeia, $e^{x^2} \cdot 2x$. É o que estava na integral.
>
> Sem o $2x$ ali fora, essa integral não teria resposta com as funções comuns. Ele é que abre a porta.

**3.** $\displaystyle\int x e^x\, dx$

> [!resposta] Ver a resolução
>
> É um produto de dois tipos diferentes, e um não é a derivada do outro. Use **partes**:
>
> $$
> \int u\, dv = uv - \int v\, du
> $$
>
> Escolha para $u$ quem fica menor ao derivar: o $x$. O resto é $dv$.
>
> $$
> u = x \quad \Rightarrow \quad du = dx
> $$
>
> $$
> dv = e^x\, dx \quad \Rightarrow \quad v = e^x
> $$
>
> Monte a fórmula:
>
> $$
> x \cdot e^x - \int e^x\, dx
> $$
>
> A integral que sobrou é direta:
>
> $$
> xe^x - e^x + C = (x - 1)e^x + C
> $$
>
> Confira derivando: $1 \cdot e^x + (x - 1)e^x = xe^x$. Voltou.

**4.** $\displaystyle\int \frac{1}{x^2 + 9}\, dx$

> [!resposta] Ver a resolução
>
> O de baixo é uma soma de quadrados, $x^2 + 3^2$. Essa forma leva ao arco tangente. Para ver por quê, faça o 9 sair:
>
> $$
> \frac{1}{x^2 + 9} = \frac{1}{9} \cdot \frac{1}{\left(\frac{x}{3}\right)^2 + 1}
> $$
>
> Chame $u = \frac{x}{3}$. Então $du = \frac{dx}{3}$, ou $dx = 3\,du$:
>
> $$
> \frac{1}{9}\int \frac{3\, du}{u^2 + 1} = \frac{1}{3}\int \frac{du}{u^2 + 1}
> $$
>
> A derivada do arco tangente é $\frac{1}{u^2 + 1}$, então:
>
> $$
> \frac{1}{3}\arctg u + C = \frac{1}{3}\arctg\frac{x}{3} + C
> $$
>
> É a fórmula da tabela, com $a = 3$.
>
> Confira em $x = 0$: a derivada da resposta é $\frac{1}{3} \cdot \frac{1}{3} = \frac{1}{9}$, e a função de dentro também vale $\frac{1}{9}$.

**5.** $\displaystyle\int_0^{\infty} e^{-x}\, dx$

> [!resposta] Ver a resolução
>
> Não dá para pôr o infinito na conta. Vá até um número $b$, calcule, e só depois deixe $b$ crescer.
>
> A antiderivada de $e^{-x}$ é $-e^{-x}$ (o miolo $-x$ tem derivada $-1$):
>
> $$
> \int_0^b e^{-x}\, dx = \big[-e^{-x}\big]_0^b
> $$
>
> Em cima menos embaixo, com $e^0 = 1$:
>
> $$
> = -e^{-b} - (-1) = 1 - e^{-b}
> $$
>
> Com $b$ enorme, $e^{-b} = \frac{1}{e^b}$ vai a zero:
>
> $$
> 1 - 0 = 1
> $$
>
> A integral **converge**, e vale **1**. Uma região que nunca acaba, com área finita.
>
> Confira: até $b = 5$, já dá $1 - 0,0067 = 0,9933$.

## Médio

**6.** $\displaystyle\int \operatorname{sen}^4 x\cos x\, dx$

> [!resposta] Ver a resolução
>
> O cosseno é a derivada do seno, e está ali multiplicando. Substituição:
>
> $$
> u = \sen x \qquad du = \cos x\, dx
> $$
>
> $\sen^4 x$ vira $u^4$, e $\cos x\, dx$ vira $du$:
>
> $$
> \int u^4\, du = \frac{u^5}{5} + C
> $$
>
> Volte para $x$:
>
> $$
> \frac{\sen^5 x}{5} + C
> $$
>
> Confira derivando: $\frac{5\sen^4 x \cdot \cos x}{5} = \sen^4 x\cos x$. Voltou.

**7.** $\displaystyle\int x\operatorname{sen} x\, dx$

> [!resposta] Ver a resolução
>
> Produto de tipos diferentes: **partes**. Derivar o $x$ o transforma em 1, então ele é o $u$.
>
> $$
> u = x \quad \Rightarrow \quad du = dx
> $$
>
> $$
> dv = \sen x\, dx \quad \Rightarrow \quad v = -\cos x
> $$
>
> Monte $uv - \int v\, du$. Atenção aos dois sinais de menos:
>
> $$
> x \cdot (-\cos x) - \int (-\cos x)\, dx
> $$
>
> $$
> = -x\cos x + \int \cos x\, dx
> $$
>
> A integral do cosseno é o seno:
>
> $$
> -x\cos x + \sen x + C
> $$
>
> Confira derivando: $-\cos x + x\sen x + \cos x = x\sen x$. Os cossenos cancelaram, e voltou.

**8.** $\displaystyle\int \frac{x + 5}{(x - 1)(x + 2)}\, dx$

> [!resposta] Ver a resolução
>
> O de baixo já está fatorado. Quebre em duas frações menores:
>
> $$
> \frac{x + 5}{(x - 1)(x + 2)} = \frac{A}{x - 1} + \frac{B}{x + 2}
> $$
>
> Multiplique tudo por $(x - 1)(x + 2)$:
>
> $$
> x + 5 = A(x + 2) + B(x - 1)
> $$
>
> Escolha $x$ que zera um de cada vez. Com $x = 1$:
>
> $$
> 6 = 3A \quad \Rightarrow \quad A = 2
> $$
>
> Com $x = -2$:
>
> $$
> 3 = -3B \quad \Rightarrow \quad B = -1
> $$
>
> Agora cada pedaço é um logaritmo:
>
> $$
> \int \frac{2}{x - 1}\, dx - \int \frac{1}{x + 2}\, dx
> $$
>
> $$
> = 2\ln\lvert x - 1 \rvert - \ln\lvert x + 2 \rvert + C
> $$
>
> Confira as frações em $x = 0$: $\frac{5}{-2} = -2,5$, e $\frac{2}{-1} - \frac{1}{2} = -2,5$.

**9.** $\displaystyle\int_0^{\pi/2} \operatorname{sen}^2 x\, dx$

> [!resposta] Ver a resolução
>
> Não há $\cos x$ sobrando para uma substituição. Com potência **par**, use a fórmula que baixa o expoente:
>
> $$
> \sen^2 x = \frac{1 - \cos 2x}{2}
> $$
>
> Integre cada parte. O $\frac{1}{2}$ dá $\frac{x}{2}$. O cosseno de $2x$ dá $\frac{\sen 2x}{2}$, e com o outro 2, $\frac{\sen 2x}{4}$:
>
> $$
> \left[\frac{x}{2} - \frac{\sen 2x}{4}\right]_0^{\pi/2}
> $$
>
> Em cima: $\frac{\pi}{4} - \frac{\sen \pi}{4} = \frac{\pi}{4} - 0$. Embaixo: $0 - 0$.
>
> $$
> = \frac{\pi}{4}
> $$
>
> Confira por outro caminho: nesse intervalo, seno e cosseno ao quadrado têm áreas iguais, e as duas somam a área de 1, que é $\frac{\pi}{2}$. Metade disso é $\frac{\pi}{4}$.

**10.** $\displaystyle\int_1^{\infty} \frac{1}{x^3}\, dx$

> [!resposta] Ver a resolução
>
> Vá até $b$ e depois deixe crescer. Escreva como potência: $\frac{1}{x^3} = x^{-3}$. O expoente sobe para $-2$ e divide:
>
> $$
> \int x^{-3}\, dx = \frac{x^{-2}}{-2} = -\frac{1}{2x^2}
> $$
>
> As pontas:
>
> $$
> \left[-\frac{1}{2x^2}\right]_1^b = -\frac{1}{2b^2} + \frac{1}{2}
> $$
>
> Com $b$ enorme, $\frac{1}{2b^2}$ vai a zero:
>
> $$
> 0 + \frac{1}{2} = \frac{1}{2}
> $$
>
> **Converge**, e vale $\frac{1}{2}$.
>
> Confira: até $b = 10$, dá $0,5 - 0,005 = 0,495$.

## Difícil

**11.** $\displaystyle\int e^x\cos x\, dx$

> [!resposta] Ver a resolução
>
> Nenhum dos dois some ao derivar. Faça partes duas vezes e veja que a integral **volta**. Chame-a de $I$.
>
> **Primeira vez.** $u = e^x$, $dv = \cos x\, dx$, então $du = e^x dx$ e $v = \sen x$:
>
> $$
> I = e^x\sen x - \int e^x\sen x\, dx
> $$
>
> **Segunda vez**, na que sobrou. $u = e^x$, $dv = \sen x\, dx$, então $v = -\cos x$:
>
> $$
> \int e^x\sen x\, dx = -e^x\cos x + \int e^x\cos x\, dx
> $$
>
> A última é a própria $I$. Troque na primeira, cuidando do sinal:
>
> $$
> I = e^x\sen x - (-e^x\cos x + I)
> $$
>
> $$
> I = e^x\sen x + e^x\cos x - I
> $$
>
> Agora é uma equação comum. Some $I$ dos dois lados:
>
> $$
> 2I = e^x(\sen x + \cos x)
> $$
>
> $$
> I = \frac{e^x(\sen x + \cos x)}{2} + C
> $$
>
> Confira derivando: $\frac{1}{2}\big[e^x(\sen x + \cos x) + e^x(\cos x - \sen x)\big]$. Os senos cancelam, e sobra $e^x\cos x$.

**12.** $\displaystyle\int \frac{dx}{\sqrt{9 - x^2}}$ e $\displaystyle\int \frac{x}{\sqrt{9 - x^2}}\, dx$. São a mesma técnica?

> [!resposta] Ver a resolução
>
> **Não.** O de baixo é igual, mas o de cima muda tudo.
>
> **A primeira.** Não há nada em cima que ajude. A raiz $\sqrt{9 - x^2}$ pede a troca $x = 3\sen t$, com $dx = 3\cos t\, dt$. Dentro da raiz:
>
> $$
> 9 - 9\sen^2 t = 9\cos^2 t
> $$
>
> e a raiz é $3\cos t$. A integral fica:
>
> $$
> \int \frac{3\cos t}{3\cos t}\, dt = \int 1\, dt = t + C
> $$
>
> Como $\sen t = \frac{x}{3}$, a resposta é $\arcsen\frac{x}{3} + C$.
>
> **A segunda.** O $x$ de cima é quase a derivada de dentro da raiz. $u = 9 - x^2$, $du = -2x\, dx$, então $x\, dx = -\frac{du}{2}$:
>
> $$
> -\frac{1}{2}\int u^{-1/2}\, du = -\frac{1}{2} \cdot 2u^{1/2} = -\sqrt{u}
> $$
>
> A resposta é $-\sqrt{9 - x^2} + C$.
>
> Confira a segunda derivando: $-\frac{-2x}{2\sqrt{9 - x^2}} = \frac{x}{\sqrt{9 - x^2}}$.

**13.** $\displaystyle\int \frac{x^2 + 1}{x^2 - x}\, dx$

> [!resposta] Ver a resolução
>
> O grau de cima é igual ao de baixo. Antes de quebrar em frações, **divida**. Escreva o de cima usando o de baixo:
>
> $$
> x^2 + 1 = (x^2 - x) + (x + 1)
> $$
>
> $$
> \frac{x^2 + 1}{x^2 - x} = 1 + \frac{x + 1}{x(x - 1)}
> $$
>
> Agora as frações parciais:
>
> $$
> \frac{x + 1}{x(x - 1)} = \frac{A}{x} + \frac{B}{x - 1}
> $$
>
> $$
> x + 1 = A(x - 1) + Bx
> $$
>
> Com $x = 0$: $1 = -A$, então $A = -1$. Com $x = 1$: $2 = B$.
>
> A integral vira três pedaços diretos:
>
> $$
> \int \left(1 - \frac{1}{x} + \frac{2}{x - 1}\right) dx
> $$
>
> $$
> = x - \ln\lvert x \rvert + 2\ln\lvert x - 1 \rvert + C
> $$
>
> Confira as frações em $x = 2$: a original dá $\frac{5}{2}$, e $1 - \frac{1}{2} + 2 = \frac{5}{2}$.

**14.** $\displaystyle\int \ln x\, dx$

> [!resposta] Ver a resolução
>
> Não parece um produto, mas todo número é ele mesmo vezes 1: $\ln x \cdot 1$. Use partes, com o logaritmo no papel de $u$, porque derivá-lo o transforma em algo mais leve.
>
> $$
> u = \ln x \quad \Rightarrow \quad du = \frac{1}{x}\, dx
> $$
>
> $$
> dv = dx \quad \Rightarrow \quad v = x
> $$
>
> Monte $uv - \int v\, du$:
>
> $$
> x\ln x - \int x \cdot \frac{1}{x}\, dx
> $$
>
> O $x$ corta, e sobra a integral de 1:
>
> $$
> x\ln x - \int 1\, dx = x\ln x - x + C
> $$
>
> Confira derivando: $\ln x + x \cdot \frac{1}{x} - 1 = \ln x + 1 - 1 = \ln x$.

**15.** Estime $\displaystyle\int_0^1 \frac{4}{1 + x^2}\, dx$ com Simpson e 2 fatias. Que número famoso aparece?

> [!resposta] Ver a resolução
>
> Com 2 fatias em $[0, 1]$, a largura é $h = 0,5$, e os pontos são $0$, $0,5$ e $1$. Calcule as alturas de $\frac{4}{1 + x^2}$:
>
> $$
> \frac{4}{1 + 0} = 4 \qquad \frac{4}{1 + 0,25} = 3,2 \qquad \frac{4}{1 + 1} = 2
> $$
>
> Simpson dá pesos 1, 4, 1: o do meio vale mais.
>
> $$
> \frac{h}{3}(4 + 4 \cdot 3,2 + 2) = \frac{0,5}{3} \cdot 18,8 \approx 3,133
> $$
>
> Agora o **exato**. A antiderivada é $4\arctg x$:
>
> $$
> 4\arctg 1 - 4\arctg 0 = 4 \cdot \frac{\pi}{4} - 0 = \pi
> $$
>
> O número famoso é **$\pi$**, que vale $3,1416$. Com só 3 alturas, o erro foi menor que $0,01$.

## Muito difícil

**16.** $\displaystyle\int \frac{dx}{1 + e^x}$

> [!resposta] Ver a resolução
>
> O truque é fazer aparecer a derivada do de baixo. Multiplique em cima e embaixo por $e^{-x}$:
>
> $$
> \frac{e^{-x}}{e^{-x}(1 + e^x)} = \frac{e^{-x}}{e^{-x} + 1}
> $$
>
> porque $e^{-x} \cdot e^x = e^0 = 1$. Agora substitua o de baixo:
>
> $$
> u = e^{-x} + 1 \qquad du = -e^{-x}\, dx
> $$
>
> Então $e^{-x}\, dx = -du$:
>
> $$
> -\int \frac{du}{u} = -\ln\lvert u \rvert = -\ln(1 + e^{-x}) + C
> $$
>
> O de dentro é sempre positivo, e o módulo pode sair.
>
> Há outra cara para a mesma resposta. Como $1 + e^{-x} = \frac{e^x + 1}{e^x}$, o log vira uma subtração:
>
> $$
> -\big[\ln(1 + e^x) - x\big] = x - \ln(1 + e^x)
> $$
>
> Confira derivando essa: $1 - \frac{e^x}{1 + e^x} = \frac{1}{1 + e^x}$.

**17.** $\displaystyle\int \sec x\, dx$

> [!resposta] Ver a resolução
>
> Não há um caminho direto. O truque conhecido é multiplicar por 1, escrito assim:
>
> $$
> \sec x \cdot \frac{\sec x + \tg x}{\sec x + \tg x} = \frac{\sec^2 x + \sec x\tg x}{\sec x + \tg x}
> $$
>
> Chame o de baixo de $u$ e derive. A derivada da secante é $\sec x\tg x$, e a da tangente, $\sec^2 x$:
>
> $$
> u = \sec x + \tg x
> $$
>
> $$
> du = (\sec x\tg x + \sec^2 x)\, dx
> $$
>
> É exatamente o que está em cima. Então:
>
> $$
> \int \frac{du}{u} = \ln\lvert u \rvert + C
> $$
>
> $$
> = \ln\lvert \sec x + \tg x \rvert + C
> $$
>
> Confira derivando: $\frac{\sec x\tg x + \sec^2 x}{\sec x + \tg x}$. Em cima, ponha $\sec x$ em evidência: $\frac{\sec x(\tg x + \sec x)}{\sec x + \tg x} = \sec x$.

**18.** Ache uma fórmula que desça o expoente em $I_n = \displaystyle\int_0^{\infty} x^n e^{-x}\, dx$ e calcule $I_5$.

> [!resposta] Ver a resolução
>
> Use partes. Derivar $x^n$ baixa o expoente, então ele é o $u$:
>
> $$
> u = x^n \quad \Rightarrow \quad du = nx^{n-1}\, dx
> $$
>
> $$
> dv = e^{-x}\, dx \quad \Rightarrow \quad v = -e^{-x}
> $$
>
> Monte:
>
> $$
> I_n = \big[-x^ne^{-x}\big]_0^{\infty} + n\int_0^{\infty} x^{n-1}e^{-x}\, dx
> $$
>
> **O colchete.** Em 0, $0^n = 0$. No infinito, $\frac{x^n}{e^x} \to 0$, porque a exponencial vence qualquer potência. Ele vale 0.
>
> **A integral que sobrou** é a mesma, com um a menos no expoente:
>
> $$
> I_n = n \cdot I_{n-1}
> $$
>
> Para começar, $I_0 = \int_0^{\infty} e^{-x}\, dx = 1$ (exercício 5). Suba de um em um:
>
> $$
> I_1 = 1 \qquad I_2 = 2 \cdot 1 = 2 \qquad I_3 = 3 \cdot 2 = 6
> $$
>
> $$
> I_4 = 4 \cdot 6 = 24 \qquad I_5 = 5 \cdot 24 = 120
> $$
>
> São os fatoriais: $I_n = n!$, e **$I_5 = 120$**.

**19.** $\displaystyle\int \sqrt{\tg x}\, dx$ parece simples. Que troca começa a resolver?

> [!resposta] Ver a resolução
>
> A raiz atrapalha. Chame-a inteira de $u$, para ela sumir:
>
> $$
> u = \sqrt{\tg x} \quad \Rightarrow \quad u^2 = \tg x \quad \Rightarrow \quad x = \arctg(u^2)
> $$
>
> Derive para achar $dx$. O arco tangente dá $\frac{1}{1 + (u^2)^2}$, e o miolo dá $2u$:
>
> $$
> dx = \frac{2u}{1 + u^4}\, du
> $$
>
> Troque na integral. $\sqrt{\tg x}$ é $u$:
>
> $$
> \int u \cdot \frac{2u}{1 + u^4}\, du = \int \frac{2u^2}{1 + u^4}\, du
> $$
>
> Agora é uma fração de polinômios. Para usar frações parciais, fatore o de baixo somando e tirando $2u^2$:
>
> $$
> u^4 + 1 = (u^2 + 1)^2 - (\sqrt{2}u)^2
> $$
>
> É uma diferença de quadrados:
>
> $$
> = (u^2 + \sqrt{2}u + 1)(u^2 - \sqrt{2}u + 1)
> $$
>
> As frações parciais dão:
>
> $$
> \frac{2u^2}{u^4 + 1} = \frac{1}{\sqrt{2}}\left(\frac{u}{u^2 - \sqrt{2}u + 1} - \frac{u}{u^2 + \sqrt{2}u + 1}\right)
> $$
>
> Cada uma vira um logaritmo mais um arco tangente, completando o quadrado embaixo. A conta é longa, mas não pede ideia nova: o que se pergunta aqui é a troca, e ela é **$u = \sqrt{\tg x}$**.
>
> Confira as frações em $u = 1$: a original dá $\frac{2}{2} = 1$. A outra, $\frac{1}{1,414}\left(\frac{1}{0,586} - \frac{1}{3,414}\right) \approx 1$.

**20.** $\displaystyle\int_0^1 \frac{\ln x}{\sqrt{x}}\, dx$ converge? Quanto vale?

> [!resposta] Ver a resolução
>
> O problema está em 0: ali o logaritmo vai a $-\infty$ e se divide por zero. Ache a antiderivada e depois chegue perto do 0.
>
> Partes, com $u = \ln x$ e $dv = x^{-1/2}\, dx$. Então $du = \frac{1}{x}\, dx$ e $v = 2\sqrt{x}$:
>
> $$
> 2\sqrt{x}\ln x - \int 2\sqrt{x} \cdot \frac{1}{x}\, dx
> $$
>
> Dentro, $\frac{\sqrt{x}}{x} = \frac{1}{\sqrt{x}} = x^{-1/2}$:
>
> $$
> 2\sqrt{x}\ln x - 2\int x^{-1/2}\, dx = 2\sqrt{x}\ln x - 4\sqrt{x}
> $$
>
> **Em 1:** $2 \cdot 1 \cdot 0 - 4 \cdot 1 = -4$.
>
> **Perto de 0:** $4\sqrt{x} \to 0$. E $\sqrt{x}\ln x$ é $0 \cdot (-\infty)$. Por L'Hôpital:
>
> $$
> \frac{\ln x}{x^{-1/2}} \to \frac{x^{-1}}{-\frac{1}{2}x^{-3/2}} = -2\sqrt{x} \to 0
> $$
>
> A conta final é $-4 - 0 = -4$.
>
> **Converge**, e vale **$-4$**. O sinal faz sentido: entre 0 e 1, o logaritmo é negativo.
>
> Confira a antiderivada, derivando: $\frac{\ln x}{\sqrt{x}} + \frac{2\sqrt{x}}{x} - \frac{2}{\sqrt{x}} = \frac{\ln x}{\sqrt{x}}$.

## Errou algum? Volte aqui

- **1, 2, 16 e 17:** [Integração por substituição](/conceitos/integracao-por-substituicao)
- **3, 7, 11, 14 e 18:** [Integração por partes](/conceitos/integracao-por-partes)
- **4:** [Tabela de integrais](/conceitos/tabela-de-integrais)
- **5, 10 e 20:** [Integrais impróprias](/conceitos/integrais-improprias)
- **6 e 9:** [Integrais de potências de seno e cosseno](/conceitos/integrais-trigonometricas)
- **8 e 13:** [Frações parciais](/conceitos/fracoes-parciais)
- **12:** [Substituição trigonométrica](/conceitos/substituicao-trigonometrica)
- **15:** [Integração numérica: trapézios e Simpson](/conceitos/integracao-numerica)
- **19:** [Qual técnica de integração usar](/conceitos/qual-tecnica-de-integracao-usar)
