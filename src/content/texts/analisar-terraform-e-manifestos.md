> [!definicao]
>
> **Analisar infraestrutura como código** é procurar configurações perigosas nos arquivos que **descrevem** servidores, redes e contêineres, antes de eles existirem. Em inglês, *IaC scanning*.

> [!analogia] O original da prova na copiadora
>
> A questão 3 saiu com um número errado. Dá para corrigir **o original**, em um segundo, ou as quarenta cópias já entregues, uma por uma. Todas saem com o mesmo erro, bem iguaizinhas.

```animacao
original-da-prova
```

## O arquivo

```hcl main.tf
resource "aws_security_group" "banco" {
  name        = "banco"
  description = "Banco do portal"

  ingress {
    description = "PostgreSQL"
    from_port   = 5432
    to_port     = 5432
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "aws_db_instance" "portal" {
  identifier          = "portal"
  engine              = "postgres"
  instance_class      = "db.t4g.small"
  allocated_storage   = 20
  username            = "portal"
  password            = var.senha
  publicly_accessible = true
  storage_encrypted   = false
}

variable "senha" {
  type      = string
  sensitive = true
}
```

`0.0.0.0/0` significa **a internet inteira**. Junto com `publicly_accessible`, o banco atende qualquer pessoa do planeta.

## Uma ferramenta pronta

```bash
trivy config .
```

```text saída
alta     AWS-0080  RDS encryption has not been enabled at a DB Instance level.
alta     AWS-0180  RDS Publicly Accessible
alta     KSV-0014  Root file system is not read-only
alta     KSV-0017  Privileged
alta     KSV-0118  Default security context configured
média    AWS-0077  RDS Cluster and RDS instance should have backup retention longer t
média    AWS-0176  RDS IAM Database Authentication Disabled
média    AWS-0177  RDS Deletion Protection Disabled
média    KSV-0001  Can elevate its own privileges
média    KSV-0012  Runs as root user
média    KSV-0013  Image tag ":latest" used
média    KSV-0104  Seccomp policies disabled
média    KSV-0125  Restrict container images to trusted registries
baixa    AWS-0133  Enable Performance Insights to detect potential problems
baixa    KSV-0003  Default capabilities: some containers do not drop all
baixa    KSV-0004  Default capabilities: some containers do not drop any
baixa    KSV-0011  CPU not limited
baixa    KSV-0015  CPU requests not specified
baixa    KSV-0016  Memory requests not specified
baixa    KSV-0018  Memory not limited
baixa    KSV-0020  Runs with UID <= 10000
baixa    KSV-0021  Runs with GID <= 10000
baixa    KSV-0030  Runtime/Default Seccomp profile not set
baixa    KSV-0106  Container capabilities must only include NET_BIND_SERVICE
24 apontamentos
```

Bons achados: o banco está exposto e sem cifra. Agora procure na lista a **porta 5432 aberta para a internet inteira**. Não está. Repetimos o teste trocando o número: com a 22 e a 3389, de acesso remoto, a ferramenta acusa; com a 5432, silêncio.

Não é defeito. As regras prontas cobrem o que quase todo mundo concorda. O resto é a **sua** casa que decide.

## A regra da casa

A nossa regra é simples: **banco nunca fala com a internet**. Escrevemos em Rego, a linguagem do [OPA](/conceitos/politica-como-codigo-com-opa-e-kyverno), e o Trivy a executa junto com as dele:

```text regras/banco.rego
# METADATA
# title: Porta de banco aberta para a internet
# custom:
#   id: ESCOLA-001
#   severity: CRITICAL
#   input:
#     selector:
#     - type: cloud
package user.escola.banco

import rego.v1

portas := {5432, 3306, 1433, 27017, 6379}

deny contains res if {
	some grupo in input.aws.ec2.securitygroups
	some regra in grupo.ingressrules
	some p in portas
	regra.fromport.value <= p
	regra.toport.value >= p
	some faixa in regra.cidrs
	faixa.value in {"0.0.0.0/0", "::/0"}
	res := result.new(sprintf("a porta %d está aberta para a internet; use o grupo do portal", [p]), faixa)
}
```

```text saída
crítica  ESCOLA-001 Porta de banco aberta para a internet
alta     AWS-0080  RDS encryption has not been enabled at a DB Instance level.
alta     AWS-0180  RDS Publicly Accessible
10: a porta 5432 está aberta para a internet; use o grupo do portal
```

Agora está em primeiro lugar, com a linha e o conserto.

## Kubernetes, também

```yaml k8s/portal.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: portal
  namespace: escola
spec:
  selector:
    matchLabels: {app: portal}
  template:
    metadata:
      labels: {app: portal}
    spec:
      containers:
        - name: portal
          image: registro.escola.example/portal:latest
          securityContext:
            privileged: true
```

```text saída
alta     KSV-0014  Root file system is not read-only
alta     KSV-0017  Privileged
alta     KSV-0118  Default security context configured
18 apontamentos
```

`privileged: true` entrega a máquina inteira ao contêiner. Os outros se resolvem com um bloco padrão, em um molde que todos copiam. Veja [segurança de contêineres](/conceitos/seguranca-de-conteineres-e-kubernetes).

## O arquivo não conta tudo

Uma variável, um módulo de terceiros ou um `count` só têm valor no **plano**. Analise os dois:

```bash
terraform plan -out plano.bin
terraform show -json plano.bin > plano.json
trivy config plano.json
```

O plano pode conter senhas em texto puro. Não o guarde como anexo público da esteira.

## E o que mudaram na mão?

Alguém abriu a porta pelo painel, na sexta à noite, “só para testar”. O arquivo continua correto. Rode `terraform plan` toda madrugada: se ele quiser mudar algo, a realidade saiu do combinado. Isso se chama *drift*, deriva.

## Que ferramenta?

| Ferramenta | Ponto forte |
| --- | --- |
| Trivy | uma só para imagem, código e infraestrutura |
| Checkov | muitas regras prontas, várias nuvens |
| TFLint | erros de Terraform e boas práticas |
| kube-linter, Kubescape | Kubernetes |

Uma basta para começar. Duas acusam a mesma coisa com nomes diferentes.

- [ ] Análise em todo pedido que mexe na infraestrutura
- [ ] Três a cinco regras da casa
- [ ] Plano analisado, e não só o arquivo
- [ ] Exceções no próprio arquivo, com motivo
- [ ] Conferência diária de deriva

> [!nao] Confiar na nota da ferramenta
>
> Ela não sabe que ali há dados de crianças. Reclassifique: em cada regra que ligar, a gravidade é a da **sua** casa.

> [!atencao] Conserte o molde
>
> Se vinte pastas têm o mesmo erro, crie um módulo que já nasce certo e troque as vinte por ele.
