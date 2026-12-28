> [!definicao]
>
> O **MySQL** é um banco de tabelas, como o PostgreSQL, muito usado por sistemas prontos: WordPress, Magento, muitos ERPs. Na DigitalOcean ele vem gerenciado, com cópia diária e volta a qualquer ponto dos últimos **sete dias**.

> [!analogia] O molde da fechadura
>
> Você comprou uma porta que já vem com o furo de uma **marca de fechadura**. Dá para adaptar outra? Dá, com lixa e paciência. Mais sensato é pôr a fechadura daquela marca. Se o sistema pede MySQL, use MySQL.

```animacao
molde-da-fechadura-digitalocean
```

## MySQL ou PostgreSQL?

| Situação | Escolha |
| --- | --- |
| WordPress ou outro sistema que exige MySQL | MySQL |
| O time já conhece bem um dos dois | O que ele conhece |
| Projeto novo, sem exigência | PostgreSQL |
| Mapas, vetores de IA, tipos especiais | PostgreSQL |

## Criar

```hcl mysql.tf
resource "digitalocean_database_cluster" "blog" {
  name                 = "blog-db"
  engine               = "mysql"
  version              = "8"
  size                 = "db-s-1vcpu-1gb"
  region               = "nyc3"
  node_count           = 1
  private_network_uuid = digitalocean_vpc.quiosque.id
}
```

```bash
doctl databases options versions --engine mysql
doctl databases connection ID_DO_CLUSTER --private
```

Confira na lista de versões como a 8.4 é escrita antes de fixá-la no código.

## A chave primária

O MySQL copia dados entre máquinas linha por linha. Sem uma **chave primária**, ele precisa procurar a linha inteira, e a cópia atrasa. Ache as tabelas sem chave:

```sql sem_chave.sql
SELECT t.table_schema, t.table_name
FROM information_schema.tables AS t
LEFT JOIN information_schema.table_constraints AS c
  ON c.table_schema = t.table_schema
 AND c.table_name = t.table_name
 AND c.constraint_type = 'PRIMARY KEY'
WHERE t.table_type = 'BASE TABLE'
  AND t.table_schema NOT IN ('mysql', 'sys', 'information_schema', 'performance_schema')
  AND c.constraint_name IS NULL;
```

## As edições

| | Standard | Advanced |
| --- | --- | --- |
| Várias máquinas | Uma principal e cópias | Grupo que vota em quem é a principal |
| Na queda | O endereço se atualiza pelo DNS | Um porteiro desvia sem trocar o endereço |
| Número de máquinas | 1 a 3 | 1 ou 3 |

A regra de até 4 GiB para clusters novos na Standard também vale aqui. Os detalhes estão em [PostgreSQL gerenciado](/conceitos/postgresql-na-digitalocean).

> [!sim] Traga com a ferramenta de importação
>
> Para mudar de outro provedor com pouca parada, o painel copia os dados e segue acompanhando as mudanças até você virar a chave. Veja [migração](/conceitos/migrar-para-a-digitalocean).

> [!nao] Desligar regras para o sistema antigo passar
>
> Dá para afrouxar o *SQL mode* e aceitar data inválida ou texto cortado. O erro some da tela e aparece meses depois, no relatório. Prefira corrigir a consulta.

> [!atencao] Acentos trocados
>
> Use `utf8mb4` em tudo: banco, tabela e conexão. O antigo `utf8` do MySQL guarda só três bytes por letra e perde alguns símbolos.
