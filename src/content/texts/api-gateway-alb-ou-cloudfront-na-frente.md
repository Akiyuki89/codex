> [!definicao]
>
> Entre a pessoa e o seu programa há sempre uma **porta**. Ela recebe a conexão, confere o cadeado e manda adiante. A AWS tem três portas comuns, e a confusão vem de que as três "recebem HTTP". Cada uma foi feita para um trabalho.

> [!analogia] Banca, recepção e catraca
>
> A **banca de jornal** da esquina tem cópias do que todo mundo pede, pertinho de você. A **recepção** do prédio distribui as pessoas entre os atendentes livres. A **catraca** confere o crachá, conta quem passou e segura quem passou demais. Um prédio pode ter as três.

```animacao
banca-recepcao-e-catraca-aws
```

## O que cada uma sabe fazer

| | CloudFront | ALB | API Gateway |
|---|---|---|---|
| Onde está | centenas de cidades | na sua região | na sua região |
| Guarda respostas prontas | sim | não | sim, na versão REST, pago à parte |
| Divide entre contêineres e máquinas | não | **sim**, olhando a saúde | por um caminho privado até o ALB |
| Login antes de chegar ao código | com função na borda | sim, com página de login | **sim**, com token |
| Limite por cliente, com chave | pelo WAF, por IP | pelo WAF, por IP | **sim** |
| Conexão aberta (WebSocket) | sim | sim | sim, em API própria |
| Cobra | por pedido e por GB | por hora e por uso | por chamada |

## Escolha rápida

```ramos
Quem chega, e para onde?
Site e arquivos -> CloudFront
API em contêiner, com uso constante -> ALB
API em Lambda, ou com limite por cliente -> API Gateway
Chamada que passa de 30 segundos, em Lambda -> endereço da função com resposta aos poucos, atrás do CloudFront
Qualquer um, com público espalhado pelo mundo -> CloudFront na frente
```

## A conta que surpreende

Uma API com cem milhões de chamadas por mês, respostas pequenas:

```text pelo API Gateway, versão HTTP
API Gateway HTTP  100.000.000 chamadas  US$    159,00
-----------------------------------------------------
Total do mês                            US$    159,00
```

```text pelo API Gateway, versão REST
API Gateway REST  100.000.000 chamadas  US$    425,00
-----------------------------------------------------
Total do mês                            US$    425,00
```

```text pelo ALB, com folga de capacidade
Application Load Balancer, ligado       730 horas  US$     24,82
Application Load Balancer, uso     2.190 LCU-hora  US$     24,09
----------------------------------------------------------------
Total do mês                                       US$     48,91
```

São 38 chamadas por segundo em média. Nesse volume, o balanceador custa uma fração, e só vale pagar mais pelo API Gateway se você **usa** o que ele oferece: chaves, limites, validação. Com cem mil chamadas por mês, a conta se inverte: o API Gateway custa centavos, e o ALB cobra a hora ligado. Preços de janeiro de 2027.

## Duas portas, com motivo

**Um desenho comum**

```fluxo
CloudFront | cadeado, cache e firewall, perto da pessoa
ALB interno | sem endereço público; só o CloudFront chega
Contêineres | atendem
```

O CloudFront traz três ganhos mesmo sem guardar nada: a conexão da pessoa termina perto dela, o [WAF](/conceitos/aws-waf) barra antes de chegar na sua rede, e o balanceador pode ficar **escondido**.

Três portas em fila, CloudFront, API Gateway e ALB, aparecem em desenhos de internet. Cada uma soma atraso, custo e um lugar a mais onde um erro 504 pode nascer. Tenha um motivo escrito para cada uma.

## Os tempos precisam combinar

Cada porta espera um tempo, e depois desiste:

- o de **fora** deve esperar mais que o de dentro;
- o programa deve manter a conexão aberta por mais tempo que o balanceador. Se ele fecha antes, aparecem 502 soltos, sem padrão.

Os detalhes estão em [502, 503 e 504](/conceitos/502-503-e-504-no-balanceador-na-aws).

## O que não esquecer

- O endereço original da pessoa chega no cabeçalho `X-Forwarded-For`, e cada porta acrescenta um. Conte da direita para a esquerda: o que vem da esquerda pode ser inventado.
- Com o CloudFront na frente, feche a entrada direta do balanceador. Se alguém descobrir o endereço dele, passa por fora do firewall.

> [!atencao] Trocar a porta depois dói
>
> O endereço da porta acaba em aplicativos de celular e em sistemas de parceiros. Use sempre o **seu** domínio na frente, desde o primeiro dia. Assim, a troca é uma linha de DNS, e ninguém de fora percebe.
