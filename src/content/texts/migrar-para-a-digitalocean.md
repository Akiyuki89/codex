> [!definicao]
>
> **Migrar** é mudar o sistema de casa sem perder dados e com o mínimo de tempo fechado. O segredo está em montar a casa nova **ao lado** da antiga, testar com calma e só então trocar o endereço.

> [!analogia] Mudar a loja de ponto
>
> Você não fecha na sexta e reza para abrir na segunda. Aluga o ponto novo, monta as prateleiras, leva o estoque em viagens e testa a máquina de cartão. Só então troca a **placa da rua**. E fica com a chave do ponto antigo **por mais uma semana**.

```animacao
mudanca-em-duas-viagens-digitalocean
```

## 1. A lista

- [ ] Programas, versões e em que porta cada um atende
- [ ] Bancos, com tamanho e versão
- [ ] Arquivos enviados por clientes, e onde ficam
- [ ] Tarefas agendadas
- [ ] Segredos e chaves de serviços de fora
- [ ] Quem tem o IP atual anotado: parceiros, bancos, firewalls
- [ ] E-mails: a DigitalOcean [bloqueia as portas de envio](/conceitos/limites-da-digitalocean) de SMTP

Os dois últimos são os que mais surpreendem no dia.

## 2. De onde para onde

| Hoje | Aqui |
| --- | --- |
| Hospedagem ou VPS | [Droplet](/conceitos/droplets) ou [App Platform](/conceitos/app-platform) |
| Heroku | App Platform: o `Procfile` vira [componentes](/conceitos/componentes-do-app-platform) |
| EC2, RDS e S3 da AWS | Droplet, banco gerenciado e Spaces; veja a [tabela completa](/conceitos/digitalocean-para-quem-vem-da-aws) |
| Kubernetes em outro lugar | [DOKS](/conceitos/doks): mudam disco, entrada e registro |
| Máquina virtual inteira | [Imagem própria](/conceitos/imagens-de-droplets), em último caso |

Levar a máquina inteira leva junto anos de sujeira. Sempre que der, **instale de novo** e traga só os dados.

## 3. Os arquivos

```bash
# primeira viagem, com tudo funcionando
rclone sync s3antigo:fotos spaces:quiosque-fotos --progress
rsync -az --info=progress2 ana@192.0.2.10:/srv/arquivos/ /srv/arquivos/

# no dia da virada, repita: só vai a diferença
```

## 4. O banco

| Jeito | Parada | Quando |
| --- | --- | --- |
| **Exportar e importar** | Minutos a horas, conforme o tamanho | Banco pequeno, madrugada livre |
| **Cópia contínua** | Segundos a minutos | Banco grande, ou loja que não fecha |

```bash
pg_dump "$BANCO_ANTIGO" --format=custom --no-owner --file=banco.dump
pg_restore --dbname="$BANCO_NOVO" --no-owner --jobs=4 banco.dump
```

A cópia contínua existe para PostgreSQL e MySQL na Standard Edition, e para Valkey. O gerenciado se liga ao banco antigo e vai recebendo as mudanças:

```hcl copia-continua.tf
resource "digitalocean_database_online_migration" "banco" {
  cluster_id = digitalocean_database_cluster.banco.id

  source {
    host        = "192.0.2.20"
    port        = 5432
    db_name     = "quiosque"
    username    = "postgres"
    password_wo = var.senha_antiga

    password_wo_version = 1
  }
}

variable "senha_antiga" {
  type      = string
  sensitive = true
}
```

O banco antigo precisa aceitar conexões do novo e ter a replicação lógica ligada. No PostgreSQL, os contadores automáticos (sequências) merecem conferência: se ficarem atrás, o primeiro cadastro novo dá erro de chave repetida.

## 5. A virada

**No dia marcado**

```fluxo
Dias antes | TTL do DNS em 300 segundos
Congelar | site antigo em modo de manutenção ou só leitura
Última viagem | arquivos e banco, só a diferença
Conferir | contagem de linhas, soma dos pedidos, uma compra de teste
Trocar o DNS | para o endereço novo
Vigiar | erros e demora por algumas horas
Aposentar | o antigo, depois de uma semana
```

Antes de trocar o DNS para todos, teste você mesmo apontando o nome no arquivo `hosts` do computador:

```bash
curl --resolve quiosque.example.com:443:203.0.113.10 \
  https://quiosque.example.com/saude
```

## O caminho de volta

Escreva **até que hora** dá para voltar e como. Depois que clientes gravarem no banco novo, voltar significa trazer essas gravações para o antigo. Esse ponto sem volta precisa ser uma decisão, e não um susto.

> [!sim] Leve primeiro o que importa menos
>
> Comece pelo site institucional ou por uma ferramenta interna. Você aprende os tropeços sem cliente olhando.

> [!nao] Migrar e reescrever ao mesmo tempo
>
> Se der errado, você não sabe se foi a casa nova ou o código novo. Mude de lugar com o sistema igual e melhore depois.

> [!atencao] A saída tem pedágio
>
> Seu fornecedor atual pode cobrar pelos dados que **saem**. Calcule antes: alguns terabytes em uma nuvem grande custam centenas de dólares.
