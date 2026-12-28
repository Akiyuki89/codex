> [!definicao]
>
> O app tem **uma porta de entrada**. Nela você define o **domínio** (que nome leva até aqui), as **regras de caminho** (o que vai para cada peça) e a **rede** (como o app alcança o seu banco por dentro).

> [!analogia] A recepção do prédio comercial
>
> Na fachada está o **nome** da empresa. Lá dentro, uma **placa** diz: “Vendas, 2º andar; Suporte, 3º”. E há uma **porta de serviço** nos fundos, que dá para a rua interna, onde ficam o estoque e o cofre. Visitante não usa essa porta.

```animacao
recepcao-do-predio-digitalocean
```

## O domínio

```yaml trecho do app spec
domains:
  - domain: quiosque.example.com
    type: PRIMARY
    zone: example.com
  - domain: www.quiosque.example.com
    type: ALIAS
    zone: example.com
```

Com o domínio no [DNS da DigitalOcean](/conceitos/dns-na-digitalocean), o campo `zone` faz ela criar o registro sozinha. Em outro provedor, crie um `CNAME` para o endereço `ondigitalocean.app` do app. Para o nome sem nada na frente, como `example.com`, use os dois IPs de entrada que o painel mostra, em registros `A`.

O **certificado** sai em alguns minutos e se renova sem ação sua. Domínio com **DNSSEC** ligado não é aceito.

## Caminhos

```yaml trecho do app spec
ingress:
  rules:
    - match:
        path:
          prefix: /api
      component:
        name: api
        preserve_path_prefix: true
    - match:
        path:
          prefix: /antigo
      redirect:
        uri: /novo
        redirect_code: 301
    - match:
        path:
          prefix: /
      component:
        name: site
```

A regra mais específica vence. O `redirect` manda o navegador para outro endereço.

## A rede privada

Ligado a uma [VPC](/conceitos/vpc-na-digitalocean), o app fala com banco, Droplets e DOKS **por dentro**.

```yaml trecho do app spec
region: nyc
vpc:
  id: ID_DA_VPC
```

O detalhe que mais engana: cada região do App Platform combina com **um** datacenter.

| Região do app | Só alcança VPC em |
| --- | --- |
| `nyc` | `nyc1` |
| `ams` | `ams3` |
| `fra` | `fra1` |
| `lon` | `lon1` |

Seu banco está em `nyc3`? Crie um [peering](/conceitos/vpc-peering-na-digitalocean) entre as duas redes, ou crie o banco em `nyc1` desde o começo. Função não entra na VPC.

## Sair com endereço fixo

Um parceiro só aceita chamadas de um IP conhecido? O app pode ter **IPs de saída dedicados**: dois endereços por US$ 25 ao mês no total, por app (27/12/2026).

| Preciso de | Opção |
| --- | --- |
| Falar com banco por dentro | VPC |
| Endereço fixo para um parceiro | IP de saída dedicado |
| As duas coisas | Não dá no mesmo app: separe em dois |

> [!sim] Teste no endereço provisório
>
> Confira tudo em `ondigitalocean.app` e só depois aponte o domínio. A troca vira uma mudança de DNS, sem pressa.

> [!nao] Contar com IPv6 para fora
>
> O app não consegue ligar para um endereço só IPv6. Se aparecer `ETIMEDOUT` em uma chamada que funciona no seu computador, force IPv4.

> [!atencao] O país errado no teste de IP
>
> O endereço público do app costuma aparecer nos Estados Unidos, mesmo com o app em Frankfurt. É o da CDN que fica na frente. O programa roda na região escolhida.
