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

> [!atencao] Escolher depois de ver
>
> Fazer cinco testes e mostrar o que deu $p < 0{,}05$ não é escolher: é [p-hacking](/conceitos/p-hacking). Escreva o teste **antes** de coletar.

> [!nao] Quase todos são o mesmo
>
> Teste t, ANOVA, correlação e regressão são casos de **um** modelo: a [regressão com várias variáveis](/conceitos/regressao-com-varias-variaveis). O teste t é uma reta com $x$ valendo 0 ou 1. Se aprender bem um, ganha os outros.

> [!sim] Talvez nem precise de teste
>
> Se a pergunta é “quanto?”, dê um [intervalo](/conceitos/intervalo-de-confianca). Se é “qual usar amanhã?”, compare custos e ganhos. O teste responde só a “pode ser acaso?”.

## Treine

**1.** Fumantes e não fumantes: a proporção com tosse é igual?

> [!resposta] Ver a resposta
>
> Duas proporções (ou qui-quadrado 2 × 2).

**2.** Quatro rações, peso final dos frangos.

> [!resposta] Ver a resposta
>
> ANOVA.

**3.** As vendas por dia da semana são iguais? Você tem contagens de pedidos.

> [!resposta] Ver a resposta
>
> Qui-quadrado de aderência.
