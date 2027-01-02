> [!definicao]
>
> O **CodePipeline** liga as etapas de uma entrega: pegar o código, construir, testar, esperar a aprovação, publicar. Ele não constrói nem publica: **chama** quem faz, passa o pacote adiante e mostra onde parou.

> [!analogia] A esteira do aeroporto
>
> A mala entra na esteira **uma vez**, com etiqueta. Passa pelo raio-x, e às vezes um fiscal a segura para olhar. Aprovada, segue. Ninguém abre a mala e faz outra igual no meio do caminho: a que chega ao avião é a **mesma** que você despachou.

```animacao
esteira-de-bagagem-da-entrega-aws
```

## As peças

| Peça | O que é |
|---|---|
| Estágio | um trecho da esteira: "Construir", "Produção" |
| Ação | um trabalho: chamar o CodeBuild, pedir aprovação |
| Artefato | o pacote, guardado no S3 entre um trecho e outro |
| Gatilho | o que põe a esteira para andar: um *push*, uma *tag* |
| Condição | o que fazer se um estágio falhar |

## Uma esteira completa

```hcl main.tf
terraform {
  required_providers { aws = { source = "hashicorp/aws" } }
}

variable "conexao" { type = string } # a ligação com o GitHub, criada uma vez no console
variable "balde" { type = string }
variable "papel_esteira" { type = string }
variable "aplicacao" { type = string }
variable "grupo" { type = string }

resource "aws_codepipeline" "loja" {
  name           = "loja"
  pipeline_type  = "V2"
  execution_mode = "QUEUED"
  role_arn       = var.papel_esteira

  artifact_store {
    type     = "S3"
    location = var.balde
  }

  trigger {
    provider_type = "CodeStarSourceConnection"
    git_configuration {
      source_action_name = "codigo"
      push {
        branches { includes = ["main"] }
        file_paths { excludes = ["docs/**"] }
      }
    }
  }

  stage {
    name = "Codigo"
    action {
      name             = "codigo"
      category         = "Source"
      owner            = "AWS"
      provider         = "CodeStarSourceConnection"
      version          = "1"
      output_artifacts = ["fonte"]
      configuration = {
        ConnectionArn    = var.conexao
        FullRepositoryId = "quitanda/loja"
        BranchName       = "main"
      }
    }
  }

  stage {
    name = "Construir"
    action {
      name             = "testar-e-empacotar"
      category         = "Build"
      owner            = "AWS"
      provider         = "CodeBuild"
      version          = "1"
      input_artifacts  = ["fonte"]
      output_artifacts = ["pacote"]
      configuration    = { ProjectName = "loja" }
    }
  }

  stage {
    name = "Producao"
    action {
      name      = "aprovar"
      category  = "Approval"
      owner     = "AWS"
      provider  = "Manual"
      version   = "1"
      run_order = 1
    }
    action {
      name            = "publicar"
      category        = "Deploy"
      owner           = "AWS"
      provider        = "CodeDeploy"
      version         = "1"
      run_order       = 2
      input_artifacts = ["pacote"]
      configuration = {
        ApplicationName     = var.aplicacao
        DeploymentGroupName = var.grupo
      }
    }
    on_failure { result = "ROLLBACK" }
  }
}
```

A definição passou pelo `terraform validate`; a esteira em si não rodou.

Repare em quatro escolhas:

- mudanças só em `docs/` não disparam nada;
- a aprovação vem **antes** de publicar, no mesmo estágio;
- se a produção falhar, o estágio volta à última execução boa;
- `QUEUED` faz as entregas esperarem a vez, sem uma atropelar a outra.

## Construir uma vez só

O pacote testado precisa ser **o mesmo** que chega à produção. Construir de novo para cada ambiente parece inofensivo, até uma dependência mudar entre as 10h e as 15h. O que muda de ambiente para ambiente é a **configuração**, lida na partida.

## Quanto custa

```text 300 entregas por mês, com 8 minutos de ações cada
CodePipeline V2, minutos de ação  2.400 minutos  US$      4,80
--------------------------------------------------------------
Total do mês                                     US$      4,80
```

Aprovação não conta minuto. Os primeiros 100 minutos do mês são grátis. O CodeBuild é cobrado **à parte**. O tipo antigo, V1, custa um dólar por mês por esteira ativa, e não tem os gatilhos com filtro. Preços de janeiro de 2027.

## CodePipeline ou GitHub Actions?

```ramos
Onde o time já vive?
No GitHub -> GitHub Actions, com acesso à AWS por OIDC
A empresa exige que a publicação aconteça dentro da AWS -> CodePipeline
Muitas contas, com papéis e aprovação por conta -> qualquer um dos dois; compare o que já existe
Quer um desenho visual de onde parou -> o CodePipeline mostra; o GitHub também
```

Dá para juntar: o GitHub testa cada mudança, e o CodePipeline publica o que entrou em `main`. A chave da produção fica do lado da AWS.

## Quando ela para

| Onde | Causa comum |
|---|---|
| Código | a ligação com o GitHub ficou "pendente": alguém precisa aceitar no console |
| Construir | erro do projeto: leia o log do CodeBuild |
| Qualquer ação | o papel da esteira não pode passar o papel da ação (`iam:PassRole`) |
| Publicar em outra conta | a chave que cifra o balde não deixa a outra conta ler |

A última é a mais demorada de achar: a mensagem fala do S3, e o problema é o KMS. A chave padrão da AWS **não** serve para outra conta. É preciso uma chave sua.

> [!atencao] Aprovação que ninguém lê
>
> Com trinta pedidos por dia, a pessoa aprova sem olhar. Troque a aprovação por **testes** no que for rotina, e guarde-a para o que é raro. Um pedido de aprovação deve dizer o que muda, e não só "aprovar?".
