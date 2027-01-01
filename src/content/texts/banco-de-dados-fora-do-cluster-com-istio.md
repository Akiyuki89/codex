> [!definicao]
>
> Um banco gerenciado, como o RDS ou o Cloud SQL, fica **fora do cluster** e não fala HTTP. Para o Istio, ele é um destino **TCP**: um cano por onde passam bytes que o proxy não entende.

> [!analogia] O depósito alugado
>
> A loja guarda o estoque em um depósito do outro lado da cidade. O motorista tem o **endereço e o portão certos** na ficha. Ele sabe quantas viagens fez e quantas caixas levou. O que há dentro das caixas, não. Se uma caixa volta errada, quem percebe é a **loja**, e não o motorista.

```animacao
deposito-alugado-istio
```

## O cadastro

```yaml banco.yaml
apiVersion: networking.istio.io/v1
kind: ServiceEntry
metadata: { name: banco }
spec:
  hosts: [banco.exemplo.com.br]
  location: MESH_EXTERNAL
  resolution: DNS
  ports: [{ number: 5432, name: tcp-postgres, protocol: TCP }]
---
apiVersion: networking.istio.io/v1
kind: DestinationRule
metadata: { name: banco }
spec:
  host: banco.exemplo.com.br
  trafficPolicy:
    connectionPool:
      tcp:
        maxConnections: 20     # por proxy, e não no total
        connectTimeout: 3s
        tcpKeepalive: { time: 300s, interval: 60s } # não deixe o firewall esquecer a conexão
```

O nosso banco é um PostgreSQL em um contêiner **fora** do cluster. Um pod com `psql` faz o papel do app:

```bash
kubectl apply -f banco.yaml
kubectl run psql --image=postgres:17-alpine --command -- sleep infinity
kubectl exec psql -c psql -- psql "postgresql://postgres:treino@banco.exemplo.com.br/loja" -c 'select * from pedidos'
```

```text saída
 id | total 
----+-------
  1 |    90
  2 |  45.5
(2 rows)
```

O que o proxy sabe dessa conversa:

```bash
kubectl exec psql -c istio-proxy -- pilot-agent request GET clusters |
  grep 'banco' | grep -E 'cx_total|cx_connect_fail|max_connections'
```

```text saída
outbound|5432||banco.exemplo.com.br::default_priority::max_connections::20
outbound|5432||banco.exemplo.com.br::IP:5432::cx_connect_fail::0
outbound|5432||banco.exemplo.com.br::IP:5432::cx_total::1
```

Conexões, e nada sobre a consulta.

## O que vale e o que não vale

| Regra | Funciona? |
| --- | --- |
| Limite de conexões, prazo para conectar | Sim |
| Permitir só alguns serviços (por identidade) | Sim, em um egress gateway |
| Métrica de bytes e conexões | Sim |
| Nova tentativa quando a consulta falha | Não: ele não sabe o que é uma consulta |
| Prazo por consulta | Não: use o do banco ou o do app |

## E a cifra?

Aqui há uma diferença do HTTP: o PostgreSQL começa a conversa **aberta** e só depois combina a cifra. O proxy não acompanha essa combinação. Então o TLS fica com o programa, com `sslmode=verify-full` na conexão, e o proxy só carrega.

## Quando a conexão some

**O problema clássico das conexões paradas**

```fluxo
O app guarda conexões abertas para não reconectar sempre
De madrugada, ninguém usa
O firewall ou o proxy fecha a conexão parada
De manhã, a primeira consulta usa a conexão morta e falha
```

O Envoy fecha conexões TCP paradas há **uma hora**. Escolha um dos dois: o app descarta as conexões antes disso, com o tempo máximo do *pool*, ou o `tcpKeepalive` avisa que ainda há alguém ali.

## Porta com mais de um dono

```ramos
O banco está em uma porta conhecida. O que conferir?
Dois bancos na mesma porta 5432 -> Cada um com o seu host e resolution DNS
O endereço é um IP, sem nome -> Escreva addresses com esse IP
A porta não tem protocolo escrito -> Escreva TCP: adivinhar custa tempo e falha em bancos
```

O último caso merece atenção. Em alguns bancos, como o MySQL, é o **servidor** quem fala primeiro. O Istio, tentando adivinhar o protocolo, espera o cliente falar. Os dois esperam, e a conexão morre.

> [!nao] Somar errado o limite de conexões
>
> `maxConnections: 20` vale para **cada** proxy. Com 30 cópias do app, são 600 conexões no banco, e um PostgreSQL padrão aceita 100. Divida o limite do banco pelo número máximo de cópias.

> [!atencao] O motorista conta caixas
>
> Cadastre o banco como TCP, limite as conexões e deixe a cifra e as consultas com o programa. O proxy sabe se chegou, e não o que havia dentro.
