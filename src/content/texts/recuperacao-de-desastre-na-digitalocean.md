> [!definicao]
>
> **Desastre** é perder mais do que uma peça: a região parou, a conta foi invadida, alguém apagou o banco. **Recuperação de desastre** é ter, em outro lugar, o suficiente para recomeçar, e saber a ordem.

> [!analogia] A enchente e a outra cidade
>
> Guardar a cópia da escritura **na mesma gaveta** da original não ajuda na enchente. A família prevenida deixa uma cópia na casa da tia, **em outra cidade**, com a lista de telefones. E já combinou quem busca as crianças. Sem a combinação, a cópia sozinha não resolve.

```animacao
enchente-na-cidade-digitalocean
```

## Dois números, antes de tudo

| Pergunta | Sigla | Exemplo |
| --- | --- | --- |
| Quanto dado posso perder? | **RPO** | “No máximo, uma hora de pedidos” |
| Quanto tempo posso ficar parado? | **RTO** | “Até quatro horas” |

Quem responde é o negócio, e não a infraestrutura. Quanto menor o número, maior a conta.

## Escolha o tamanho do seguro

| Plano | O que fica na outra região | Volta em | Custo |
| --- | --- | --- | --- |
| **Cópia e planta** | Só as cópias e o código do Terraform | Horas | Baixo |
| **Chama acesa** | Mais uma réplica do banco ligada | Dezenas de minutos | Médio |
| **Tudo pronto** | Ambiente inteiro, pequeno, ligado | Minutos | Alto |

Quase todo sistema pequeno fica bem com o primeiro.

## O que copiar

| Coisa | Como |
| --- | --- |
| Banco | [Exportação](/conceitos/backup-de-banco-na-digitalocean) para um bucket em outra região, ou réplica lá |
| Arquivos do Spaces | `rclone sync` agendado para outra região |
| Imagem do Droplet | [Snapshot](/conceitos/snapshots-na-digitalocean) copiado para outra região |
| Contêineres | O registro, ou o código para refazer |
| Infraestrutura | Repositório do [Terraform](/conceitos/terraform-em-time-na-digitalocean) |
| Segredos | Cópia lacrada fora da conta |
| DNS | Os registros escritos no Terraform |

```bash
doctl compute image-action transfer ID_DO_SNAPSHOT --region fra1 --wait
rclone sync nyc:quiosque-fotos fra:quiosque-fotos-copia --progress
```

O banco no Terraform, em outra região:

```hcl replica-fora.tf
resource "digitalocean_database_replica" "fora" {
  cluster_id = digitalocean_database_cluster.banco.id
  name       = "quiosque-fra"
  region     = "fra1"
  size       = "db-s-1vcpu-2gb"
}
```

Se a sua conta já caiu na [mudança de planos](/conceitos/postgresql-na-digitalocean) da Standard Edition, clusters novos nela não aceitam réplica. Aí o caminho é a exportação diária ou a Advanced.

## A cópia fora da conta

Contra invasão, cópia na mesma conta não serve: quem entrou apaga as duas. Mande uma para **outro time**, com outro dono, ou para outra nuvem. O **SnapShooter**, serviço de cópias da própria DigitalOcean, agenda Droplets, volumes, bancos e arquivos e grava também em buckets de fora.

Apagar um banco apaga junto as cópias automáticas dele. A cópia externa cobre também o clique errado.

## O roteiro escrito

**A região parou**

```fluxo
Confirmar | página de status e teste de fora
Decidir | quem tem autoridade para virar, e em quanto tempo
Subir | terraform apply com a região nova
Trazer os dados | promover a réplica ou restaurar a exportação
Apontar | DNS para o endereço novo
Avisar | página de status e canal do time
Voltar | com calma, em outro dia
```

Deixe o **TTL** do [DNS](/conceitos/dns-na-digitalocean) baixo, como 300 segundos, nos nomes que podem mudar. Com TTL de um dia, parte dos clientes continua batendo na porta antiga até amanhã.

Os números de limite valem por conta: confira se ela permite criar tudo de novo na outra região. E alguns tamanhos não existem em todas.

## O ensaio

Duas vezes por ano, em um projeto separado:

- [ ] Subir tudo na outra região só com o repositório e as cópias.
- [ ] Marcar o tempo de cada passo.
- [ ] Contar os pedidos e comparar com a origem.
- [ ] Anotar o que faltou. Sempre falta algo: um segredo, um IP escrito à mão.
- [ ] Destruir o ensaio.

O tempo medido é o seu RTO real.

> [!nao] Plano guardado só no lugar que caiu
>
> O roteiro no wiki hospedado no mesmo Droplet cai junto. Tenha uma cópia impressa ou em outro serviço.

> [!atencao] Dados pessoais em outro país
>
> Copiar para outra região pode levar dados de clientes a outro país. Nenhuma [região](/conceitos/regioes-da-digitalocean) da DigitalOcean fica no Brasil. Confira com quem cuida da LGPD antes de escolher o destino.
