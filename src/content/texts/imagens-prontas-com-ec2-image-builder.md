> [!definicao]
>
> O **EC2 Image Builder** fabrica [AMIs](/conceitos/amis-da-aws) e imagens de contêiner seguindo uma **receita**. Com hora marcada, ele liga uma máquina temporária, instala o que a receita manda, **testa**, guarda o molde e apaga a máquina. Se o teste falha, nada é publicado.

> [!analogia] A fornada da madrugada
>
> Às três da manhã, a padaria assa o pão do dia com a mesma receita de sempre. Antes de abrir, o padeiro **parte um e prova**. Passou, a cesta vai para o balcão. Queimou, a fornada vai para o lixo, e o balcão abre com o pão de ontem. Nenhum freguês vê a cozinha.

```animacao
fornada-da-madrugada-aws
```

## O problema

A [AMI](/conceitos/amis-da-aws) da quitanda foi feita à mão em março. Alguém entrou, instalou, limpou, criou o molde. Em outubro, ninguém lembra os passos, e faltam sete meses de correções de segurança. Refazer dá medo, então ninguém refaz.

## As peças

**Uma volta do pipeline**

```fluxo
Agenda | toda segunda-feira, ou quando a imagem base mudar
Imagem base | o Amazon Linux mais novo
Montagem | uma instância temporária aplica os componentes
Teste | outra instância nasce do molde e é conferida
Distribuição | copia para regiões e contas
Limpeza | a política de vida apaga as versões velhas
```

| Peça | O que é |
| --- | --- |
| **Componente** | Um passo em YAML: instalar, configurar ou testar |
| **Receita** | Imagem base mais a lista de componentes, com versão |
| **Infraestrutura** | Que máquina usar para montar, com que papel e rede |
| **Distribuição** | Para onde vai o resultado |
| **Pipeline** | Junta tudo e marca a hora |

## Um componente

```yaml nginx.yaml
name: quitanda-nginx
schemaVersion: 1.0
phases:
  - name: build
    steps:
      - name: Instalar
        action: ExecuteBash
        inputs:
          commands:
            - dnf install -y nginx
            - systemctl enable nginx
  - name: validate
    steps:
      - name: ConfiguracaoValida
        action: ExecuteBash
        inputs:
          commands:
            - nginx -t
  - name: test
    steps:
      - name: Responde
        action: ExecuteBash
        inputs:
          commands:
            - curl -fsS http://localhost/ > /dev/null
```

São três momentos. `build` e `validate` rodam na máquina que está sendo montada. `test` roda em **outra**, nascida do molde pronto. É esse último que descobre o clássico "funcionava antes de virar imagem".

## O pipeline em Terraform

```hcl main.tf
terraform {
  required_providers {
    aws = { source = "hashicorp/aws" }
  }
}

provider "aws" {
  region = "sa-east-1"
}

variable "perfil_da_maquina" { type = string }

resource "aws_imagebuilder_component" "nginx" {
  name     = "quitanda-nginx"
  platform = "Linux"
  version  = "1.0.0"
  data     = file("${path.module}/nginx.yaml")
}

resource "aws_imagebuilder_image_recipe" "web" {
  name         = "quitanda-web"
  version      = "1.0.0"
  parent_image = "arn:aws:imagebuilder:sa-east-1:aws:image/amazon-linux-2023-arm64/x.x.x"

  component {
    component_arn = aws_imagebuilder_component.nginx.arn
  }

  block_device_mapping {
    device_name = "/dev/xvda"
    ebs {
      volume_size = 10
      volume_type = "gp3"
      encrypted   = true
    }
  }
}

resource "aws_imagebuilder_infrastructure_configuration" "web" {
  name                          = "quitanda-web"
  instance_profile_name         = var.perfil_da_maquina
  instance_types                = ["t4g.small"]
  terminate_instance_on_failure = true
}

resource "aws_imagebuilder_image_pipeline" "web" {
  name                             = "quitanda-web"
  image_recipe_arn                 = aws_imagebuilder_image_recipe.web.arn
  infrastructure_configuration_arn = aws_imagebuilder_infrastructure_configuration.web.arn

  schedule {
    schedule_expression                = "cron(0 6 ? * mon *)"
    pipeline_execution_start_condition = "EXPRESSION_MATCH_AND_DEPENDENCY_UPDATES_AVAILABLE"
  }

  image_tests_configuration {
    image_tests_enabled = true
    timeout_minutes     = 60
  }
}
```

```text terraform validate
Success! The configuration is valid.
```

O `validate` confere a escrita. A fabricação acontece só na AWS, e o emulador desta trilha não a cobre.

Dois detalhes valem a leitura. `x.x.x` pede sempre a versão mais nova da imagem base. E a condição `…DEPENDENCY_UPDATES_AVAILABLE` evita fabricar a mesma imagem toda semana sem novidade nenhuma.

## Quanto custa

Quatro fornadas no mês, uma hora de máquina cada, e doze versões guardadas de 10 GB:

```text Conta do mês
EC2 t4g.small    4 horas  US$      0,11
Snapshot do EBS   120 GB  US$      8,16
---------------------------------------
Total do mês              US$      8,27
```

A fabricação custa centavos. Quem pesa é a **prateleira**. Uma política de ciclo de vida do próprio serviço resolve: "guarde as 4 últimas, apague o resto, com os instantâneos". Preços de 1º de janeiro de 2027.

## Quando a fornada queima

| O que aparece | Causa |
| --- | --- |
| Para no começo, por tempo esgotado | A máquina temporária não alcança o Systems Manager: falta rede ou papel |
| `AccessDenied` ao baixar o componente | O perfil da máquina precisa de `EC2InstanceProfileForImageBuilder` |
| `Version already exists` | Receita é imutável. Mudou algo, suba o número da versão |
| Passou no `build` e falhou no `test` | O serviço não liga sozinho no boot |

Com `terminate_instance_on_failure = false`, a máquina fica de pé para você entrar e olhar. Lembre de encerrá-la depois.

## Da imagem ao ar

Molde novo não troca as máquinas antigas. Falta o último passo: atualizar o [modelo de lançamento](/conceitos/launch-template-no-auto-scaling) e pedir um [instance refresh](/conceitos/instance-refresh-no-auto-scaling), que substitui uma a uma.

| | Image Builder | Packer |
| --- | --- | --- |
| Onde roda | Na AWS, com agenda própria | No seu CI |
| Nuvens | Só AWS | Várias |
| Custo do serviço | Zero | Zero |
| Bom para | Quem já vive na AWS e quer teste e limpeza prontos | Quem tem mais de uma nuvem ou um CI maduro |

> [!nao] Contêiner é outro caminho
>
> Se o programa roda no [ECS](/conceitos/cluster-task-definition-e-service-no-ecs) com Fargate, não existe AMI para cuidar. Este artigo interessa a quem tem máquinas.

> [!atencao] Uma imagem por mês, usada
>
> Imagem nova parada na prateleira não corrige nada. Meça a idade da AMI das máquinas **no ar**, e não a data da última fornada.
