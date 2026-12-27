> [!definicao]
>
> Na replicação **assíncrona**, o principal confirma e avisa a réplica depois. Na **síncrona**, ele só responde “feito” quando a réplica **confirma** que recebeu.

> [!analogia] Carta comum ou com aviso de recebimento
>
> Carta comum: você põe na caixa e vai embora. **Quase sempre** chega. Com aviso de recebimento, você espera o papelzinho assinado. É certo que chegou, e é mais lento. E, se o destinatário viajou, você fica esperando na porta.

```animacao
aviso-de-recebimento
```

## A diferença na hora da queda

| | Assíncrona | Síncrona |
| --- | --- | --- |
| Tempo do `COMMIT` | Só o disco local | Disco e rede, ida e volta |
| Principal explodiu | Perde as últimas frações de segundo | Não perde nada confirmado |
| Réplica caiu | Ninguém nota | Pode **parar as gravações** |

## Ligar

No principal:

```properties
synchronous_standby_names = 'ANY 1 (replica1, replica2)'
```

“Espere a confirmação de **qualquer uma** das duas.” Os nomes são o `application_name` de cada réplica.

## O perigo de ter uma só

Com uma única réplica síncrona, desligamos a réplica e tentamos gravar. O `INSERT` **não volta**:

```text
principal=# SELECT left(query, 30) AS q, wait_event FROM pg_stat_activity WHERE wait_event = 'SyncRep';
               q                | wait_event
--------------------------------+------------
 insert into t values (9,'z');  | SyncRep
```

Ele fica ali, parado, até ela voltar. O dado **já está** gravado no principal: o que falta é a confirmação. A “proteção” derrubou o sistema.

> [!sim] Ao menos duas réplicas
>
> Com `ANY 1`, uma pode cair ou reiniciar, e a outra confirma.

## O quanto esperar

`synchronous_commit` define até onde a réplica precisa chegar:

| Valor | A réplica já… |
| --- | --- |
| `remote_write` | Recebeu, sem garantir o disco dela |
| `on` (padrão) | Gravou no **disco** |
| `remote_apply` | **Aplicou**: quem ler dela já vê |
| `local` | Não espera ninguém |

E vale por transação. O pagamento espera, o registro de clique não:

```sql
BEGIN;
SET LOCAL synchronous_commit = local;
UPDATE produtos SET estoque = estoque WHERE id = 1;
COMMIT;
```

## Distância é tempo

Cada `COMMIT` paga a viagem. Na mesma cidade, 1 ou 2 ms. Entre continentes, 100 ms ou mais. Por isso a síncrona fica **perto**, e a distante é assíncrona.

> [!atencao] Cancelar não desfaz
>
> Se você der Ctrl+C no comando preso, ele avisa que a transação **já foi confirmada no principal**, mas pode não estar na réplica. Não repita o comando achando que falhou.
