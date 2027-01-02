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

## Um exercício feito do começo ao fim

Para somar forças ou velocidades dadas por tamanho e ângulo, traduza cada uma para **componentes**. Some as componentes. Só no fim volte para tamanho e ângulo.

Duas pessoas puxam uma caixa: uma com 10 N a $30°$ do chão, e outra com 6 N para cima. Qual é a força total?

```conta
Somando duas forças
\vec{u} = (10\cos 30°,\ 10\sen 30°) | o cosseno dá a parte deitada, e o seno, a parte em pé
\vec{u} = (8,66;\ 5) | $\cos 30° \approx 0,866$ e $\sen 30° = 0,5$
\vec{v} = (0;\ 6) | a segunda é toda para cima
\vec{u} + \vec{v} = (8,66;\ 11) | some parte com parte: $5 + 6 = 11$
\sqrt{8,66^2 + 11^2} = \sqrt{75 + 121} | o tamanho, por Pitágoras
= \sqrt{196} = 14 \text{ N} | esse é o tamanho da força total
\tg\theta = \frac{11}{8,66} \approx 1,27 | a direção: parte em pé dividida pela deitada
\theta \approx 51,8° | pelo arco tangente: entre $30°$ e $90°$, como era de se esperar
```

A soma deu 14 N, e não $10 + 6 = 16$. Só daria 16 se as duas puxassem para o mesmo lado. Confira pela lei dos cossenos: há $60°$ entre elas, e $100 + 36 + 2 \cdot 10 \cdot 6 \cdot 0,5 = 196$.

## Fácil

**1.** Ache o vetor que vai de $(2, 7)$ a $(5, 3)$.

> [!resposta] Ver a resolução
>
> Vetor entre dois pontos é **chegada menos saída**, em cada coordenada:
>
> $$
> (5 - 2,\ 3 - 7) = (3, -4)
> $$
>
> Anda 3 para a direita e 4 para baixo.
>
> Confira: saindo de $(2, 7)$ e somando $(3, -4)$, chega-se a $(5, 3)$.
>
> Na ordem contrária daria $(-3, 4)$, que é o caminho de volta.

**2.** Qual é o módulo dele?

> [!resposta] Ver a resolução
>
> As componentes são os catetos, e o módulo é a hipotenusa:
>
> $$
> \sqrt{3^2 + (-4)^2} = \sqrt{9 + 16} = \sqrt{25} = 5
> $$
>
> O módulo é **5**.
>
> O sinal de menos some no quadrado: andar 4 para baixo ou 4 para cima gasta o mesmo.

**3.** Calcule $2(1, 4) - 3(2, -1)$.

> [!resposta] Ver a resolução
>
> Multiplique cada vetor pelo seu número, nas duas partes:
>
> $$
> 2(1, 4) = (2, 8) \qquad 3(2, -1) = (6, -3)
> $$
>
> Agora subtraia, parte com parte:
>
> $$
> (2 - 6,\ 8 - (-3)) = (-4, 11)
> $$
>
> O resultado é **$(-4, 11)$**.
>
> Atenção ao segundo: menos com menos dá mais, $8 + 3 = 11$.

**4.** Vetor ou número só: a velocidade do vento? E a temperatura?

> [!resposta] Ver a resolução
>
> A pergunta é: precisa de **direção** para ficar completo?
>
> **Vento:** “20 km/h” não diz tudo. Para onde? Precisa de direção: é um **vetor**.
>
> **Temperatura:** “25 °C” já está completo. Não existe 25 graus para o norte. É um **número**.
>
> Outros exemplos: força e deslocamento são vetores. Massa, preço e tempo são números.

**5.** Escreva um vetor de tamanho 1 na direção de $(6, 8)$.

> [!resposta] Ver a resolução
>
> Ache o tamanho do vetor:
>
> $$
> \sqrt{6^2 + 8^2} = \sqrt{100} = 10
> $$
>
> Divida o vetor por ele mesmo em tamanho. A direção não muda, e o tamanho vira 1:
>
> $$
> \left(\frac{6}{10}, \frac{8}{10}\right) = (0,6;\ 0,8)
> $$
>
> Confira: $0,6^2 + 0,8^2 = 0,36 + 0,64 = 1$.

## Médio

**6.** Um vetor tem módulo 10 e faz $120°$ com o eixo $x$. Quais são as componentes?

> [!resposta] Ver a resolução
>
> A parte deitada usa o cosseno, e a em pé, o seno:
>
> $$
> x = 10\cos 120° = 10 \cdot \left(-\frac{1}{2}\right) = -5
> $$
>
> $$
> y = 10\sen 120° = 10 \cdot \frac{\sqrt{3}}{2} = 5\sqrt{3} \approx 8,66
> $$
>
> O vetor é **$(-5;\ 8,66)$**.
>
> O $x$ saiu negativo porque $120°$ passa de $90°$: o vetor aponta para a esquerda e para cima.
>
> Confira o tamanho: $\sqrt{25 + 75} = 10$.

**7.** Ache $\vec{x}$ em $2\vec{x} + (3, -1) = \vec{x} - (1, 5)$.

> [!resposta] Ver a resolução
>
> Resolva como uma equação comum. Junte os $\vec{x}$ de um lado, tirando $\vec{x}$ dos dois:
>
> $$
> \vec{x} + (3, -1) = -(1, 5)
> $$
>
> Passe o $(3, -1)$:
>
> $$
> \vec{x} = -(1, 5) - (3, -1)
> $$
>
> Parte com parte:
>
> $$
> \vec{x} = (-1 - 3,\ -5 + 1) = (-4, -4)
> $$
>
> Confira os dois lados. Esquerdo: $(-8, -8) + (3, -1) = (-5, -9)$. Direito: $(-4, -4) - (1, 5) = (-5, -9)$.

**8.** Escreva $(7, 4)$ como $a(1, 2) + b(3, 1)$.

> [!resposta] Ver a resolução
>
> Separe em duas contas, uma para cada coordenada:
>
> $$
> a + 3b = 7 \qquad 2a + b = 4
> $$
>
> Isole o $b$ na segunda: $b = 4 - 2a$. Troque na primeira:
>
> $$
> a + 3(4 - 2a) = 7
> $$
>
> $$
> a + 12 - 6a = 7 \quad \Rightarrow \quad -5a = -5 \quad \Rightarrow \quad a = 1
> $$
>
> Volte: $b = 4 - 2 = 2$.
>
> Confira: $1(1, 2) + 2(3, 1) = (1 + 6,\ 2 + 2) = (7, 4)$.

**9.** Um nadador vai a 3 km/h para o norte, e a correnteza, a 4 km/h para o leste. Com que rapidez ele se move, e em que ângulo?

> [!resposta] Ver a resolução
>
> São dois movimentos ao mesmo tempo. Ponha o leste no eixo $x$ e o norte no $y$:
>
> Correnteza: $(4, 0)$. Nadador: $(0, 3)$.
>
> Some:
>
> $$
> (4, 0) + (0, 3) = (4, 3)
> $$
>
> **A rapidez** é o módulo:
>
> $$
> \sqrt{16 + 9} = 5 \text{ km/h}
> $$
>
> **O ângulo** com o leste:
>
> $$
> \arctg\frac{3}{4} \approx 37°
> $$
>
> Ele se move a **5 km/h**, a uns **37°** acima do leste. Repare que a rapidez não é $3 + 4 = 7$.

**10.** Ache um vetor de módulo 26 no sentido **oposto** a $(5, -12)$.

> [!resposta] Ver a resolução
>
> O módulo de $(5, -12)$:
>
> $$
> \sqrt{25 + 144} = \sqrt{169} = 13
> $$
>
> Queremos 26, que é o **dobro**. E no sentido oposto, que é o sinal **trocado**. Multiplique por $-2$:
>
> $$
> -2(5, -12) = (-10, 24)
> $$
>
> Confira: $\sqrt{100 + 576} = \sqrt{676} = 26$.

## Difícil

**11.** O rio do exercício 9 tem 1,5 km de largura. Quanto tempo leva a travessia e quanto ele é arrastado?

> [!resposta] Ver a resolução
>
> As duas partes do movimento não se misturam.
>
> **Atravessar** só depende do norte. São 1,5 km a 3 km/h:
>
> $$
> \frac{1,5}{3} = 0,5 \text{ h}
> $$
>
> A correnteza não ajuda nem atrapalha, porque empurra de lado.
>
> **Ser arrastado** só depende do leste. Em meia hora, a 4 km/h:
>
> $$
> 4 \cdot 0,5 = 2 \text{ km}
> $$
>
> Ele leva **30 minutos** e chega **2 km** rio abaixo.
>
> Confira pelo caminho real: $\sqrt{1,5^2 + 2^2} = 2,5$ km, a 5 km/h, dá meia hora.

**12.** Quando $\lVert \vec{u} + \vec{v} \rVert = \lVert \vec{u} \rVert + \lVert \vec{v} \rVert$? E quando a soma tem tamanho zero?

> [!resposta] Ver a resolução
>
> Pense em caminhadas: anda-se $\vec{u}$ e depois $\vec{v}$. A soma é a linha reta do começo ao fim.
>
> **Igual à soma dos tamanhos:** só se não houve curva. Os dois apontam para o **mesmo lado** (ou um deles é zero).
>
> **Soma de tamanho zero:** você voltou ao começo. O segundo desfaz o primeiro: são **opostos** e do mesmo tamanho.
>
> Nos outros casos, fica no meio. Exemplo com tamanhos 3 e 4: mesmo lado dá 7, em ângulo reto dá 5, e opostos, 1.

**13.** Uma lâmpada de 20 N está pendurada por dois fios iguais, cada um a $30°$ da horizontal. Que força faz cada fio?

> [!resposta] Ver a resolução
>
> A lâmpada está parada, então as forças somam zero.
>
> **Na horizontal:** um fio puxa para a esquerda, e o outro, para a direita, com a mesma força. Cancelam.
>
> **Na vertical:** cada fio puxa para cima $F\sen 30°$. Os dois juntos seguram os 20 N:
>
> $$
> 2F\sen 30° = 20
> $$
>
> Como $\sen 30° = \frac{1}{2}$, o lado esquerdo é $F$:
>
> $$
> F = 20 \text{ N}
> $$
>
> **Cada** fio faz 20 N, tanta força quanto o peso da lâmpada inteira.
>
> Compare com fios em pé, a $90°$: $2F = 20$ e cada um faria 10 N. Com $10°$, seriam uns 58 N. Fio mais deitado, força maior.

**14.** Prove que os meios dos lados de um quadrilátero qualquer formam um paralelogramo.

> [!resposta] Ver a resolução
>
> Chame os cantos de $A$, $B$, $C$ e $D$, em ordem, e use-os como vetores. Os meios dos lados:
>
> $$
> \frac{A + B}{2} \quad \frac{B + C}{2} \quad \frac{C + D}{2} \quad \frac{D + A}{2}
> $$
>
> **Do 1º ao 2º**, chegada menos saída:
>
> $$
> \frac{B + C}{2} - \frac{A + B}{2} = \frac{C - A}{2}
> $$
>
> **Do 4º ao 3º:**
>
> $$
> \frac{C + D}{2} - \frac{D + A}{2} = \frac{C - A}{2}
> $$
>
> É o **mesmo vetor**. Então esses dois lados opostos são iguais e paralelos, o que já garante um paralelogramo.
>
> Está provado, para qualquer quadrilátero, até os tortos.
>
> Confira com $(0, 0)$, $(4, 0)$, $(6, 4)$ e $(0, 2)$. Os meios são $(2, 0)$, $(5, 2)$, $(3, 3)$ e $(0, 1)$. Do 1º ao 2º: $(3, 2)$. Do 4º ao 3º: $(3, 2)$.

**15.** Um avião voa a 300 km/h, e o vento sopra 60 km/h para o leste. Para que ângulo apontar para ir direto ao norte?

> [!resposta] Ver a resolução
>
> Ponha o leste no $x$ e o norte no $y$. O vento é $(60, 0)$. O avião aponta um ângulo $\theta$ para o oeste do norte:
>
> $$
> (-300\sen\theta,\ 300\cos\theta)
> $$
>
> Para ir direto ao norte, a soma não pode ter parte para o lado:
>
> $$
> -300\sen\theta + 60 = 0 \quad \Rightarrow \quad \sen\theta = \frac{60}{300} = 0,2
> $$
>
> $$
> \theta \approx 11,5°
> $$
>
> Ele deve apontar **$11,5°$ para oeste do norte**.
>
> **A velocidade no chão** é a parte que sobra para o norte. Por Pitágoras:
>
> $$
> \sqrt{300^2 - 60^2} = \sqrt{86400} \approx 294 \text{ km/h}
> $$
>
> Brigar com o vento custou 6 km/h.

## Muito difícil

**16.** Vetores saem do centro de um relógio até cada uma das 12 horas. Quanto dá a soma? E se tirar o das 3 horas?

> [!resposta] Ver a resolução
>
> Cada hora tem uma oposta: 12 e 6, 1 e 7, 2 e 8, 3 e 9, 4 e 10, 5 e 11. São seis pares.
>
> Em cada par, os vetores têm o mesmo tamanho e sentidos contrários. Somam zero. Então o total é **zero**.
>
> **Sem o das 3.** Chame de $\vec{v}$ o vetor das 3 horas. O total era zero, e tirou-se $\vec{v}$:
>
> $$
> \vec{0} - \vec{v} = -\vec{v}
> $$
>
> É o oposto do das 3: um vetor do mesmo tamanho, apontando para as **9 horas**.
>
> Confira pelos pares: sobram cinco pares completos, que somam zero, e o das 9 sozinho.

**17.** Em um triângulo $OAB$, $P$ está em $\frac{2}{3}$ do lado $OA$ e $Q$ na metade de $OB$. $AQ$ e $BP$ se cruzam em $X$. Escreva $X$ com $\vec{a}$ e $\vec{b}$.

> [!resposta] Ver a resolução
>
> Ponha a origem em $O$. Então $A = \vec{a}$, $B = \vec{b}$, $P = \frac{2}{3}\vec{a}$ e $Q = \frac{1}{2}\vec{b}$.
>
> **$X$ está em $AQ$.** Andando uma parte $s$ do caminho de $A$ até $Q$:
>
> $$
> X = (1 - s)\vec{a} + \frac{s}{2}\vec{b}
> $$
>
> **$X$ está em $BP$.** Andando uma parte $t$ de $B$ até $P$:
>
> $$
> X = \frac{2t}{3}\vec{a} + (1 - t)\vec{b}
> $$
>
> É o mesmo ponto, e $\vec{a}$ e $\vec{b}$ têm direções diferentes. Então os números na frente são iguais:
>
> $$
> 1 - s = \frac{2t}{3} \qquad \frac{s}{2} = 1 - t
> $$
>
> Da segunda, $s = 2 - 2t$. Troque na primeira:
>
> $$
> 1 - 2 + 2t = \frac{2t}{3} \quad \Rightarrow \quad \frac{4t}{3} = 1 \quad \Rightarrow \quad t = \frac{3}{4}
> $$
>
> Então $s = \frac{1}{2}$.
>
> $$
> X = \frac{1}{2}\vec{a} + \frac{1}{4}\vec{b}
> $$
>
> Confira pela outra forma: $\frac{2}{3} \cdot \frac{3}{4} = \frac{1}{2}$ e $1 - \frac{3}{4} = \frac{1}{4}$.

**18.** Um bote faz 5 km/h na água parada. O rio tem 3 km/h. Compare o tempo de atravessar 1 km reto e voltar com o de subir 1 km e voltar.

> [!resposta] Ver a resolução
>
> **Atravessar.** Para ir reto, o bote aponta um pouco contra a corrente. Dos 5 km/h, uma parte cancela os 3 do rio. Sobra, por Pitágoras:
>
> $$
> \sqrt{5^2 - 3^2} = \sqrt{16} = 4 \text{ km/h}
> $$
>
> Ida e volta são 2 km:
>
> $$
> \frac{2}{4} = 0,5 \text{ h} = 30 \text{ min}
> $$
>
> **Subir e descer.** Contra a corrente, $5 - 3 = 2$ km/h. A favor, $5 + 3 = 8$ km/h. Um km em cada:
>
> $$
> \frac{1}{2} + \frac{1}{8} = \frac{5}{8} = 0,625 \text{ h} = 37,5 \text{ min}
> $$
>
> **Atravessar** é mais rápido.
>
> A ajuda da descida não compensa a subida, porque na subida ele passa muito mais tempo.
>
> Com essa mesma conta, Michelson e Morley procuraram o “vento do éter”, com luz no lugar do bote. Não acharam diferença.

**19.** Você e o vento: correndo a 10 km/h para o leste, sente o vento vindo exatamente do norte. A 20 km/h, sente que ele vem do nordeste. Como é o vento de verdade?

> [!resposta] Ver a resolução
>
> O vento que você sente é o vento de verdade menos a sua própria velocidade. Chame o real de $(a, b)$, com leste no $x$ e norte no $y$.
>
> **A 10 km/h para o leste**, sente:
>
> $$
> (a - 10,\ b)
> $$
>
> Ele vem exatamente do norte, ou seja, sopra para o sul. Não tem parte para o lado:
>
> $$
> a - 10 = 0 \quad \Rightarrow \quad a = 10
> $$
>
> **A 20 km/h**, sente:
>
> $$
> (a - 20,\ b) = (-10,\ b)
> $$
>
> Ele vem do nordeste, ou seja, sopra para o sudoeste. As duas partes são negativas e iguais:
>
> $$
> b = -10
> $$
>
> O vento real é **$(10, -10)$**. Sopra para o sudeste, com:
>
> $$
> \sqrt{100 + 100} \approx 14,1 \text{ km/h}
> $$
>
> Confira o primeiro caso: $(0, -10)$, para o sul, vindo do norte.

**20.** Três forças de 3 N, 5 N e 7 N deixam um anel parado. Que ângulo há entre a de 3 e a de 5?

> [!resposta] Ver a resolução
>
> O anel está parado: as três forças somam zero. Então a de 3 e a de 5, juntas, têm de ser exatamente opostas à de 7. A soma das duas tem módulo **7**.
>
> O módulo de uma soma, ao quadrado, com o ângulo $\theta$ entre os vetores:
>
> $$
> \lVert \vec{u} + \vec{v} \rVert^2 = 3^2 + 5^2 + 2 \cdot 3 \cdot 5\cos\theta
> $$
>
> $$
> 49 = 9 + 25 + 30\cos\theta
> $$
>
> Isole:
>
> $$
> 30\cos\theta = 15 \quad \Rightarrow \quad \cos\theta = \frac{1}{2} \quad \Rightarrow \quad \theta = 60°
> $$
>
> O ângulo é **$60°$**.
>
> Confira montando: $(5, 0)$ e $(1,5;\ 2,6)$ somam $(6,5;\ 2,6)$, com módulo $\sqrt{42,25 + 6,75} = 7$.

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
