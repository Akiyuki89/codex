> [!definicao]
>
> Depois de um [failover](/conceitos/failover-e-switchover), o principal está em **outro endereço**. O roteamento é o que leva a aplicação até ele sem ninguém mudar a configuração.

> [!analogia] O telefone da pizzaria
>
> A pizzaria mudou de endereço. Se você decorou a **rua**, vai bater na porta errada. Se ligou para o **número**, tanto faz onde ela está: a central encaminha. O roteador é a central.

```animacao
telefone-da-pizzaria
```

## O jeito sem peça nova

O próprio cliente testa os endereços e fica com o que aceita gravação:

```text
postgresql://app@pg-a:5432,pg-b:5432,pg-c:5432/loja?target_session_attrs=read-write
```

| Valor | Procura |
| --- | --- |
| `read-write` | O principal |
| `prefer-standby` | Uma réplica, ou o principal se não houver |
| `standby` | Só réplica |

Funciona com `psql`, Python, PHP e outros que usam a `libpq`, e com o driver do Java, em sintaxe própria. No Node.js, o `pg` padrão não testa vários endereços.

## HAProxy

Ele pergunta ao [Patroni](/conceitos/patroni) de cada servidor: “você é o principal?”. Só um responde 200.

```text haproxy.cfg
defaults
    mode tcp
    timeout connect 4s
    timeout client 30m
    timeout server 30m

listen gravar
    bind *:5000
    option httpchk OPTIONS /primary
    http-check expect status 200
    default-server inter 3s fall 3 rise 2 on-marked-down shutdown-sessions
    server pg-a 10.0.1.11:5432 check port 8008
    server pg-b 10.0.1.12:5432 check port 8008
    server pg-c 10.0.1.13:5432 check port 8008

listen ler
    bind *:5001
    balance roundrobin
    option httpchk OPTIONS /replica
    http-check expect status 200
    default-server inter 3s fall 3 rise 2 on-marked-down shutdown-sessions
    server pg-a 10.0.1.11:5432 check port 8008
    server pg-b 10.0.1.12:5432 check port 8008
    server pg-c 10.0.1.13:5432 check port 8008
```

- **Porta 5000** — sempre o principal.
- **Porta 5001** — reveza entre as réplicas.
- **`on-marked-down shutdown-sessions`** — derruba as conexões presas ao servidor antigo.

O HAProxy sozinho vira um ponto único de falha. Tenha dois, com um IP que passa de um para o outro (`keepalived`), ou o balanceador da nuvem.

## Do lado da aplicação

A troca **derruba** as conexões abertas. O programa precisa:

- reconectar, com espera crescente entre as tentativas;
- repetir a transação **se for seguro**: veja [idempotência](/conceitos/idempotencia);
- não guardar o IP para sempre. Se usa DNS, cuidado com o cache: o Java, por exemplo, pode guardar por bastante tempo.

> [!atencao] O COMMIT sem resposta
>
> A conexão caiu **durante** o `COMMIT`. Foi gravado ou não? Não dá para saber. Por isso operações importantes levam uma [chave de idempotência](/conceitos/idempotencia): repetir não cobra duas vezes.
