> [!definicao]
>
> O **Bigtable** é um banco **NoSQL** para volumes enormes, com leitura e gravação muito rápidas. É uma tabela só, larga e ordenada pela **chave da linha**. Não tem junção nem transação entre linhas.

> [!analogia] A lista telefônica
>
> Achar "Souza, Ana" é instantâneo, porque está em **ordem alfabética**. Achar "quem mora na rua 7" exige ler o livro inteiro. A ordem foi escolhida **no dia da impressão**, e serve a uma pergunta só.

```animacao
lista-telefonica-ordenada
```

## A chave é o projeto

Um sensor de temperatura por loja, medindo a cada segundo. A pergunta é "as últimas medidas do sensor X".

| Chave | O que acontece |
| --- | --- |
| `2026-12-26T14:00#sensor42` | Todas as gravações caem na mesma máquina |
| `sensor42` | Uma linha por sensor, que cresce sem fim |
| `loja7#sensor42#9999...` | **Boa**: junta por sensor, com o mais novo primeiro |

O final é a data **invertida**: um número grande menos o horário. Assim, a medida mais recente aparece no começo.

```ts sensores.ts
import { Bigtable } from "@google-cloud/bigtable";

const tabela = new Bigtable().instance("loja").table("medidas");
const chave = (loja: string, sensor: string, ms: number) =>
  `${loja}#${sensor}#${String(Number.MAX_SAFE_INTEGER - ms).padStart(16, "0")}`;

await tabela.insert({
  key: chave("loja7", "sensor42", Date.now()),
  data: { m: { temperatura: "21.4", umidade: "60" } },
});

// as 10 medidas mais novas: basta ler do começo do prefixo
const [linhas] = await tabela.getRows({ prefix: "loja7#sensor42#", limit: 10 });
console.log(linhas.length);
```

## Criar

```hcl bigtable.tf
resource "google_bigtable_instance" "loja" {
  name                = "loja"
  deletion_protection = true

  cluster {
    cluster_id   = "loja-sp-a"
    zone         = "southamerica-east1-a"
    storage_type = "SSD"

    autoscaling_config {
      min_nodes  = 1
      max_nodes  = 5
      cpu_target = 60
    }
  }

  # o segundo cluster atende se a zona a cair
  cluster {
    cluster_id   = "loja-sp-b"
    zone         = "southamerica-east1-b"
    storage_type = "SSD"

    autoscaling_config {
      min_nodes  = 1
      max_nodes  = 5
      cpu_target = 60
    }
  }
}

resource "google_bigtable_table" "medidas" {
  name                = "medidas"
  instance_name       = google_bigtable_instance.loja.name
  deletion_protection = "PROTECTED"

  column_family {
    family = "m"
  }
}

# medidas com mais de 90 dias somem sozinhas
resource "google_bigtable_gc_policy" "medidas" {
  instance_name = google_bigtable_instance.loja.name
  table         = google_bigtable_table.medidas.name
  column_family = "m"

  gc_rules = jsonencode({
    rules = [{ max_age = "90d" }]
  })
}
```

## Quanto aguenta

Cada nó com SSD faz até uns **17 mil** leituras ou 14 mil gravações de linhas pequenas por segundo. Precisa de mais? Acrescente nós, sem parar nada.

> [!atencao] O mínimo é uma máquina ligada o tempo todo
>
> Um nó custa algumas centenas de dólares por mês, mesmo parado. Para mil sensores, um PostgreSQL resolve por uma fração. O Bigtable começa a fazer sentido com **centenas de GB** e milhares de operações por segundo.

> [!atencao] Mais de um cluster, mais de uma verdade
>
> A cópia entre clusters leva alguns instantes. Se a sua aplicação grava e lê logo em seguida, use um perfil de acesso que manda tudo para **um** cluster, e deixe o outro de reserva.

> [!nao] Usar como banco relacional
>
> "Depois a gente faz a junção no código" transforma uma tela em duzentas leituras. Se as perguntas mudam toda semana, o lugar é outro: [BigQuery](/conceitos/bigquery) para análise, [Cloud SQL](/conceitos/cloud-sql) para o sistema.

> [!dominio]
>
> Faça o papel contrário ao de costume: **escreva as consultas antes da tabela**. Se houver duas perguntas muito diferentes, grave os dados duas vezes, em duas tabelas com chaves diferentes, ou use uma visão materializada contínua como segundo índice. Espaço é barato. Ler a tabela inteira não é.
