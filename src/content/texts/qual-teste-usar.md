> [!definicao]
>
> O teste é decidido pelo **tipo da resposta** e pelo **desenho do estudo**, e não pelo resultado que você gostaria de ter.

> [!analogia] O atendente do balcão
>
> “É para presente? É para homem ou mulher? Até quanto?” Três perguntas, e ele vai direto à prateleira. Quem entra dizendo “quero o melhor produto” sai com o mais caro. Com os testes é igual: chegue com as três respostas prontas.

```figura
titulo: As três perguntas
plano: 0 10 0 9.4
altura: 330
eixos: nenhum
passo: Primeiro: a resposta é medida ou categoria?
retangulo ambar: 2.6 7.9 4.8 1.1 | o que se mede? @ 5 8.45
seta verde: 3.8 7.8 2.7 6.9
seta lilas: 6.2 7.8 7.3 6.9
texto verde: 2.5 6.4 | número
texto lilas: 7.5 6.4 | categoria
passo: Número: quantos grupos?
retangulo neutro: 2.6 7.9 4.8 1.1 | o que se mede? @ 5 8.45
seta verde: 3.8 7.8 2.7 6.9
texto verde: 2.5 6.4 | número
texto verde: 5 5 | um grupo: t de uma amostra
texto verde: 5 3.8 | dois: t de Welch
texto verde: 5 2.6 | dois, mesmas pessoas: pareado
texto verde: 5 1.4 | três ou mais: ANOVA
passo: Categoria: quantas opções?
retangulo neutro: 2.6 7.9 4.8 1.1 | o que se mede? @ 5 8.45
seta lilas: 6.2 7.8 7.3 6.9
texto lilas: 7.5 6.4 | categoria
texto lilas: 5 4.6 | sim ou não: proporções
texto lilas: 5 3.2 | várias: qui-quadrado
```

## A resposta é um número

| Comparar | Teste |
| --- | --- |
| com um valor fixo | [t de uma amostra](/conceitos/teste-para-uma-media) |
| dois grupos | [t de Welch](/conceitos/comparar-duas-medias) |
| antes e depois | [t pareado](/conceitos/teste-pareado) |
| três ou mais grupos | [ANOVA](/conceitos/anova) |
| com outra medida | [correlação](/conceitos/correlacao-de-pearson) ou [reta](/conceitos/reta-de-regressao) |

Dados muito tortos e poucos? A versão [não paramétrica](/conceitos/testes-nao-parametricos) de cada um.

## A resposta é uma categoria

| Comparar | Teste |
| --- | --- |
| uma proporção com um valor | [z](/conceitos/teste-para-proporcoes) |
| duas proporções | [z](/conceitos/teste-para-proporcoes) |
| tabelas maiores | [qui-quadrado](/conceitos/teste-qui-quadrado) |
| contagens com um modelo | qui-quadrado |
| poucos casos | exato de Fisher |
| prever com várias pistas | [logística](/conceitos/regressao-logistica-em-formulas) |

## Passo a passo com quatro casos

### 1. “O tempo de entrega médio passa de 30 minutos?”

número, um grupo: **t de uma amostra**

### 2. “O aplicativo novo tem mais cliques que o velho?”

sim ou não, dois grupos: **duas proporções**

### 3. “A dor diminuiu depois da fisioterapia?”

número, mesmas pessoas: **pareado** (nota de 0 a 10: Wilcoxon)

### 4. “O salário varia entre as cinco regiões?”

número, cinco grupos: **ANOVA**, com o logaritmo do salário

```conta
O caso 1 levado até o fim
n = 16 \quad \bar{x} = 33 \quad s = 6 | dezesseis entregas, contra a referência de 30 minutos
EP = \frac{6}{\sqrt{16}} = 1,5 | o erro padrão
t = \frac{33 - 30}{1,5} = 2,0 | a diferença em erros padrão
2,0 > 1,75 | limite de **um** lado, com 15 graus: a pergunta era “passa de 30?”
33 - 30 = 3 | a resposta útil: uns 3 minutos a mais
```

> [!atencao] Escolher depois de ver
>
> Fazer cinco testes e mostrar o que deu $p < 0{,}05$ não é escolher: é [p-hacking](/conceitos/p-hacking). Escreva o teste **antes** de coletar.

> [!nao] Quase todos são o mesmo
>
> Teste t, ANOVA, correlação e regressão são casos de **um** modelo: a [regressão com várias variáveis](/conceitos/regressao-com-varias-variaveis). O teste t é uma reta com $x$ valendo 0 ou 1. Se aprender bem um, ganha os outros.

```conta
O teste t escondido em uma reta
(0, 4) \ (0, 6) \ (1, 9) \ (1, 11) | $x = 0$ é o grupo velho, e $x = 1$, o novo
\bar{x} = 0,5 \qquad \bar{y} = 7,5 | as médias de tudo
1,75 + 0,75 + 0,75 + 1,75 = 5 | os produtos dos desvios
b = \frac{5}{4 \cdot 0,25} = 5 | a inclinação da reta
10 - 5 = 5 | a diferença das médias dos grupos: o mesmo número
```

> [!sim] Talvez nem precise de teste
>
> Se a pergunta é “quanto?”, dê um [intervalo](/conceitos/intervalo-de-confianca). Se é “qual usar amanhã?”, compare custos e ganhos. O teste responde só a “pode ser acaso?”.

## Treine

**1.** Fumantes e não fumantes: a proporção com tosse é igual?

> [!resposta] Ver a resposta
>
> A resposta é “tosse: sim ou não”, e são dois grupos de pessoas diferentes.
>
> **Duas proporções** (ou qui-quadrado 2 × 2, que dá $z^2$).

**2.** Quatro rações, peso final dos frangos.

> [!resposta] Ver a resposta
>
> A resposta é um número (o peso), e são quatro grupos de frangos diferentes.
>
> **ANOVA**, com $4 - 1 = 3$ graus em cima.

**3.** As vendas por dia da semana são iguais? Você tem contagens de pedidos.

> [!resposta] Ver a resposta
>
> São contagens comparadas com um modelo (todos os dias iguais). Com 700 pedidos, o esperado é $\frac{700}{7} = 100$ por dia.
>
> **Qui-quadrado de aderência**, com $7 - 1 = 6$ graus.
