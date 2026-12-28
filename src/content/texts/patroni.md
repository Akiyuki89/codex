> [!definicao]
>
> O **Patroni** é um programa que roda **ao lado** de cada PostgreSQL e decide, junto com os outros, **quem é o principal**. Se ele cai, os demais elegem outro.

> [!analogia] O bastão com cronômetro
>
> Numa roda, só fala quem está com o **bastão**. O bastão tem um **cronômetro**: a cada dez segundos, quem fala precisa apertar o botão. Desmaiou? O tempo acaba, o bastão volta à mesa e outro o pega. Ninguém precisa **adivinhar** se ele desmaiou.

```animacao
bastao-com-cronometro
```

## As peças

```ramos
cluster
PostgreSQL A com Patroni
PostgreSQL B com Patroni
PostgreSQL C com Patroni
etcd, em três nós
HAProxy, na frente
```

O bastão fica no **etcd**, um cofre distribuído que só aceita mudanças com a **maioria** dos votos. É isso que evita o [cérebro dividido](/conceitos/failover-e-switchover): do lado sem maioria, ninguém consegue o bastão.

## Uma configuração

```yaml patroni.yml
scope: loja
name: pg-a

restapi:
  listen: 0.0.0.0:8008
  connect_address: 10.0.1.11:8008

etcd3:
  hosts: 10.0.1.31:2379,10.0.1.32:2379,10.0.1.33:2379

bootstrap:
  dcs:
    ttl: 30                          # validade do bastão, em segundos
    loop_wait: 10                    # de quanto em quanto tempo renova
    retry_timeout: 10
    maximum_lag_on_failover: 1048576 # réplica mais atrasada que 1 MB não concorre
    postgresql:
      use_pg_rewind: true
      use_slots: true

postgresql:
  listen: 0.0.0.0:5432
  connect_address: 10.0.1.11:5432
  data_dir: /var/lib/postgresql/data
  authentication:
    replication: { username: replicador, password: troque-esta }
    superuser: { username: postgres, password: troque-esta }
```

Quem inicia, para e configura o PostgreSQL passa a ser o **Patroni**, não você.

## O que acontece numa queda

**Cerca de 30 segundos**

```fluxo
O principal para de renovar o bastão
O prazo de 30 segundos acaba
As réplicas comparam quem está mais em dia
A melhor pega o bastão e se promove
As outras passam a segui-la
```

E se o principal está vivo, mas **isolado**? Ele não consegue renovar e se **rebaixa** sozinho.

## No dia a dia

| Comando | Faz |
| --- | --- |
| `patronictl list` | Mostra quem é quem e o atraso |
| `patronictl switchover` | Troca planejada |
| `patronictl edit-config` | Muda a configuração de todos |
| `patronictl pause` | Desliga a troca automática, para manutenção |

## Vale a pena?

> [!sim] Sim
>
> Você **precisa** operar o próprio banco e aguenta cuidar de mais um sistema, o etcd.

> [!sim] Talvez outra coisa
>
> Na nuvem, o [serviço gerenciado](/conceitos/rds-e-aurora-postgresql) já traz isso. No [Kubernetes](/tecnologias/kubernetes), operadores como o CloudNativePG usam o próprio cluster como cofre.

> [!atencao] Não reinicie por fora
>
> `systemctl restart postgresql` num servidor com Patroni confunde o vigia. Use `patronictl restart`. E três nós de etcd na **mesma máquina** não são três votos: são um.
