> [!definicao]
>
> Um **emulador da AWS** é um programa que roda no seu computador e **responde como a AWS responderia**. A linha de comando e o seu código falam com ele sem notar a diferença. Foi assim que as saídas desta trilha foram geradas.

> [!analogia] A cozinha de brinquedo
>
> Antes de queimar açúcar de verdade, o sobrinho da Jandira treina na **cozinha de brinquedo**. O forno tem botão, a panela tem cabo, a ordem dos passos é a mesma. Ele aprende o movimento sem gastar gás. Só não dá para **comer** o bolo.

```animacao
cozinha-de-brinquedo-aws
```

## Dois emuladores

| | Moto | LocalStack |
|---|---|---|
| O que é | biblioteca e servidor em Python | contêiner Docker |
| Sobe em | segundos | alguns segundos a mais |
| Executa Lambda de verdade | só com Docker e configuração extra | sim, em contêiner |
| Checa permissões do IAM | sim, se você ligar | só em versão paga |
| Licença | aberta | gratuita com limites; as versões novas pedem cadastro |

Os dois guardam tudo na memória: desligou, sumiu. Para aprender, isso é ótimo.

## Subir o Moto

```bash
python3 -m venv .venv && . .venv/bin/activate
pip install 'moto[server]'
moto_server -p 5000
```

Em **outro terminal**, diga à CLI para falar com ele:

```bash
export AWS_ENDPOINT_URL=http://127.0.0.1:5000
export AWS_ACCESS_KEY_ID=teste
export AWS_SECRET_ACCESS_KEY=teste
export AWS_DEFAULT_REGION=sa-east-1
```

`AWS_ENDPOINT_URL` é a linha que importa. Sem ela, o mesmo comando vai para a AWS de verdade. As credenciais são **inventadas de propósito**: se o endereço estiver errado, a AWS recusa, e nada acontece.

Agora, um comando qualquer:

```bash
aws s3 mb s3://quitanda-teste
aws s3 ls | awk '{print $3}'
aws sts get-caller-identity --query Account --output text
```

```text saída
make_bucket: quitanda-teste
quitanda-teste
123456789012
```

`123456789012` é a conta de mentira do Moto. Por isso ela aparece tanto nesta trilha.

## Subir o LocalStack

```bash
docker run -d --name localstack -p 127.0.0.1:4566:4566 \
  -v /var/run/docker.sock:/var/run/docker.sock \
  localstack/localstack:4.12
export AWS_ENDPOINT_URL=http://127.0.0.1:4566
```

A linha do `docker.sock` deixa o LocalStack abrir contêineres para rodar suas [funções Lambda](/conceitos/a-primeira-funcao-sem-servidor-na-aws). Ela também dá a ele controle sobre o Docker da máquina: use só no seu computador. As versões de 2026 em diante pedem uma conta no site deles; a 4.12 ainda sobe sem.

## No código

Nada muda no programa. O mesmo boto3 que fala com a AWS lê a variável de ambiente:

```py conta.py
import boto3

fila = boto3.client("sqs")
url = fila.create_queue(QueueName="quitanda-pedidos")["QueueUrl"]
fila.send_message(QueueUrl=url, MessageBody="1 cesta média")
print(fila.receive_message(QueueUrl=url)["Messages"][0]["Body"])
```

```bash
python3 conta.py
```

```text saída
1 cesta média
```

## Dentro dos testes

Em teste automatizado, o Moto dispensa o servidor: um enfeite (`@mock_aws`) em cima da função troca a AWS por memória.

```py teste_pedidos.py
import boto3
from moto import mock_aws

@mock_aws
def test_guarda_a_nota():
    s3 = boto3.client("s3", region_name="us-east-1")
    s3.create_bucket(Bucket="notas")
    s3.put_object(Bucket="notas", Key="812.txt", Body=b"2 kg de manga")
    assert s3.get_object(Bucket="notas", Key="812.txt")["Body"].read() == b"2 kg de manga"
```

O teste roda em milésimos, sem rede e sem conta. A estratégia completa está em [testar código que usa a AWS](/conceitos/testar-codigo-que-usa-a-aws).

> [!atencao] Esqueci a variável
>
> O acidente clássico: novo terminal, sem `AWS_ENDPOINT_URL`, e o `delete-table` vai para a **conta real**. Duas defesas: credencial inventada no terminal de estudo, e conferir com `aws sts get-caller-identity` antes de apagar. Se a conta não for `123456789012`, pare.
