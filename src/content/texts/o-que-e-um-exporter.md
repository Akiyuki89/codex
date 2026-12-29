> [!definicao]
>
> Um **exporter** é um programa pequeno que **traduz**. Ele pergunta a um sistema, na língua desse sistema, como ele está. Depois mostra as respostas em uma página `/metrics`, que o Prometheus entende.

> [!analogia] O intérprete da reunião
>
> O fornecedor só fala japonês. Você só fala português. O **intérprete** ouve um, traduz e repete para o outro. Ele não inventa nada, não decide nada e não muda o fornecedor. Só que, se o intérprete faltar, a reunião para, mesmo com os dois presentes.

```animacao
interprete-da-reuniao
```

## Por que ele existe

O PostgreSQL já sabe quantas conexões tem abertas. O Linux já sabe quanta memória está em uso. Só que cada um conta isso do **seu** jeito: um por consulta SQL, outro por arquivos em `/proc`.

Ninguém vai reescrever o PostgreSQL para falar com o Prometheus. Coloca-se alguém no meio:

**O caminho com um exporter**

```fluxo
Prometheus | GET /metrics
Exporter | traduz a pergunta
PostgreSQL | responde em SQL
Exporter | escreve no formato certo
Prometheus | guarda
```

## O mais famoso, em ação

O **Node Exporter** traduz o Linux. Antes, o que o sistema diz, à moda dele:

```bash
head -3 /proc/meminfo
```

```text saída
MemTotal:       16217976 kB
MemFree:         1236212 kB
MemAvailable:    8580344 kB
```

Agora o mesmo dado, traduzido:

```bash
node_exporter &
curl -s localhost:9100/metrics | grep -A2 'HELP node_memory_MemTotal'
```

```text saída
# HELP node_memory_MemTotal_bytes Memory information field MemTotal_bytes.
# TYPE node_memory_MemTotal_bytes gauge
node_memory_MemTotal_bytes 1.6607207424e+10
```

Repare que ele também **converteu**: de kB para bytes, a unidade que o Prometheus prefere.

## Exporter ou instrumentar?

| | Exporter | Instrumentar |
| --- | --- | --- |
| O código é seu? | não | sim |
| Onde roda | um programa à parte | dentro do seu programa |
| O que vê | o que o sistema conta por fora | tudo, até a regra de negócio |
| Exemplo | PostgreSQL, Linux, roteador | a sua API |

**Instrumentar** é colocar os contadores dentro do seu próprio código. Se você pode fazer isso, faça. Um exporter para a sua API seria um intérprete entre duas pessoas que falam português.

Muitos programas modernos já nasceram falando a língua: Kubernetes, etcd, Traefik, RabbitMQ, Grafana e o próprio Docker têm uma página de métricas pronta. **Procure antes** de instalar um exporter.

## Onde ele deve rodar

- **Colado no que ele vigia.** Um Node Exporter por máquina, um exporter por banco. Se a máquina cai, os dois caem juntos, e o `up` mostra isso.
- **Uma instância para muitos alvos** só quando o alvo não aceita programas, como um roteador. Nesse caso o endereço do alvo vai como parâmetro da visita.

## A pegadinha do up

O `up` diz se a **página do exporter** respondeu. O banco pode estar morto com o `up` em 1.

Por isso quase todo exporter traz uma métrica própria: `pg_up`, `redis_up`, `nginx_up`. O alerta precisa olhar as duas:

```promql
up{job="postgres"} == 0 or pg_up == 0
```

## Escolhendo um

Existem centenas. Antes de instalar um desconhecido:

- [ ] Está na lista da página oficial do Prometheus, ou é mantido pela organização `prometheus` ou `prometheus-community`?
- [ ] Teve versão nova no último ano?
- [ ] Explica **quais permissões** precisa?
- [ ] Quantas séries ele cria? Ligue e conte as linhas.
- [ ] Dá para desligar o que você não vai usar?

As portas costumam seguir um combinado: 9100 é do Node Exporter, 9187 do PostgreSQL, 9121 do Redis, 9113 do Nginx, 9115 do Blackbox.

> [!nao] Dar ao exporter o usuário administrador
>
> Ele só precisa **ler** estatísticas. Um exporter com a senha de dono do banco é uma porta extra para o seu dado mais valioso.

> [!atencao] Mais métrica não é mais controle
>
> O Node Exporter traz centenas de séries por máquina, e você vai usar umas trinta. Comece pelas que respondem a uma pergunta e deixe o resto para a investigação.
