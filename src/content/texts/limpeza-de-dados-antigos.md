> [!definicao]
>
> Guardar **toda** análise para sempre encheria o banco. O SonarQube vai **raleando** o histórico sozinho: mantém muitos pontos recentes e poucos antigos. A documentação chama isso de *housekeeping*, arrumação da casa.

> [!analogia] As fotos do bebê
>
> Do primeiro mês há **quinhentas** fotos. Do ano passado, você guarda uma por mês. De dez anos atrás, as do **aniversário**. Ninguém sente falta das outras, e a história continua inteira. Jogar fora tudo seria uma pena. Guardar tudo enche o celular bem no dia da festa.

```animacao
fotos-do-bebe-sonar
```

## O ritmo de fábrica

| Idade | O que fica |
| --- | --- |
| Até 1 dia | Todas as análises |
| De 1 dia a 4 semanas | Uma por dia |
| De 4 semanas a 1 ano | Uma por semana |
| De 1 a 2 anos | Uma por mês |
| De 2 a 5 anos | Só as que têm marca de versão |
| Mais de 5 anos | Nada |
| Problemas já fechados | 30 dias |

## Veja no seu servidor

```bash
curl -s -u "$SONAR_TOKEN:" "$SONAR/api/settings/list_definitions" |
  jq -r '.definitions[] | select(.key | startswith("sonar.dbcleaner")) |
         "\(.key | sub("sonar.dbcleaner."; "")) = \(.defaultValue)"'
```

```text saída
hoursBeforeKeepingOnlyOneSnapshotByDay = 24
weeksBeforeKeepingOnlyOneSnapshotByWeek = 4
weeksBeforeKeepingOnlyOneSnapshotByMonth = 52
weeksBeforeKeepingOnlyAnalysesWithVersion = 104
weeksBeforeDeletingAllSnapshots = 260
daysBeforeDeletingClosedIssues = 30
daysBeforeDeletingAnticipatedTransitions = 30
daysBeforeDeletingScannerCache = 7
daysBeforeDeletingHistory = 365
```

Os nomes dizem a unidade: horas, semanas, meses ou dias.

Na tela: **Administration**, **Configuration**, **General Settings**, **Housekeeping**. Cada projeto pode ter valores próprios.

## Guarde o que interessa

Dê versão às entregas, com `sonar.projectVersion`, e elas atravessam os anos. O resto vira média, e está tudo bem.

## O banco continua grande

Apagar linhas não devolve espaço ao disco na hora: o PostgreSQL guarda o lugar para reutilizar. Veja o que ocupa mais:

```bash
docker compose exec banco psql -U sonar -d sonar -c "
  select relname as tabela, pg_size_pretty(pg_total_relation_size(oid)) as tamanho
  from pg_class where relkind = 'r' and relnamespace = 'public'::regnamespace
  order by pg_total_relation_size(oid) desc limit 5"
```

```text saída
       tabela       | tamanho 
--------------------+---------
 rule_desc_sections | 17 MB
 active_rules       | 5096 kB
 project_measures   | 4880 kB
 rules              | 4784 kB
 qprofile_changes   | 3624 kB
(5 rows)
```

```ramos
O banco cresce sem parar
Há projetos que ninguém usa -> Apague-os: é o que mais libera
Um projeto é analisado a cada cinco minutos -> Analise a cada merge
Há muito código gerado na conta -> Exclua da análise
Está tudo certo, e o disco é pequeno -> Aumente o disco
```

> [!sim] Nunca apague direto no banco
>
> As tabelas dependem umas das outras e do índice de busca. Um `DELETE` à mão deixa o servidor em um estado que nenhuma atualização conserta. Use a tela ou a API.

> [!atencao] Guarde os aniversários
>
> Muitas fotos de ontem, algumas do ano passado, e as datas importantes para sempre. A marca de versão é a vela no bolo.
