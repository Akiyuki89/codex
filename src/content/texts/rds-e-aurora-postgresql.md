> [!definicao]
>
> Num **PostgreSQL gerenciado**, o provedor instala, faz backup, aplica correções e troca de servidor quando um cai. Você recebe um endereço e usa. Na AWS, há duas opções: o **RDS** e o **Aurora**.

> [!analogia] Apartamento com condomínio
>
> Você não conserta o elevador nem o telhado. Paga o **condomínio**, e alguém cuida. Mas a louça na pia continua sua. E não dá para derrubar uma parede sem autorização.

```animacao
condominio-do-banco
```

## Quem faz o quê

| Tarefa | Provedor | Você |
| --- | --- | --- |
| Máquina, disco, sistema | X | |
| Backup e volta no tempo | X | Definir por quantos dias, e **testar** |
| Correções de segurança | X | Escolher o horário |
| Troca na queda | X | Reconectar a aplicação |
| Consultas lentas, índices | | X |
| Modelagem, migrações | | X |
| Quem acessa o quê | | X |

## RDS ou Aurora

| | RDS | Aurora |
| --- | --- | --- |
| Por dentro | O PostgreSQL comum, num disco de rede | O PostgreSQL, com um **armazenamento distribuído** em três zonas |
| Réplicas de leitura | Copiam pelo diário, com atraso maior | Leem o **mesmo** armazenamento, com atraso pequeno |
| Troca na queda | Cerca de um a dois minutos | Costuma ser mais rápida |
| Versão nova | Chega antes | Costuma demorar mais |
| Preço | Mais previsível | Outro modelo de cobrança. Compare com o seu uso |

> [!sim] Comece pelo RDS
>
> Salvo necessidade clara: muitas réplicas de leitura, crescimento grande do armazenamento, ou capacidade que sobe e desce sozinha (*Aurora Serverless*).

## Multi-AZ não é réplica de leitura

- **Multi-AZ** — uma cópia **síncrona** em outra zona, para a **queda**. No modelo clássico, você não consegue ler dela.
- **Réplica de leitura** — uma cópia **assíncrona**, para **dividir a leitura**.

Um não faz o papel do outro. Há ainda o *Multi-AZ cluster*, com duas cópias que também aceitam leitura.

## O que muda para você

- Não há superusuário: há o `rds_superuser`, com quase tudo.
- Não há arquivo `postgresql.conf`: há um [grupo de parâmetros](/conceitos/operar-rds-postgresql).
- Extensões, só as da lista deles.

Outras nuvens têm o equivalente: [Cloud SQL e AlloyDB](/tecnologias/gcp) e [Azure Database for PostgreSQL](/tecnologias/azure).

> [!atencao] O custo de sair
>
> O PostgreSQL do RDS é o mesmo de qualquer lugar, e o `pg_dump` funciona. Recursos exclusivos do Aurora são o que prende. Use-os sabendo disso.
