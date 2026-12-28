> [!definicao]
>
> Uma **fundação** é a infraestrutura que todo mundo usa e ninguém nota: endereços, portas, banco, permissões. Aqui ela é escrita em **Terraform** e dividida em **camadas**, cada uma com o próprio [estado](/conceitos/estado-do-terraform).

> [!analogia] Pintar o quarto sem mexer na viga
>
> Você contrata um pintor para o quarto. Ele recebe a chave **do quarto**. A viga que segura o prédio fica atrás de outra porta, com outra chave, e só o engenheiro entra. Se o pintor errar, estraga uma parede. O prédio continua de pé.

```animacao
pintor-e-viga-terraform
```

## A empresa

A **Ipê** é uma cooperativa de artesãos inventada para este projeto. Ela vende pela internet e tem dois ambientes: homologação, para treinar, e produção. Cada um precisa de:

| Camada | O que tem | Muda |
| --- | --- | --- |
| Rede | Endereços, sub-redes, saídas para a internet | Uma ou duas vezes por ano |
| Dados | Banco PostgreSQL e arquivos no S3 | Poucas vezes por mês |
| Aplicação | Balanceador, contêineres, permissões | Várias vezes por semana |

Quem troca a versão da loja na terça não deveria nem **conseguir** apagar a rede.

## Os cinco perigos

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Erro que se espalha | Um engano na loja derruba o banco | Três estados, com um contrato estreito entre eles |
| Dado apagado | Mudar um nome no código recria o banco | `moved`, `import`, `prevent_destroy` e uma política |
| Porta aberta | O banco aparece na internet inteira | Contratos que recusam, testes e política |
| Duas pessoas ao mesmo tempo | Um plano velho desfaz o trabalho do outro | Trava no estado, e só se aplica o plano que foi lido |
| Plano lento | Demora tanto que ninguém confere mais | Estados pequenos, com medição |

## As pastas

```arvore
fundacao/
├── camada.sh  # a única porta: planejar e aplicar
├── modulos/  # o como, sem saber de ambiente
│   ├── rede/
│   ├── dados/
│   └── aplicacao/
├── camadas/  # uma pasta por estado
│   ├── rede/
│   ├── dados/
│   └── aplicacao/
├── ambientes/  # só valores
│   ├── homologacao/
│   └── producao/
├── politicas/  # o que nenhum plano pode fazer
├── laboratorio/  # a nuvem de mentira
├── medir/
└── testes/
```

## Sem conta e sem fatura

**Nada deste projeto foi criado numa conta de verdade da AWS.** Trabalhamos de dois jeitos, e cada artigo diz qual usou:

- **Provedor simulado.** O `terraform test` com `mock_provider` responde no lugar da nuvem. Roda em segundos e prova a lógica do código.
- **Emulador.** O [moto](https://docs.getmoto.org/) é um programa livre que imita a AWS no seu computador. O provedor oficial conversa com ele por HTTP, e o Terraform faz `apply` de verdade numa nuvem de mentira.

Nenhum dos dois prova que a AWS aceitaria tudo. Cotas, permissões da conta, demora e preço só aparecem lá. Antes de usar em produção, o primeiro `apply` precisa ser numa conta de treino.

Usamos Terraform 1.17.3, provedor da AWS 6.75.0, OPA 1.23.3 e moto 5.2.7.

## O laboratório

```bash laboratorio/ligar.sh
#!/usr/bin/env bash
# Uma nuvem de mentira neste computador: o emulador moto e a catraca que conta os pedidos.
set -euo pipefail
cd "$(dirname "$0")"
porta=${PORTA:-25567} emulador=${PORTA_EMULADOR:-25566}

[ -d venv ] || { python3 -m venv venv && venv/bin/pip install -q 'moto[server]==5.2.7'; }
MOTO_IAM_LOAD_MANAGED_POLICIES=true venv/bin/moto_server -H 127.0.0.1 -p "$emulador" >emulador.log 2>&1 &
echo $! >emulador.pid
PORTA=$porta PORTA_EMULADOR=$emulador ATRASO_MS=${ATRASO_MS:-0} python3 catraca.py >catraca.log 2>&1 &
echo $! >catraca.pid

cat >lab.env <<FIM
export HTTP_PROXY=http://127.0.0.1:$porta AWS_ENDPOINT_URL=http://aws.lab
export AWS_ACCESS_KEY_ID=lab AWS_SECRET_ACCESS_KEY=lab AWS_REGION=sa-east-1 AWS_DEFAULT_REGION=sa-east-1
export AWS_EC2_METADATA_DISABLED=true ESTADO_BUCKET=ipe-estado
FIM
. ./lab.env
until curl -s "http://127.0.0.1:$emulador" >/dev/null; do sleep 0.3; done
for camada in rede dados aplicacao; do cp lab_override.tf "../camadas/$camada/"; done

openssl req -x509 -newkey rsa:2048 -nodes -days 30 -subj /CN=loja.ipe.example \
  -addext subjectAltName=DNS:loja.ipe.example -keyout chave.pem -out certificado.pem 2>/dev/null
venv/bin/python - <<'FIM'
import boto3
s3, acm = boto3.client("s3"), boto3.client("acm")
s3.create_bucket(Bucket="ipe-estado", CreateBucketConfiguration={"LocationConstraint": "sa-east-1"})
s3.put_bucket_versioning(Bucket="ipe-estado", VersioningConfiguration={"Status": "Enabled"})
acm.import_certificate(Certificate=open("certificado.pem").read(), PrivateKey=open("chave.pem").read())
FIM
echo "Pronto. Agora: . laboratorio/lab.env"
```

```hcl laboratorio/lab_override.tf
# Só no laboratório: endereço por caminho, porque o emulador não tem um domínio por bucket.
# O bloco backend daqui substitui o original inteiro, e por isso repete tudo.
terraform {
  backend "s3" {
    region         = "sa-east-1"
    encrypt        = true
    use_lockfile   = true
    use_path_style = true
  }
}

provider "aws" {
  s3_use_path_style = true
}
```

```bash laboratorio/desligar.sh
#!/usr/bin/env bash
# O emulador guarda tudo na memória: desligou, a nuvem de mentira some inteira.
cd "$(dirname "$0")"
kill "$(cat emulador.pid)" "$(cat catraca.pid)"
rm -f emulador.pid catraca.pid lab.env chave.pem certificado.pem ../camadas/*/lab_override.tf
rm -rf ../camadas/*/.terraform
```

Um arquivo terminado em `_override.tf` é **somado** ao código na hora de rodar. Assim o laboratório muda o endereço do S3 sem encostar nos arquivos de produção. Há uma exceção que nos pegou: o bloco `backend` não é somado, e sim **trocado**. Na primeira versão, repetimos nele só uma linha, e a trava do estado sumiu sem aviso. Quem percebeu foi o teste da trava. Coloque `*_override.tf`, `.terraform/`, `laboratorio/venv/` e `medir/obra/` no `.gitignore`, e guarde no Git o `.terraform.lock.hcl` de cada camada.

```bash
laboratorio/ligar.sh && . laboratorio/lab.env
```

A catraca, que conta os pedidos, está no [artigo de desempenho](/conceitos/fundacao-com-terraform-desempenho). Você também precisa do `terraform` e do `opa` no computador. Baixe os dois das páginas oficiais e confira a soma `sha256`.

## Aonde queremos chegar

A mesma mudança de uma linha, planejada numa empresa com 150 serviços e 900 recursos:

| Pergunta | Tudo num estado só | Estado dividido |
| --- | --- | --- |
| Recursos conferidos em cada plano | 900 | 60 |
| Pedidos à nuvem | 2.101 | 141 |
| Tempo do plano, no laboratório | 21,1 s | 3,3 s |
| O que um engano pode apagar | A empresa inteira | O que é daquele time |

A última linha é a mais importante. O tempo é um bônus.

> [!atencao] Três camadas não são uma lei
>
> Uma empresa com um site e um banco vive bem com um estado só. Divida quando as partes tiverem **ritmos** ou **donos** diferentes. Cada divisão cobra um preço: mais uma pasta, mais uma ordem de execução e mais um contrato para manter.
