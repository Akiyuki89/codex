> [!definicao]
>
> Cada análise vira um **ponto no gráfico**. A aba **Activity** mostra a linha: problemas, cobertura, duplicação. Uma foto diz como está. A sequência de fotos diz se está **melhorando**.

> [!analogia] A balança do banheiro
>
> Subir na balança **uma vez** não diz nada: 82 quilos é bom ou ruim? Subir toda segunda-feira conta uma história. E há dias em que o número pula porque você estava **de botas**. Quem não anota a bota passa a semana procurando culpado no jantar.

```animacao
balanca-do-banheiro-sonar
```

## Dê nome às entregas

Sem nome, o gráfico é uma fila de datas. Informe a versão, e cada entrega ganha uma marca:

```bash
sonar-scanner -Dsonar.projectVersion=1.2.0
```

Essa marca também define, no ajuste padrão, **de onde começa o código novo**.

## Três versões, uma história

Analisamos o mesmo projeto em três momentos. Na versão 2 entrou código apressado, e na 3 ele foi arrumado:

```bash
curl -s -u "$SONAR_TOKEN:" \
  "$SONAR/api/project_analyses/search?project=oficina" |
  jq -r '.analyses | reverse[] | "versão \(.projectVersion)"'
```

```text as análises guardadas
versão 1.0
versão 2.0
versão 3.0
```

E os números em cada uma, pela mesma API que desenha o gráfico:

```bash
curl -s -u "$SONAR_TOKEN:" \
  "$SONAR/api/measures/search_history?component=oficina&metrics=violations,sqale_index" |
  jq -r '.measures[] | "\(.metric): \([.history[].value] | join(" -> "))"'
```

```text a linha do tempo
violations: 0 -> 6 -> 0
sqale_index: 0 -> 22 -> 0
```

## Como ler a linha

| O que se vê | O que pode ser |
| --- | --- |
| Problemas subindo devagar | Código novo passando sem correção: reveja o quality gate |
| Um degrau para cima em um dia | Regras novas, ou uma pasta que entrou na análise |
| Cobertura cai a zero em um dia | O relatório de testes sumiu, não os testes |
| Tudo parado | O projeto está estável, ou o CI parou de analisar |
| Problemas caindo sem parar | Está funcionando |

## O histórico não é eterno

Para o banco não crescer sem fim, o servidor vai **apagando pontos** antigos: guarda um por dia, depois um por semana, depois um por mês. Análises com **marca de versão** sobrevivem mais. É mais um motivo para informar a versão. Os prazos estão em [limpeza de dados antigos](/conceitos/limpeza-de-dados-antigos).

```ramos
Com que frequência olhar?
O quality gate -> Todo dia: ele já olha por você
O gráfico do projeto -> Uma vez por mês, com o time
Depois de atualizar o servidor -> No mesmo dia, para anotar o degrau
```

> [!nao] Anote a bota
>
> Ao atualizar o servidor ou mudar as regras, escreva a data em algum lugar que o time leia. Seis meses depois, alguém vai perguntar o que houve em março.

> [!atencao] Toda segunda-feira
>
> Uma pesagem não diz nada, a sequência diz tudo, e a bota precisa ser anotada.
