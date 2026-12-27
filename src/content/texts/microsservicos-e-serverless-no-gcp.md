> [!definicao]
>
> **Microsserviços** são partes pequenas de um sistema, publicadas separadamente. **Serverless** é rodar sem cuidar de servidor e pagar pelo uso. Um não exige o outro, mas no Google Cloud eles se encontram no **Cloud Run**.

> [!analogia] A praça de alimentação
>
> A pizzaria não sabe fazer sushi, nem precisa. Se a **fritadeira** de uma quebra, as outras **seguem abertas**. Em troca, alguém tem de cuidar das mesas, da limpeza e da **confusão** quando um pedido mistura três cozinhas.

```animacao
praca-de-alimentacao-gcp
```

## O desenho

```ramos
Quem faz o quê na loja
API de pedidos -> Cloud Run, com banco próprio. Aceita e publica o evento
Pagamento -> Cloud Run, chamado por Cloud Tasks, com novas tentativas
Estoque -> Cloud Run, assina o evento no Pub/Sub
E-mail -> Cloud Run, assina o mesmo evento, sem saber dos outros
Relatório -> Assinatura direta para o BigQuery, sem código
```

## Chamar ou avisar?

| Situação | Use |
| --- | --- |
| O cliente está esperando o resultado | **Chamada** HTTP ou gRPC |
| Uma tarefa, para um destino, com ritmo controlado | [Cloud Tasks](/conceitos/cloud-tasks) |
| Um fato que interessa a vários | [Pub/Sub](/conceitos/pub-sub) |
| Vários passos, com volta se der errado | [Workflows](/conceitos/workflows-do-gcp) |

## Quem pode chamar quem

```hcl quem-chama.tf
resource "google_service_account" "loja_web" {
  account_id   = "loja-web"
  display_name = "Site da loja"
}

# só o site chama os pedidos. Mais ninguém
resource "google_cloud_run_v2_service_iam_member" "web_chama_pedidos" {
  name     = google_cloud_run_v2_service.pedidos.name
  location = google_cloud_run_v2_service.pedidos.location
  role     = "roles/run.invoker"
  member   = google_service_account.loja_web.member
}
```

```ts chamar.ts
import { GoogleAuth } from "google-auth-library";

const auth = new GoogleAuth();
const PEDIDOS = "https://pedidos-abc123-rj.a.run.app";

export async function buscarPedido(id: string) {
  // o crachá é emitido para aquele destino, e só vale nele
  const cliente = await auth.getIdTokenClient(PEDIDOS);
  const r = await cliente.request<{ id: string; total: number }>({
    url: `${PEDIDOS}/pedidos/${encodeURIComponent(id)}`,
    timeout: 2000,
  });
  return r.data;
}
```

Nenhuma senha entre os serviços. O destino recusa quem não tem o papel.

## O preço da divisão

| Ganha | Paga |
| --- | --- |
| Times publicam sem esperar uns aos outros | Uma chamada de função virou uma chamada de rede |
| Uma parte cai, e as outras seguem | O erro atravessa cinco serviços. Sem [rastro](/conceitos/cloud-trace), ninguém acha |
| Cada parte cresce no seu ritmo | Não há mais uma transação única no banco |

> [!atencao] Uma fila de chamadas em corrente
>
> A chama B, que chama C, que chama D. Com 99,9% cada um, o conjunto tem 99,6%. E a lentidão de D trava os quatro. Corte a corrente com eventos.

> [!atencao] Muitas cópias, poucas conexões
>
> O Cloud Run vai a 200 cópias em segundos. Cada uma abre 10 conexões, e o banco aceita 500. Limite o máximo de cópias e use um [pool](/conceitos/conexoes-no-cloud-sql).

> [!nao] Doze serviços para três pessoas
>
> Cada um com repositório, esteira, alertas e banco. O time passa o dia cuidando da divisão. Um sistema só, com **módulos bem separados**, publica no Cloud Run do mesmo jeito, e se divide no dia em que doer.

> [!dominio]
>
> Dois serviços que leem o **mesmo banco** não são dois serviços: são um, com duas publicações para coordenar. A divisão começa pelos dados. Se você não consegue separar as tabelas, ainda não achou a linha certa para cortar.
