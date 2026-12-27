> [!definicao]
>
> Conectar bem ao Cloud SQL é resolver três coisas: o **caminho** até o banco, a **identidade** de quem chega e a **quantidade** de conexões.

> [!analogia] O caixa do banco com senha
>
> Cem clientes não ficam cada um com um caixa só seu. Há **cinco caixas** e uma fila que anda rápido, porque cada atendimento é curto. É o **pool**. E, na porta, o crachá vale mais do que uma senha que todos sabem.

```animacao
cinco-caixas
```

## O conector

Uma biblioteca dentro do programa cuida da cifra e da permissão. Não há arquivo de certificado nem IP liberado.

```ts banco.ts
import { AuthTypes, Connector, IpAddressTypes } from "@google-cloud/cloud-sql-connector";
import { Pool } from "pg";

const conector = new Connector();

const opcoes = await conector.getOptions({
  instanceConnectionName: "loja-prod:southamerica-east1:loja",
  ipType: IpAddressTypes.PSC,
  authType: AuthTypes.IAM, // sem senha: usa a conta de serviço
});

export const banco = new Pool({
  ...opcoes,
  user: "loja-api@loja-prod.iam", // sem o .gserviceaccount.com
  database: "loja",
  max: 5,
  idleTimeoutMillis: 30_000,
});

const { rows } = await banco.query("SELECT now() AS agora");
console.log(rows[0]);
```

```hcl login.tf
resource "google_sql_user" "api" {
  name     = trimsuffix(google_service_account.api.email, ".gserviceaccount.com")
  instance = google_sql_database_instance.loja.name
  type     = "CLOUD_IAM_SERVICE_ACCOUNT"
}

resource "google_project_iam_member" "api_banco" {
  for_each = toset(["roles/cloudsql.client", "roles/cloudsql.instanceUser"])
  project  = "loja-prod"
  role     = each.key
  member   = google_service_account.api.member
}
```

> [!atencao] Entrou, e não vê nenhuma tabela
>
> O IAM deixa **conectar**. Dentro do banco, a permissão ainda é do PostgreSQL: rode `GRANT SELECT, INSERT, UPDATE ON ALL TABLES IN SCHEMA public TO "loja-api@loja-prod.iam";`.

## Do seu computador

O **Auth Proxy** faz o mesmo para programas como o DBeaver ou o `psql`:

```bash
cloud-sql-proxy loja-prod:southamerica-east1:loja --port=5433 --auto-iam-authn

# em outra janela
psql "host=127.0.0.1 port=5433 dbname=loja user=ana@loja.example"
```

> [!atencao] O proxy não atravessa paredes
>
> Ele autentica e cifra, mas usa a rede que existe. Se o banco só tem endereço **privado**, o seu computador precisa chegar à VPC: por VPN, ou por um túnel do IAP até uma VM pequena.

## Quantas conexões

Cada conexão do PostgreSQL é um processo, com memória própria.

```text
20 cópias × 10 conexões = 200     o banco aceita uns 400: tranquilo
100 cópias × 10         = 1.000   erro: "too many clients already"
```

Três freios, nesta ordem:

1. **Pool pequeno** em cada cópia: 5 costuma bastar.
2. **Máximo de cópias** no Cloud Run ou no GKE.
3. **Um pool na frente do banco**: o gerenciado, na Enterprise Plus, ou um PgBouncer seu.

Com o pool gerenciado em modo de transação, milhares de clientes dividem poucas conexões. Em troca, coisas que vivem na sessão, como `SET` e tabela temporária, deixam de ser confiáveis.

> [!sim] Saiba a conta de cor
>
> Um pool de 5 atende **500 pedidos por segundo**, se cada consulta levar 10 milissegundos. Se você acha que precisa de 50, o problema costuma ser uma consulta lenta.

> [!dominio]
>
> Depois de uma troca para a reserva, conexões velhas ficam penduradas. Defina um **tempo máximo de vida** no pool, tente de novo com espera crescente e teste rodando `gcloud sql instances failover` no ambiente de homologação, com a aplicação sob carga.
