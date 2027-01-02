> [!definicao]
>
> Entrar em uma instância por **SSH** depende de quatro coisas em sequência: o caminho de rede, a porta aberta, o programa de SSH ligado e a chave aceita. Cada uma falha com uma **mensagem diferente**, e a mensagem diz quais já deram certo.

> [!analogia] A visita que não entra
>
> Você vai visitar um amigo. Se a **rua está bloqueada**, você nem chega: silêncio. Se chega e **não há ninguém em casa**, a resposta é imediata: batem a janela. Se alguém atende e **não reconhece você**, aí é documento. Ninguém troca o documento quando a rua está fechada.

```animacao
visita-que-nao-entra-aws
```

## Três mensagens, três lugares

```bash tentativas.sh
t() { a=$(date +%s%N); "$@"; echo "   (levou $(( ($(date +%s%N) - a) / 1000000 )) ms)"; }
t bash vai.sh ec2-user@10.255.255.1          # um endereço que ninguém atende
t bash vai.sh -p 9 ec2-user@127.0.0.1        # a máquina existe, e nada escuta nessa porta
```

```text o SSH de verdade, com espera de 3 segundos
ssh: connect to host 10.255.255.1 port 22: Connection timed out
   (levou 3015 ms)
ssh: connect to host 127.0.0.1 port 9: Connection refused
   (levou 6 ms)
```

O **tempo** já responde. Silêncio até o limite quer dizer que o pedido se perdeu no caminho. Recusa em milésimos quer dizer que a máquina recebeu e disse não.

```ramos
O que apareceu?
Connection timed out -> rede: IP público, rota ou security group
Connection refused -> chegou; o SSH está parado, ou a instância ainda está ligando
Permission denied (publickey) -> rede perfeita; usuário ou chave errados
UNPROTECTED PRIVATE KEY FILE -> nem saiu do seu computador: o arquivo da chave está aberto demais
```

## Connection timed out

Confira nesta ordem. A primeira que falhar é a causa.

1. **Ela tem IP público?** Parar e ligar **troca** o IP. Talvez você esteja batendo na casa antiga.
2. **A sub-rede é pública?** A [tabela de rotas](/conceitos/tabelas-de-rotas-na-aws) precisa de `0.0.0.0/0` apontando para `igw-`.
3. **O security group aceita você?** Porta 22, para o **seu** IP de hoje. O da sua casa muda.
4. **A NACL da sub-rede** deixa entrar na 22 e **sair** nas portas altas (1024 a 65535)?
5. **A sua rede deixa sair?** Empresas e hotéis bloqueiam a 22. Teste pelo celular.

```bash exemplo para a sua conta
aws ec2 describe-instances --instance-ids "$ID" \
  --query 'Reservations[].Instances[].[State.Name, PublicIpAddress, SubnetId, SecurityGroups[].GroupId]'
curl https://checkip.amazonaws.com        # o IP com que você aparece na internet
```

Não abra a porta 22 para `0.0.0.0/0` "para testar". Robôs varrem a internet inteira procurando por isso.

## Permission denied (publickey)

O caminho está perfeito. Restam três suspeitos.

**O nome do usuário.** Cada imagem tem o seu:

| Imagem | Usuário |
|---|---|
| Amazon Linux | `ec2-user` |
| Ubuntu | `ubuntu` |
| Debian | `admin` |
| RHEL | `ec2-user` ou `root` |

**A chave errada.** Compare a impressão da chave que você tem com o que está na máquina:

```bash qual.sh
ssh-keygen -l -f s/quitanda.pem.pub                       # a impressão digital
```

```text saída
256 SHA256:(43 letras) jandira (ED25519)
```

**O arquivo aberto demais.** Se outras pessoas do computador podem ler a chave, o SSH se recusa a usá-la:

```text com a permissão 0644
@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
@         WARNING: UNPROTECTED PRIVATE KEY FILE!          @
@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
Permissions 0644 for 'quitanda.pem' are too open.
It is required that your private key files are NOT accessible by others.
This private key will be ignored.
Load key "s/quitanda.pem": bad permissions
```

O conserto é deixar só você ler:

```bash conserta.sh
chmod 400 s/quitanda.pem
ssh-keygen -y -f s/quitanda.pem > /dev/null && echo "chave aceita"
```

```text saída
chave aceita
```

## Perdi a chave

A AWS guarda só a parte pública. A `.pem` não existe em lugar nenhum além do seu computador, e **não há segunda via**. Há outras portas:

**Da mais limpa à mais trabalhosa**

```fluxo
Session Manager | entra pelo agente, sem chave e sem porta aberta
EC2 Instance Connect | empurra uma chave que vale 60 segundos
Substituir a instância | se ela nasce de uma receita, é o caminho certo
Volume emprestado | desligue, prenda o disco em outra máquina, acrescente a chave nova e devolva
```

O [Session Manager](/conceitos/conectar-com-session-manager-no-ec2) merece ser o padrão, e não a emergência. Se **ele** não conecta, faltou uma de três coisas: o agente ligado, um papel na instância com `AmazonSSMManagedInstanceCore`, ou saída de rede até o Systems Manager, por NAT ou endpoints.

## Ela está ligada, e não responde a nada

Olhe as verificações de estado:

- **System status** falhou: a máquina física tem problema. **Pare e ligue**, sem reiniciar: ela nasce em outro lugar.
- **Instance status** falhou: o sistema dentro dela não subiu. Disco cheio, `/etc/fstab` com erro, atualização de kernel.

```bash exemplo para a sua conta
aws ec2 get-console-output --instance-id "$ID" --latest --output text | tail -40
aws ec2 get-console-screenshot --instance-id "$ID" --query ImageData --output text | base64 -d > tela.jpg
```

A primeira traz o texto do início do sistema. A segunda, uma **foto da tela**. Parar e ligar apaga os discos do tipo *instance store*; confira antes.

> [!atencao] A máquina que só uma pessoa acessa
>
> Se entrar por SSH faz parte do dia a dia, o problema é outro: configuração feita à mão, que ninguém sabe repetir. Registros vão para o CloudWatch, mudanças passam pela publicação, e a máquina vira substituível. A melhor resposta para "não consigo entrar" é "não precisei".
