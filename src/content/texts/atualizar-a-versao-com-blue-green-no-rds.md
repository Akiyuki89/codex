> [!definicao]
>
> Atualizar a versão no próprio lugar deixa o banco **fora do ar** enquanto dura, e sem volta. No **blue/green**, a AWS monta um segundo ambiente, o *green* (verde), com a versão nova e os dados sempre em dia. Você testa nele. Quando estiver pronto, os endereços trocam de dono.

> [!analogia] O palco giratório
>
> No teatro, o próximo cenário é montado **atrás**, com calma, enquanto a peça corre na frente. Na hora certa, a luz apaga, o palco **gira** e a cena nova já está de pé. O cenário velho continua lá atrás. Só que os atores já saíram dele: nada do que acontecer na frente chega até ele.

```animacao
palco-giratorio-aws
```

## Por que atualizar não é opcional

Cada versão do PostgreSQL tem data para sair do suporte. Depois dela, o RDS cobra um adicional por processador, o **suporte estendido**, e por fim atualiza você à força.

| Versão | Fim do suporte comum no RDS |
|---|---|
| 13 | 28 de fevereiro de 2026: já paga o adicional |
| 14 | 28 de fevereiro de 2027 |
| 15 | 29 de fevereiro de 2028 |
| 16 | 28 de fevereiro de 2029 |
| 17 | 28 de fevereiro de 2030 |
| 18 | 28 de fevereiro de 2031 |

São as datas do calendário oficial em janeiro de 2027. Quem está na 14 tem menos de dois meses.

## Os passos

**Da versão 14 para a 18**

```fluxo
Criar | o RDS copia o banco e sobe a versão no verde
Acompanhar | cada gravação do azul chega ao verde
Testar | rode as telas e os relatórios contra o verde
Trocar | grava-se no azul até o último instante; depois, só no verde
Guardar | o antigo vira quitanda-banco-old1
```

```bash criar o ambiente verde
aws rds create-blue-green-deployment --blue-green-deployment-name quitanda-pg18 \
  --source arn:aws:rds:sa-east-1:123456789012:db:quitanda-banco \
  --target-engine-version 18.7 \
  --target-db-parameter-group-name quitanda-pg18
```

```bash trocar, desistindo sozinho se passar de 2 minutos
aws rds switchover-blue-green-deployment \
  --blue-green-deployment-identifier bgd-abc123 --switchover-timeout 120
```

Se a troca não terminar no prazo, **nada muda**: o azul continua no comando. O prazo padrão é de 5 minutos, e dá para marcar de 30 segundos a 1 hora. São comandos para a sua conta: o emulador não faz esta troca.

Os **nomes e endereços passam** para o banco novo. A aplicação não muda nada, mas precisa reconectar.

## O que conferir no verde

- **Consultas lentas**: a versão nova pode escolher outro caminho. Compare as dez mais pesadas.
- **Estatísticas**: rode `ANALYZE` antes da troca. Banco recém-atualizado sem estatística é lento sem motivo aparente.
- **Extensões**: veja se todas existem na versão nova.
- **Driver da aplicação**: versão antiga pode não falar com o banco novo.

Mantenha o verde **só leitura**. Uma linha gravada nele por engano entra em produção na troca.

## As armadilhas do PostgreSQL

Na subida de versão grande, o acompanhamento é por [replicação lógica](/conceitos/replicacao-logica), que copia linhas, e não a estrutura. Consequências:

| Se você… | Acontece |
|---|---|
| criar ou alterar tabela no azul | o verde para de acompanhar e precisa ser refeito |
| criar partição nova no meio | a mesma coisa; crie as do mês seguinte antes |
| tiver tabela sem chave primária | `UPDATE` e `DELETE` nela não passam; resolva antes |
| usar `pg_partman` | desligue no azul enquanto durar |

Combine com o time: **congelar mudança de estrutura** do começo ao fim.

## Depois da troca

O histórico de backup começa de novo. O banco novo só consegue voltar no tempo até o momento em que o verde foi criado. Por isso, tire um snapshot manual e **não apague o antigo** na primeira semana. Ele é a fonte para comparar.

E não conte com ele para "voltar atrás": os pedidos feitos depois da troca só existem no novo.

Durante o processo, você paga os **dois** ambientes:

```text Três dias com os dois ligados, só a parte extra
RDS PostgreSQL db.t4g.small Multi-AZ  72 horas  US$      9,86
RDS, disco gp3 Multi-AZ                   5 GB  US$      2,19
-------------------------------------------------------------
Total do mês                                    US$     12,05
```

> [!atencao] Testar só se a aplicação abre
>
> Abrir é o começo. O relatório mensal, a busca por nome e a rotina da madrugada são onde a versão nova mostra a cara. Rode as consultas **reais** do mês passado contra o verde, e anote o tempo de cada uma ao lado do tempo antigo.
