```fluxo
Cliente
DNS: loja.exemplo.com
Balanceador da nuvem
Gateway, dentro do cluster
Service e pod
```

## L4 ou L7?

> [!analogia]
>
> **L4** é o carteiro: lê o endereço do envelope e entrega. **L7** é a secretária: abre, lê o assunto e decide quem responde.

| | L4 | L7 |
| --- | --- | --- |
| **Enxerga** | IP e porta | Domínio, caminho, cabeçalho |
| **Na AWS** | NLB | ALB |
| **Serve para** | Qualquer protocolo, muita conexão | HTTP, com regras |
| **Certificado** | Pode passar direto | Termina nele |

## De quem é este acesso?

Cada salto pode trocar o IP de origem. Se o log mostra só IPs internos:

- **Atrás de um L7:** leia o `X-Forwarded-For`, aceitando só o que veio do **seu** balanceador. Quem confia em qualquer um deixa o cliente inventar o próprio IP.
- **Atrás de um L4:** use `externalTrafficPolicy: Local`, ou o protocolo PROXY.

## DNS sem trabalho manual

O **ExternalDNS** olha os Gateways, Ingresses e Services e cria o registro no Route 53, no Cloudflare ou onde for.

> [!atencao] Dê a ele um domínio só
>
> Ele tem permissão para criar e **apagar** registros. Limite a zona e use `--policy=upsert-only` no começo.

> [!nao] Health check batendo no banco
>
> O balanceador só precisa saber se o gateway responde. Se o teste depender do banco, uma lentidão dele tira **tudo** do ar.
