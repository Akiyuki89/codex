> [!definicao]
>
> **Testar a restauração** é pegar uma cópia, criar um banco novo a partir dela e **conferir o que tem dentro**, com um relógio ligado. "O backup rodou com sucesso" só informa que um arquivo foi gravado.

> [!analogia] O paraquedas aberto no chão
>
> O paraquedas está dobrado dentro da mochila, e a etiqueta diz "revisado". Ninguém descobre um furo olhando a mochila. De tempos em tempos, o instrutor **abre no chão**, estica o pano, puxa as cordas e dobra de novo. É chato, e é feito em terra, porque no ar não há segunda tentativa.

```animacao
paraquedas-aberto-no-chao-aws
```

## Três cópias com a mesma cara

Três arquivos de backup, todos com nome certo e tarefa marcada como concluída. Este é o texto da conferência, que roda no banco **restaurado**:

```sql conferir.sql
SELECT CASE WHEN count(*) >= 200000 THEN 'ok' ELSE 'FALTA' END AS completo,
       CASE WHEN max(criado_em) > now() - interval '26 hours' THEN 'ok' ELSE 'VELHO' END AS recente,
       CASE WHEN sum(total) IS NOT NULL AND sum(total) > 0 THEN 'ok' ELSE 'VAZIO' END AS tem_valor,
       count(*) AS pedidos
FROM pedido;
```

```text restaurando de verdade, em um PostgreSQL local
cópia     abriu     completo | recente | tem_valor | pedidos
bom        sim       ok | ok | ok | 200000
cortado    NÃO      FALTA | VELHO | VAZIO | 0
parado     sim       ok | VELHO | ok | 200000
```

- **`bom`**: passou em tudo.
- **`cortado`**: a gravação parou no meio, e o arquivo existe. Só a restauração denuncia.
- **`parado`**: o mais traiçoeiro. Abre, está completo, e os dados são de **quarenta dias atrás**. A tarefa copiava uma réplica que tinha parado de receber mudanças.

## O tempo cresce com o banco

```text medido no mesmo banco local, com dois índices
   pedidos    tamanho  tempo para restaurar
    100000      25 MB  0.3 s
    400000      77 MB  0.8 s
    800000     146 MB  1.6 s
```

Os segundos dependem da máquina e mudam a cada vez. O que se leva daqui é o formato: cresce junto com o tamanho, e um banco mil vezes maior não leva "uns minutinhos". Meça com o **seu**, e meça de novo quando ele dobrar.

No RDS, o snapshot fica disponível antes de os dados chegarem todos. O relógio só deve parar depois de uma consulta pesada responder no tempo normal.

## Deixar a AWS testar por você

O AWS Backup tem um **plano de teste de restauração**: ele escolhe uma cópia, restaura, espera a sua conferência e apaga o que criou.

```json teste.json
{
  "RestoreTestingPlanName": "todo_domingo",
  "ScheduleExpression": "cron(0 6 ? * 1 *)",
  "ScheduleExpressionTimezone": "America/Sao_Paulo",
  "RecoveryPointSelection": {
    "Algorithm": "RANDOM_WITHIN_WINDOW",
    "IncludeVaults": ["arn:aws:backup:sa-east-1:123456789012:backup-vault:quitanda"],
    "RecoveryPointTypes": ["SNAPSHOT"],
    "SelectionWindowDays": 30
  }
}
```

```bash
aws backup create-restore-testing-plan --restore-testing-plan file://teste.json
```

`RANDOM_WITHIN_WINDOW` sorteia uma cópia dos últimos 30 dias. Testar sempre a de ontem esconde o problema das antigas.

Para a conferência, uma regra do [EventBridge](/conceitos/event-bus-e-regras-no-eventbridge) chama uma Lambda quando a restauração termina. Ela roda o `conferir.sql` e responde com `put-restore-validation-result`. Sem essa Lambda, o teste só prova que o banco **ligou**.

Cada restauração de teste tem uma taxa fixa de US$ 2,10 em São Paulo, mais as horas do recurso criado. Por menos de US$ 15 por mês, um banco pequeno é testado toda semana. O emulador não executa essa parte; o arquivo foi conferido com a definição da API.

## A ficha do teste

| Campo | Exemplo |
|---|---|
| Cópia usada | 14/12/2026, 3h |
| Tempo até responder bem | 47 min |
| Pedido mais novo encontrado | 14/12, 2h58 |
| Conferências | 3 de 3 |
| O que faltou no roteiro | grupo de segurança não liberava o servidor de teste |

A última linha é o motivo de fazer o teste. Ela nunca está vazia na primeira vez.

> [!atencao] Restaurou em cima da produção
>
> Na pressa, alguém aponta a restauração para o banco que está no ar e apaga o que ainda prestava. Restaure **sempre para um banco novo**, com outro nome, e troque o endereço depois. No RDS isso é obrigatório. Em disco, arquivo e DynamoDB copiado à mão, depende do seu cuidado.
