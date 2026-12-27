> [!definicao]
>
> **Failover** é promover uma réplica porque o principal **caiu**. **Switchover** é a mesma troca, **planejada**, sem perder nada.

> [!analogia] O maestro passa mal
>
> Se ele avisa antes, entrega a batuta na pausa: ninguém na plateia nota. Isso é o switchover. Se ele **desmaia** no meio, o assistente sobe correndo: é o failover. O pior caso é o maestro acordar e voltar ao palco: **dois** maestros, cada um num ritmo.

```animacao
maestro-passa-mal
```

## Promover

```sql
SELECT pg_promote();
```

Em segundos, a réplica sai do modo de leitura e aceita gravações. Simples assim. O difícil é o que vem em volta.

## Dois principais: o cérebro dividido

A rede entre os servidores caiu. A réplica acha que o principal morreu e assume. O principal **continua vivo**, atendendo quem ainda o alcança. Os dois gravam. Quando a rede volta, há **duas histórias** diferentes, e juntá-las é trabalho manual, linha por linha. O nome disso é *split brain*.

A prevenção: antes de promover, garantir que o antigo **não grava mais**. Desligá-lo, tirá-lo da rede, cortar o disco. Chama-se *fencing*.

## Decidir sozinho?

| | Manual | Automático |
| --- | --- | --- |
| Tempo parado | O de acordar alguém | Uns 30 segundos |
| Risco | Demora | Promover por um alarme falso |
| Precisa de | Um bom passo a passo | [Patroni](/conceitos/patroni) ou serviço gerenciado, com **três** votantes |

> [!nao] Um script caseiro
>
> “Se o ping falhar três vezes, promove.” Isso é uma fábrica de cérebro dividido.

## Trazer o antigo de volta

Ele tem transações que o novo não conhece. Não dá para simplesmente ligar. O `pg_rewind` desfaz a diferença:

```bash
pg_rewind --target-pgdata=/dados --source-server='host=novo dbname=postgres user=rewind'
```

E ele volta como **réplica** do novo. Exige `wal_log_hints = on` ou checksums, ligados por padrão nas instalações novas desde o PostgreSQL 18. Sem isso, refaça com `pg_basebackup`.

## O ensaio

- [ ] A aplicação reconecta sozinha depois da troca
- [ ] Todos sabem quem decide
- [ ] O passo a passo foi testado neste trimestre
- [ ] O alerta avisa que **houve** a troca, mesmo que tudo tenha dado certo

> [!atencao] Faça switchover de propósito
>
> Uma vez por mês, na manutenção, troque. Quem só troca na emergência descobre na emergência que a senha da réplica venceu.
