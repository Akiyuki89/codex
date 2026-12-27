> [!definicao]
>
> O **Spanner** é um banco relacional **distribuído**. Ele divide as tabelas entre muitas máquinas, até em regiões diferentes, e mantém transações corretas, como um banco de uma máquina só.

> [!analogia] O cartório com muitas filiais
>
> Você registra um imóvel em Recife. No segundo seguinte, a filial de Porto Alegre **já sabe**, e duas pessoas nunca compram a mesma casa. Isso só funciona porque todas as filiais têm **relógios acertados** com uma precisão absurda e carimbam a hora em cada registro.

```animacao
cartorio-com-filiais
```

## Como ele consegue

- **Splits**: a tabela é cortada em fatias, pela ordem da chave. Fatia cheia ou muito visitada é dividida e muda de máquina.
- **Réplicas**: cada fatia vive em três zonas ou mais. A gravação vale quando a **maioria** confirma.
- **TrueTime**: relógios atômicos e GPS nos data centers dizem a hora com uma margem de erro conhecida. O Spanner espera essa margem passar antes de confirmar, e a ordem nunca se inverte.

## Criar

```hcl spanner.tf
resource "google_spanner_instance" "loja" {
  name         = "loja"
  config       = "regional-southamerica-east1"
  display_name = "Loja"
  edition      = "ENTERPRISE"

  autoscaling_config {
    autoscaling_limits {
      min_processing_units = 1000 # 1 nó
      max_processing_units = 5000
    }
    autoscaling_targets {
      high_priority_cpu_utilization_percent = 65
      storage_utilization_percent           = 80
    }
  }
}

resource "google_spanner_database" "pedidos" {
  instance                 = google_spanner_instance.loja.name
  name                     = "pedidos"
  version_retention_period = "7d" # voltar a qualquer ponto da semana
  deletion_protection      = true

  ddl = [
    <<-SQL
      CREATE TABLE Clientes (
        ClienteId STRING(36) DEFAULT (GENERATE_UUID()),
        Nome      STRING(200) NOT NULL,
        Saldo     INT64 NOT NULL DEFAULT (0),
      ) PRIMARY KEY (ClienteId)
    SQL
  ]
}
```

Para começar pequeno, use **100 unidades de processamento**, um décimo de nó, na edição Standard e sem o autoscaler gerenciado.

## Uma transação

```ts transfere.ts
import { Spanner } from "@google-cloud/spanner";

const banco = new Spanner().instance("loja").database("pedidos");

export async function transferir(de: string, para: string, centavos: number) {
  // esta função pode rodar MAIS DE UMA VEZ
  await banco.runTransactionAsync(async (transacao) => {
    const [linhas] = await transacao.run({
      sql: "SELECT Saldo FROM Clientes WHERE ClienteId = @de",
      params: { de },
      json: true,
    });
    const saldo = Number((linhas[0] as { Saldo?: number } | undefined)?.Saldo ?? 0);
    if (saldo < centavos) throw new Error("saldo insuficiente");

    const sql = "UPDATE Clientes SET Saldo = Saldo + @valor WHERE ClienteId = @id";
    await transacao.runUpdate({ sql, params: { id: de, valor: -centavos } });
    await transacao.runUpdate({ sql, params: { id: para, valor: centavos } });
    await transacao.commit();
  });
}
```

> [!nao] Mandar e-mail dentro da transação
>
> Se duas transações disputam a mesma linha, uma é **abortada**, e a biblioteca roda a função **de novo**. O e-mail sai duas vezes. Dentro, só banco. Fora, o resto.

## As edições

| | Standard | Enterprise | Enterprise Plus |
| --- | --- | --- | --- |
| Alcance | Uma região | Uma região, com réplicas de leitura fora | Duas regiões ou o mundo |
| Disponibilidade | 99,99% | 99,99% | Até **99,999%** |
| Autoscaler gerenciado | Não | Sim | Sim |
| Busca de texto e vetorial, grafo | Não | Sim | Sim |

## Quando vale

```ramos
Você precisa de
Um banco comum, para um sistema comum -> Cloud SQL
Gravar mais do que a maior máquina aguenta -> Spanner
Gravar em dois continentes sem conflito -> Spanner multirregião
Só leituras simples por chave, em volume enorme -> Bigtable
```

> [!dominio]
>
> Nem toda leitura precisa do dado do último milissegundo. Uma leitura **com atraso aceito**, de 15 segundos por exemplo, é atendida pela réplica mais próxima, sem falar com a líder. Em multirregião, isso troca uma viagem entre continentes por uma resposta local. Relatórios e catálogos são os primeiros candidatos.
