> [!definicao]
>
> É o [PostgreSQL](/conceitos/o-que-e-postgresql) de sempre, com a operação por conta da DigitalOcean. Seu programa não percebe diferença: muda só o **endereço** da conexão.

> [!analogia] O caderno do armazém
>
> O dono do armazém anota tudo em um caderno com colunas: cliente, produto, valor, data. As linhas se **ligam**: o pedido aponta para o cliente. Com o tempo, ele sabe responder qualquer pergunta: “quanto a Dona Rita comprou em março?”. O gerenciado é ter alguém que guarda uma cópia do caderno toda noite.

```animacao
caderno-do-armazem-digitalocean
```

## As duas edições

| | Standard Edition | Advanced Edition |
| --- | --- | --- |
| Começa em | US$ 15 por mês (1 GiB) | US$ 130 por mês (8 GiB) |
| Processador | Compartilhado ou dedicado | Só dedicado |
| Quando a máquina principal cai | Troca automática, e o endereço se atualiza pelo DNS | Troca automática atrás de um porteiro, sem esperar DNS |
| Versões | 15 a 18 | 16 a 18 |
| No `engine` | `pg` | `advanced_pg` |

Preços de 27/12/2026.

**Atenção à mudança.** A DigitalOcean está limitando a Standard: contas atingidas só criam clusters novos com **até 4 GiB de memória**, sem reserva e sem nós de leitura. Em 11/12/2026 isso valia para poucas contas, e valerá para todas quando a mudança terminar. Clusters que já existem não são afetados. Se ao criar você não vê os planos maiores, é isso.

## Quanto cabe

| Memória | Preço na Standard | Conexões disponíveis |
| --- | --- | --- |
| 1 GiB | US$ 15 | 22 |
| 2 GiB | US$ 30 | 47 |
| 4 GiB | US$ 60 | 97 |

O disco a mais custa US$ 0,215 por GiB na Standard e US$ 0,115 na Advanced.

## Preparar para o programa

```hcl postgres.tf
resource "digitalocean_database_db" "quiosque" {
  cluster_id = digitalocean_database_cluster.banco.id
  name       = "quiosque"
}

resource "digitalocean_database_user" "api" {
  cluster_id = digitalocean_database_cluster.banco.id
  name       = "api"
}
```

O usuário `doadmin` é o do dono: use-o para administrar, e não no programa. Dê ao `api` só o necessário, conectado como `doadmin`:

```sql permissoes.sql
GRANT CONNECT ON DATABASE quiosque TO api;
GRANT USAGE ON SCHEMA public TO api;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO api;
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO api;
```

## Extensões

Há uma lista permitida. Entre as mais usadas: `vector` (busca por semelhança, para IA), `postgis` (mapas), `pg_cron` (tarefas) e `pg_stat_statements` (quais consultas pesam). A Advanced aceita menos.

```sql extensoes.sql
CREATE EXTENSION IF NOT EXISTS vector;
SELECT extname, extversion FROM pg_extension;
```

> [!sim] Comece com 1 GiB e um pool
>
> Para um projeto novo, o menor plano e um [pool de conexões](/conceitos/pool-de-conexoes-na-digitalocean) aguentam mais do que parece. Aumentar depois é uma mudança de plano.

> [!nao] Ficar em versão velha
>
> O PostgreSQL 14 saiu de suporte em 12 de novembro de 2026. Suba de versão com um [fork](/conceitos/backup-de-banco-na-digitalocean) para ensaiar antes.

> [!atencao] Disco cheio para o banco
>
> Com o disco cheio, o banco deixa de aceitar gravações. Ligue o aumento automático de disco e um [alerta](/conceitos/alertas-na-digitalocean) em 80%.
