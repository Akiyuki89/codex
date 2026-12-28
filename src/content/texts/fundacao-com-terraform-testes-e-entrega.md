> [!definicao]
>
> Infraestrutura se testa em **três alturas**. O dublê responde na hora e prova a lógica. O emulador aceita os pedidos e prova o encontro das peças. A conta de treino prova o resto, e é a única que cobra.

> [!analogia] A cozinha de papelão
>
> Antes de comprar os armários, a família monta a cozinha com **caixas de papelão**. Abre a porta da geladeira de mentira e descobre que ela bate na parede. Mudar uma caixa é de graça. No dia da entrega, ainda é preciso medir: papelão não tem dobradiça.

```animacao
cozinha-de-papelao-terraform
```

## Com dublês

Você já viu os testes [da rede](/conceitos/fundacao-com-terraform-rede) e o [da mudança de nome](/conceitos/fundacao-com-terraform-mudancas). Os da aplicação precisam de um dublê mais bem ensaiado. Alguns campos têm formato certo, e o texto sorteado seria recusado:

```hcl modulos/aplicacao/tests/aplicacao.tftest.hcl (começo)
mock_provider "aws" {
  mock_data "aws_region" {
    defaults = { region = "sa-east-1" }
  }
  mock_data "aws_iam_policy_document" {
    defaults = { json = "{}" }
  }
  mock_resource "aws_iam_role" {
    defaults = { arn = "arn:aws:iam::111122223333:role/teste" }
  }
  mock_resource "aws_lb" {
    defaults = { arn = "arn:aws:elasticloadbalancing:sa-east-1:111122223333:loadbalancer/app/teste/1" }
  }
  mock_resource "aws_lb_target_group" {
    defaults = { arn = "arn:aws:elasticloadbalancing:sa-east-1:111122223333:targetgroup/teste/1" }
  }
}
```

O começo dá a cada recurso um valor aceitável. Depois vêm as cinco provas. Esta é a que vigia as portas:

```hcl modulos/aplicacao/tests/aplicacao.tftest.hcl (uma das provas)
run "so_a_porta_de_entrada_ve_a_internet" {
  assert {
    condition     = aws_vpc_security_group_ingress_rule.internet.from_port == 443 && aws_vpc_security_group_ingress_rule.internet.to_port == 443
    error_message = "A internet só entra na 443."
  }
  assert {
    condition     = aws_vpc_security_group_ingress_rule.da_porta.referenced_security_group_id == aws_security_group.porta.id
    error_message = "O serviço só pode receber do balanceador."
  }
  assert {
    condition     = !aws_ecs_service.servico.network_configuration[0].assign_public_ip
    error_message = "O contêiner não pode ter endereço público."
  }
}
```

As outras quatro seguem o molde dos artigos anteriores: a senha não está no contêiner, a porta do banco vem do contrato, etiqueta sem digest é recusada e uma cópia só também.

A política também tem testes. Alguns passam de propósito, para provar que ela não recusa o que é bom:

```text politicas/fundacao_test.rego (começo)
package fundacao_test

import data.fundacao

plano(tipo, acoes, depois) := {"resource_changes": [{
	"address": "x", "mode": "managed", "type": tipo,
	"change": {"actions": acoes, "after": depois},
}]}

banco := {"publicly_accessible": false, "storage_encrypted": true}

regra(de, ate) := {"cidr_ipv4": "0.0.0.0/0", "from_port": de, "to_port": ate}

test_banco_fechado_passa if {
	count(fundacao.recusa) == 0 with input as plano("aws_db_instance", ["create"], banco)
}

test_apagar_o_banco if {
	count(fundacao.recusa) >= 1 with input as plano("aws_db_instance", ["delete"], null)
}

test_trocar_o_banco_tambem_apaga if {
	count(fundacao.recusa) == 1 with input as plano("aws_db_instance", ["delete", "create"], banco)
}

test_apagar_um_registro_pode if {
	count(fundacao.recusa) == 0 with input as plano("aws_cloudwatch_log_group", ["delete"], null)
}
```

Os outros sete repetem a ideia para cada regra: banco público, porta 5432 na rua, faixa que começa em 443 e termina em 9000, etiqueta faltando.

São 17 testes de módulo e 11 de política. Tudo junto leva menos de cinco segundos.

## O que o emulador ensinou

Três enganos nossos só apareceram quando o Terraform conversou com uma nuvem, ainda que de mentira:

| Engano | Como apareceu | O conserto |
| --- | --- | --- |
| O grupo padrão da rede não vigiava as próprias regras | Uma porta aberta à mão não aparecia no plano | Escrever `ingress = []` e `egress = []` |
| O laboratório rodava sem trava | O teste da trava não travou | Repetir o bloco `backend` inteiro |
| A política recusava um plano bom | O plano dos dados falhou depois da aplicação | Olhar só o que o plano **acrescenta** |

## Com o emulador

O [laboratório](/conceitos/fundacao-com-terraform) fica ligado, e este programa cria a homologação do zero e mexe nela:

```bash testes/nuvem.sh
#!/usr/bin/env bash
# Rede e dados de homologação, criados no emulador. Precisa do laboratório ligado.
set -uo pipefail
cd "$(dirname "$0")/.."
falhas=0
certo() { # frase, comando...
  local frase=$1
  shift
  if "$@" >/tmp/ipe-teste.log 2>&1; then echo "ok    $frase"; else echo "FALHA $frase"; falhas=$((falhas + 1)); fi
}
nuvem() { laboratorio/venv/bin/python -W ignore -c "import boto3; $1"; }
criar() { ./camada.sh homologacao "$1" plan && ./camada.sh homologacao "$1" apply; }
nada_a_mudar() { ./camada.sh homologacao "$1" plan | grep 'No changes'; }
nao() { ! "$@"; }

certo "sem a rede, a camada de dados se recusa a planejar" nao ./camada.sh homologacao dados plan
certo "cria a rede" criar rede
certo "cria os dados, lendo o contrato da rede" criar dados
# O emulador esquece as etiquetas do bucket ao criá-lo. Na segunda vez, ele guarda.
criar dados >/dev/null 2>&1
certo "rodar de novo não muda a rede" nada_a_mudar rede
certo "rodar de novo não muda os dados" nada_a_mudar dados

estado() { nuvem "print(boto3.client('s3').get_object(Bucket='ipe-estado', Key='homologacao/$1.tfstate')['Body'].read().decode())"; }
senha() { nuvem "
c = boto3.client('secretsmanager')
print(c.get_secret_value(SecretId=c.list_secrets()['SecretList'][0]['Name'])['SecretString'])"; }
certo "a senha do banco existe" test -n "$(senha)"
certo "e não está no estado" nao grep -qF "$(senha)" <(estado dados)
certo "a camada de dados não conhece as rotas da rede" nao grep -q aws_route <(estado dados)

nuvem "
import json
c = boto3.client('s3')
c.put_object(Bucket='ipe-estado', Key='homologacao/rede.tfstate.tflock',
    Body=json.dumps({'ID': 'x', 'Who': 'outra-pessoa', 'Operation': 'OperationTypeApply'}))"
travado() { ! aviso=$(./camada.sh homologacao rede plan 2>&1) && [[ $aviso == *outra-pessoa* ]]; }
certo "com a trava, ninguém planeja, e o aviso diz de quem ela é" travado
nuvem "boto3.client('s3').delete_object(Bucket='ipe-estado', Key='homologacao/rede.tfstate.tflock')"

nuvem "
c = boto3.client('ec2')
g = c.describe_security_groups(Filters=[{'Name': 'tag:Name', 'Values': ['ipe-homologacao-nao-use']}])['SecurityGroups'][0]
c.authorize_security_group_ingress(GroupId=g['GroupId'], IpProtocol='tcp', FromPort=22, ToPort=22, CidrIp='0.0.0.0/0')"
certo "uma porta aberta à mão aparece no plano" nao nada_a_mudar rede
certo "e some quando a camada é aplicada" criar rede
certo "sem sobras" nada_a_mudar rede

certo "apagar o banco é recusado" nao ./camada.sh homologacao dados plan -destroy
echo "$falhas falhas"
exit $((falhas > 0))
```

```bash
laboratorio/ligar.sh && . laboratorio/lab.env
testes/nuvem.sh
testes/mudancas.sh
laboratorio/desligar.sh
```

```text
ok    sem a rede, a camada de dados se recusa a planejar
ok    cria a rede
ok    cria os dados, lendo o contrato da rede
ok    rodar de novo não muda a rede
ok    rodar de novo não muda os dados
ok    a senha do banco existe
ok    e não está no estado
ok    a camada de dados não conhece as rotas da rede
ok    com a trava, ninguém planeja, e o aviso diz de quem ela é
ok    uma porta aberta à mão aparece no plano
ok    e some quando a camada é aplicada
ok    sem sobras
ok    apagar o banco é recusado
0 falhas
```

O `nuvem.sh` levou perto de três minutos. Quase tudo é espera: ao criar um banco, o provedor da AWS consulta a situação dele com calma, mesmo num emulador.

A trava é um arquivo ao lado do estado, criado com um pedido que só dá certo se ele **ainda não existir**. Quem chega depois recebe o nome de quem está lá dentro.

## A esteira

```yaml .github/workflows/fundacao.yml
name: fundacao

on:
  pull_request:
  push:
    branches: [main]

permissions:
  contents: read

jobs:
  provar:
    runs-on: ubuntu-24.04
    strategy:
      matrix:
        modulo: [rede, dados, aplicacao]
    steps:
      - uses: actions/checkout@v7
      - uses: hashicorp/setup-terraform@v4
        with:
          terraform_version: 1.17.3
      - uses: open-policy-agent/setup-opa@v2
        with:
          version: 1.23.3
      - run: terraform fmt -check -recursive
      - run: opa test politicas
      - run: terraform init -input=false && terraform test
        working-directory: modulos/${{ matrix.modulo }}

  planejar:
    if: github.event_name == 'pull_request'
    needs: provar
    runs-on: ubuntu-24.04
    permissions:
      contents: read
      id-token: write # troca o crachá do GitHub por uma credencial curta da AWS
    env:
      ESTADO_BUCKET: ${{ vars.ESTADO_BUCKET }}
    steps:
      - uses: actions/checkout@v7
      - uses: hashicorp/setup-terraform@v4
        with:
          terraform_version: 1.17.3
          terraform_wrapper: false
      - uses: open-policy-agent/setup-opa@v2
        with:
          version: 1.23.3
      - uses: aws-actions/configure-aws-credentials@v6
        with:
          role-to-assume: ${{ vars.PAPEL_DE_LER }}
          aws-region: sa-east-1
      - name: O plano de cada camada, na página do pedido
        shell: bash
        run: |
          for camada in rede dados aplicacao; do
            ./camada.sh producao "$camada" plan -lock=false -no-color | tee -a "$GITHUB_STEP_SUMMARY"
          done

  aplicar:
    if: github.event_name == 'push'
    needs: provar
    runs-on: ubuntu-24.04
    environment: producao # pede a aprovação de uma pessoa
    concurrency: fundacao-producao # uma execução por vez, sem cancelar a que está no meio
    permissions:
      contents: read
      id-token: write
    env:
      ESTADO_BUCKET: ${{ vars.ESTADO_BUCKET }}
    steps:
      - uses: actions/checkout@v7
      - uses: hashicorp/setup-terraform@v4
        with:
          terraform_version: 1.17.3
          terraform_wrapper: false
      - uses: open-policy-agent/setup-opa@v2
        with:
          version: 1.23.3
      - uses: aws-actions/configure-aws-credentials@v6
        with:
          role-to-assume: ${{ vars.PAPEL_DE_APLICAR }}
          aws-region: sa-east-1
      - name: Uma camada por vez, de baixo para cima
        run: |
          for camada in rede dados aplicacao; do
            ./camada.sh producao "$camada" plan
            ./camada.sh producao "$camada" apply
          done
```

A esteira não guarda chave da AWS. O GitHub entrega a ela um **crachá assinado**, e a AWS o troca por uma credencial que dura pouco. São dois papéis:

| Papel | Quando | Pode |
| --- | --- | --- |
| `PAPEL_DE_LER` | Em cada pedido de mudança | Ler os recursos e o estado, para planejar |
| `PAPEL_DE_APLICAR` | Só na `main`, no ambiente `producao` | Escrever, depois que uma pessoa aprova |

Quem revisa lê o plano na página do pedido. Na `main`, ele é refeito, porque a nuvem pode ter mudado desde então, e passa outra vez pela política antes do `apply`.

Não rodamos esta esteira: ela depende de uma conta. O arquivo foi conferido com o actionlint.

## Antes de aplicar numa conta de verdade

- [ ] O bucket do estado criado antes, com versões, cifra e acesso público bloqueado
- [ ] `.terraform.lock.hcl` das três camadas no Git
- [ ] Papel de planejar sem permissão de escrita, e papel de aplicar preso ao ambiente
- [ ] Primeiro `apply` numa conta de treino, com alerta de gasto ligado
- [ ] Certificado emitido para o domínio, porque a aplicação só o procura
- [ ] Uma restauração do banco feita e cronometrada
- [ ] Um plano por noite em cada camada, com aviso se houver diferença

## Para ir além

1. **Um time, um estado.** Faça a camada de aplicação aceitar vários serviços, cada um com o próprio estado, e prove que um não consegue ler o do outro.
2. **Versão 2 do contrato.** Mude o formato do contrato da rede sem parar ninguém: publique as duas versões, migre os leitores e só então apague a antiga.
3. **Usuário da loja.** Crie um usuário do PostgreSQL só com leitura e gravação e troque o segredo que a aplicação usa.

> [!atencao] O que ficou de fora
>
> Não há escala automática, WAF, registros de rede, segunda região nem redirecionamento de HTTP para HTTPS. O domínio e a emissão do certificado também não estão aqui. E nada foi aplicado na AWS: tempo de criação, cotas e permissões da conta ainda vão aparecer no seu primeiro dia.
