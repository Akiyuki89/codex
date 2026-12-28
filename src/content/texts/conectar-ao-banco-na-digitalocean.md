> [!definicao]
>
> Para se conectar, o programa precisa de **endereço, porta, usuário, senha e nome do banco**. Tudo isso cabe em uma linha, a **string de conexão**. Antes de aceitar, o banco olha uma lista: as **fontes confiáveis** (*trusted sources*).

> [!analogia] O camarim do teatro
>
> Na porta do camarim há um segurança com uma **lista**. Mesmo quem tem a senha só entra se o nome estiver nela. Pela **porta de dentro**, que dá no palco, os atores entram e saem sem passar pela rua. O endereço privado é a porta de dentro.

```animacao
lista-do-camarim-digitalocean
```

## Os dois endereços

| Endereço | Quem alcança |
| --- | --- |
| `private-quiosque-db-...` | Só quem está na mesma [VPC](/conceitos/vpc-na-digitalocean) |
| `quiosque-db-...` | A internet, se a fonte estiver liberada |

```bash
doctl databases connection ID_DO_CLUSTER --private
```

```text string de conexão (exemplo fictício)
postgresql://api:SENHA@private-quiosque-db.example.com:25060/quiosque?sslmode=require
```

A porta não é a 5432 que se vê por aí: no PostgreSQL daqui é a **25060**.

## A lista de quem entra

```hcl fontes.tf
resource "digitalocean_database_firewall" "banco" {
  cluster_id = digitalocean_database_cluster.banco.id

  rule {
    type  = "tag"
    value = "web"
  }

  rule {
    type  = "k8s"
    value = digitalocean_kubernetes_cluster.quiosque.id
  }

  rule {
    type  = "ip_addr"
    value = "198.51.100.7"
  }
}
```

```bash
doctl databases firewalls append ID_DO_CLUSTER --rule tag:web
doctl databases firewalls list ID_DO_CLUSTER
```

Os tipos são `droplet`, `tag`, `k8s`, `app` e `ip_addr`. Uma **tag** é o melhor caminho: todo Droplet novo com ela já entra.

O recurso do Terraform cuida da lista **inteira**: o que não está no arquivo é retirado.

## O cadeado

| `sslmode` | Cifra? | Confere se é o banco certo? |
| --- | --- | --- |
| `require` | Sim | Não |
| `verify-full` | Sim | Sim |

Para o `verify-full` na Standard Edition, baixe o certificado da autoridade:

```bash
doctl databases get-ca ID_DO_CLUSTER
```

## Do seu computador

```bash
psql "postgresql://doadmin:SENHA@quiosque-db.example.com:25060/quiosque?sslmode=require"
```

Libere o seu IP antes, e tire depois. Outra saída, sem abrir o banco para fora, é um túnel por um Droplet que já está na VPC:

```bash
ssh -N -L 5433:private-quiosque-db.example.com:25060 ana@203.0.113.10
```

## Quando não conecta

```ramos
Qual é o erro?
  Tempo esgotado
    Fonte não liberada, ou endereço privado usado de fora da VPC
  Senha recusada
    Usuário trocado, ou caractere especial da senha sem codificar na URL
  Conexões demais
    Use um pool
  Certificado não confiável
    Falta o arquivo da autoridade
```

> [!sim] Uma tag, e nada de IP
>
> Libere a tag dos servidores. IP muda, e a pessoa que sabia de quem era o número já saiu da empresa.

> [!nao] Desligar a verificação do certificado
>
> `rejectUnauthorized: false` aparece em muito tutorial. Ele aceita qualquer um que se passe pelo banco. Passe o certificado da autoridade no lugar.

> [!atencao] O Cloud Firewall não protege o banco
>
> O [Cloud Firewall](/conceitos/cloud-firewalls) vale para Droplets. No banco, quem barra é a lista de fontes confiáveis. Confira se ela não está vazia.
