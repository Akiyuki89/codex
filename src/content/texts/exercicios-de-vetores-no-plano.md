> [!analogia] A instrução de caminhada
>
> “Três para a direita, dois para cima” é um vetor. Não importa de onde você sai: a instrução é a mesma. Somar vetores é seguir uma instrução e depois a outra. Multiplicar por 2 é seguir a mesma duas vezes.

```figura
titulo: Uma instrução depois da outra
plano: -0.8 6.8 -0.8 5
altura: 240
controle: a 0 4 2 1
controle: b 0 2 2 1
leitura: (3, 1) + ({a}, {b}) = ({3+a}, {1+b})
seta ambar: 0 0 3 1
seta lilas: 3 1 3+a 1+b
seta verde: 0 0 3+a 1+b
```

## Fácil

**1.** Ache o vetor que vai de $(2, 7)$ a $(5, 3)$.

> [!resposta] Ver a resolução
>
> Chegada menos saída: $(3, -4)$.

**2.** Qual é o módulo dele?

> [!resposta] Ver a resolução
>
> $\sqrt{9 + 16} = 5$

**3.** Calcule $2(1, 4) - 3(2, -1)$.

> [!resposta] Ver a resolução
>
> $(2, 8) - (6, -3) = (-4, 11)$

**4.** Vetor ou número só: a velocidade do vento? E a temperatura?

> [!resposta] Ver a resolução
>
> O vento tem direção: **vetor**. A temperatura, não: **número**.

**5.** Escreva um vetor de tamanho 1 na direção de $(6, 8)$.

> [!resposta] Ver a resolução
>
> Módulo 10. Divida: $(0,6;\ 0,8)$.

## Médio

**6.** Um vetor tem módulo 10 e faz $120°$ com o eixo $x$. Quais são as componentes?

> [!resposta] Ver a resolução
>
> $10\cos 120° = -5$ e $10\operatorname{sen} 120° = 5\sqrt{3} \approx 8,66$.
>
> $(-5;\ 8,66)$

**7.** Ache $\vec{x}$ em $2\vec{x} + (3, -1) = \vec{x} - (1, 5)$.

> [!resposta] Ver a resolução
>
> $\vec{x} = -(1, 5) - (3, -1) = (-4, -4)$

**8.** Escreva $(7, 4)$ como $a(1, 2) + b(3, 1)$.

> [!resposta] Ver a resolução
>
> $a + 3b = 7$ e $2a + b = 4$.
>
> Da segunda, $b = 4 - 2a$: $a + 12 - 6a = 7$, então $a = 1$ e $b = 2$.
>
> $(1, 2) + 2(3, 1) = (7, 4)$. Confere.

**9.** Um nadador vai a 3 km/h para o norte, e a correnteza, a 4 km/h para o leste. Com que rapidez ele se move, e em que ângulo?

> [!resposta] Ver a resolução
>
> Resultante $(4, 3)$, com módulo 5 km/h.
>
> $\arctg\frac{3}{4} \approx 37°$ acima do leste.

**10.** Ache um vetor de módulo 26 no sentido **oposto** a $(5, -12)$.

> [!resposta] Ver a resolução
>
> O módulo de $(5, -12)$ é 13. Preciso do dobro e do sinal trocado.
>
> $-2(5, -12) = (-10, 24)$

## Difícil

**11.** O rio do exercício 9 tem 1,5 km de largura. Quanto tempo leva a travessia e quanto ele é arrastado?

> [!resposta] Ver a resolução
>
> Só a parte para o norte atravessa: $\frac{1,5}{3} = 0,5$ h.
>
> Nesse tempo, a correnteza leva $4 \cdot 0,5 = 2$ km.

**12.** Quando $\lVert \vec{u} + \vec{v} \rVert = \lVert \vec{u} \rVert + \lVert \vec{v} \rVert$? E quando a soma tem tamanho zero?

> [!resposta] Ver a resolução
>
> Quando apontam para o **mesmo lado**: ir reto é o maior alcance.
>
> Zero, quando são **opostos** do mesmo tamanho.

**13.** Uma lâmpada de 20 N está pendurada por dois fios iguais, cada um a $30°$ da horizontal. Que força faz cada fio?

> [!resposta] Ver a resolução
>
> As partes horizontais se cancelam. As verticais seguram o peso.
>
> $2F\operatorname{sen} 30° = 20$, então $F = 20$ N.
>
> Cada fio faz tanta força quanto a lâmpada inteira! Fio mais deitado, força maior.

**14.** Prove que os meios dos lados de um quadrilátero qualquer formam um paralelogramo.

> [!resposta] Ver a resolução
>
> Meios: $\frac{A + B}{2}$, $\frac{B + C}{2}$, $\frac{C + D}{2}$, $\frac{D + A}{2}$.
>
> Do 1º ao 2º: $\frac{C - A}{2}$. Do 4º ao 3º: $\frac{C - A}{2}$.
>
> Dois lados com o **mesmo vetor**: iguais e paralelos.

**15.** Um avião voa a 300 km/h, e o vento sopra 60 km/h para o leste. Para que ângulo apontar para ir direto ao norte?

> [!resposta] Ver a resolução
>
> O avião precisa cancelar 60 para o oeste: $300\operatorname{sen}\theta = 60$.
>
> $\theta \approx 11,5°$ para oeste do norte.
>
> Velocidade no chão: $\sqrt{300^2 - 60^2} \approx 294$ km/h.

## Muito difícil

**16.** Vetores saem do centro de um relógio até cada uma das 12 horas. Quanto dá a soma? E se tirar o das 3 horas?

> [!resposta] Ver a resolução
>
> Cada hora tem uma oposta, e elas se cancelam: soma **zero**.
>
> Sem o das 3, a soma é zero menos ele: um vetor do mesmo tamanho apontando para as **9 horas**.

**17.** Em um triângulo $OAB$, $P$ está em $\frac{2}{3}$ do lado $OA$ e $Q$ na metade de $OB$. $AQ$ e $BP$ se cruzam em $X$. Escreva $X$ com $\vec{a}$ e $\vec{b}$.

> [!resposta] Ver a resolução
>
> Em $AQ$: $X = (1 - s)\vec{a} + \frac{s}{2}\vec{b}$. Em $BP$: $X = (1 - t)\vec{b} + \frac{2t}{3}\vec{a}$.
>
> Compare: $1 - s = \frac{2t}{3}$ e $\frac{s}{2} = 1 - t$.
>
> $s = \frac{1}{2}$ e $t = \frac{3}{4}$.
>
> $X = \frac{1}{2}\vec{a} + \frac{1}{4}\vec{b}$

**18.** Um bote faz 5 km/h na água parada. O rio tem 3 km/h. Compare o tempo de atravessar 1 km reto e voltar com o de subir 1 km e voltar.

> [!resposta] Ver a resolução
>
> Reto: ele aponta um pouco contra a corrente e sobra $\sqrt{25 - 9} = 4$ km/h. Ida e volta: $\frac{2}{4} = 0,5$ h.
>
> Rio acima: $\frac{1}{2} + \frac{1}{8} = 0,625$ h.
>
> Atravessar é mais rápido. Foi com essa conta que Michelson e Morley procuraram o “vento do éter”.

**19.** Você e o vento: correndo a 10 km/h para o leste, sente o vento vindo exatamente do norte. A 20 km/h, sente que ele vem do nordeste. Como é o vento de verdade?

> [!resposta] Ver a resolução
>
> O vento sentido é o vento real menos a sua velocidade. Real: $(a, b)$.
>
> Vindo do norte: $(a - 10, b)$ tem primeira parte zero, então $a = 10$.
>
> Vindo do nordeste: $(a - 20, b) = (-10, b)$ tem partes iguais: $b = -10$.
>
> Real: $(10, -10)$, ou **14,1 km/h** soprando para o sudeste.

**20.** Três forças de 3 N, 5 N e 7 N deixam um anel parado. Que ângulo há entre a de 3 e a de 5?

> [!resposta] Ver a resolução
>
> A soma das duas tem de ter módulo 7, para a terceira cancelar.
>
> $49 = 9 + 25 + 2 \cdot 15\cos\theta$
>
> $\cos\theta = \frac{1}{2}$: $\theta = 60°$.

## Errou algum? Volte aqui

- **4:** [O que é um vetor](/conceitos/o-que-e-um-vetor)
- **1:** [Vetor entre dois pontos](/conceitos/vetor-entre-dois-pontos)
- **2:** [Módulo de um vetor](/conceitos/modulo-de-um-vetor)
- **3, 12, 16 e 17:** [Somar e subtrair vetores](/conceitos/somar-e-subtrair-vetores)
- **5 e 10:** [Vetor unitário](/conceitos/vetor-unitario)
- **6:** [Componentes de um vetor](/conceitos/componentes-de-um-vetor)
- **7 e 14:** [Propriedades das operações com vetores](/conceitos/propriedades-das-operacoes-com-vetores)
- **8:** [Multiplicar um vetor por um número](/conceitos/multiplicar-vetor-por-numero)
- **9, 11, 13, 15, 18, 19 e 20:** [Forças e velocidades como vetores](/conceitos/forcas-e-velocidades-como-vetores)
