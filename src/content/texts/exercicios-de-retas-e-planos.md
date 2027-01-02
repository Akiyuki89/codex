> [!analogia] A mesa e o lápis
>
> O tampo da mesa é um plano, e um lápis em pé é a **normal**: diz tudo sobre a inclinação dela. Outro lápis, deitado no ar, é uma reta. Ele pode furar a mesa, ficar paralelo a ela ou estar encostado. E dois lápis no ar podem não se tocar **nem** ser paralelos: são as retas reversas.

```figura
titulo: A reta fura o plano
plano: -4 4 -2.8 3.2
altura: igual
eixos: nenhum
controle: h -1 1.5 0.5 0.25
leitura: plano na altura {h}, furado em ({0.5+h}, 0, {h})
superficie3 verde: u v h -2.4 2.4 -2.4 2.4
segmento3 ambar: -1.5 0 -2 3 0 2.5
ponto3 lilas: 0.5+h 0 h
```

## Um exercício feito do começo ao fim

Com três pontos se monta um plano: o produto vetorial de dois lados dá a **normal**. Com o plano pronto, achar onde uma reta o fura é trocar as letras e resolver para $t$.

Ache o plano por $(1, 1, 0)$, $(3, 1, 1)$ e $(2, 3, 1)$, e onde a reta $(1 + t,\ 3 + t,\ 2)$ o fura.

```conta
O plano
\vec{AB} = (2, 0, 1), \quad \vec{AC} = (1, 2, 1) | dois lados saindo do primeiro ponto
\vec{AB} \times \vec{AC} = (-2, -1, 4) | a normal: $0 - 2$, depois $1 - 2$, depois $4 - 0$
(2, 1, -4) | troque todos os sinais: a direção é a mesma, e fica mais limpo
2x + y - 4z = d | os números da normal multiplicam as letras
2 \cdot 1 + 1 - 0 = 3 = d | use o primeiro ponto para achar o $d$
2x + y - 4z = 3 | o plano
```

```conta
Onde a reta fura
2(1 + t) + (3 + t) - 4 \cdot 2 = 3 | ponha a reta no lugar das letras
3t - 3 = 3 | junte: $2 + 3 - 8 = -3$ e $2t + t = 3t$
t = 2 | em que “instante” ela chega ao plano
(3, 5, 2) | volte com $t = 2$ na reta
```

Confira o plano com os outros dois pontos, $6 + 1 - 4 = 3$ e $4 + 3 - 4 = 3$. E o furo: $6 + 5 - 8 = 3$.

## Fácil

**1.** Escreva a reta por $(1, 2, 3)$ na direção $(0, 1, -1)$.

> [!resposta] Ver a resolução
>
> Uma reta é um ponto de saída mais $t$ vezes a direção:
>
> $$
> (1, 2, 3) + t(0, 1, -1)
> $$
>
> Escreva cada coordenada separada:
>
> $$
> x = 1 \qquad y = 2 + t \qquad z = 3 - t
> $$
>
> O $x$ não muda, porque a direção tem 0 ali.
>
> Confira: com $t = 0$, sai o ponto $(1, 2, 3)$.

**2.** Qual é a normal do plano $5x - z = 3$?

> [!resposta] Ver a resolução
>
> A normal são os números que multiplicam $x$, $y$ e $z$. Escreva o $y$ que falta:
>
> $$
> 5x + 0y - 1z = 3
> $$
>
> $$
> \vec{n} = (5, 0, -1)
> $$
>
> O 3 não entra: ele diz onde o plano está, e não como está inclinado.
>
> O zero no $y$ quer dizer que o plano é paralelo ao eixo $y$.

**3.** Escreva o plano com normal $(2, -1, 4)$ por $(1, 1, 1)$.

> [!resposta] Ver a resolução
>
> Os números da normal multiplicam as letras:
>
> $$
> 2x - y + 4z = d
> $$
>
> O $d$ sai do ponto $(1, 1, 1)$:
>
> $$
> 2 - 1 + 4 = 5
> $$
>
> $$
> 2x - y + 4z = 5
> $$
>
> Confira com outro ponto do plano, $(0, -5, 0)$: $5 = 5$. O caminho até $(1, 1, 1)$ é $(1, 6, 1)$, e $2 - 6 + 4 = 0$: perpendicular à normal.

**4.** O ponto $(3, 0, -1)$ está na reta $(1 + t,\ 2 - t,\ 3 - 2t)$?

> [!resposta] Ver a resolução
>
> O ponto está na reta se **um mesmo** $t$ serve nas três coordenadas. Ache o $t$ pela primeira:
>
> $$
> 1 + t = 3 \quad \Rightarrow \quad t = 2
> $$
>
> Teste nas outras:
>
> $$
> 2 - t = 0 \qquad 3 - 2t = 3 - 4 = -1
> $$
>
> As duas batem com o ponto $(3, 0, -1)$. **Sim**, está na reta.

**5.** Como estão os planos $x + 2y - z = 1$ e $2x + 4y - 2z = 7$?

> [!resposta] Ver a resolução
>
> Compare as normais: $(1, 2, -1)$ e $(2, 4, -2)$. A segunda é o **dobro** da primeira. Mesma direção: ou são paralelos, ou são o mesmo plano.
>
> Multiplique a primeira equação por 2:
>
> $$
> 2x + 4y - 2z = 2
> $$
>
> A outra diz que essa mesma conta vale 7. Não pode valer 2 e 7 ao mesmo tempo.
>
> São **paralelos**, sem ponto em comum.

## Médio

**6.** Ache o plano por $(1, 0, 2)$, $(3, 1, 2)$ e $(1, 2, 3)$.

> [!resposta] Ver a resolução
>
> **Dois lados** saindo de $(1, 0, 2)$:
>
> $$
> (3, 1, 2) - (1, 0, 2) = (2, 1, 0)
> $$
>
> $$
> (1, 2, 3) - (1, 0, 2) = (0, 2, 1)
> $$
>
> **A normal:**
>
> $x$: $1 \cdot 1 - 0 \cdot 2 = 1$. $y$: $0 \cdot 0 - 2 \cdot 1 = -2$. $z$: $2 \cdot 2 - 1 \cdot 0 = 4$.
>
> $$
> x - 2y + 4z = d
> $$
>
> **O $d$**, com o primeiro ponto: $1 - 0 + 8 = 9$.
>
> $$
> x - 2y + 4z = 9
> $$
>
> Confira com os outros: $3 - 2 + 8 = 9$ e $1 - 4 + 12 = 9$.

**7.** Onde a reta $(2 - t,\ 1 + t,\ 3t)$ fura o plano $x + 2y + z = 12$?

> [!resposta] Ver a resolução
>
> No furo, o ponto está na reta e no plano. Ponha a reta dentro da equação do plano:
>
> $$
> (2 - t) + 2(1 + t) + 3t = 12
> $$
>
> Abra e junte:
>
> $$
> 4 + 4t = 12 \quad \Rightarrow \quad t = 2
> $$
>
> Volte com $t = 2$ na reta:
>
> $$
> (2 - 2,\ 1 + 2,\ 6) = (0, 3, 6)
> $$
>
> Fura em **$(0, 3, 6)$**.
>
> Confira no plano: $0 + 6 + 6 = 12$.

**8.** $(1 + t,\ 2t,\ 3 - t)$ e $(2s,\ 1 + s,\ 3s - 1)$ se cruzam?

> [!resposta] Ver a resolução
>
> Cada reta tem o seu próprio “relógio”, $t$ e $s$. Elas se cruzam se há um $t$ e um $s$ que dão o mesmo ponto. Iguale as duas primeiras coordenadas:
>
> $$
> 1 + t = 2s \qquad 2t = 1 + s
> $$
>
> Da primeira, $t = 2s - 1$. Troque:
>
> $$
> 4s - 2 = 1 + s \quad \Rightarrow \quad s = 1, \; t = 1
> $$
>
> **Teste na terceira**, que ainda não foi usada:
>
> $$
> 3 - t = 2 \qquad 3s - 1 = 2
> $$
>
> Iguais. **Sim**, cruzam-se em **$(2, 2, 2)$**.
>
> Se a terceira não batesse, seriam reversas ou paralelas.

**9.** Ache a reta comum a $x + y + z = 6$ e $x - y + z = 2$.

> [!resposta] Ver a resolução
>
> Um ponto da reta cumpre as duas equações. Subtraia a segunda da primeira:
>
> $$
> 2y = 4 \quad \Rightarrow \quad y = 2
> $$
>
> Volte na primeira:
>
> $$
> x + 2 + z = 6 \quad \Rightarrow \quad x + z = 4
> $$
>
> Sobra uma liberdade. Chame $x = t$. Então $z = 4 - t$:
>
> $$
> (t,\ 2,\ 4 - t)
> $$
>
> Confira a direção, $(1, 0, -1)$. Ela tem de ser perpendicular às duas normais: $1 - 1 = 0$ com $(1, 1, 1)$ e $1 - 1 = 0$ com $(1, -1, 1)$.

**10.** Onde $2x + 3y - z = 6$ corta os três eixos?

> [!resposta] Ver a resolução
>
> Em cima de um eixo, as outras duas letras são zero.
>
> **Eixo $x$:** $2x = 6$, então $x = 3$. Ponto $(3, 0, 0)$.
>
> **Eixo $y$:** $3y = 6$, então $y = 2$. Ponto $(0, 2, 0)$.
>
> **Eixo $z$:** $-z = 6$, então $z = -6$. Ponto $(0, 0, -6)$.
>
> Esses três pontos já permitem desenhar o plano.
>
> Na forma segmentária: $\frac{x}{3} + \frac{y}{2} + \frac{z}{-6} = 1$.

## Difícil

**11.** Ache o plano que contém a reta $(1 + t,\ 2,\ 3 - t)$ e o ponto $(0, 1, 1)$.

> [!resposta] Ver a resolução
>
> O plano precisa de duas direções dentro dele.
>
> **A da reta:** $(1, 0, -1)$.
>
> **Do ponto até a reta:** de $(0, 1, 1)$ ao ponto $(1, 2, 3)$, que é a reta com $t = 0$:
>
> $$
> (1, 1, 2)
> $$
>
> **A normal** é o produto vetorial:
>
> $x$: $0 \cdot 2 - (-1) \cdot 1 = 1$. $y$: $-1 \cdot 1 - 1 \cdot 2 = -3$. $z$: $1 \cdot 1 - 0 \cdot 1 = 1$.
>
> $$
> x - 3y + z = d
> $$
>
> **O $d$**, com $(0, 1, 1)$: $0 - 3 + 1 = -2$.
>
> $$
> x - 3y + z = -2
> $$
>
> Confira com a reta toda: $(1 + t) - 6 + (3 - t) = -2$, para qualquer $t$.

**12.** Como estão as retas $(1 + 2t,\ t,\ 3)$ e $(2,\ 1 + s,\ 5 - s)$?

> [!resposta] Ver a resolução
>
> **São paralelas?** As direções são $(2, 1, 0)$ e $(0, 1, -1)$. Uma não é múltiplo da outra. **Não.**
>
> **Cruzam-se?** Iguale as coordenadas.
>
> Primeira: $1 + 2t = 2$, então $t = 0,5$.
>
> Segunda: $t = 1 + s$, então $s = -0,5$.
>
> Terceira: a primeira reta tem $z = 3$. A outra tem $5 - s = 5,5$.
>
> $$
> 3 \ne 5,5
> $$
>
> **Não.**
>
> Nem paralelas nem cruzadas: são **reversas**. Uma passa por cima da outra, como um viaduto e a rua de baixo.

**13.** Ache o plano que passa pela origem e pela reta comum a $x + y = 2$ e $y + z = 3$.

> [!resposta] Ver a resolução
>
> Em vez de achar a reta, use o **feixe**: toda mistura das duas equações é um plano que contém a reta comum.
>
> $$
> (x + y - 2) + k(y + z - 3) = 0
> $$
>
> Falta escolher o $k$ que faz passar pela origem. Troque as três letras por 0:
>
> $$
> -2 - 3k = 0 \quad \Rightarrow \quad k = -\frac{2}{3}
> $$
>
> Volte e multiplique tudo por 3:
>
> $$
> 3(x + y - 2) - 2(y + z - 3) = 0
> $$
>
> $$
> 3x + y - 2z = 0
> $$
>
> Os números sozinhos, $-6$ e $+6$, cancelaram, como tem de ser em um plano pela origem.
>
> Confira com dois pontos da reta comum. $(2, 0, 3)$: $6 + 0 - 6 = 0$. $(1, 1, 2)$: $3 + 1 - 4 = 0$.

**14.** Para que $k$ os planos $x + y = 3$, $y + z = 5$ e $x - z = k$ têm pontos em comum?

> [!resposta] Ver a resolução
>
> A terceira equação tem $x$ e $z$. Tente fabricá-la com as outras duas: subtraia a segunda da primeira.
>
> $$
> (x + y) - (y + z) = 3 - 5
> $$
>
> $$
> x - z = -2
> $$
>
> Quem cumpre as duas primeiras **já** tem $x - z = -2$.
>
> **Com $k = -2$:** o terceiro plano não pede nada de novo. Os três dividem uma **reta** inteira.
>
> **Com outro $k$:** seria $x - z = -2$ e $x - z = k$ ao mesmo tempo. Impossível, sem ponto em comum.
>
> Nesse caso eles se cruzam dois a dois, em três retas paralelas. Formam um **prisma**, como uma barra de chocolate triangular.
>
> Confira com um ponto: $x = 0$, $y = 3$, $z = 2$ cumpre as duas primeiras, e $x - z = -2$.

**15.** O Sol brilha na direção $(1, 1, -2)$. Onde cai a sombra da ponta de um mastro em $(3, 4, 10)$?

> [!resposta] Ver a resolução
>
> A luz passa pela ponta do mastro e segue na direção dela. É uma reta:
>
> $$
> (3 + t,\ 4 + t,\ 10 - 2t)
> $$
>
> A sombra está onde ela toca o chão, $z = 0$:
>
> $$
> 10 - 2t = 0 \quad \Rightarrow \quad t = 5
> $$
>
> Volte com $t = 5$:
>
> $$
> (8, 9, 0)
> $$
>
> A sombra cai em **$(8, 9, 0)$**.
>
> Confira o comprimento dela no chão: do pé do mastro, $(3, 4, 0)$, são $(5, 5)$, ou uns 7,1. O mastro tem 10.

## Muito difícil

**16.** Ache a reta por $(1, 2, 1)$ que encontra o eixo $x$ **e** a reta $(0, t, 3)$.

> [!resposta] Ver a resolução
>
> A reta procurada encontra o eixo $x$. Então ela está inteira no plano que contém o ponto $(1, 2, 1)$ e o eixo $x$.
>
> **Esse plano.** Ele contém o eixo $x$, e por isso o $x$ não aparece na equação. No ponto, $y = 2$ e $z = 1$:
>
> $$
> y = 2z
> $$
>
> **Onde ele corta a outra reta**, $(0, t, 3)$:
>
> $$
> t = 2 \cdot 3 = 6 \quad \Rightarrow \quad (0, 6, 3)
> $$
>
> A reta pedida tem de passar por aí.
>
> **A direção**, de $(1, 2, 1)$ a $(0, 6, 3)$:
>
> $$
> (-1, 4, 2)
> $$
>
> $$
> (1 - t,\ 2 + 4t,\ 1 + 2t)
> $$
>
> Confira o encontro com o eixo $x$. Em $t = -\frac{1}{2}$: $(1,5;\ 0;\ 0)$. As duas últimas zeram juntas: está no eixo.

**17.** Um cubo de lado 1 é cortado pelo plano $x + y + z = \frac{3}{2}$. Que figura aparece, e com que área?

> [!resposta] Ver a resolução
>
> **Onde o plano corta as arestas.** Em uma aresta do cubo, duas letras são 0 ou 1, e a terceira anda. Com $x = 1$ e $z = 0$: $y = \frac{1}{2}$, o **meio** da aresta. Com $x = 0$ e $z = 0$, $y$ teria de ser $1,5$: não corta.
>
> Ele corta exatamente 6 arestas, todas no meio. São as que têm um 0 e um 1.
>
> **O lado.** Dois cortes vizinhos, $\left(1, \frac{1}{2}, 0\right)$ e $\left(\frac{1}{2}, 1, 0\right)$:
>
> $$
> \sqrt{\frac{1}{4} + \frac{1}{4}} = \frac{\sqrt{2}}{2}
> $$
>
> São seis lados iguais, e, por simetria, ângulos iguais: um **hexágono regular**.
>
> **A área** do hexágono de lado $L$ é $\frac{3\sqrt{3}}{2}L^2$, com $L^2 = \frac{1}{2}$:
>
> $$
> \frac{3\sqrt{3}}{2} \cdot \frac{1}{2} = \frac{3\sqrt{3}}{4} \approx 1,30
> $$
>
> É maior que uma face, que tem área 1.
>
> Confira os extremos: a maior distância dentro dele é $2L = \sqrt{2}$, a diagonal de uma face.

**18.** Ache os planos que dividem ao meio os ângulos entre $2x + 2y + z = 0$ e $z = 0$.

> [!resposta] Ver a resolução
>
> Um plano que divide o ângulo ao meio é feito dos pontos à **mesma distância** dos dois.
>
> **Até $2x + 2y + z = 0$:** a normal mede $\sqrt{4 + 4 + 1} = 3$.
>
> **Até $z = 0$:** é $\lvert z \rvert$.
>
> $$
> \frac{\lvert 2x + 2y + z \rvert}{3} = \lvert z \rvert
> $$
>
> **Sinais iguais:**
>
> $$
> 2x + 2y + z = 3z \quad \Rightarrow \quad x + y - z = 0
> $$
>
> **Sinais contrários:**
>
> $$
> 2x + 2y + z = -3z \quad \Rightarrow \quad x + y + 2z = 0
> $$
>
> São os dois planos.
>
> **Confira** se são perpendiculares entre si, como sempre acontece. As normais: $(1, 1, -1) \cdot (1, 1, 2) = 1 + 1 - 2 = 0$.
>
> E um ponto do primeiro, $(1, 0, 1)$: até um plano, $\frac{3}{3} = 1$. Até o outro, 1.

**19.** Que plano por $(1, 2, 3)$ corta, com os eixos positivos, o tetraedro de **menor** volume?

> [!resposta] Ver a resolução
>
> Chame os cortes nos eixos de $a$, $b$ e $c$. O plano passa por $(1, 2, 3)$:
>
> $$
> \frac{1}{a} + \frac{2}{b} + \frac{3}{c} = 1
> $$
>
> O volume do tetraedro é $\frac{abc}{6}$. Queremos o menor.
>
> **As três parcelas** somam 1. O produto delas é:
>
> $$
> \frac{1}{a} \cdot \frac{2}{b} \cdot \frac{3}{c} = \frac{6}{abc}
> $$
>
> Para $abc$ ser o **menor**, esse produto tem de ser o **maior**. Com soma fixa, o produto é máximo quando as parcelas são iguais: $\frac{1}{3}$ cada.
>
> $$
> \frac{1}{a} = \frac{1}{3} \;\Rightarrow\; a = 3 \qquad \frac{2}{b} = \frac{1}{3} \;\Rightarrow\; b = 6 \qquad \frac{3}{c} = \frac{1}{3} \;\Rightarrow\; c = 9
> $$
>
> $$
> \frac{x}{3} + \frac{y}{6} + \frac{z}{9} = 1
> $$
>
> O volume: $\frac{3 \cdot 6 \cdot 9}{6} = 27$.
>
> Confira com outro plano pelo ponto, com $a = 2$, $b = 8$ e $c = 12$: $\frac{1}{2} + \frac{1}{4} + \frac{1}{4} = 1$, e o volume é 32. Maior.

**20.** Em quantas partes, no máximo, 4 planos dividem o espaço?

> [!resposta] Ver a resolução
>
> **Com 3 planos**, em posição geral, como as três paredes de um canto: cada um dobra o número de partes. $2 \cdot 2 \cdot 2 = 8$.
>
> **O quarto plano.** Ele corta cada um dos outros três em uma **reta**. Olhe só para dentro dele: é um plano com 3 retas, que o dividem em:
>
> $$
> 1 + 1 + 2 + 3 = 7 \text{ regiões}
> $$
>
> **Cada região** dele atravessa um pedaço do espaço e o parte em dois. Então ele acrescenta 7 partes:
>
> $$
> 8 + 7 = 15
> $$
>
> São **15**.
>
> Confira: dobrar outra vez daria 16. Falta uma, porque o quarto plano não consegue passar pelas 8 partes, só por 7.

## Errou algum? Volte aqui

- **1, 4 e 15:** [Retas no espaço](/conceitos/retas-no-espaco)
- **2 e 3:** [Vetor normal e equação do plano](/conceitos/equacao-do-plano)
- **6 e 11:** [Plano por três pontos](/conceitos/plano-por-tres-pontos)
- **8, 12 e 16:** [Duas retas no espaço](/conceitos/duas-retas-no-espaco)
- **7:** [Reta e plano](/conceitos/reta-e-plano)
- **5, 9 e 18:** [Dois planos](/conceitos/dois-planos)
- **10 e 19:** [Equações paramétricas e segmentária do plano](/conceitos/equacoes-parametricas-do-plano)
- **14, 17 e 20:** [Três planos](/conceitos/tres-planos)
- **13:** [Feixe de planos](/conceitos/feixe-de-planos)
