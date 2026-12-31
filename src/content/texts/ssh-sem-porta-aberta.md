> [!definicao]
>
> Dá para usar **SSH sem deixar a porta 22 aberta** na internet. O servidor liga para a Cloudflare pelo [Tunnel](/conceitos/cloudflare-tunnel), e o [Access](/conceitos/cloudflare-access) confere quem está pedindo. O comando `ssh` continua o mesmo de sempre.

> [!analogia] A visita ao presídio de segurança
>
> A porta da rua não existe. O visitante se apresenta na sede, em outra cidade, mostra o documento e recebe **um passe que vale dez minutos**. Um ônibus fechado o leva para dentro. O passe usado não serve para amanhã.

```animacao
passe-de-dez-minutos-cloudflare
```

## O problema da porta 22

Um servidor com SSH aberto recebe tentativas de senha o dia inteiro, vindas de robôs. Mesmo com chave no lugar de senha, sobram dois problemas:

- a **chave antiga** de quem já saiu continua no arquivo `authorized_keys`;
- ninguém sabe dizer **quem** entrou, porque todos usam o usuário `deploy`.

## Três caminhos na Cloudflare

| | No navegador | Com `cloudflared` no computador | Access for Infrastructure |
| --- | --- | --- | --- |
| Quem acessa instala | Nada | O `cloudflared` | O [cliente](/conceitos/cliente-da-cloudflare-nos-computadores) |
| Comando | Uma página com terminal | `ssh` com uma linha de configuração | `ssh ana@servidor` |
| Controle por usuário do Linux | Pelo início do e-mail | Pelo servidor | **Na política** |
| Registro dos comandos | Não | Não | **Sim** |
| Bom para | Acesso raro, emergência | Time pequeno | O jeito atual para servidores |

## O segundo caminho, passo a passo

No servidor, o túnel aponta um nome para o SSH local:

```yaml config.yml
tunnel: 6ff42ae2-765d-4adf-8112-31c55c1551ef
credentials-file: /etc/cloudflared/6ff42ae2-765d-4adf-8112-31c55c1551ef.json
ingress:
  - hostname: ssh.exemplo.com.br
    service: ssh://localhost:22
  - service: http_status:404
```

```text o cloudflared confere o arquivo e a rota
Validating rules from  config.yml
OK
Matched rule #0
	hostname: ssh.exemplo.com.br
	service: ssh://localhost:22
```

Na sua máquina, uma entrada em `~/.ssh/config`:

```text ~/.ssh/config
Host ssh.exemplo.com.br
  ProxyCommand cloudflared access ssh --hostname %h
```

Depois é `ssh ana@ssh.exemplo.com.br`. Na primeira vez, o navegador abre para o login.

## Certificado de vida curta

A chave SSH comum não tem data de validade. Um **certificado SSH** tem: ele diz quem é, com quais usuários pode entrar e **até quando**. Quem assina é uma autoridade em que o servidor confia. O próprio OpenSSH faz isso, e dá para ver aqui:

```text uma autoridade local assina a chave da Ana por dez minutos
Type: ssh-ed25519-cert-v01@openssh.com user certificate
Key ID: "ana@exemplo.com.br"
Principals: 
ana
deploy
Validade: 11 minutos
```

Pedimos 10 minutos e saíram 11: o OpenSSH começa a contar um minuto antes, para o caso de o relógio do servidor estar um pouco atrasado.

No servidor, uma linha no `sshd_config` troca a lista de chaves pela confiança na autoridade:

```text /etc/ssh/sshd_config
TrustedUserCAKeys /etc/ssh/ca.pub
```

No Access for Infrastructure, a autoridade é da Cloudflare: o servidor confia nela, e o certificado é emitido a cada conexão. **Não há mais chave para esquecer** no servidor.

## Registrar o servidor como alvo

**Access for Infrastructure, pela documentação de dezembro de 2026**

```fluxo
Ligue o servidor por Tunnel ou Mesh
Crie um alvo em Zero Trust > Access controls > Targets
Crie uma aplicação do tipo Infrastructure para esse alvo
Diga na política quem entra e com quais usuários do Linux
Configure o servidor para confiar na autoridade SSH da Cloudflare
Com o cliente ligado, use ssh normalmente
```

## Feche a porta por último

```ramos
Já posso fechar a porta 22?
Teste cada item antes
Entrou pelo caminho novo em outra janela? -> siga
O túnel volta sozinho depois de reiniciar o servidor? -> siga
Existe o console do provedor como plano B? -> pode fechar
Algum "não" acima -> ainda não feche
```

> [!nao] SSH no navegador tem limites
>
> Pela documentação, ele só aceita aplicação de um endereço inteiro, sem caminho, e o começo do e-mail precisa ser igual ao usuário do servidor: `ana@exemplo.com.br` entra como `ana`.

> [!atencao] Não se tranque do lado de fora
>
> Fechar a porta e descobrir que o `cloudflared` não subiu é um dia perdido. Mantenha a sessão antiga **aberta** enquanto testa a nova, e saiba como entrar pelo console do provedor.
