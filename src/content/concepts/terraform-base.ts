import type { ConceptMap } from "../types";

export const terraformBase = {
  "infraestrutura-como-codigo": {
    slug: "infraestrutura-como-codigo",
    title: "Infraestrutura como código",
    domain: "infraestrutura-devops",
    track: "terraform",
    aliases: ["IaC", "Infrastructure as Code", "terraform plan", "terraform apply"],
    keywords: ["HCL", "provider", "recurso", "declarativo", "plano", "provisionamento"],
    summary: "Servidores, redes e bancos são descritos em arquivos versionados e criados por uma ferramenta.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Escrever", detail: "Os arquivos `.tf` descrevem o desejado." },
        { title: "Planejar", detail: "`plan` mostra o que vai mudar." },
        { title: "Aplicar", detail: "`apply` executa as mudanças." },
      ],
    },
    visualCaption: "O plano permite revisar a mudança antes que ela aconteça.",
    whatItIs: ["Com infraestrutura como código, você declara o resultado desejado em vez de clicar em um painel. No Terraform, a declaração usa a linguagem HCL, e cada provider sabe conversar com um serviço."],
    problem: ["Ambientes criados à mão são difíceis de repetir e de auditar. Em arquivos, a infraestrutura passa por revisão, tem histórico e pode ser recriada."],
    howItWorks: [
      "`terraform init` baixa os providers.",
      "`terraform plan` compara a configuração, o estado guardado e os recursos reais.",
      "`terraform apply` cria, altera ou remove o que for preciso, na ordem das dependências.",
      "Aplicar de novo, sem mudanças, não faz nada.",
    ],
    whenToUse: ["Ambientes de nuvem mantidos por uma equipe.", "Quando homologação e produção devem ser equivalentes."],
    limitations: ["Algumas mudanças exigem destruir e recriar o recurso. O plano avisa.", "Mudanças feitas fora da ferramenta só aparecem no próximo plano.", "Existe uma curva de aprendizado para poucos recursos que raramente mudam."],
    example: {
      intro: "O provider `local` cria um arquivo e permite praticar sem conta em nuvem. Rode `terraform init` e `terraform plan`.",
      samples: [{ language: "HCL", code: `terraform {
  required_providers {
    local = {
      source  = "hashicorp/local"
      version = "~> 2.5"
    }
  }
}

variable "ambiente" {
  type    = string
  default = "teste"
}

resource "local_file" "config" {
  filename = "\${path.module}/app.conf"
  content  = "ambiente = \${var.ambiente}\\n"
}` }],
      result: "Plan: 1 to add, 0 to change, 0 to destroy.",
      explanation: "É a linha final do plano. Depois de `terraform apply`, o arquivo existe, e um novo plano informa que não há mudanças.",
    },
    commonMistake: {
      title: "Aplicar sem ler o plano",
      description: "Um campo que não pode ser alterado no lugar leva à troca do recurso. Em um banco de dados, isso pode apagar os dados. Procure por `must be replaced` e aplique exatamente o plano revisado.",
      sample: { language: "Bash", code: `terraform plan -out=plano.tfplan
terraform apply plano.tfplan` },
    },
    related: ["estado-do-terraform", "gitops", "docker-compose"],
  },
  "estado-do-terraform": {
    slug: "estado-do-terraform",
    title: "Estado do Terraform",
    domain: "infraestrutura-devops",
    track: "terraform",
    aliases: ["State", "tfstate", "Backend remoto"],
    keywords: ["terraform.tfstate", "S3", "trava", "lock", "deriva", "import"],
    summary: "O registro que liga cada recurso do código ao recurso real que ele criou.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Código", detail: "`aws_s3_bucket.arquivos`" },
        { title: "Estado", detail: "Guarda o identificador real." },
        { title: "Nuvem", detail: "O bucket que existe na conta." },
      ],
    },
    visualCaption: "Sem o estado, o Terraform não sabe que o recurso já existe e tenta criar outro.",
    whatItIs: ["O estado é um arquivo JSON com os recursos gerenciados e seus atributos. Por padrão, fica em `terraform.tfstate`, na pasta do projeto. Um backend remoto o guarda em local compartilhado."],
    problem: ["O nome usado no código não identifica o recurso na nuvem. O estado faz essa ligação e permite calcular a diferença entre o que existe e o que foi pedido."],
    howItWorks: [
      "O `apply` atualiza o estado depois de cada mudança.",
      "O backend remoto faz todos lerem a mesma versão.",
      "A trava impede duas execuções simultâneas.",
      "Um bloco `import` traz para o estado um recurso criado fora do Terraform.",
    ],
    whenToUse: ["Backend remoto com trava sempre que houver mais de uma pessoa ou um pipeline.", "Estados separados por ambiente, para limitar o alcance de um erro."],
    limitations: ["Pode conter senhas em texto puro. `sensitive` só as esconde da saída. Restrinja o acesso ao arquivo.", "Editar o arquivo à mão costuma corrompê-lo. Use os comandos `terraform state`.", "O bucket do backend precisa existir antes do `init`."],
    example: {
      intro: "Guarde o estado em um bucket do S3, com trava no próprio bucket.",
      samples: [{ language: "HCL", code: `terraform {
  required_version = ">= 1.11"

  backend "s3" {
    bucket       = "exemplo-terraform-estado"
    key          = "producao/rede.tfstate"
    region       = "sa-east-1"
    encrypt      = true
    use_lockfile = true
  }
}` }],
      result: "Depois de terraform init, o estado passa a ser lido e gravado no bucket.\nUma segunda execução simultânea falha ao obter a trava.",
      explanation: "`use_lockfile` dispensa a tabela do DynamoDB usada em configurações antigas, hoje obsoleta. Ative também o versionamento do bucket, para recuperar um estado anterior.",
    },
    commonMistake: {
      title: "Enviar o estado para o Git",
      description: "Além de expor segredos, o repositório não tem trava: duas pessoas aplicam a partir de versões diferentes. Ignore os arquivos de estado e versione o `.terraform.lock.hcl`, que fixa os providers.",
      sample: { language: "Bash", code: `cat >> .gitignore <<'FIM'
.terraform/
*.tfstate
*.tfstate.*
FIM` },
    },
    related: ["infraestrutura-como-codigo", "amazon-s3", "iam-na-aws"],
  },
} satisfies ConceptMap;
