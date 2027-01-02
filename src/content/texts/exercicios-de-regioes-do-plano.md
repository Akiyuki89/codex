> [!analogia] O orçamento da festa
>
> “No máximo R\$ 300” e “no mínimo 20 salgados” são cercas no terreno das escolhas. Cada regra corta um pedaço. O que sobra é o que você **pode** fazer. A melhor escolha fica encostada nas cercas, em um **canto**.

```figura
titulo: Empurre o lucro até o último canto
plano: -0.6 7.2 -0.6 7
altura: 260
controle: l 0 22 12 1
leitura: lucro 3x + 4y = {l}
poligono verde: 0 0 6 0 2 4 0 5
curva ambar: (l-3*x)/4
```

## Um exercício feito do começo ao fim

Em toda questão de “melhor escolha”, a ordem é a mesma: desenhe as cercas, ache os **cantos** e teste cada um. O melhor está entre eles.

Ache o maior valor de $5x + 4y$ com $2x + y \le 8$, $x + 2y \le 7$ e $x, y \ge 0$.

```conta
Os cantos e o teste
y = 0: \; x \le 4 \;\text{e}\; x \le 7 | no chão, a primeira cerca chega antes: canto $(4, 0)$
x = 0: \; y \le 8 \;\text{e}\; y \le 3,5 | no eixo em pé, manda a segunda: canto $(0;\ 3,5)$
2x + y = 8 \;\Rightarrow\; y = 8 - 2x | o último canto é o cruzamento das duas cercas
x + 2(8 - 2x) = 7 \;\Rightarrow\; x = 3 | troque na segunda: $16 - 3x = 7$
y = 8 - 6 = 2 | o canto do cruzamento é $(3, 2)$
(0, 0): 0 \qquad (4, 0): 20 | agora teste $5x + 4y$ em cada canto
(3, 2): 15 + 8 = 23 \qquad (0;\ 3,5): 14 | o maior é **23**, em $(3, 2)$
```

Confira que o ponto cabe: $2 \cdot 3 + 2 = 8$ e $3 + 4 = 7$. Ele usa tudo das duas regras, e não sobra nada.

## Fácil

**1.** $(1, 1)$ cumpre $3x + 2y \le 6$?

> [!resposta] Ver a resolução
>
> Troque $x$ e $y$ por 1:
>
> $$
> 3 \cdot 1 + 2 \cdot 1 = 5
> $$
>
> A regra pede que seja 6 ou menos. $5 \le 6$ é verdade: **sim**, cumpre.
>
> Sobra 1 de folga, então o ponto está dentro, e não na borda.

**2.** De que lado de $x + y = 4$ fica a região $x + y > 4$?

> [!resposta] Ver a resolução
>
> Uma reta divide o plano em dois lados. Para saber qual é, teste um ponto qualquer fora dela. O mais cômodo é a origem:
>
> $$
> 0 + 0 > 4
> $$
>
> É **falso**. Então a região é o lado **que não tem** a origem: acima e à direita da reta.
>
> O sinal é $>$, sem o igual. A reta fica fora e é desenhada tracejada.
>
> Confira com $(3, 3)$: $6 > 4$, verdade. Ele está do lado certo.

**3.** Que região é $0 \le x \le 3$ e $0 \le y \le 2$?

> [!resposta] Ver a resolução
>
> Cada par de desigualdades é uma faixa.
>
> $0 \le x \le 3$: uma faixa em pé, de largura 3.
>
> $0 \le y \le 2$: uma faixa deitada, de altura 2.
>
> O que está nas duas ao mesmo tempo é um **retângulo** de 3 por 2, com os cantos $(0, 0)$, $(3, 0)$, $(3, 2)$ e $(0, 2)$.
>
> Os sinais têm o igual, então a borda entra.

**4.** Escreva como inequação: “cada bolo leva 3 ovos, cada torta leva 2, e tenho 24 ovos”.

> [!resposta] Ver a resolução
>
> Dê nomes: $b$ bolos e $t$ tortas.
>
> **Ovos usados:** cada bolo leva 3, então são $3b$. Cada torta leva 2, então são $2t$.
>
> Não pode passar de 24:
>
> $$
> 3b + 2t \le 24
> $$
>
> E não existe quantidade negativa:
>
> $$
> b \ge 0 \qquad t \ge 0
> $$
>
> Essas duas últimas são as que mais se esquecem.
>
> Confira com 4 bolos e 6 tortas: $12 + 12 = 24$. Usa todos os ovos.

**5.** Qual é o maior valor de $x + 2y$ no retângulo do exercício 3?

> [!resposta] Ver a resolução
>
> O melhor valor está em um canto. Teste os quatro:
>
> $(0, 0)$: $0$.
>
> $(3, 0)$: $3$.
>
> $(0, 2)$: $0 + 4 = 4$.
>
> $(3, 2)$: $3 + 4 = 7$.
>
> O maior é **7**, em $(3, 2)$.
>
> Aqui dava para prever: as duas letras ajudam, e as duas podem ir ao máximo juntas.

## Médio

**6.** Ache os cantos da região $x + y \le 6$, $x + 2y \le 10$, $x, y \ge 0$.

> [!resposta] Ver a resolução
>
> Os cantos são os cruzamentos das cercas que ficam dentro da região.
>
> **Origem:** $(0, 0)$.
>
> **No eixo $x$**, $y = 0$: a primeira diz $x \le 6$, e a segunda, $x \le 10$. Manda a menor: $(6, 0)$.
>
> **No eixo $y$**, $x = 0$: a primeira diz $y \le 6$, e a segunda, $y \le 5$. Manda a menor: $(0, 5)$.
>
> **As duas juntas:** $x + y = 6$ e $x + 2y = 10$. Subtraia a primeira da segunda:
>
> $$
> y = 4 \quad \Rightarrow \quad x = 2
> $$
>
> Os cantos são **$(0, 0)$, $(6, 0)$, $(2, 4)$ e $(0, 5)$**.
>
> Os outros cruzamentos, como $(10, 0)$, ficam fora: $10 + 0$ passa de 6.

**7.** Nessa região, qual é o máximo de $3x + 4y$?

> [!resposta] Ver a resolução
>
> Teste $3x + 4y$ nos quatro cantos:
>
> $(0, 0)$: $0$.
>
> $(6, 0)$: $18 + 0 = 18$.
>
> $(2, 4)$: $6 + 16 = 22$.
>
> $(0, 5)$: $0 + 20 = 20$.
>
> O máximo é **22**, em $(2, 4)$.
>
> Confira com um ponto de dentro, $(2, 3)$: dá 18. Menor, como tem de ser.

**8.** E o máximo de $x + 3y$, na mesma região?

> [!resposta] Ver a resolução
>
> Os mesmos cantos, com outra conta, $x + 3y$:
>
> $(0, 0)$: $0$.
>
> $(6, 0)$: $6$.
>
> $(2, 4)$: $2 + 12 = 14$.
>
> $(0, 5)$: $15$.
>
> Agora ganha **$(0, 5)$**, com 15.
>
> A região não mudou. Mudou o que vale cada letra: o $y$ passou a valer 3 vezes o $x$, e compensou trocar tudo por $y$.

**9.** Qual é a área dessa região?

> [!resposta] Ver a resolução
>
> Use o cadarço com os cantos em ordem: $(0, 0)$, $(6, 0)$, $(2, 4)$ e $(0, 5)$.
>
> $(0, 0) \to (6, 0)$: $0$.
>
> $(6, 0) \to (2, 4)$: $6 \cdot 4 - 2 \cdot 0 = 24$.
>
> $(2, 4) \to (0, 5)$: $2 \cdot 5 - 0 \cdot 4 = 10$.
>
> $(0, 5) \to (0, 0)$: $0$.
>
> $$
> \frac{24 + 10}{2} = 17
> $$
>
> A área é **17**.
>
> Confira cortando em $x = 2$. À esquerda, um trapézio: $\frac{5 + 4}{2} \cdot 2 = 9$. À direita, um triângulo: $\frac{4 \cdot 4}{2} = 8$. Somam 17.

**10.** Descreva com inequações o interior do triângulo $(0, 0)$, $(4, 0)$, $(0, 3)$.

> [!resposta] Ver a resolução
>
> Cada lado do triângulo é uma cerca.
>
> **O lado no eixo $y$:** o triângulo está à direita, $x > 0$.
>
> **O lado no eixo $x$:** está acima, $y > 0$.
>
> **O lado inclinado** corta os eixos em 4 e 3:
>
> $$
> \frac{x}{4} + \frac{y}{3} = 1 \quad \Rightarrow \quad 3x + 4y = 12
> $$
>
> De que lado? Teste um ponto de dentro, $(1, 1)$: $3 + 4 = 7 < 12$.
>
> $$
> x > 0 \qquad y > 0 \qquad 3x + 4y < 12
> $$
>
> Como é o **interior**, os sinais não levam o igual.

## Difícil

**11.** Uma marcenaria faz mesas (4 h de corte, 2 h de pintura, lucro R\$ 90) e bancos (2 h de corte, 2 h de pintura, lucro R\$ 60). Há 40 h de corte e 28 h de pintura. Quantos de cada?

> [!resposta] Ver a resolução
>
> Chame de $m$ as mesas e de $b$ os bancos.
>
> **Corte:** $4m + 2b \le 40$. **Pintura:** $2m + 2b \le 28$. **Lucro:** $90m + 60b$.
>
> **O cruzamento das cercas.** Subtraia a segunda da primeira:
>
> $$
> 2m = 12 \quad \Rightarrow \quad m = 6
> $$
>
> $$
> 12 + 2b = 28 \quad \Rightarrow \quad b = 8
> $$
>
> **Nos eixos.** Só mesas: o corte deixa 10, e a pintura, 14. Canto $(10, 0)$. Só bancos: o corte deixa 20, e a pintura, 14. Canto $(0, 14)$.
>
> **Teste o lucro:**
>
> $(10, 0)$: $900$. $(6, 8)$: $540 + 480 = 1020$. $(0, 14)$: $840$.
>
> **6 mesas e 8 bancos**, com lucro de **R\$ 1.020**.
>
> Confira as horas: corte $24 + 16 = 40$ e pintura $12 + 16 = 28$. Usa tudo.

**12.** Com o corte valendo ouro: quanto o lucro sobe se houver 41 h de corte?

> [!resposta] Ver a resolução
>
> Só muda a primeira cerca. O melhor canto continua sendo o cruzamento das duas:
>
> $$
> 4m + 2b = 41 \qquad 2m + 2b = 28
> $$
>
> Subtraia:
>
> $$
> 2m = 13 \quad \Rightarrow \quad m = 6,5
> $$
>
> $$
> 13 + 2b = 28 \quad \Rightarrow \quad b = 7,5
> $$
>
> **O novo lucro:**
>
> $$
> 90 \cdot 6,5 + 60 \cdot 7,5 = 585 + 450 = 1035
> $$
>
> Antes era 1.020. Subiu **R\$ 15**.
>
> Esse é o **preço-sombra** da hora de corte: vale a pena pagar até R\$ 15 por mais uma hora.
>
> (Meia mesa quer dizer uma mesa que fica pela metade para a semana seguinte.)

**13.** Dois alimentos: A tem 3 g de proteína e 1 g de fibra por porção, a R\$ 2. B tem 1 g e 1 g, a R\$ 1. Quero ao menos 9 g de proteína e 5 g de fibra. Qual é o mais barato?

> [!resposta] Ver a resolução
>
> Chame de $a$ e $b$ as porções. Agora as regras são de **no mínimo**:
>
> $$
> 3a + b \ge 9 \text{ (proteína)} \qquad a + b \ge 5 \text{ (fibra)}
> $$
>
> O custo a diminuir é $2a + b$.
>
> **O cruzamento.** Subtraia a segunda da primeira:
>
> $$
> 2a = 4 \quad \Rightarrow \quad a = 2, \; b = 3
> $$
>
> **Nos eixos.** Só B: a proteína pede 9, e a fibra, 5. Vale o maior, $(0, 9)$. Só A: a proteína pede 3, e a fibra, 5. Vale $(5, 0)$.
>
> **Teste o custo:**
>
> $(0, 9)$: $9$. $(2, 3)$: $4 + 3 = 7$. $(5, 0)$: $10$.
>
> **2 porções de A e 3 de B**, por **R\$ 7**.
>
> Confira: proteína $6 + 3 = 9$ e fibra $2 + 3 = 5$. Exatamente o pedido.

**14.** Pode haver mais de uma melhor escolha?

> [!resposta] Ver a resolução
>
> **Sim.** Imagine a reta do lucro sendo empurrada para longe da origem. Em geral, a última coisa que ela toca é um canto. Mas, se ela é **paralela** a uma cerca, a última coisa que toca é o lado inteiro.
>
> **Exemplo**, na região do exercício 6, com lucro $x + y$. Uma das cercas é $x + y \le 6$, que tem a mesma inclinação.
>
> $(6, 0)$: $6$. $(2, 4)$: $6$. E no meio, $(4, 2)$: $6$.
>
> Todo o lado de $(6, 0)$ a $(2, 4)$ empata em 6.
>
> Mesmo assim, testar só os cantos continua certo: eles estão entre os melhores.

**15.** Por que o máximo não fica no meio da região?

> [!resposta] Ver a resolução
>
> **No meio da região** há espaço para todo lado. Ande um pouco na direção em que o lucro cresce, e ele aumenta. Então aquele ponto não era o melhor.
>
> Isso só para quando se bate em uma **cerca**.
>
> **Encostado na cerca**, ainda dá para andar ao longo dela. Em um dos sentidos o lucro cresce (ou fica igual). Ande até a cerca acabar: é um **canto**.
>
> Ali, nos dois sentidos, ele não cresce mais.
>
> O argumento depende de o lucro ser uma conta reta, como $3x + 4y$. Com uma conta curva, como $-(x - 2)^2$, o melhor pode ficar no meio.

## Muito difícil

**16.** Ache a área da região $\lvert x \rvert + \lvert y \rvert \le 3$ e a de $\lvert x - y \rvert + \lvert x + y \rvert \le 6$.

> [!resposta] Ver a resolução
>
> **A primeira**, $\lvert x \rvert + \lvert y \rvert \le 3$. Com $y = 0$, $x$ vai de $-3$ a 3. Com $x = 0$, $y$ também. Ligando os quatro pontos, sai um quadrado em pé, apoiado na ponta.
>
> As diagonais medem 6. A área de um quadrado pelas diagonais:
>
> $$
> \frac{6 \cdot 6}{2} = 18
> $$
>
> **A segunda**, $\lvert x - y \rvert + \lvert x + y \rvert \le 6$. Teste com números: $(3, 1)$ dá $2 + 4 = 6$, e $(1, 3)$ dá $2 + 4 = 6$. É sempre o **dobro do maior** entre $\lvert x \rvert$ e $\lvert y \rvert$.
>
> Então a regra diz que o maior dos dois é no máximo 3, ou seja, os dois são:
>
> $$
> \lvert x \rvert \le 3 \qquad \lvert y \rvert \le 3
> $$
>
> É um quadrado comum, de $-3$ a 3, com lado 6:
>
> $$
> 6 \cdot 6 = 36
> $$
>
> As áreas são **18** e **36**.

**17.** Maximize $x + y$ com $2x + y \le 7$, $x + 3y \le 9$ e $x, y \ge 0$ **inteiros**.

> [!resposta] Ver a resolução
>
> **Sem exigir inteiros.** Cruze $2x + y = 7$ com $x + 3y = 9$. Da primeira, $y = 7 - 2x$:
>
> $$
> x + 21 - 6x = 9 \quad \Rightarrow \quad x = \frac{12}{5}, \; y = \frac{11}{5}
> $$
>
> A soma é $\frac{23}{5} = 4,6$. É o melhor valor possível na região toda.
>
> **Com inteiros**, a soma é um inteiro e não passa de $4,6$. Então é no máximo **4**.
>
> **Chega a 4?** Teste $(2, 2)$: $2 \cdot 2 + 2 = 6 \le 7$ e $2 + 6 = 8 \le 9$. Serve. $(3, 1)$: $7 \le 7$ e $6 \le 9$. Também.
>
> A resposta é **4**, em $(2, 2)$ ou $(3, 1)$.
>
> Arredondar o canto deu certo aqui, com $(2, 2)$. Nem sempre dá: às vezes o arredondado cai fora da região ou longe do melhor inteiro.

**18.** Prove que nenhuma mistura é melhor: com $x + 2y \le 10$ e $3x + y \le 15$, mostre que $2x + 3y \le 17$ usando só somas das duas regras.

> [!resposta] Ver a resolução
>
> Some as duas regras com pesos $a$ e $b$, positivos, até o lado esquerdo virar $2x + 3y$:
>
> $$
> a(x + 2y) + b(3x + y) = 2x + 3y
> $$
>
> Compare as letras:
>
> $$
> a + 3b = 2 \qquad 2a + b = 3
> $$
>
> Da segunda, $b = 3 - 2a$. Troque: $a + 9 - 6a = 2$, então $a = \frac{7}{5}$ e $b = \frac{1}{5}$.
>
> **Os lados direitos**, com os mesmos pesos:
>
> $$
> 2x + 3y \le \frac{7}{5} \cdot 10 + \frac{1}{5} \cdot 15 = 14 + 3 = 17
> $$
>
> Nenhuma mistura passa de 17. Está provado, sem testar cantos.
>
> **Chega a 17?** O canto $(4, 3)$ cumpre as duas: $4 + 6 = 10$ e $12 + 3 = 15$. E dá $8 + 9 = 17$. É o máximo.
>
> Os pesos são os “preços” de cada recurso: mais 1 no primeiro limite renderia $\frac{7}{5}$.

**19.** Quantas partes 5 retas podem formar no plano, no máximo? E $n$ retas?

> [!resposta] Ver a resolução
>
> Conte quantas partes cada reta nova acrescenta.
>
> **Sem retas:** 1 parte, o plano inteiro.
>
> **A reta de número $n$**, no melhor caso, cruza todas as $n - 1$ anteriores em pontos diferentes. Esses pontos a dividem em $n$ pedaços. Cada pedaço corta uma região em duas: **$n$ partes a mais**.
>
> $$
> 1 + (1 + 2 + 3 + \cdots + n)
> $$
>
> A soma de 1 a $n$ é $\frac{n(n + 1)}{2}$:
>
> $$
> 1 + \frac{n(n + 1)}{2}
> $$
>
> **Com 5 retas:**
>
> $$
> 1 + \frac{5 \cdot 6}{2} = 1 + 15 = 16
> $$
>
> Confira os primeiros: 1 reta dá 2, 2 retas dão 4, e 3 retas dão 7. Com 3, não são 8.

**20.** Uma refinaria transporta de duas fábricas (com 30 e 20 caminhões) para duas lojas (que pedem 25 cada). Custos: F1→L1 4, F1→L2 6, F2→L1 5, F2→L2 3. Ache o mínimo.

> [!resposta] Ver a resolução
>
> São quatro quantidades, mas estão amarradas. Chame de $x$ os caminhões de F1 para L1. O resto sai daí:
>
> **F1 → L2:** F1 tem 30, e sobram $30 - x$.
>
> **F2 → L1:** L1 pede 25, e faltam $25 - x$.
>
> **F2 → L2:** L2 pede 25, e já chegaram $30 - x$. Faltam $25 - (30 - x) = x - 5$.
>
> **O custo:**
>
> $$
> 4x + 6(30 - x) + 5(25 - x) + 3(x - 5)
> $$
>
> Junte os $x$: $4 - 6 - 5 + 3 = -4$. Junte os números: $180 + 125 - 15 = 290$.
>
> $$
> 290 - 4x
> $$
>
> Quanto maior o $x$, menor o custo. Nenhuma quantidade pode ser negativa: $25 - x \ge 0$ diz que $x$ vai no máximo a 25.
>
> $$
> 290 - 4 \cdot 25 = 190
> $$
>
> O mínimo é **190**: F1 manda 25 para L1 e 5 para L2, e F2 manda 20 para L2.
>
> Confira: $4 \cdot 25 + 6 \cdot 5 + 3 \cdot 20 = 100 + 30 + 60 = 190$.

## Errou algum? Volte aqui

- **1, 2, 3, 4, 9, 10, 16 e 19:** [Semiplanos: a reta como fronteira](/conceitos/semiplanos)
- **5, 6, 7, 8, 11, 12, 13, 14, 15, 17, 18 e 20:** [Programação linear: a melhor escolha](/conceitos/programacao-linear)
