> [!definicao]
>
> **Sharding** é dividir **uma** base entre **vários servidores**: cada um guarda uma fatia (*shard*) e atende só por ela. É o que resta quando **um** servidor não dá conta de **gravar**.

> [!analogia] As filiais do correio
>
> Um correio central ficou pequeno. Abrem-se três: CEPs do **Norte**, do **Sul**, do **Oeste**. Cada um cuida dos seus, e tudo voa. Mas “quantas cartas a **Ana** mandou para o país todo?” agora exige perguntar às três. E mudar a divisão significa caminhões de mudança.

```animacao
filiais-do-correio
```

## Partição não é shard

| | [Particionamento](/conceitos/particionamento-de-tabelas) | Sharding |
| --- | --- | --- |
| Onde ficam as partes | No mesmo servidor | Em servidores diferentes |
| Resolve | Tabela grande demais | **Servidor** pequeno demais |
| `JOIN` e transação entre partes | Normal | Difícil |
| Complicação | Pequena | **Grande** |

## A chave

É a escolha mais importante, e a mais cara de mudar. Boa chave:

- está em **quase toda** consulta;
- tem **muitos** valores;
- espalha o peso por **igual**;
- mantém junto o que é usado junto.

Num sistema para empresas, `tenant_id` costuma ser perfeita: tudo de um cliente no mesmo servidor.

> [!nao] Dividir por data
>
> Todo mundo grava no mês atual, isto é, no **mesmo** servidor. Os outros assistem.

## Os caminhos

- **Na aplicação** — uma tabela diz em que servidor está cada cliente, e o código escolhe a conexão. Simples de entender, e todo o trabalho é seu.
- **Citus** — extensão que transforma vários PostgreSQL num só. Você declara a chave:

```sql
SELECT create_distributed_table('pedidos', 'tenant_id');
SELECT create_reference_table('paises');  -- pequena, copiada em todos
```

- **Bancos distribuídos** que falam a língua do PostgreSQL, como CockroachDB e YugabyteDB. Resolvem a divisão sozinhos, com outras limitações.

## O que você perde

- `UNIQUE` e chave estrangeira entre servidores.
- Transação simples: vira [saga](/conceitos/saga-e-banco-por-servico) ou confirmação em duas fases.
- Relatório geral: precisa juntar tudo em outro lugar.
- Paz: são N servidores para copiar, atualizar e vigiar.

## Antes disso

**A escada**

```fluxo
Consultas e índices
Um servidor maior
Cache e réplicas de leitura
Particionar e arquivar o antigo
Tirar do banco o que não é dele, como arquivos e logs
Só então, sharding
```

Um único servidor moderno aguenta muito mais do que se imagina.

> [!atencao] Deixe a porta aberta
>
> Ponha `tenant_id` em **todas** as tabelas e na frente das chaves, mesmo com um servidor só. Se um dia for preciso dividir, metade do trabalho está feita.
