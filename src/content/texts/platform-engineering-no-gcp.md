> [!definicao]
>
> **Platform engineering** é construir, dentro da empresa, um **caminho pronto** para os times publicarem sistemas sem precisar dominar cada detalhe da nuvem.

> [!analogia] A estrada asfaltada
>
> Dá para atravessar o mato a pé. Mas, com uma **estrada** iluminada, sinalizada e com posto de gasolina, quase todo mundo vai por ela, **porque é mais rápido**. Quem precisa ir a um lugar estranho ainda pode ir pelo mato, com um guia.

```animacao
estrada-asfaltada
```

## O pedido de um projeto

O time abre um pedido de mudança com um arquivo:

```yaml times/entregas.yaml
nome: entregas
dono: time-entregas@loja.example
centro_de_custo: logistica
orcamento_mensal_brl: 3000
ambientes: [teste, prod]
servicos: [run, sql, pubsub]
```

E a **fábrica** faz o resto, igual para todos:

```hcl fabrica.tf
locals {
  times = {
    for arquivo in fileset(path.module, "times/*.yaml") :
    trimsuffix(basename(arquivo), ".yaml") => yamldecode(file("${path.module}/${arquivo}"))
  }
  projetos = merge([
    for nome, t in local.times : {
      for ambiente in t.ambientes : "${nome}-${ambiente}" => merge(t, { ambiente = ambiente })
    }
  ]...)
}

resource "google_project" "time" {
  for_each        = local.projetos
  name            = "loja-${each.key}"
  project_id      = "loja-${each.key}"
  folder_id       = google_folder.raiz[each.value.ambiente == "prod" ? "producao" : "teste"].id
  billing_account = data.google_billing_account.loja.id

  labels = {
    time     = each.value.nome
    ambiente = each.value.ambiente
    centro   = each.value.centro_de_custo
  }
}

# o projeto já nasce ligado à rede da empresa
resource "google_compute_shared_vpc_service_project" "time" {
  for_each        = google_project.time
  host_project    = "loja-rede"
  service_project = each.value.project_id
}
```

Na mesma leva, saem o orçamento, os papéis do grupo, a federação com o repositório e um painel inicial.

## O caminho de ouro

**Do nada à produção**

```fluxo
Escolher um modelo: API, tarefa ou site
O repositório nasce com código, testes e esteira
O primeiro push publica no ambiente de teste
Painel, alertas e registros já existem
A promoção para produção pede uma aprovação
```

## No GKE, o Git manda

O **Config Sync** compara o cluster com um repositório, sem parar. Alguém mudou algo à mão? Ele **desfaz**.

```yaml raiz.yaml
apiVersion: configsync.gke.io/v1beta1
kind: RootSync
metadata:
  name: raiz
  namespace: config-management-system
spec:
  sourceFormat: unstructured
  git:
    repo: https://github.com/loja/cluster
    branch: main
    dir: producao
    auth: none
```

O **Policy Controller**, seu companheiro, recusa o que foge da regra: um contêiner como *root*, uma imagem de fora, um Pod sem limite de memória.

## A regra dentro do código

| Onde | Impede |
| --- | --- |
| **Organization Policy** | Qualquer um de criar o que é proibido, até pelo painel |
| **Policy Controller** | O objeto errado de entrar no cluster |
| **Teste no plano do Terraform** | O erro de chegar ao merge, com uma mensagem que ensina |

Comece pela mais próxima de quem escreve, e tenha a de cima como garantia.

> [!nao] Plataforma por decreto
>
> Um time passa um ano construindo um portal lindo que ninguém pediu. Escolha **um** time cliente, sente do lado, e resolva o que mais dói nele. O segundo time vem sozinho.

> [!sim] Meça como produto
>
> Quanto tempo leva do repositório novo até a produção? Quantos times usam **sem** ser obrigados? Quantos pedidos de ajuda por semana? Esses três números dizem se o asfalto está bom.

> [!dominio]
>
> Deixe uma saída de emergência documentada. O caso que não cabe no caminho de ouro **vai** existir. Se a plataforma o proíbe, ele nasce escondido, sem segurança nenhuma. Se ela permite, com regras, você aprende o que o próximo caminho precisa ter.
