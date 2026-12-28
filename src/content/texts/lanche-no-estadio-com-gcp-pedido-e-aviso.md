> [!definicao]
>
> **Gravar o pedido e o aviso juntos** é o padrão chamado *outbox*, ou caixa de saída. O aviso não sai na hora: ele vira mais um documento, gravado **no mesmo gesto** que o pedido. Depois, alguém lê esse documento e espalha a notícia. No Google Cloud, esse alguém é acordado pelo próprio banco.

> [!analogia] O talão com papel-carbono
>
> A atendente escreve na primeira folha, e a segunda sai igual, **no mesmo movimento**. Uma fica no caixa, a outra vai para a cozinha. Não existe o dia em que ela escreveu no caixa e esqueceu de avisar a cozinha. Para isso acontecer, o carbono teria de falhar no meio da letra.

```animacao
talao-com-carbono-estadio
```

## O torcedor aperta duas vezes

Quarenta mil celulares no mesmo lugar deixam o sinal péssimo. O pedido sai, a resposta não chega, e a pessoa aperta de novo. Sem cuidado, são duas pipocas e duas cobranças.

```ts src/aplicacao/pedidos.ts
export class OutroPedidoComEsteNumero extends Error {}

type Novo = { id: string; balcao: string; assento: string; itens: Item[] };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

/** O celular sorteia o número. Se o sinal cair, ele manda de novo com o mesmo. */
export async function receber(pedidos: Pedidos, agora: Relogio, novo: Novo) {
  if (!UUID.test(novo.id)) throw new PedidoInvalido("número de pedido fora do formato");
  const passo = abrir(novo.id, novo.balcao, novo.assento, novo.itens, agora());
  if ((await pedidos.criar(passo)) === "criado") return passo.pedido;

  const existente = await pedidos.ler(novo.id);
  const igual =
    existente?.assento === novo.assento &&
    existente.balcao === novo.balcao &&
    existente.centavos === passo.pedido.centavos;
  if (!igual) throw new OutroPedidoComEsteNumero(novo.id);
  return existente;
```

O truque está em **quem escolhe o número**. O celular sorteia um identificador antes de enviar, e usa o mesmo nas repetições. O banco recusa criar o que já existe, e a pessoa recebe a mesma resposta de antes. Se o número já pertence a um pedido **diferente**, a resposta é um erro, e nunca o pedido do outro.

Por isso a rota é `PUT`, e não `POST`. Em HTTP, `PUT` promete que repetir dá no mesmo.

```ts src/http/api.ts
import { mudarSituacao, receber } from "../aplicacao/pedidos.ts";
import { NaoEncontrado, type Pedidos, type Relogio } from "../aplicacao/portas.ts";
import { ehSituacao, PedidoInvalido } from "../dominio/pedido.ts";
import type { Rotas } from "./servidor.ts";

const DO_BALCAO = ["preparando", "pronto", "entregue"];

export const rotasDaApi = (pedidos: Pedidos, agora: Relogio): Rotas => ({
  "GET saude": async () => ({ status: 200 }),

  async "PUT pedidos"({ partes: [id = ""], corpo }) {
    const { balcao, assento, itens } = corpo;
    if (typeof balcao !== "string" || !/^b\d{1,2}$/.test(balcao)) throw new PedidoInvalido("balcão desconhecido");
    if (typeof assento !== "string" || assento.length > 12) throw new PedidoInvalido("assento inválido");
    if (!Array.isArray(itens) || itens.length > 10) throw new PedidoInvalido("itens inválidos");
    return { status: 202, corpo: await receber(pedidos, agora, { id, balcao, assento, itens }) };
  },

  async "GET pedidos"({ partes: [id = ""] }) {
    const pedido = await pedidos.ler(id);
    if (!pedido) throw new NaoEncontrado(id);
    return { status: 200, corpo: pedido };
  },

  async "POST pedidos"({ partes: [id = ""], corpo }) {
    // "pago" não vem de fora: só a cobrança muda para lá
    if (!ehSituacao(corpo.para) || !DO_BALCAO.includes(corpo.para)) throw new PedidoInvalido("situação inválida");
    return { status: 200, corpo: await mudarSituacao(pedidos, agora, id, corpo.para) };
  },
});
```

A lista `DO_BALCAO` guarda a porta do dinheiro: ninguém muda um pedido para `pago` por aqui.

## Os dois documentos de uma vez

```ts src/infra/firestore.ts
import { Timestamp, type DocumentReference, type Firestore } from "@google-cloud/firestore";
import { NaoEncontrado, type Paineis, type Pedidos } from "../aplicacao/portas.ts";
import { PAINEL_VAZIO, type Painel } from "../dominio/painel.ts";
import type { Evento, Passo, Pedido } from "../dominio/pedido.ts";

const JA_EXISTE = 6; // código do gRPC: ALREADY_EXISTS
const UMA_SEMANA = 7 * 24 * 60 * 60 * 1000;

/** Grava os dois de uma vez. Serve para o lote e para a transação. */
function anotar(
  grupo: { create(ref: DocumentReference, dados: object): unknown; set(ref: DocumentReference, dados: object): unknown },
  banco: Firestore,
  { pedido, evento }: Passo,
  novo: boolean,
) {
  const ref = banco.collection("pedidos").doc(pedido.id);
  if (novo) grupo.create(ref, pedido);
  else grupo.set(ref, pedido);
  // o Firestore apaga sozinho os eventos vencidos (TTL)
  const expiraEm = Timestamp.fromMillis(evento.em + UMA_SEMANA);
  grupo.create(banco.collection("eventos").doc(evento.id), { ...evento, expiraEm });
}

export function pedidosNoFirestore(banco: Firestore): Pedidos {
  const pedidos = banco.collection("pedidos");
  return {
    async criar(passo) {
      const lote = banco.batch();
      anotar(lote, banco, passo, true);
      try {
        await lote.commit();
        return "criado";
      } catch (erro) {
        if ((erro as { code?: number }).code === JA_EXISTE) return "ja-existia";
        throw erro;
      }
    },

    ler: async (id) => (await pedidos.doc(id).get()).data() as Pedido | undefined,

    mudar: (id, decidir) =>
      banco.runTransaction(async (t) => {
        const atual = (await t.get(pedidos.doc(id))).data() as Pedido | undefined;
        if (!atual) throw new NaoEncontrado(id);
        const passo = decidir(atual);
        if (!passo) return atual;
        anotar(t, banco, passo, false);
        return passo.pedido;
      }),

    async lerEvento(id) {
      const dados = (await banco.collection("eventos").doc(id).get()).data();
      if (!dados) return undefined;
      const { expiraEm: _, ...evento } = dados;
      return evento as Evento;
    },
  };
}

export function paineisNoFirestore(banco: Firestore): Paineis {
  return {
    mudar: (balcao, decidir) =>
      banco.runTransaction(async (t) => {
        const ref = banco.collection("paineis").doc(balcao);
        const atual = (await t.get(ref)).data() as Painel | undefined;
        const novo = decidir(atual ?? PAINEL_VAZIO);
        if (novo) t.set(ref, novo);
      }),
  };
}
```

`criar` usa um **lote** (*batch*): as duas gravações acontecem juntas. `mudar` usa uma **transação**: lê o pedido, pergunta ao domínio o que fazer e grava, garantindo que ninguém mexeu no meio. Se dez pessoas tocarem em “pronto” no mesmo instante, uma muda, e as outras nove veem que já está pronto.

O campo `expiraEm` marca a validade do evento. Depois de uma semana, o Firestore o apaga sozinho.

## Quem percebe o evento

A API não publica no Pub/Sub. Se publicasse, voltaria o velho problema: gravar e cair antes de avisar. Quem percebe é o **Eventarc**, que vigia a coleção `eventos` e chama o trabalhador a cada documento criado.

```ts src/http/trabalhador.ts
// o Eventarc avisa que nasceu um documento em "eventos"
async "POST gatilho"({ cabecalhos }) {
  const id = String(cabecalhos["ce-subject"]).replace("documents/eventos/", "");
  const evento = await p.pedidos.lerEvento(id);
  if (evento) await p.mural.publicar(evento);
  return { status: 204 };
},
```

O corpo do aviso vem em um formato binário, o Protobuf. Não precisamos abri-lo: o cabeçalho `ce-subject` traz o caminho, como `documents/eventos/x-3`, e basta ler esse documento. Se a publicação falhar, a rota responde 500, e o Eventarc tenta de novo. Em 28/12/2026, a documentação dizia: espera de 10 segundos, crescendo até 600, por até 24 horas.

```hcl infra/eventos.tf
resource "google_pubsub_topic" "pedidos" {
  name                       = "pedidos"
  message_retention_duration = "604800s" # 7 dias, para poder repetir
  message_storage_policy {
    allowed_persistence_regions = [var.regiao]
  }
}

resource "google_pubsub_topic" "falhas" {
  name = "pedidos-falhas"
}

resource "google_pubsub_subscription" "falhas" {
  name                       = "pedidos-falhas-guardadas"
  topic                      = google_pubsub_topic.falhas.id
  message_retention_duration = "1209600s"
  expiration_policy { ttl = "" } # nunca apagar por falta de uso
}

# puxada: o painel junta muitas mensagens antes de gravar
resource "google_pubsub_subscription" "painel" {
  name                 = "painel"
  topic                = google_pubsub_topic.pedidos.id
  ack_deadline_seconds = 30
  expiration_policy { ttl = "" }
  retry_policy {
    minimum_backoff = "1s"
    maximum_backoff = "60s"
  }
  dead_letter_policy {
    dead_letter_topic     = google_pubsub_topic.falhas.id
    max_delivery_attempts = 20
  }
}

# empurrada: acorda o trabalhador, que pode ter dormido
resource "google_pubsub_subscription" "cobranca" {
  name                 = "cobranca"
  topic                = google_pubsub_topic.pedidos.id
  filter               = "attributes.situacao = \"recebido\""
  ack_deadline_seconds = 30
  expiration_policy { ttl = "" }
  push_config {
    push_endpoint = "${local.url_do_trabalho}/cobranca"
    oidc_token {
      service_account_email = google_service_account.conta["eventos"].email
      audience              = local.url_do_trabalho
    }
  }
  retry_policy {
    minimum_backoff = "1s"
    maximum_backoff = "60s"
  }
  dead_letter_policy {
    dead_letter_topic     = google_pubsub_topic.falhas.id
    max_delivery_attempts = 20
  }
}

resource "google_eventarc_trigger" "evento_criado" {
  name                    = "evento-criado"
  location                = var.regiao # precisa ser a do Firestore
  service_account         = google_service_account.conta["eventos"].email
  event_data_content_type = "application/protobuf"
  matching_criteria {
    attribute = "type"
    value     = "google.cloud.firestore.document.v1.created"
  }
  matching_criteria {
    attribute = "database"
    value     = google_firestore_database.estadio.name
  }
  matching_criteria {
    attribute = "document"
    operator  = "match-path-pattern"
    value     = "eventos/*"
  }
  destination {
    cloud_run_service {
      service = google_cloud_run_v2_service.servico["trabalhador"].name
      region  = var.regiao
      path    = "/gatilho"
    }
  }
}
```

## O limite que ninguém vê

O Firestore cria um **índice** para cada campo, sozinho. Um índice é como o do fim de um livro: ajuda a procurar. O problema é que `em` guarda a hora, e a hora **só cresce**. Todas as gravações novas caem na última página do índice, e a documentação avisa que isso segura a coleção em 500 por segundo.

Ninguém procura eventos pela hora. Então o índice sai:

```hcl infra/dados.tf
resource "google_firestore_database" "estadio" {
  name                              = "(default)"
  location_id                       = var.regiao
  type                              = "FIRESTORE_NATIVE"
  point_in_time_recovery_enablement = "POINT_IN_TIME_RECOVERY_ENABLED"
  delete_protection_state           = "DELETE_PROTECTION_ENABLED"
}

# o Firestore indexa todo campo sozinho. Hora só cresce, e um índice assim
# segura a coleção em 500 gravações por segundo. Ninguém procura por ela aqui
resource "google_firestore_field" "hora_sem_indice" {
  database   = google_firestore_database.estadio.name
  collection = "eventos"
  field      = "em"
  index_config {}
}

# apaga os eventos vencidos, e também tira o índice da data de vencimento
resource "google_firestore_field" "validade" {
  database   = google_firestore_database.estadio.name
  collection = "eventos"
  field      = "expiraEm"
  ttl_config {}
  index_config {}
}

# os painéis são lidos inteiros pelo nome: índice ali é gravação jogada fora
resource "google_firestore_field" "painel_sem_indice" {
  for_each   = toset(["ativos", "encerrados"])
  database   = google_firestore_database.estadio.name
  collection = "paineis"
  field      = each.key
  index_config {}
}
```

Com 45 pedidos por segundo não chegaríamos lá. Cada pedido, porém, grava cinco eventos ao longo da vida, e desligar um índice sem uso é de graça. O que você **não** faria de graça é descobrir o limite no meio de uma final.

> [!nao] Não chame o Pub/Sub logo depois de gravar.
>
> O código `await gravar(); await publicar()` funciona em todos os testes. Ele falha no dia em que a cópia do Cloud Run é desligada entre uma linha e outra. O pedido existe, ninguém foi avisado, e nenhum registro de erro aparece. É o tipo de defeito que o torcedor conta antes do alarme.

> [!atencao] Pelo menos uma vez, em qualquer ordem
>
> O Eventarc não promete ordem, e pode avisar duas vezes. O aviso do pedido pago pode chegar antes do aviso do pedido recebido. Não tentamos consertar isso aqui. Aceitamos, e deixamos **quem recebe** preparado, que é o assunto do próximo artigo. A cada mudança pagamos também uma gravação e uma leitura a mais, e a conta aparece na medição.
