> [!definicao]
>
> O **app spec** é um arquivo em YAML que descreve **tudo** do seu app. O painel, na verdade, só edita esse arquivo por você. Com ele no Git, dá para revisar, copiar e refazer o app do zero.

> [!analogia] A ficha técnica do prato
>
> Um restaurante de rede tem a **ficha técnica**: ingredientes, quantidades, tempo de forno. Qualquer cozinheiro, em qualquer filial, faz o mesmo prato. Sem ela, o segredo está na cabeça de uma pessoa, que um dia tira férias.

```animacao
ficha-tecnica-digitalocean
```

## A estrutura

```yaml .do/app.yaml
name: quiosque
region: nyc

services:
  - name: api
    github:
      repo: ana/quiosque
      branch: main
      deploy_on_push: true
    source_dir: api
    http_port: 3000
    instance_count: 1
    instance_size_slug: apps-s-1vcpu-1gb
    health_check:
      http_path: /saude
    envs:
      - key: LOG_LEVEL
        scope: RUN_TIME
        value: info

databases:
  - name: db
    engine: PG
    production: false

domains:
  - domain: quiosque.example.com
    type: PRIMARY

alerts:
  - rule: DEPLOYMENT_FAILED
```

| Bloco | Diz |
| --- | --- |
| `region` | Onde roda. Aqui é `nyc`, sem número |
| `services`, `static_sites`, `workers`, `jobs` | As peças |
| `databases` | O banco ligado ao app |
| `ingress` | Qual caminho vai para qual peça |
| `domains` | Os seus endereços |
| `alerts` | Do que avisar |

## O ciclo de trabalho

```bash
doctl apps spec validate .do/app.yaml
doctl apps propose --spec .do/app.yaml
doctl apps create --spec .do/app.yaml --wait
doctl apps list
```

- `validate` confere se o arquivo está certo. Com `--schema-only`, nem precisa de conta.
- `propose` diz quanto o app vai custar, sem criar.
- `create` cria e devolve o identificador.

Para mudar depois:

```bash
doctl apps spec get ID_DO_APP > .do/app.yaml
doctl apps update ID_DO_APP --spec .do/app.yaml --wait
```

## Com Terraform

```hcl app.tf
resource "digitalocean_app" "quiosque" {
  spec {
    name   = "quiosque"
    region = "nyc"

    service {
      name               = "api"
      source_dir         = "api"
      http_port          = 3000
      instance_count     = 1
      instance_size_slug = "apps-s-1vcpu-1gb"

      github {
        repo           = "ana/quiosque"
        branch         = "main"
        deploy_on_push = true
      }

      health_check {
        http_path = "/saude"
      }
    }
  }
}
```

Use o Terraform se o resto da infraestrutura já está nele. Escolha **um** dono: mudar pelo painel um app que o Terraform criou faz os dois brigarem. O provider conferido aqui (2.115.0) ainda não tem o agendamento de tarefas; o app spec tem.

> [!sim] Baixe antes de editar
>
> Alguém pode ter mudado algo pelo painel. Rode `doctl apps spec get` e compare com o arquivo do Git antes de enviar.

> [!nao] Segredo em texto no arquivo
>
> O app spec vai para o Git. Senha escrita em `value` fica no histórico para sempre. Veja como guardar em [variáveis](/conceitos/variaveis-no-app-platform).

> [!atencao] O spec é o app inteiro
>
> `apps update` não junta o novo com o velho: ele **substitui**. Se você enviar um arquivo sem o bloco `workers`, o trabalhador é removido.
