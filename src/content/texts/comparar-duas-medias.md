> [!definicao]
>
> O **teste t de Welch** compara as médias de dois grupos independentes:

$$
t = \frac{\bar{x}_1 - \bar{x}_2}{\sqrt{\dfrac{s_1^2}{n_1} + \dfrac{s_2^2}{n_2}}}
$$

> [!analogia] Duas torcidas
>
> “A torcida de cá é mais alta!” Você olha: a diferença das médias é de 2 cm. Se dentro de cada torcida todo mundo tem quase a mesma altura, 2 cm saltam aos olhos. Se em cada uma há de crianças a gigantes, 2 cm **se perdem** na mistura. O que importa é a distância entre os grupos **perto da bagunça dentro** deles.

```figura
titulo: A mesma diferença, duas bagunças
plano: 48 92 -0.025 0.29
altura: 260
eixos: x
marcas: 5 0
controle: s 2 10 6 1
leitura: médias 68 e 73, desvio {s}, 25 em cada: t = {5/(s*raiz(2/25))}
curva verde: 0.3989/s*exp(-((x-68)/s)^2/2) 48 92
curva lilas: 0.3989/s*exp(-((x-73)/s)^2/2) 48 92
segmento verde: 68 0 68 0.3989/s
segmento lilas: 73 0 73 0.3989/s
```

## Passo a passo

**Método A: 25 alunos, média 73, desvio 8. Método B: 25 alunos, média 68, desvio 6.**

### 1. Diferença

$5$ pontos

### 2. Variância de cada média

$\frac{64}{25} = 2{,}56$ e $\frac{36}{25} = 1{,}44$

### 3. Erro padrão da diferença

$\sqrt{2{,}56 + 1{,}44} = 2$

### 4. Calcule t

$\frac{5}{2} = 2{,}5$

### 5. Compare

limite perto de 2,0: rejeita, com $p \approx 1{,}6\%$

**Intervalo da diferença:** $5 \pm 2{,}0 \cdot 2$: de 1 a 9 pontos. O método A é melhor, mas o ganho pode ser pequeno.

## Por que se soma na subtração

A média A balança. A B também, por conta própria. A distância entre dois barcos que balançam varia mais do que a posição de cada um. As [variâncias somam](/conceitos/propriedades-da-variancia), sempre.

```conta
Por que se soma
\text{Var}(\bar{x}_1 - \bar{x}_2) = \text{Var}(\bar{x}_1) + (-1)^2\,\text{Var}(\bar{x}_2) | o sinal de menos sai ao quadrado
= \frac{s_1^2}{n_1} + \frac{s_2^2}{n_2} | a variância de cada média
EP = \sqrt{\frac{s_1^2}{n_1} + \frac{s_2^2}{n_2}} | a raiz
\sqrt{2,56 + 1,44} = 2 \ne 1,6 + 1,2 | somam as variâncias, e não os desvios
```

## Welch ou “variâncias iguais”?

O teste clássico supõe o mesmo desvio nos dois grupos. O de **Welch** não. Quando os desvios são iguais, dão quase o mesmo. Quando não são, o clássico erra. Use Welch **sempre**.

Os graus de liberdade dele saem de uma fórmula feia, e o programa calcula. Para fazer à mão, use o menor entre $n_1 - 1$ e $n_2 - 1$: é seguro.

```conta
A fórmula feia, com os números do exemplo
\frac{(2,56 + 1,44)^2}{\frac{2,56^2}{24} + \frac{1,44^2}{24}} | variâncias das médias; 24 é $n - 1$ de cada grupo
= \frac{16}{0,273 + 0,086} | em cima, $4^2$
\approx 44,5 | graus, contra 24 pelo caminho seguro
```

> [!atencao] Dois intervalos que se tocam
>
> “As barras de erro se sobrepõem, então não há diferença.” Errado: dois intervalos de 95% podem se sobrepor um pouco, e a diferença ser significativa. Calcule o intervalo **da diferença**.

```conta
Os dois métodos se tocam, e diferem
73 \pm 2,06 \cdot 1,6 \to 69,7 \text{ a } 76,3 | o intervalo do A
68 \pm 2,06 \cdot 1,2 \to 65,5 \text{ a } 70,5 | o do B: cobre de 69,7 a 70,5 junto com o A
5 \pm 2 \cdot 2 \to 1 \text{ a } 9 | o da diferença não inclui o zero: significativo
```

> [!atencao] São as mesmas pessoas?
>
> Antes e depois, mão direita e esquerda, irmãos: os grupos **não** são independentes. Aí se usa o [teste pareado](/conceitos/teste-pareado), bem mais forte.

> [!sim] Quando são mais de dois grupos
>
> Não faça todos os pares. Comece pela [ANOVA](/conceitos/anova).

> [!nao] Diferença não é efeito
>
> Se os alunos **escolheram** o método, os do A podem já ser melhores. Só o [sorteio](/conceitos/experimento-controlado) permite dizer que foi o método.

## Treine

**1.** Médias 20 e 17, erros padrão de 0,9 e 1,2. Calcule $t$.

> [!resposta] Ver a resposta
>
> Erro padrão da diferença: $\sqrt{0{,}9^2 + 1{,}2^2} = \sqrt{0{,}81 + 1{,}44} = 1{,}5$.
>
> $$
> t = \frac{20 - 17}{1{,}5} = 2
> $$

**2.** O que acontece com $t$ se os dois desvios dobrarem?

> [!resposta] Ver a resposta
>
> $$
> \sqrt{\frac{4s_1^2}{n_1} + \frac{4s_2^2}{n_2}} = 2 \cdot EP
> $$
>
> O de baixo dobra: $t$ **cai pela metade**.

**3.** O intervalo da diferença é de $-2$ a 8. Conclusão?

> [!resposta] Ver a resposta
>
> Inconclusivo: pode ser zero, e pode ser 8.
