> [!definicao]
>
> Um **token de acesso pessoal** (*personal access token*, ou PAT) é uma **senha para programas**. Quem o apresenta age no seu lugar, dentro dos **escopos** que você marcou.

> [!analogia] A chave do manobrista
>
> Alguns carros vêm com uma segunda chave: liga o motor e abre a porta, mas **não abre o porta-malas**. Você entrega essa ao manobrista, e não a sua. Se ele sumir com ela, você cancela **só** aquela. Token é a chave do manobrista.

```animacao
chave-do-manobrista-digitalocean
```

## Criar

No painel: **API**, seção **Personal access tokens**, **Generate New Token**. São três escolhas:

| Campo | O que pôr |
| --- | --- |
| **Token name** | Quem usa e para quê: `github-deploy-loja` |
| **Expiration** | O menor prazo que não atrapalha: 30 ou 90 dias |
| **Scopes** | Veja abaixo |

O texto do token aparece **uma vez**. Copie direto para um gerenciador de senhas ou para o cofre do robô.

## Escopos

| Opção | Poder |
| --- | --- |
| ***Read Only*** | Vê tudo o que o seu papel vê |
| ***Full Access*** | Faz tudo o que o seu papel faz |
| ***Custom Scopes*** | Só o que você marcar |

Os personalizados seguem o formato `recurso:ação`, com as ações `create`, `read`, `update` e `delete`. Um robô que só publica no App Platform precisa de pouco:

```text
app:read
app:update
```

Alguns escopos puxam outros, e o painel avisa. Se faltar algum, a API responde **403**, que quer dizer “sei quem você é, e isso você não pode”. Já o **401** quer dizer “não sei quem você é”: token errado ou vencido.

## Entregar sem deixar rastro

```bash
# digita sem aparecer na tela e sem ir para o histórico
read -rs DIGITALOCEAN_TOKEN && export DIGITALOCEAN_TOKEN

curl -s -H "Authorization: Bearer $DIGITALOCEAN_TOKEN" \
  https://api.digitalocean.com/v2/account
```

No servidor de integração, use o cofre dele, como os [segredos do GitHub Actions](/conceitos/segredos-no-github-actions).

## Outras chaves que não são token

| Chave | Abre |
| --- | --- |
| **Spaces access key** | Só o [Spaces](/conceitos/acesso-ao-spaces), que fala a língua do S3 |
| **Model access key** | Só os [modelos de IA](/conceitos/inferencia-serverless-na-digitalocean) |
| **Chave SSH** | A porta do [Droplet](/conceitos/chaves-ssh-na-digitalocean) |

> [!sim] Um token por morador
>
> O Terraform tem o dele, o deploy tem o dele, o seu notebook tem o dele. Quando um vaza, você cancela um e o resto continua.

> [!nao] Token no código, “só por enquanto”
>
> Há robôs que leem cada envio público do GitHub em segundos. E apagar a linha não resolve, porque o histórico do Git guarda. Vazou? **Apague o token no painel primeiro**, investigue depois.

> [!atencao] Escopo não se edita
>
> Depois de criado, o token pode mudar de nome e ser gerado de novo, mas os escopos ficam. Faltou permissão? Crie outro, troque no programa e apague o velho. Anote a data de validade: token vencido na sexta à noite é um clássico.
