> [!definicao]
>
> Dez times criam serviços na AWS. Cada um descobre sozinho como pôr alarme, criptografia e backup, e metade esquece algo. Um **modelo pronto** é um pedaço de infraestrutura que já vem certo: o time responde a três perguntas e recebe um serviço no padrão da empresa.

> [!analogia] A massa pronta da padaria
>
> O bom pão começa na **massa**, e errar o fermento estraga tudo. A padaria central prepara a massa e entrega às lojas. Cada loja escolhe o formato e o recheio. Se a receita melhora, todas recebem. E a loja que precisa de um pão sem glúten **pode** fazer o dela, e cuida dele.

```animacao
massa-da-padaria-aws
```

## O que vem dentro

```arvore
modelo-de-servico-web/
├── rede/ # sub-redes privadas, só o balanceador para fora
├── servico-ecs/ # duas cópias, em duas zonas, com volta automática
├── alarmes/ # erros, lentidão e cópias fora do ar
├── registros/ # em JSON, com prazo de guarda
├── permissoes/ # um papel para este serviço, e nada de estrela
├── etiquetas/ # time, sistema, ambiente e dono
└── publicacao/ # o fluxo do repositório até a produção
```

## Poucas perguntas

Um modelo com quarenta opções é a própria AWS com outro nome. Este pede três coisas:

```hcl como um time usa
module "precos" {
  source  = "git::https://git.quitanda.example/modelos/servico-web.git?ref=v3.2.0"

  nome    = "precos"
  time    = "catalogo"
  tamanho = "pequeno"
}
```

Por dentro, o modelo traduz e **recusa** o que não faz sentido:

```hcl main.tf
variable "nome" {
  type = string
  validation {
    condition     = can(regex("^[a-z][a-z0-9-]{2,20}$", var.nome))
    error_message = "O nome usa letras minúsculas, números e hífen, de 3 a 21 caracteres."
  }
}

variable "time" { type = string }

variable "tamanho" {
  type    = string
  default = "pequeno"
  validation {
    condition     = contains(["pequeno", "medio", "grande"], var.tamanho)
    error_message = "Escolha pequeno, medio ou grande. Precisa de outro? Fale com o time de plataforma."
  }
}

locals {
  tamanhos = {
    pequeno = { cpu = 256, memoria = 512, minimo = 2, maximo = 4 }
    medio   = { cpu = 512, memoria = 1024, minimo = 2, maximo = 10 }
    grande  = { cpu = 1024, memoria = 2048, minimo = 3, maximo = 30 }
  }
  escolhido = local.tamanhos[var.tamanho]
}

output "resumo" {
  value = "${var.nome}, do time ${var.time}: ${local.escolhido.minimo} a ${local.escolhido.maximo} cópias de ${local.escolhido.cpu} de CPU"
}
```

```bash
terraform init -no-color > /dev/null
terraform plan -no-color -var nome=precos -var time=catalogo | grep resumo
terraform plan -no-color -var nome=precos -var time=catalogo -var tamanho=gigante 2>&1 | grep -E 'Error|Escolha|plataforma'
```

```text saída
  + resumo = "precos, do time catalogo: 2 a 4 cópias de 256 de CPU"
Error: Invalid value for variable
Escolha pequeno, medio ou grande. Precisa de outro? Fale com o time de
plataforma.
```

A mensagem de erro diz **o que fazer**. É a parte do modelo que as pessoas mais leem.

## Onde guardar os modelos

| Jeito | Bom para |
|---|---|
| Módulo do Terraform, em um repositório com versões | times que já escrevem Terraform |
| Biblioteca do CDK | times que programam em TypeScript ou Python |
| AWS Service Catalog | quem clica no console: escolhe de uma lista, sem ter permissão direta nos recursos |
| Repositório-modelo, para copiar | começar rápido; cuidado, a cópia não recebe melhorias |
| Portal interno, como o Backstage | dezenas de times, com alguém para cuidar do portal |

Dois nomes que ainda aparecem em textos: o **AWS Proton**, feito para isso, foi encerrado em outubro de 2026. E o **CodeCatalyst** não aceita clientes novos desde novembro de 2025.

## O Service Catalog em uma frase

Você publica um produto, que é um modelo do CloudFormation ou do Terraform, e diz quem pode usá-lo. A pessoa cria o recurso **sem** ter permissão para criar aquilo à mão: quem cria é um papel do próprio catálogo. Serve bem para dar autonomia a quem não deve ter acesso largo.

## Versão e vida

**Uma melhoria chega a todos**

```fluxo
v3.2.0 | está em uso por doze serviços
v3.3.0 | sai com o alarme novo, e uma nota do que mudou
Pedido automático | um robô abre a mudança em cada repositório
Teste | o plano do Terraform mostra o que muda
Aceite | o dono do serviço aprova
```

Sem isso, o modelo ajuda só no primeiro dia. Em dois anos, há doze versões, e a correção de segurança precisa ser feita doze vezes.

## Obrigar ou convidar?

```ramos
O que acontece se o time fizer diferente?
Dados expostos ou conta sem trava -> obrigue, com regra da organização
Custa mais, ou fica fora do padrão -> avise na revisão
Só é diferente -> deixe; talvez ele tenha descoberto algo melhor
```

A regra fica na [organização](/conceitos/barrar-antes-de-criar-controles-proativos-na-aws), e o modelo é o caminho confortável. Se só existe a regra, os times gastam energia desviando dela.

## Como saber se deu certo

Conte três números: quantos serviços novos nasceram do modelo, quantos dias entre "preciso de um serviço" e "está no ar", e quantos estão a mais de duas versões de distância. O número de modelos publicados não diz nada.

> [!atencao] O modelo escrito sem usuário
>
> É comum o time de plataforma passar seis meses em um modelo que ninguém pediu. Comece com **um** time, ao lado dele, resolvendo um serviço real. Extraia o modelo do segundo serviço parecido, e não do primeiro.
