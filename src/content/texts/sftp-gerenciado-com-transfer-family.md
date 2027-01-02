> [!definicao]
>
> **AWS Transfer Family** mantém um servidor de SFTP, FTPS ou FTP para você, e guarda o que chega no S3 ou no EFS. Não há máquina para atualizar nem disco para encher.

> [!analogia] A caixa com fenda
>
> Na parede da quitanda há uma caixa de correio. O fornecedor passa a qualquer hora, enfia a nota pela **fenda** e vai embora. Não entra na loja, não vê as notas dos outros, não pega nada de volta. Do lado de dentro, a caixa dá direto na mesa de quem cuida disso.

```animacao
caixa-com-fenda-aws
```

## Por que SFTP ainda existe

Banco, distribuidora e sistema de gestão trocam arquivos assim há vinte anos. O programa do outro lado roda às três da manhã, e ninguém de lá vai mudá-lo por sua causa. Discutir não adianta: é mais barato oferecer o endereço.

**Da distribuidora ao seu sistema**

```fluxo
Programa da distribuidora | sftp fornecedor@arquivos.quitanda.com.br
Transfer Family | confere a chave, aplica o papel do IAM
Bucket quitanda-recebidos/distribuidora/
Evento do S3 | avisa que chegou
Lambda | confere o formato e importa os preços
```

## Criar o servidor e o usuário

O parceiro gera o par de chaves e manda só a **pública**:

```bash
ssh-keygen -q -t ed25519 -N '' -C distribuidora -f chave
```

Do seu lado:

```bash
SERVIDOR=$(aws transfer create-server --protocols SFTP --identity-provider-type SERVICE_MANAGED \
  --query ServerId --output text)

aws transfer create-user --server-id $SERVIDOR --user-name distribuidora --role $PAPEL \
  --home-directory-type LOGICAL \
  --home-directory-mappings 'Entry=/,Target=/quitanda-recebidos/distribuidora' \
  --ssh-public-key-body "$(cat chave.pub)" > /dev/null

aws transfer describe-user --server-id $SERVIDOR --user-name distribuidora \
  --query 'User.{Usuario:UserName,Tipo:HomeDirectoryType,Pasta:HomeDirectoryMappings,Chaves:length(SshPublicKeys)}'
```

```json
{
    "Usuario": "distribuidora",
    "Tipo": "LOGICAL",
    "Pasta": [
        {
            "Entry": "/",
            "Target": "/quitanda-recebidos/distribuidora"
        }
    ],
    "Chaves": 1
}
cat: chave.pub: No such file or directory
```

`LOGICAL` é a parte importante: para esse usuário, a pasta `/distribuidora` do bucket **é a raiz**. Ele não vê que existem outras, nem o nome do bucket. A saída é de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack), que guarda o cadastro e não atende conexões.

O papel do IAM completa o cadeado. Ele permite `PutObject` só naquela pasta, sem `GetObject`, se o parceiro apenas entrega:

```json papel-distribuidora.json
{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Allow", "Action": "s3:PutObject", "Resource": "arn:aws:s3:::quitanda-recebidos/distribuidora/*" },
    { "Effect": "Allow", "Action": "s3:ListBucket", "Resource": "arn:aws:s3:::quitanda-recebidos",
      "Condition": { "StringLike": { "s3:prefix": ["distribuidora/*"] } } }
  ]
}
```

## Endereço fixo e nome seu

O servidor nasce com um nome comprido da AWS. Ponha um CNAME com o seu domínio, para poder trocar por trás um dia. Se o parceiro libera por **endereço**, crie o servidor dentro da VPC, com Elastic IPs, e um security group que aceita só o endereço dele.

Migrando de um servidor antigo? Importe a **chave do servidor**. Sem ela, cada parceiro verá o aviso de que a identidade mudou (`REMOTE HOST IDENTIFICATION HAS CHANGED`), e os programas automáticos param.

## Quem confere a senha

| Forma | Uso |
| --- | --- |
| Gerenciado pelo serviço | Só chaves. Dezenas de parceiros |
| Lambda sua | Senha, chave ou as duas, com a regra que você quiser |
| Active Directory | Funcionários |

## Quanto custa

A página dá, para a Virgínia, US$ 0,30 por hora por protocolo e US$ 0,04 por GB (janeiro de 2027). Com 20 GB por mês:

```bash
python3 -c 'print(f"ligado US$ {730*0.30:.2f} + tráfego US$ {20*0.04:.2f} = US$ {730*0.30+20*0.04:.2f} por mês".replace(".", ","))'
```

```text saída
ligado US$ 219,00 + tráfego US$ 0,80 = US$ 219,80 por mês
```

**Parar** o servidor não para a cobrança. Só apagar para. Um parceiro que manda um arquivo de 2 MB por dia custa o mesmo que cinquenta parceiros.

```ramos
Preciso mesmo de um servidor SFTP?
O parceiro pode usar um link ou uma página -> Não. Link assinado do S3, por centavos
Eu é que busco no servidor **dele** -> Não. Conector SFTP, que só cobra quando roda
Um parceiro só, pouco volume, e alguém que cuide de servidor -> Uma instância pequena com OpenSSH
Vários parceiros, auditoria, sem servidor para cuidar -> Transfer Family
Pessoas enviando arquivos pelo navegador -> Aplicativo web do Transfer, ou uma página sua
```

O **conector** faz o caminho contrário: liga no SFTP do banco, busca ou entrega, e desliga. Cobra US$ 0,001 por chamada e US$ 0,40 por GB, nos mesmos exemplos. Combinado com o [agendador](/conceitos/scheduler-tarefas-com-hora-marcada-no-eventbridge), resolve "todo dia às seis, buscar o extrato".

## Arquivo pela metade

Um arquivo de 2 GB aparece no S3 **só quando o envio termina**, o que já evita ler pela metade. Mas um envio que cai pode gravar o pedaço que chegou. Combine com o parceiro um sinal de fim, como um arquivo `.ok` ao lado, ou confira o tamanho e a última linha antes de importar.

> [!nao] FTP sem S
>
> O FTP puro manda senha aberta, e o serviço só o aceita **dentro** da VPC. Se alguém pedir FTP pela internet, a resposta é FTPS ou SFTP.

> [!atencao] Trate o que chega como desconhecido
>
> O arquivo vem de fora. Passe-o por um antivírus (o GuardDuty tem verificação para S3), confira o formato e nunca monte um comando ou uma consulta com o nome do arquivo.
