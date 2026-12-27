> [!definicao]
>
> O **Apigee** é uma plataforma de **gestão de APIs**. Além de conferir e limitar, ele publica portal para desenvolvedores, vende planos, transforma mensagens e mede o uso por cliente.

> [!analogia] Da catraca ao shopping
>
> O [API Gateway](/conceitos/api-gateway-do-gcp) é a **catraca** da academia. O Apigee é a **administração do shopping**: contratos com lojistas, planos, vitrine, relatório de visitantes, regras de cada corredor.

```animacao
etapas-do-proxy
```

## As peças

| Peça | O que é |
| --- | --- |
| **Proxy** | A frente da sua API, com regras em etapas |
| **Policy** | Uma regra pronta: limite, cache, JWT, transformação |
| **Environment** | Onde o proxy roda: teste, produção |
| **API product** | Um plano: quais caminhos, com qual limite |
| **App** | O programa do parceiro, com a chave dele |
| **Portal** | O site onde o parceiro lê a documentação e pega a chave |

## Uma regra

As regras são arquivos XML que se encaixam no caminho do pedido:

```xml limite.xml
<Quota name="limite-do-plano">
  <!-- o número vem do plano que o parceiro contratou -->
  <Identifier ref="verifyapikey.confere-chave.client_id"/>
  <Allow countRef="verifyapikey.confere-chave.apiproduct.developer.quota.limit"/>
  <Interval ref="verifyapikey.confere-chave.apiproduct.developer.quota.interval"/>
  <TimeUnit ref="verifyapikey.confere-chave.apiproduct.developer.quota.timeunit"/>
  <Distributed>true</Distributed>
</Quota>
```

## Proteção contra pico e plano são coisas diferentes

| | SpikeArrest | Quota |
| --- | --- | --- |
| Protege | O **seu sistema** de uma rajada | O **contrato** com o parceiro |
| Mede | Pedidos por segundo | Pedidos por dia ou mês |
| Passou | Barra na hora | Barra até virar o período |

Use os dois.

## Quando faz sentido

```ramos
A API é
Para o seu próprio site -> Balanceador e Cloud Run
Uma, para poucos parceiros -> API Gateway
Dezenas, com contratos e planos -> Apigee
```

> [!atencao] O preço entra na conversa desde o começo
>
> Há cobrança pelo ambiente ligado, e não só pelo uso. No plano por consumo, um ambiente já passa de centenas de dólares por mês, antes do primeiro parceiro. Consulte a página de preços antes de montar um protótipo.

> [!nao] Pôr regra de negócio no proxy
>
> Desconto, frete e estoque em XML do Apigee viram um sistema que ninguém testa. No proxy ficam **segurança, limite e tradução**. O resto é da aplicação.

> [!dominio]
>
> Uma API pública precisa de **ciclo de vida**: publicada, em desuso, desligada. Combine o prazo antes de lançar, como doze meses de aviso. O Apigee mostra **quais parceiros** ainda usam a versão antiga, e é essa lista que torna possível desligá-la um dia.
