> [!definicao]
>
> O programa precisa saber coisas que mudam por ambiente: o endereço do banco, o nível de registro, a **senha**. No ECS há dois campos para isso. `environment` leva o valor **escrito**. `secrets` leva só o **endereço** de onde o valor está guardado, e o ECS busca na hora de ligar.

> [!analogia] O envelope lacrado
>
> Na ficha de trabalho do entregador está escrito: "a chave do depósito está no **cofre, gaveta 3**". A ficha circula, vai para o arquivo, qualquer um lê. Ninguém vê a chave. Só na hora de sair, o encarregado abre a gaveta e entrega. Mas, se trocarem a fechadura às dez da manhã, quem saiu às oito continua com a **chave velha no bolso**.

```animacao
envelope-lacrado-aws
```

## Por que não escrever na receita

```bash errado.sh
aws ecs register-task-definition --family descuidada --cpu 256 --memory 512 \
  --network-mode awsvpc --requires-compatibilities FARGATE \
  --container-definitions '[{"name":"api","image":"quitanda/api:1","essential":true,
    "environment":[{"name":"DB_SENHA","value":"valor-de-teste"}]}]' >/dev/null

aws ecs describe-task-definition --task-definition descuidada \
  --query 'taskDefinition.containerDefinitions[0].environment' --output text
```

```text Qualquer pessoa com permissão de leitura vê
DB_SENHA	valor-de-teste
```

Essa permissão é dada a muita gente, e a receita antiga continua guardada mesmo depois de corrigida. Se aconteceu, **troque a senha**. Apagar a revisão não desfaz quem já leu.

## Como fazer

```bash certo.sh
SEGREDO=$(aws secretsmanager describe-secret --secret-id quitanda/banco --query ARN --output text)

cat > api.json <<FIM
[{
  "name": "api",
  "image": "quitanda/api:1",
  "essential": true,
  "environment": [{ "name": "DB_HOST", "value": "banco.interno" }],
  "secrets": [
    { "name": "DB_SENHA", "valueFrom": "$SEGREDO:senha::" },
    { "name": "NIVEL", "valueFrom": "arn:aws:ssm:sa-east-1:123456789012:parameter/quitanda/api/nivel" }
  ]
}]
FIM

aws ecs register-task-definition --family cuidadosa --cpu 256 --memory 512 \
  --network-mode awsvpc --requires-compatibilities FARGATE \
  --execution-role-arn arn:aws:iam::123456789012:role/quitanda-execucao \
  --container-definitions file://api.json \
  --query 'taskDefinition.containerDefinitions[0].secrets[].valueFrom' --output text | tr '\t' '\n' \
  | sed -E 's/banco-[A-Za-z0-9]{6}/banco-AbC123/'
```

```text O que fica na receita
arn:aws:secretsmanager:sa-east-1:123456789012:secret:quitanda/banco-AbC123:senha::
arn:aws:ssm:sa-east-1:123456789012:parameter/quitanda/api/nivel
```

O final `:senha::` pega só um campo de um segredo em JSON. A forma completa é `ARN:campo:estágio:versão`, e os dois últimos podem ficar vazios, mas os **dois-pontos ficam**. As saídas são de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).

O [Secrets Manager](/conceitos/aws-secrets-manager) serve para senha com troca automática. O [Parameter Store](/conceitos/secrets-manager-ou-parameter-store) serve para configuração comum, sem custo no nível padrão.

## Quem busca, e quando

**Antes da primeira linha do seu programa**

```fluxo
Tarefa pedida | o ECS lê a lista de secrets
Papel de execução | busca cada valor e o decifra
Contêiner liga | os valores já estão nas variáveis
Programa | lê process.env, e não sabe de onde veio
```

O papel é o de **execução**. Ele precisa disto, e só disto:

```json execucao.json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "secretsmanager:GetSecretValue",
      "Resource": "arn:aws:secretsmanager:sa-east-1:123456789012:secret:quitanda/banco-??????"
    },
    {
      "Effect": "Allow",
      "Action": "ssm:GetParameters",
      "Resource": "arn:aws:ssm:sa-east-1:123456789012:parameter/quitanda/api/*"
    }
  ]
}
```

Os seis `?` existem porque a AWS acrescenta seis caracteres ao fim do nome do segredo. Com chave própria do [KMS](/conceitos/politicas-e-rotacao-de-chaves-no-kms), some `kms:Decrypt`.

## O erro que assusta

```text Motivo da parada
ResourceInitializationError: unable to pull secrets or registry auth: execution resource
retrieval failed: unable to retrieve secret from asm: …
```

O programa nem ligou, e por isso os registros estão **vazios**. O motivo está depois dos dois-pontos finais:

| No resto da mensagem | Causa |
| --- | --- |
| `AccessDeniedException` | O papel de execução, ou a política do próprio segredo |
| `context deadline exceeded`, `i/o timeout` | A sub-rede não chega ao serviço. Falta NAT ou o endpoint `secretsmanager` |
| `ResourceNotFoundException` | Nome errado, outra região, ou segredo marcado para apagar |
| `did not contain json key senha` | O campo não existe, ou o segredo não é um JSON |

## A chave velha no bolso

Variável de ambiente é lida **uma vez**, quando o contêiner nasce. A troca automática muda o segredo, e as tarefas continuam com o valor de ontem, até a próxima publicação. Um processo no Linux mostra bem isso:

```bash bolso.sh
export SENHA=antiga
sleep 3 &
P=$!
export SENHA=nova
echo "o cofre diz:        $SENHA"
echo "o processo carrega: $(tr '\0' '\n' < /proc/$P/environ | grep ^SENHA= | cut -d= -f2)"
```

```text saída
o cofre diz:        nova
o processo carrega: antiga
```

O mesmo exemplo mostra o outro lado: as variáveis ficam legíveis em `/proc`, para quem chega ao contêiner. Há três jeitos de lidar com a troca:

| | Como | Bom para |
| --- | --- | --- |
| Publicar de novo | Um evento de troca dispara `--force-new-deployment` | Começar. Não muda o programa |
| Ler no programa | O SDK busca o segredo, guarda por uns minutos e busca de novo se a senha falhar | Troca frequente |
| Não ter senha | [Autenticação do IAM no banco](/conceitos/conexao-com-banco-a-partir-da-lambda) | Onde for possível |

Na segunda opção quem busca é o **papel da tarefa**. É comum dar a permissão ao papel errado e ver um funcionar e o outro não.

## Falhar cedo

Uma variável esquecida deve impedir o programa de ligar, com uma frase clara, e não aparecer como `undefined` no meio de um pedido:

```js config.mjs
const exigidas = ["DB_HOST", "DB_SENHA"];
const faltam = exigidas.filter((nome) => !process.env[nome]);
if (faltam.length) {
  console.error(`não ligo sem: ${faltam.join(", ")}`);
  process.exit(1);
}
console.log("configuração completa");
```

```text Com uma delas faltando
não ligo sem: DB_SENHA
```

A mensagem cita **nomes**, nunca valores. Com o [disjuntor de publicação](/conceitos/voltar-sozinho-circuit-breaker-de-publicacao-no-ecs) ligado, essa versão nem chega aos clientes.

## Quanto custa

Cada segredo do Secrets Manager custa por mês, mais as leituras. Doze segredos:

```text Conta do mês
Secrets Manager, segredos  12 segredos  US$      4,80
-----------------------------------------------------
Total do mês                            US$      4,80
```

Junte o que anda junto: usuário, senha e endereço do mesmo banco cabem em **um** segredo em JSON. Preço de 1º de janeiro de 2027.

> [!nao] O arquivo .env no S3
>
> O campo `environmentFiles` carrega variáveis de um arquivo no S3. É prático para dezenas de ajustes comuns. Não é lugar para senha: o arquivo fica em texto aberto no bucket.

> [!atencao] Cuidado com quem imprime tudo
>
> Ferramentas que capturam erros costumam mandar **todas** as variáveis junto com a falha. Configure a lista do que esconder antes de ligar em produção, e confira o primeiro erro que chegar lá.
