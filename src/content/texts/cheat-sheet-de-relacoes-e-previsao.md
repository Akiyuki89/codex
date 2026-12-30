> [!definicao]
>
> **Relacionar** é medir se duas variáveis andam juntas. **Prever** é usar uma para estimar a outra, sabendo o tamanho do erro.

> [!analogia] O amigo que sempre atrasa
>
> Você notou que, quando chove, ele demora mais (correlação). Calculou: 10 minutos a mais por hora de chuva (regressão). Hoje chove, então saiu de casa mais tarde (previsão). Ainda assim levou um livro, para o caso de a conta falhar (resíduo).

```figura
titulo: Os cinco alunos, com tudo no mesmo desenho
plano: -0.4 6.4 -0.8 12.6
altura: 280
marcas: 1 2
controle: x0 1 5 3.5 0.5
leitura: com {x0} horas, a nota prevista é {0.9+1.7*x0}, com erro típico de 1,3
entre neutro: 0.9+1.7*x-1.3 0.9+1.7*x+1.3 1 5
curva verde: 0.9+1.7*x 0 6.2
ponto lilas: 1 3
ponto lilas: 2 5
ponto lilas: 3 4
ponto lilas: 4 8
ponto lilas: 5 10
ponto ambar: x0 0.9+1.7*x0
```

## O exemplo inteiro

| Medida | Valor |
| --- | --- |
| médias | 3 e 6 |
| soma dos produtos | 17 |
| soma dos quadrados | 10 e 34 |
| [$r$](/conceitos/correlacao-de-pearson) | 0,92 |
| [Spearman](/conceitos/correlacao-de-spearman) | 0,90 |
| [reta](/conceitos/reta-de-regressao) | $0{,}9 + 1{,}7x$ |
| [$R^2$](/conceitos/coeficiente-de-determinacao) | 0,85 |
| [erro típico](/conceitos/residuos-da-regressao) | 1,30 |

## Fórmulas

$$
r = \frac{S_{xy}}{\sqrt{S_{xx}S_{yy}}} \qquad b = \frac{S_{xy}}{S_{xx}} \qquad a = \bar{y} - b\bar{x}
$$

$$
R^2 = 1 - \frac{\sum e^2}{S_{yy}} \qquad \hat{z}_y = r\,z_x
$$

Aqui $S_{xy} = \sum(x-\bar{x})(y-\bar{y})$, e $S_{xx}$ e $S_{yy}$ são as somas dos quadrados.

**[Logística](/conceitos/regressao-logistica-em-formulas):** $p = \frac{1}{1 + e^{-(a+bx)}}$, e $e^b$ multiplica as odds.

**[Suavização](/conceitos/medias-moveis-e-suavizacao):** $S_t = \alpha y_t + (1-\alpha)S_{t-1}$.

## Que ferramenta

| Variáveis | Use |
| --- | --- |
| duas medidas, em reta | Pearson e reta |
| em curva, ou postos | Spearman |
| duas categorias | [tabela](/conceitos/tabela-de-contingencia) |
| resposta sim ou não | logística |
| várias pistas | [regressão múltipla](/conceitos/regressao-com-varias-variaveis) |
| no tempo | tendência e ciclo |

> [!atencao] Lista de armadilhas
>
> [Causa](/conceitos/correlacao-nao-e-causa) que não é causa. [Simpson](/conceitos/paradoxo-de-simpson): grupos misturados. [Regressão à média](/conceitos/regressao-a-media): o extremo que volta sozinho. Previsão fora da faixa. Duas tendências que sobem juntas.

> [!sim] A ordem de trabalho
>
> Nuvem, reta, resíduos, e só então o $R^2$. Quem começa pelo $R^2$ costuma descobrir a curva tarde demais.

## Treine

**1.** $S_{xy} = 12$, $S_{xx} = 8$, $S_{yy} = 32$. $r$, $b$ e $R^2$?

> [!resposta] Ver a resposta
>
> $0{,}75$; $1{,}5$; $0{,}5625$.

**2.** $r = 0{,}4$ e alguém 2 desvios acima em $x$. Previsão em $y$?

> [!resposta] Ver a resposta
>
> $0{,}8$ desvio acima.

**3.** O $R^2$ foi de 0,70 para 0,71 com três variáveis novas. Vale a pena?

> [!resposta] Ver a resposta
>
> Provavelmente não: confira o $R^2$ ajustado.
