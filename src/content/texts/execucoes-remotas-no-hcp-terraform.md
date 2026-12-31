> [!definicao]
>
> Na **execução remota**, o Terraform roda em uma máquina do HCP Terraform. O seu terminal, ou o Git, só dá a partida e acompanha.

> [!analogia] A lavanderia
>
> Lavar em casa ocupa a sua máquina, e se a luz cai a roupa fica no molho. Na lavanderia, você **entrega e recebe um recibo**. Pode desligar o celular: a roupa sai pronta do mesmo jeito.

```animacao
roupa-na-lavanderia-terraform
```

## Três jeitos de dar a partida

| Jeito | Como | Para |
| --- | --- | --- |
| **Pela linha de comando** | `terraform plan`, com o bloco `cloud` | Um time pequeno |
| **Pelo Git** | Conecta o repositório na tela | A maioria |
| **Pela API** | O seu CI chama | Casos especiais |

## Pelo Git

**Um ciclo completo**

```fluxo
Pull request aberto: roda um plano especulativo
O resultado aparece nas verificações do GitHub
Merge na main: cria uma execução de verdade
Plano pronto: espera alguém clicar em confirmar
Confirmado: aplica, com o mesmo plano
```

**Especulativo** quer dizer que ele nunca pode ser aplicado. Serve só para ver.

Ao conectar, preencha a pasta (*Working Directory*) e quais caminhos disparam. Sem isso, qualquer mudança no repositório cria uma execução.

## Pela linha de comando

```hcl exemplo
terraform {
  cloud {
    organization = "ipe"
    workspaces {
      name = "loja-producao"
    }
  }
}
```

`terraform plan` envia a pasta, roda lá e mostra o log aqui. Fechou o notebook? A execução continua.

## O login na nuvem

Sem guardar chave: crie na AWS um provedor OIDC para `app.terraform.io`, um papel que confia no seu workspace, e duas variáveis de ambiente no workspace:

| Variável | Valor |
| --- | --- |
| `TFC_AWS_PROVIDER_AUTH` | `true` |
| `TFC_AWS_RUN_ROLE_ARN` | O ARN do papel |

A ideia é a mesma do [OIDC no GitHub](/conceitos/oidc-para-o-terraform). Google Cloud, Azure e Vault têm variáveis equivalentes.

## Encadear

- **Run triggers:** quando a rede termina de aplicar, a loja planeja sozinha.
- **Run tasks:** um serviço de fora, como um scanner, opina no meio do caminho.
- **Agentes:** para chegar a uma rede privada, um programa seu, lá dentro, executa o trabalho.

## Remoto ou local?

O workspace tem uma opção de **modo de execução**. Em *Local*, o serviço só guarda o estado, e o plano roda na sua máquina ou no seu CI. É um bom primeiro passo para quem já tem o CI pronto.

> [!nao] Ligar o *auto apply* em produção
>
> Ele aplica assim que o merge acontece, sem ninguém ler o plano final. Reserve para ambientes de teste.

> [!atencao] Só pela documentação
>
> Descrevi as telas e as variáveis sem conta no serviço. Nomes de botões mudam; as variáveis `TFC_` são estáveis e estão no guia de credenciais dinâmicas.
