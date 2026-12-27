> [!definicao]
>
> Um plano de recuperação responde a **duas** perguntas antes do desastre. **RPO**: quanto **dado** posso perder? **RTO**: quanto **tempo** posso ficar parado?

> [!analogia] As fotos da família
>
> Se o celular cair no mar hoje, você perde as fotos **desde a última cópia**: é o RPO. E leva **um dia** para comprar outro e baixar tudo: é o RTO. Quem copia todo mês e quem copia toda noite dormem de jeitos diferentes.

```animacao
fotos-da-familia
```

## Do requisito à ferramenta

| Aceito perder | Preciso de |
| --- | --- |
| Um dia | [pg_dump](/conceitos/pg-dump-e-pg-restore) toda noite |
| Minutos | [WAL arquivado](/conceitos/pitr) |
| Quase nada | [Réplica](/conceitos/replicacao-fisica) **e** WAL arquivado |
| Nada mesmo | [Réplica síncrona](/conceitos/replicacao-sincrona), com o custo dela |

| Aceito ficar parado | Preciso de |
| --- | --- |
| Horas | Restaurar o backup |
| Um minuto | Réplica pronta, com [troca automática](/conceitos/failover-e-switchover) |

## Réplica não é backup

> [!nao] Tenho duas réplicas, estou seguro
>
> Alguém roda `DROP TABLE clientes`. Em **milissegundos**, as duas réplicas também não têm mais a tabela. A réplica protege da **máquina** que quebra. O backup protege do **erro** e do ataque.

## A regra 3-2-1

- **3** cópias dos dados: a original e mais duas;
- em **2** tipos de lugar;
- **1** fora de casa: outra região ou outra conta.

Hoje se acrescenta: uma cópia que **ninguém consiga apagar** por um tempo, nem um administrador invadido.

## O teste

O backup não é o arquivo: é a **restauração**. Numa vez por mês, automatize:

**O ensaio**

```fluxo
Restaurar o último backup numa máquina nova
Contar as linhas das tabelas principais
Conferir a data do registro mais novo
Medir quanto tempo levou
Apagar a máquina
```

O tempo medido é o seu RTO **de verdade**. Costuma ser maior do que o do documento.

- [ ] RPO e RTO foram combinados com quem é dono do negócio
- [ ] Há alerta quando o backup **falha** ou **não acontece**
- [ ] As chaves de criptografia estão guardadas em outro lugar
- [ ] O passo a passo está escrito, e outra pessoa já o seguiu
- [ ] A última restauração de teste tem menos de um mês

> [!atencao] Quem restaura às 3 da manhã?
>
> Não será quem escreveu o plano. O documento precisa funcionar para alguém com sono, com pressa e sem acesso à sua cabeça.
