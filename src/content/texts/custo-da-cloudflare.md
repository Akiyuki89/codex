> [!definicao]
>
> A cobrança da Cloudflare tem duas partes. A **fixa**, que é o plano do domínio e alguns extras. E a **por uso**, que soma pedidos, gigabytes ou eventos dos produtos que você ligou.

> [!analogia] A conta do condomínio
>
> A **taxa** é a mesma todo mês, você viajando ou não. A **água** vem pelo medidor. Quem só paga a taxa nunca leva susto. Quem enche a piscina olha o medidor.

```animacao
conta-do-condominio-cloudflare
```

## O que dá para ter sem pagar

- DNS, cadeado, cache e proteção contra DDoS para os seus domínios.
- Um número menor de regras de cada tipo.
- Workers até **100 mil pedidos por dia**.
- [R2](/conceitos/r2-da-cloudflare) com 10 GB de arquivos.
- [Turnstile](/conceitos/turnstile) e [Web Analytics](/conceitos/web-analytics-da-cloudflare).

## O que cobra por uso

Valores das páginas oficiais em dezembro de 2026, em dólar:

| Produto | O medidor conta | A partir de |
| --- | --- | --- |
| Argo Smart Routing | Gigabytes que passam | US$ 5 por mês |
| Load Balancing | Consultas de DNS | US$ 5 por mês |
| Cache Reserve | Espaço, leituras e gravações | Sem mensalidade |
| Workers pago | Pedidos e tempo de processador | US$ 5 por mês na conta |
| Zaraz | Eventos | US$ 5 por milhão, depois do primeiro milhão do mês |

E extras de preço fixo: **Advanced Certificate Manager**, US$ 10 por mês por domínio, e **APO** para WordPress, US$ 5 por mês no plano Free e incluso do Pro em diante.

## Fazendo a conta

Uma loja pequena, com um domínio no Pro pago por mês, Argo ligado e Workers pago:

```text conta de exemplo
Plano Pro ................ 25
Argo, valor inicial ......  5
Workers, valor inicial ...  5
Total por mês ............ 35 dólares, mais o que passar do incluso
```

Some o imposto e a variação do dólar: a fatura vem em moeda estrangeira no cartão.

## Como não levar susto

**Ligue o aviso antes do produto**

```fluxo
Painel, Manage Account, Billing
Abra Billable Usage
Create budget alert
Escolha um valor baixo, como 10 dólares
Coloque dois e-mails para receber
```

O aviso mede a soma dos produtos por uso da conta inteira.

| Controle | O que ele faz |
| --- | --- |
| Aviso de orçamento | Manda e-mail. Tudo continua rodando |
| Limite de gasto | Bloqueia Workers ou Durable Objects ao chegar ao valor |

O limite pode **derrubar o seu sistema**, já que ele para o código. E não garante o valor exato da fatura, porque a medição atrasa um pouco.

> [!nao] Ligar um produto por uso para "só testar" e esquecer
>
> O medidor continua girando. Anote a data de tudo que ligou e volte em uma semana.

> [!atencao] O ataque entra na conta?
>
> O tráfego de um DDoS barrado pela proteção não é cobrado no plano. Já um robô que chama o **seu Worker** um milhão de vezes conta como pedido comum. Coloque um [limite de pedidos](/conceitos/limite-de-pedidos-na-cloudflare) na frente.
