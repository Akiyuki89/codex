> [!definicao]
>
> **Estatística** é a área que coleta, resume e interpreta dados. A parte **descritiva** conta o que há nos dados. A **inferencial** usa os dados para falar do que não foi medido.

> [!analogia] Provar a sopa
>
> Você não toma a panela inteira para saber se falta sal. Mexe bem, prova **uma colher** e decide. Mexer bem é a boa amostra. O gosto da colher é a estatística descritiva. Dizer “a panela está sem sal” é a inferência. E provar sem mexer é a origem de quase toda pesquisa errada.

```figura
titulo: Duas estradas em sentidos opostos
plano: 0 10 0 6.4
altura: 270
eixos: nenhum
passo: Probabilidade: conheço a caixa e pergunto o que vai sair.
retangulo verde: 0.4 2 3.4 2.2 | caixa @ 2.1 3.1
seta verde: 4 3.8 6 3.8 | probabilidade @ 5 5.1
retangulo neutro: 6.2 2 3.4 2.2 | amostra @ 7.9 3.1
passo: Estatística: vejo o que saiu e pergunto como é a caixa.
retangulo neutro: 0.4 2 3.4 2.2 | caixa @ 2.1 3.1
seta ambar: 6 2.4 4 2.4 | estatística @ 5 1.1
retangulo ambar: 6.2 2 3.4 2.2 | amostra @ 7.9 3.1
```

## A mesma moeda, duas perguntas

- **Probabilidade:** a moeda é honesta. Qual a chance de sair 8 caras em 10?
- **Estatística:** saíram 8 caras em 10. A moeda é honesta?

A primeira tem resposta exata (4,4%). A segunda só pode ser respondida **com uma margem de dúvida**.

```conta
A conta da probabilidade
\binom{10}{8} = \frac{10 \cdot 9}{2} = 45 | maneiras de escolher quais 8 lançamentos dão cara
2^{10} = 1\,024 | resultados possíveis, todos com a mesma chance
\frac{45}{1\,024} \approx 0,044 | casos bons sobre o total: 4,4%
```

```conta
A conta da estatística
P(X \ge 8) = \frac{45 + 10 + 1}{1\,024} | moeda honesta: 8, 9 ou 10 caras
= \frac{56}{1\,024} \approx 0,055 | quanto o acaso explica um resultado assim, ou mais extremo
5,5\% | raro, mas não impossível: a dúvida continua, agora com tamanho
```

## O caminho de um estudo

### 1. Pergunta

o ônibus novo chega mais cedo?

### 2. Coleta

anotar 60 viagens de cada linha, em dias sorteados

### 3. Resumo

médias de 31 e 34 minutos, com gráficos

### 4. Inferência

a diferença é real ou acaso?

### 5. Decisão

vale trocar de linha?

```conta
Os passos 3 e 4 com números
34 - 31 = 3 | a diferença entre as médias, em minutos
\frac{6}{\sqrt{60}} \approx 0,77 | quanto uma média de 60 viagens balança, se o desvio é de 6 min
\sqrt{0,77^2 + 0,77^2} \approx 1,1 | o balanço da diferença: variâncias se somam
\frac{3}{1,1} \approx 2,7 | a diferença é quase 3 vezes o balanço: difícil ser acaso
```

Se o passo 2 for malfeito, nenhuma conta dos passos seguintes conserta.

## O mapa do módulo

| Pergunta | Onde |
| --- | --- |
| qual o centro? | [média](/conceitos/media-aritmetica), [mediana](/conceitos/mediana) |
| quanto varia? | [desvio padrão](/conceitos/desvio-padrao) |
| uma coisa acompanha a outra? | [correlação](/conceitos/correlacao-de-pearson) |
| qual a margem de erro? | [intervalo de confiança](/conceitos/intervalo-de-confianca) |
| foi acaso? | [teste de hipóteses](/conceitos/teste-de-hipoteses) |

> [!atencao] Um número só engana
>
> Um rio com profundidade **média** de 1 metro afoga quem tem 1,80 m. Todo resumo joga informação fora. Pergunte sempre o que ficou de fora.

> [!sim] Precisão e exatidão
>
> Um relógio 10 minutos adiantado, com segundos, é **preciso** e errado. “Umas três da tarde” é impreciso e certo. Uma amostra enorme e torta dá resultados muito precisos sobre a coisa errada.

## Treine

Descritiva ou inferencial?

**1.** “A média da turma na prova foi 6,8.”

> [!resposta] Ver a resposta
>
> Descritiva: todos foram medidos.

**2.** “Entre 38% e 42% dos eleitores votariam nele.”

> [!resposta] Ver a resposta
>
> Inferencial: a pesquisa ouviu só alguns.
>
> O centro é $\frac{38 + 42}{2} = 40\%$, e a margem, $42 - 40 = 2$ pontos. Ter margem já mostra que se fala de quem não foi ouvido.

**3.** “O maior salário da empresa é de R\$ 30 mil.”

> [!resposta] Ver a resposta
>
> Descritiva: olhou-se a folha inteira e leu-se o maior valor.
