> [!definicao]
>
> Um **pool de conexões** é um **intermediário** entre o programa e o banco. Os clientes se ligam a ele, e ele usa um número pequeno de conexões reais, emprestando cada uma pelo tempo necessário. Na DigitalOcean, é um **PgBouncer** pronto, para PostgreSQL.

> [!analogia] Os carrinhos do supermercado
>
> O mercado não tem um carrinho por morador do bairro. Tem **cinquenta**. Cada um pega, compra e devolve. Se todo mundo levasse o carrinho para casa e só trouxesse à noite, faltaria para quem chega. Conexão parada é carrinho em casa.

```animacao
carrinhos-do-mercado-digitalocean
```

## Por que falta

| Memória do plano | Conexões disponíveis |
| --- | --- |
| 1 GiB | 22 |
| 2 GiB | 47 |
| 4 GiB | 97 |
| 8 GiB | 197 |

Um app com 4 cópias, cada uma abrindo 10 conexões, já pede 40. Some o painel, a tarefa da noite e o seu terminal, e o plano de 1 GiB recusa os próximos.

## Criar

```hcl pool.tf
resource "digitalocean_database_connection_pool" "api" {
  cluster_id = digitalocean_database_cluster.banco.id
  name       = "quiosque-pool"
  mode       = "transaction"
  size       = 15
  db_name    = "quiosque"
  user       = "api"
}
```

```bash
doctl databases pool create ID_DO_CLUSTER quiosque-pool \
  --db quiosque --user api --size 15 --mode transaction
doctl databases pool get ID_DO_CLUSTER quiosque-pool
```

O pool tem endereço e porta próprios. Use `quiosque-pool` no lugar do nome do banco na string de conexão.

## Os modos

| Modo | Empresta por | Use quando |
| --- | --- | --- |
| `transaction` | Uma transação | Quase sempre: sites e APIs |
| `session` | O tempo todo da conexão | O programa usa `LISTEN`, travas de sessão ou tabela temporária |
| `statement` | Um comando | Só comandos soltos |

O modo não muda depois de criado: seria criar outro pool.

## Qual tamanho

A soma dos pools não pode passar do disponível. Deixe algumas para administração. Para o plano de 1 GiB, um pool de 15 deixa 7 livres.

Mais não é melhor. Com um ou dois processadores, 15 consultas ao mesmo tempo já é muito: o resto rende mais **esperando na fila** do que disputando.

## No App Platform

A variável do pool vem pronta:

```yaml trecho do app spec
envs:
  - key: DATABASE_URL
    scope: RUN_TIME
    value: ${db.quiosque-pool.DATABASE_URL}
```

> [!sim] Migração por fora
>
> Ferramentas de migração usam travas de sessão. Aponte-as para o banco direto, na porta 25060, e o programa para o pool.

> [!nao] Pool grande no programa e outro no servidor
>
> Se o código abre 50 conexões por cópia, metade fica parada segurando lugar. Com o PgBouncer, 5 a 10 por cópia bastam.

> [!atencao] Só no PostgreSQL
>
> MySQL, MongoDB e Valkey não têm esse recurso aqui. Neles, o controle é no próprio programa. E [Functions](/conceitos/digitalocean-functions) não aceitam pools do PostgreSQL, segundo a documentação.
