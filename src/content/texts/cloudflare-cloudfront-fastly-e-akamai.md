> [!definicao]
>
> **CloudFront**, **Fastly** e **Akamai** são as concorrentes mais conhecidas da Cloudflare. Todas são [CDNs](/conceitos/o-que-e-cdn): redes que guardam cópias do seu site e as entregam de perto.

> [!analogia] Quatro transportadoras
>
> Todas entregam a caixa. Uma é do **shopping onde fica a sua loja**. Outra deixa você **mudar a rota** com o caminhão na rua. A terceira é a mais antiga e só fecha **contrato grande**. A quarta entrega a primeira caixa **de graça** e ainda traz o porteiro.

```animacao
quatro-transportadoras-cloudflare
```

## Lado a lado

| | Cloudflare | CloudFront | Fastly | Akamai |
| --- | --- | --- | --- | --- |
| De quem é | Cloudflare | Amazon (AWS) | Fastly | Akamai |
| Como se liga | Em geral, trocando o DNS do domínio | Criando uma distribuição | Criando um serviço | Com projeto e contrato |
| Entrada grátis | Plano Free por domínio | Plano de US$ 0 por distribuição e uso livre mensal | 100 GB por mês | Avaliação sob consulta |
| Código na borda | Workers | CloudFront Functions e Lambda@Edge | Compute | EdgeWorkers |
| Combina com | Quem quer tudo junto | Quem já usa S3, EC2 e afins | Times que programam a entrega | Empresas muito grandes |

A Cloudflare, o CloudFront e a Fastly publicam os preços em página aberta. Os valores vieram das páginas oficiais em dezembro de 2026, e mudam: confira antes de decidir.

## Como cada uma cobra

- **Cloudflare:** um valor por domínio e por mês, mais produtos extras por uso. O tráfego comum do site não vem somado por gigabyte na conta.
- **CloudFront:** duas formas. Pagar por gigabyte e por pedido, ou escolher um plano de preço fixo, com US$ 0, US$ 15, US$ 200 e US$ 1.000 por mês.
- **Fastly:** por gigabyte e por pedido, com preço diferente em cada região do mundo.
- **Akamai:** negociado.

A diferença aparece no dia em que o site fica famoso. Com preço por gigabyte, sucesso custa. Com preço fixo, a conta é a mesma, e existem limites de uso justo no contrato.

## Uma pergunta por vez

```ramos
Qual escolher?
Site pequeno ou médio, quero começar hoje -> Cloudflare Free
Tudo já está na AWS e o time conhece a AWS -> CloudFront
Preciso programar cada detalhe da entrega -> Fastly ou Cloudflare Workers
Banco, TV ou governo, com contrato e suporte dedicado -> Akamai ou Cloudflare Enterprise
```

Na AWS, o caminho com código está em [CloudFront e Route 53 com Terraform](/conceitos/cloudfront-e-route-53-com-terraform). No Azure, o equivalente é o [Front Door](/conceitos/azure-front-door), e no Google, o [Cloud CDN](/conceitos/cloud-cdn).

## Dá para usar duas?

Dá, e quase sempre é má ideia. Uma guarda cópia da cópia da outra, e quando a página não atualiza você não sabe em qual das duas ela ficou presa. Empresas enormes usam várias ao mesmo tempo para não depender de uma, com gente dedicada só a isso.

> [!nao] Escolher pelo gráfico de velocidade
>
> Cada empresa publica um teste em que ela ganha. O que vale é medir **o seu site**, com **os seus visitantes**. A ferramenta para isso está em [Web Analytics](/conceitos/web-analytics-da-cloudflare).

> [!atencao] Pense na saída antes da entrada
>
> Pergunte quanto trabalho dá para ir embora. DNS e cache você move em um dia. Código escrito para uma só plataforma leva semanas. O artigo [Sair da Cloudflare](/conceitos/sair-da-cloudflare) mostra o que prende e o que não prende.
