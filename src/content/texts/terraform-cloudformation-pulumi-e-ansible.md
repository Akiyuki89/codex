> [!definicao]
>
> Todas são ferramentas de **infraestrutura como código**. Três delas criam as peças da nuvem: **Terraform**, **CloudFormation** e **Pulumi**. A quarta, o **Ansible**, brilha depois, arrumando o que há dentro de cada servidor.

> [!analogia] Construir e mobiliar
>
> Terraform, CloudFormation e Pulumi são **construtoras**: levantam parede e telhado. O Ansible é o **decorador**: entra na casa pronta, monta a estante e pendura o quadro. Pedir ao decorador para levantar parede até dá, mas não é o forte dele.

```animacao
construtora-e-decorador-terraform
```

## A mesma ideia em cada uma

Criar um bucket, que é uma pasta na nuvem.

**Terraform**, em HCL:

```hcl main.tf
resource "aws_s3_bucket" "fotos" {
  bucket = "ipe-fotos"
}
```

**CloudFormation**, em YAML:

```yaml modelo.yaml
Resources:
  Fotos:
    Type: AWS::S3::Bucket
    Properties:
      BucketName: ipe-fotos
```

**Pulumi**, em TypeScript:

```ts index.ts
import * as aws from "@pulumi/aws";

const fotos = new aws.s3.Bucket("fotos", { bucket: "ipe-fotos" });
```

**Ansible**, em YAML, agora fazendo o que ele faz melhor, que é cuidar do servidor:

```yaml servidor.yaml
- hosts: web
  become: true
  tasks:
    - name: Nginx instalado
      ansible.builtin.package:
        name: nginx
        state: present
```

## A comparação

| | Terraform | CloudFormation | Pulumi | Ansible |
| --- | --- | --- | --- | --- |
| Nuvens | Quase todas | AWS | Quase todas | Quase todas |
| Linguagem | HCL | YAML ou JSON | TypeScript, Python, Go, C#, Java | YAML |
| Quem guarda o estado | Você | A AWS | Serviço da Pulumi ou você | Não tem |
| Mostra o plano antes | Sim | Sim, *change set* | Sim, *preview* | Em parte, `--check` |
| Melhor em | Criar a nuvem | Criar na AWS | Criar com lógica complexa | Configurar máquinas |

## Como decidir

```ramos
O que você precisa?
Criar recursos em mais de uma nuvem -> Terraform ou Pulumi
Só AWS, sem cuidar de estado -> CloudFormation ou CDK
O time programa e odeia aprender outra linguagem -> Pulumi ou CDK
Instalar e configurar programas em servidores -> Ansible
Aprender o que mais aparece em vagas -> Terraform
```

O **CDK** citado aí é da AWS: você programa em TypeScript ou Python, e ele gera CloudFormation.

## Trabalhando juntos

O par mais comum:

**Uma máquina do zero**

```fluxo
O Terraform cria a rede e o servidor
Ele entrega o endereço IP como saída
O Ansible lê o endereço e instala os programas
A partir daí, cada um cuida da sua parte
```

Com contêineres, o Ansible aparece menos: a imagem já chega pronta.

> [!nao] Duas ferramentas donas do mesmo recurso
>
> Se o Terraform criou a rede, o CloudFormation não toca nela. Dois donos brigam, e cada execução desfaz a da outra.

> [!atencao] Trocar de ferramenta custa caro
>
> Os recursos continuam lá, mas alguém precisa ensinar à ferramenta nova o que já existe. Escolha pensando nos próximos anos, e não no próximo projeto.
