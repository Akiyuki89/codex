> [!definicao]
>
> A **mediana** é o valor central dos dados **em ordem**. Se $n$ é ímpar, é o da posição $\frac{n+1}{2}$. Se é par, é a média dos dois do meio.

> [!analogia] A foto da turma
>
> O fotógrafo põe todos em fila, do mais baixo ao mais alto, e chama quem está **no meio**. Se o mais alto da fila for trocado por um jogador de basquete, o do meio continua sendo a mesma pessoa. A média da altura subiu. A mediana nem piscou.

```figura
titulo: O extremo puxa a média, e não a mediana
plano: -0.8 20.8 -2.2 2.6
altura: 200
eixos: x
marcas: 2 0
controle: m 7 20 8 1
leitura: 2, 3, 5, 6 e {m}: mediana 5, média {(16+m)/5}
ponto verde: 2 0
ponto verde: 3 0
ponto verde: 6 0
ponto ambar: m 0
ponto lilas: 5 0
seta lilas: 5 1.6 5 0.3 | mediana @ 4.4 2.2
seta ambar: (16+m)/5 -1.7 (16+m)/5 -0.9
```

## Passo a passo

**Salários em milhares: 4, 2, 30, 3, 5.**

### 1. Ordene

$2, 3, 4, 5, 30$

### 2. Ache o meio

são 5: o 3º

### 3. Resposta

mediana 4

A média é $8{,}8$: mais que o dobro do que ganham quatro das cinco pessoas.

**Com quantidade par:** $2, 3, 4, 5$. Os do meio são 3 e 4: mediana $3{,}5$.

```conta
As duas posições
\frac{n + 1}{2} = \frac{5 + 1}{2} = 3 | com 5 dados: sobram 2 de cada lado do terceiro
\frac{n + 1}{2} = \frac{4 + 1}{2} = 2,5 | com 4 dados: entre o segundo e o terceiro
\frac{3 + 4}{2} = 3,5 | a média desses dois
\bar{x} = \frac{2 + 3 + 4 + 5 + 30}{5} = \frac{44}{5} = 8,8 | a média dos salários, para comparar
```

> [!atencao] Esqueceu de ordenar
>
> Pegar o do meio na lista **bagunçada** (4, 2, **30**, 3, 5) dá 30. É o erro número um.

## Pela tabela

Com muitos dados repetidos, use a [frequência acumulada](/conceitos/tabela-de-frequencias): a mediana é o primeiro valor em que o acumulado chega à metade.

```conta
Os 20 alunos e seus irmãos
\frac{20}{2} = 10 | metade dos alunos
F(0) = 4 \qquad F(1) = 12 | acumulado: com 1 irmão, já passou de 10
\text{mediana} = 1 | o décimo e o décimo primeiro têm 1 irmão
```

## Por que ela resiste

Para mover a **média** até onde quiser, basta estragar **um** dado. Para mover a **mediana** até onde quiser, é preciso estragar **metade** deles. O nome técnico é ponto de ruptura: 0% contra 50%.

## O menor total de distâncias

A mediana é o ponto que deixa mínima a soma das **distâncias** $\sum|x_i - c|$.

**Exemplo:** casas nos km 1, 2, 3, 10 e 20 de uma estrada. Onde pôr o ponto de ônibus para a soma das caminhadas ser a menor? Na casa do **km 3**. Mudar 1 km para a direita aproxima 2 casas e afasta 3.

```conta
Somar as caminhadas
c = 3:\quad 2 + 1 + 0 + 7 + 17 = 27 | no km 3, a mediana
c = 2:\quad 1 + 0 + 1 + 8 + 18 = 28 | no km 2, um a mais
c = 4:\quad 3 + 2 + 1 + 6 + 16 = 28 | no km 4, também
c = 7,2:\quad 6,2 + 5,2 + 4,2 + 2,8 + 12,8 = 31,2 | na média, pior ainda
```

```conta
Por que é sempre a mediana
-1 \cdot (\text{casas à direita}) + 1 \cdot (\text{casas à esquerda}) | o que muda no total ao andar 1 km para a direita
\text{direita} > \text{esquerda} \Rightarrow \text{o total cai} | vale a pena continuar andando
\text{direita} < \text{esquerda} \Rightarrow \text{o total sobe} | passou do ponto: volte
\text{direita} = \text{esquerda} | o melhor lugar tem metade de cada lado: a mediana
```

> [!nao] O preço da resistência
>
> Se os dados são um sino bem-comportado, a mediana balança mais do que a média de uma amostra para outra: o erro padrão é 25% maior. Você perde precisão para ganhar segurança.

## Medianas não somam

A mediana de $X + Y$ **não é** a soma das medianas. A média, sim, sempre soma. Se você precisa de totais (gasto do mês, tempo do projeto), a média é a ferramenta.

```conta
Um contraexemplo curto
X: 0, 0, 3 \qquad Y: 0, 3, 0 | três pessoas, dois gastos de cada uma
\text{mediana de } X = 0 \qquad \text{mediana de } Y = 0 | o do meio, em cada lista ordenada
X + Y: 0, 3, 3 | some pessoa por pessoa
\text{mediana de } X + Y = 3 \ne 0 + 0 | não somou
1 + 1 = 2 = \frac{0 + 3 + 3}{3} | as médias somam, como sempre
```

## Treine

**1.** Mediana de 7, 1, 9, 3, 5, 3, 8?

> [!resposta] Ver a resposta
>
> Ordenados: 1, 3, 3, **5**, 7, 8, 9.
>
> São 7: a posição é $\frac{7 + 1}{2} = 4$.
>
> O quarto é **5**.

**2.** Mediana de 10, 40, 20, 30?

> [!resposta] Ver a resposta
>
> Ordenados: 10, **20, 30**, 40. São 4, e os do meio são 20 e 30.
>
> $$
> \frac{20 + 30}{2} = 25
> $$

**3.** O maior valor de uma lista de 9 dobra. O que muda?

> [!resposta] Ver a resposta
>
> A média sobe: se o maior é $M$, a soma ganha mais $M$, e a média, $\frac{M}{9}$.
>
> A mediana fica igual: o quinto da fila é o mesmo.
>
> (Supondo valores positivos.)
