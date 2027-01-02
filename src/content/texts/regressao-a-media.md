> [!definicao]
>
> **Regressão à média** é a tendência de um valor extremo ser seguido por outro mais próximo da média, sempre que a [correlação](/conceitos/correlacao-de-pearson) entre as duas medidas não é perfeita. Em escores z:

$$
E(z_2 \mid z_1) = r\,z_1
$$

> [!analogia] O primeiro restaurante da viagem
>
> Você entra em um lugar qualquer e come **a melhor refeição da vida**. Volta no dia seguinte e... é só boa. O cozinheiro piorou? Não. Na primeira vez, tudo deu certo ao mesmo tempo: o peixe do dia, o cozinheiro inspirado, sua fome. Voltar a acontecer tudo junto é que seria estranho.

```figura
titulo: Os extremos de hoje, amanhã
plano: -3.3 3.3 -3.3 3.3
altura: igual
marcas: 1 1
controle: r 0 1 0.6 0.1
leitura: quem ficou em 2 na primeira medida fica, em média, em {2*r} na segunda
tracejado neutro: -3.2 -3.2 3.2 3.2
curva verde: r*x -3.2 3.2
segmento ambar: 2 0 2 2*r
ponto ambar: 2 2*r
ponto neutro: 2 2
```

## Por que acontece

$$
\text{resultado} = \text{habilidade} + \text{sorte}
$$

Quem ficou em primeiro lugar entre 1000 é, provavelmente, bom **e** sortudo. Na próxima, a habilidade continua. A sorte é sorteada de novo, e o esperado dela é **zero**.

```conta
Da habilidade ao $r$
X_1 = H + S_1 \qquad X_2 = H + S_2 | a mesma habilidade, duas sortes independentes
\text{Cov}(X_1, X_2) = \text{Var}(H) | só a habilidade é comum às duas provas
r = \frac{\text{Var}(H)}{\text{Var}(H) + \text{Var}(S)} | divida pela variância de uma prova
\frac{112,5}{112,5 + 112,5} = 0,5 | habilidade e sorte com o mesmo peso
\sqrt{112,5 + 112,5} = \sqrt{225} = 15 | o desvio das notas, como no exemplo abaixo
```

E a previsão $r\,z_1$ é a [reta de regressão](/conceitos/reta-de-regressao) em escores z: com médias 0 e desvios 1, sobra $b = r$ e $a = 0$.

## Passo a passo

**Provas com média 60, desvio 15 e correlação 0,5 entre a primeira e a segunda. Quem tirou 90 na primeira deve tirar quanto?**

### 1. Escore z

$\frac{90 - 60}{15} = 2$

### 2. Multiplique por r

$0{,}5 \cdot 2 = 1$

### 3. Volte para a escala

$60 + 15 = 75$

Continua acima da média, mas perdeu metade da vantagem. E quem tirou 30 deve **subir** para 45, sem estudar mais.

```conta
A conta de quem tirou 30
z = \frac{30 - 60}{15} = -2 | dois desvios abaixo
0,5 \cdot (-2) = -1 | a previsão em desvios
60 + 15 \cdot (-1) = 45 | de volta à escala das notas
```

## A armadilha do elogio

Instrutores de voo contaram a Daniel Kahneman: “quando elogio um pouso ótimo, o próximo é pior. Quando grito por um péssimo, o próximo melhora. Logo, gritar funciona.” Era só regressão à média. O pouso seguinte seria mais comum **de qualquer jeito**.

A vida nos premia por punir e nos pune por premiar.

## Onde ela engana

- **O remédio milagroso:** as pessoas o tomam no **pior** dia da gripe. No dia seguinte, melhoram.
- **O radar na esquina:** instalado onde houve mais acidentes no ano passado. No ano seguinte, há menos.
- **O técnico novo:** contratado depois de seis derrotas seguidas.
- **O segundo disco,** o segundo filme, o segundo ano do novato.

Tudo isso pode ter efeito de verdade. A comparação “antes e depois” é que **não prova**. Por isso se usa um [grupo de controle](/conceitos/experimento-controlado): ele também regride, e a diferença entre os dois é o efeito real.

```conta
O efeito real, com um grupo de controle
30 \to 48 | o grupo que fez aula de reforço subiu 18
30 \to 45 | o grupo parecido, sem reforço, subiu 15 sozinho
18 - 15 = 3 | o reforço vale 3 pontos, e não 18
```

> [!atencao] Não é a falácia do apostador
>
> Na [falácia](/conceitos/falacia-do-apostador), acha-se que o azar vai **compensar** o que passou. Aqui, nada compensa: depois de 90, não se espera 30. Espera-se 75, que é só menos extremo.

> [!nao] E todo mundo vai virar mediano?
>
> Não. O espalhamento da turma continua igual: alguns dos medianos de hoje terão sorte amanhã e serão os novos extremos. Vale também ao contrário: quem foi muito bem na **segunda** tinha ido só bem na primeira.

> [!sim] De onde veio o nome
>
> Em 1886, Francis Galton mediu pais e filhos. Pais muito altos tinham filhos altos, mas **menos** altos que eles. Chamou de “regressão à mediocridade”. O nome pegou, e hoje batiza até a [reta](/conceitos/reta-de-regressao).

## Treine

**1.** $r = 0{,}8$, e alguém ficou 2,5 desvios acima. Previsão para a próxima?

> [!resposta] Ver a resposta
>
> $$
> 0{,}8 \cdot 2{,}5 = 2
> $$
>
> **2 desvios acima.**

**2.** Com $r = 0$, qual a previsão?

> [!resposta] Ver a resposta
>
> $0 \cdot z_1 = 0$: zero desvios da média.
>
> **A média**: foi só sorte.

**3.** Dez lojas com as piores vendas receberam treinamento e melhoraram 12%. O que falta para concluir?

> [!resposta] Ver a resposta
>
> Um grupo de lojas igualmente ruins **sem** treinamento.
