> [!definicao]
>
> A DigitalOcean cobra **pelo que existe na sua conta**, contado por segundo ou por hora, em **dólar**. A conta do mês chega no **primeiro dia do mês seguinte**.

> [!analogia] O estacionamento com teto
>
> Você paga por minuto, mas há um **teto**: passou dele, o resto do dia sai de graça. E um detalhe pega muita gente: carro **desligado** também paga. O que conta é a **vaga ocupada**. Para parar de pagar, é preciso tirar o carro.

```animacao
estacionamento-com-teto-digitalocean
```

## Como o relógio conta

| Recurso | Como cobra |
| --- | --- |
| Droplet de plano fechado (*bundled*) | Por segundo, mínimo de 60 segundos ou US$ 0,01, **teto de 672 horas** (28 dias) por mês |
| Droplet com configuração `v5` | Por segundo, **sem teto** mensal |
| App Platform | Por segundo, mínimo de um minuto |
| Bancos gerenciados | Por hora; hora quebrada conta inteira |
| Volumes | Por hora, **ligados ou não** a um Droplet |
| Spaces | Assinatura de US$ 5 por mês, com 250 GiB |

## Alguns preços para ter noção

Conferidos em 27 de dezembro de 2026, em dólar, sem imposto:

| Item | Por mês |
| --- | --- |
| Menor Droplet (1 vCPU, 512 MB, só em algumas regiões) | US$ 4 |
| Droplet de 1 vCPU e 1 GB | US$ 6 |
| Site estático no App Platform | Grátis em até 3 apps |
| Menor contêiner no App Platform | US$ 5 |
| Banco PostgreSQL de 1 GiB | A partir de US$ 15 |
| Balanceador HTTP regional | US$ 12 por nó |
| Volume | US$ 0,10 por GiB |

Preço muda. O valor de hoje está no painel, antes do botão de criar, e na [API pública do catálogo](/conceitos/api-da-digitalocean).

## O tráfego de saída

Dados **entrando** não pagam. Dados **saindo** para a internet consomem uma **franquia** que vem com cada Droplet, somada entre todos os da equipe. O de 1 GB, por exemplo, traz 1.000 GiB. O excedente custa **US$ 0,01 por GiB**. No App Platform, custa **US$ 0,02**.

A conversa pela [rede privada](/conceitos/vpc-na-digitalocean) dentro do mesmo datacenter não gasta a franquia.

## Ligue o alerta hoje

No painel: **Billing**, aba **Spend alerts**, **Create alert**. Diga o orçamento do mês e as porcentagens, como 50%, 80% e 100%. Só dono (*owner*) e financeiro (*biller*) conseguem criar.

Pelo terminal, dá para acompanhar o saldo e baixar as faturas:

```bash
doctl balance get
doctl invoice list
doctl invoice csv <id-da-fatura> fatura.csv
```

## O que surpreende

- **O Droplet desligado.** A vaga continua sua. Só **destruir** encerra a cobrança.
- **O que sobra depois de destruir.** Volumes, snapshots e IPs reservados ficam e continuam na conta.
- **Conta nova.** Sem histórico, a cobrança pode chegar **no meio do mês**, quando o saldo bate no valor da sua faixa. Na primeira, são US$ 25.
- **Dólar e cartão.** Some o câmbio e o imposto sobre compra internacional do seu banco.

> [!nao] Achar que o alerta freia
>
> Ele só **avisa**. Os recursos continuam ligados e cobrando. A exceção documentada é uma chave de modelo da inferência de IA, que pode ser pausada ao bater no orçamento.

> [!atencao] O dia 28 tem um segredo
>
> Um Droplet de US$ 6 custa US$ 6 em fevereiro e em julho, por causa do teto de 672 horas. As configurações `v5` contam **todas** as horas: num mês de 31 dias, você paga os 31.
