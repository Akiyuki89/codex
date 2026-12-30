> [!definicao]
>
> O **tamanho do efeito** mede quão grande é uma diferença, sem depender da quantidade de dados. O **$d$ de Cohen** usa o desvio padrão como régua:

$$
d = \frac{\bar{x}_1 - \bar{x}_2}{s} \qquad s = \sqrt{\frac{s_1^2 + s_2^2}{2}}
$$

> [!analogia] O regime dos 100 gramas
>
> “Dieta com emagrecimento **cientificamente comprovado**!” O estudo ouviu 50 mil pessoas, e $p = 0{,}001$. Lendo a letra miúda: em um ano, perderam em média **100 gramas** a mais. O efeito existe, sem dúvida nenhuma. E não serve para nada.

```figura
titulo: Quanto um grupo cobre o outro
plano: -3.6 5.6 -0.045 0.47
altura: 260
eixos: x
marcas: 1 0
controle: d 0 2 0.5 0.1
leitura: d = {d}: quem é do grupo verde ganha de um do cinza em {100*normal(d/raiz(2))}% dos duelos
curva neutro: 0.3989*exp(-x^2/2)
area verde: 0.3989*exp(-(x-d)^2/2) -3.6 5.6
curva verde: 0.3989*exp(-(x-d)^2/2)
```

## Passo a passo

**Método A: média 73, desvio 8. Método B: média 68, desvio 6.**

### 1. Desvio combinado

$\sqrt{\frac{64 + 36}{2}} \approx 7{,}07$

### 2. Divida

$d = \frac{5}{7{,}07} \approx 0{,}71$

### 3. Leia

médio para grande

### 4. Em duelos

um aluno do A supera um do B em 69% das vezes

## A régua de Cohen

| $d$ | Chamam de | Vence o duelo |
| --- | --- | --- |
| 0,2 | pequeno | 56% |
| 0,5 | médio | 64% |
| 0,8 | grande | 71% |
| 2,0 | enorme | 92% |

O próprio Cohen avisou: são muletas. Um $d$ de $0{,}1$ em algo barato e aplicado a milhões de pessoas pode valer mais do que um de 1 em algo caríssimo.

## Outras medidas

| Situação | Medida |
| --- | --- |
| duas médias | $d$ de Cohen |
| relação | [$r$](/conceitos/correlacao-de-pearson) ou [$R^2$](/conceitos/coeficiente-de-determinacao) |
| vários grupos | $\eta^2$ da [ANOVA](/conceitos/anova) |
| duas chances | diferença, [RR](/conceitos/tabela-de-contingencia) |
| categorias | $V$ de Cramér |

## Quantos preciso tratar?

O remédio baixa o risco de 4% para 3%. A diferença é de 1 ponto, e

$$
NNT = \frac{1}{0{,}04 - 0{,}03} = 100
$$

É preciso tratar **100 pessoas** para evitar **um** caso. “Reduz o risco em 25%” e “ajuda 1 em cada 100” são a mesma coisa. A segunda frase ajuda a decidir.

> [!atencao] p e tamanho são perguntas diferentes
>
> Com $n$ gigante, qualquer $d$ dá $p$ minúsculo. Com $n$ pequeno, um $d$ enorme pode dar $p = 0{,}2$. Sempre: $\text{estatística} \approx \text{tamanho} \cdot \sqrt{n}$.

> [!sim] O melhor é o intervalo, na unidade de verdade
>
> “O novo processo economiza de 4 a 9 minutos por pedido.” Qualquer pessoa entende e decide. Compare com “$t(48) = 3{,}1$; $p = 0{,}003$”.

> [!nao] Desconfie de efeitos enormes
>
> Em estudos com pessoas, $d$ acima de 1 é raro. Se apareceu em uma amostra de 12, provavelmente é [exagero do acaso](/conceitos/poder-de-um-teste).

## Treine

**1.** Médias 105 e 100, desvio 10 nos dois. $d$?

> [!resposta] Ver a resposta
>
> $0{,}5$.

**2.** Risco de 10% para 8%. NNT?

> [!resposta] Ver a resposta
>
> 50.

**3.** $p = 0{,}0001$ e $d = 0{,}03$. O que escrever?

> [!resposta] Ver a resposta
>
> Que o efeito existe, e é pequeno demais para importar.
