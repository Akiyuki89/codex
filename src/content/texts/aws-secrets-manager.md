> [!definicao]
>
> O **AWS Secrets Manager** guarda segredos: senha de banco, chave de API, certificado. O programa não os traz dentro de si. Ele **pede**, usando o [papel](/conceitos/papeis-para-ec2-ecs-e-lambda) que já tem, e recebe o valor do momento. Tudo é cifrado pelo [KMS](/conceitos/chaves-gerenciadas-pela-aws-e-por-voce), e cada leitura fica registrada.

> [!analogia] O armário de remédios do hospital
>
> A enfermeira não anda com a morfina no bolso. Há um **armário** com leitor de crachá. Ela encosta, pega a dose, e o armário **anota** quem, quando e qual. Trocou o lote? Trocou no armário, e ninguém precisa esvaziar o bolso de ninguém.

```animacao
armario-de-remedios-aws
```

## O que ele substitui

Senha no código vai parar no Git. Senha em variável de ambiente aparece no console da Lambda, no `docker inspect`, no relatório de erro. E, no dia de trocar, ninguém sabe em quantos lugares ela está. O artigo [segredos fora do código](/conceitos/segredos-fora-do-codigo) trata do problema em geral.

## Guardar e ler

```bash
aws secretsmanager create-secret --name quitanda/producao/banco \
  --secret-string '{"usuario": "loja", "senha": "abacate-maduro-31"}' --query Name

aws secretsmanager put-secret-value --secret-id quitanda/producao/banco \
  --secret-string '{"usuario": "loja", "senha": "caju-de-janeiro-58"}' --query VersionStages

aws secretsmanager get-secret-value --secret-id quitanda/producao/banco --query SecretString --output text
aws secretsmanager get-secret-value --secret-id quitanda/producao/banco \
  --version-stage AWSPREVIOUS --query SecretString --output text
```

```text saída
"quitanda/producao/banco"
[
    "AWSCURRENT"
]
{"usuario": "loja", "senha": "caju-de-janeiro-58"}
{"usuario": "loja", "senha": "abacate-maduro-31"}
```

O valor pode ser qualquer texto de até 64 KB. O costume é JSON, com usuário, senha e endereço juntos.

As **etiquetas de versão** fazem o trabalho: `AWSCURRENT` é a que vale, `AWSPREVIOUS` é a anterior. Durante uma [troca](/conceitos/rotacao-automatica-de-senhas-na-aws), surge uma terceira, `AWSPENDING`.

Um cuidado com o exemplo: escrever a senha no terminal a deixa no **histórico**. Na vida real, use `--secret-string file://…` e apague o arquivo, ou crie pelo console.

## Não peça a cada uso

Cada leitura custa dinheiro e alguns milissegundos. Guarde em memória por alguns minutos:

```py segredos.py
import json, time, boto3

class Segredos:
    def __init__(self, validade=300):
        self.sm, self.validade, self.guardados, self.pedidos = boto3.client("secretsmanager"), validade, {}, 0

    def ler(self, nome, renovar=False):
        valor, quando = self.guardados.get(nome, (None, 0))
        if renovar or time.monotonic() - quando > self.validade or valor is None:
            self.pedidos += 1
            valor = json.loads(self.sm.get_secret_value(SecretId=nome)["SecretString"])
            self.guardados[nome] = (valor, time.monotonic())
        return valor
```

```text saída
10.000 leituras no programa, 1 pedido à AWS
senha recusada pelo banco: renovar e tentar de novo, 2 pedidos
```

O `renovar` cobre um caso importante: a senha foi trocada, e a guardada não serve mais. Ao receber "senha inválida" do banco, busque de novo **uma vez** e repita.

A AWS oferece isso pronto: bibliotecas de cache para várias linguagens, uma extensão para Lambda e um agente local para contêiner e EC2.

## Entregar ao programa

| Onde roda | Jeito |
| --- | --- |
| ECS | `secrets` na definição da task: vira variável ao ligar |
| Lambda | Extensão com cache, ou a biblioteca |
| EKS | Secrets Store CSI ou External Secrets |
| EC2 | Agente local, ou a biblioteca |
| Terraform | Só o **nome** do segredo. O valor lido entra no [estado](/conceitos/segredos-no-state) |

No ECS, a variável é lida **ao ligar**. Trocou o segredo, a task antiga continua com o velho até ser substituída.

## Quem pode ler

Duas portas: a política do papel, com `secretsmanager:GetSecretValue` no ARN, e, se a chave do KMS for sua, `kms:Decrypt`. O ARN termina com seis letras sorteadas. Por isso a política usa o curinga:

```json trecho da política
{
  "Effect": "Allow",
  "Action": "secretsmanager:GetSecretValue",
  "Resource": "arn:aws:secretsmanager:sa-east-1:123456789012:secret:quitanda/producao/banco-??????"
}
```

Com interrogações, e não asterisco: `banco-*` casaria também com `banco-do-rh`.

## Quanto custa

US$ 0,40 por segredo ao mês e US$ 0,05 por 10.000 pedidos, em janeiro de 2027. Uma loja com 20 segredos e 30 milhões de execuções de Lambda por mês:

```text
sem cache   20 × 0,40  +  3.000 × 0,05   =  US$ 158,00
com cache   20 × 0,40  +  poucos pedidos =  US$ 8 e alguns centavos
```

Agrupar ajuda: usuário, senha e endereço do **mesmo** banco são um segredo, e não três.

## Apagar

```bash
aws secretsmanager delete-secret --secret-id quitanda/producao/banco --recovery-window-in-days 7 --query Name
aws secretsmanager get-secret-value --secret-id quitanda/producao/banco 2>&1 | grep -o InvalidRequestException | head -1
aws secretsmanager restore-secret --secret-id quitanda/producao/banco --query Name
```

```text saída
"quitanda/producao/banco"
InvalidRequestException
"quitanda/producao/banco"
```

A exclusão espera de 7 a 30 dias. Nesse tempo, ele não abre, **mas dá para desfazer**. Por isso, recriar um segredo com o mesmo nome logo depois dá erro: o antigo ainda está ali.

## Quando não usar

- **Configuração sem segredo**, como um limite ou uma URL: [Parameter Store](/conceitos/parameter-store-na-aws), de graça.
- **Acesso a serviço da AWS**: use o papel. Não há segredo para guardar.
- **Banco que aceita IAM**: o RDS aceita token temporário no lugar da senha. O melhor segredo é o que não existe.

> [!nao] Senha do próprio RDS
>
> Ao criar um RDS, peça que ele gerencie a senha do administrador: cria o segredo, troca sozinho e você nunca a vê.

> [!atencao] Cuidado com o log
>
> O vazamento mais comum não é do Secrets Manager. É o `print(config)` esquecido no programa, que manda a senha aberta para o CloudWatch, onde muito mais gente lê.
