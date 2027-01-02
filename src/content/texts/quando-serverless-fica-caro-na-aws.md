> [!definicao]
>
> Pagar só pelo uso é ótimo enquanto o uso é pequeno ou irregular. Com muito movimento o tempo todo, alugar por hora pode sair **bem mais barato**. Esta página faz a conta nos dois lados, com os mesmos pedidos, e mostra onde as linhas se cruzam.

> [!analogia] A garrafinha ou o galão
>
> Quem bebe água de vez em quando na rua compra **garrafinha**: cara por litro, e nenhuma sobra em casa. Um escritório de cinquenta pessoas compra **galão**: barato por litro, com bebedouro, entrega e alguém para trocar. O erro é o escritório comprar garrafinha, e também a pessoa sozinha alugar um bebedouro.

```animacao
garrafinha-ou-galao-aws
```

## O caso

Uma API que responde em **100 ms**, com 512 MB, e escreve 1 KB de registro por pedido. De um lado, API Gateway HTTP e Lambda em ARM. Do outro, contêineres de 0,5 vCPU e 1 GB no [Fargate](/conceitos/containers-sem-servidor-aws-fargate), em ARM, atrás de um balanceador.

Supomos que cada contêiner aguenta 50 pedidos por segundo, e que o pico é 4 vezes a média. É uma suposição: **meça a sua** antes de decidir. O mínimo é de dois contêineres, em zonas diferentes.

```text Mesma API, cinco tamanhos
     por mês  por segundo  serverless   contêiner  tarefas
   1 milhão           0,4  US$      3  US$     83        2
  10 milhões          3,8  US$     34  US$     91        2
  50 milhões         19,0  US$    168  US$    127        2
 100 milhões         38,1  US$    336  US$    226        4
 300 milhões        114,2  US$  1.007  US$    579       10
```

Preços de São Paulo em 1º de janeiro de 2027, sem franquia gratuita e sem tráfego, que é igual dos dois lados.

Com 1 milhão, o serverless custa uma fração. Entre 10 e 50 milhões as linhas se cruzam. Daí para cima o contêiner abre distância, porque o preço dele sobe em degraus, e o do outro sobe a cada pedido.

## Quem é o culpado

Abra a conta de 100 milhões:

```text Serverless, 100 milhões de pedidos
Lambda, chamadas          100.000.000 chamadas  US$     20,00
Lambda, tempo (ARM)             5.000.000 GB-s  US$     66,67
API Gateway HTTP          100.000.000 chamadas  US$    159,00
CloudWatch Logs, receber                100 GB  US$     90,00
-------------------------------------------------------------
Total do mês                                    US$    335,67
```

A maior linha **não é a Lambda**: é a porta de entrada. Trocar a peça certa pode adiar a mudança inteira:

| Linha grande | O que fazer antes de sair do serverless |
| --- | --- |
| API Gateway | [balanceador na frente da Lambda](/conceitos/api-gateway-alb-ou-cloudfront-na-frente), ou [URL de função](/conceitos/url-de-funcao-e-resposta-em-streaming-na-lambda) com CloudFront |
| API REST | trocar por HTTP, se não usa os recursos extras |
| Tempo da Lambda | [ajustar memória](/conceitos/ajustar-memoria-pelo-custo-na-lambda), ARM, não esperar por outro serviço |
| Logs | registrar menos, e com [prazo de guarda](/conceitos/quanto-custa-guardar-logs-no-cloudwatch) |
| Leitura repetida | cache no CloudFront: pedido que não chega não é cobrado |

## Três contas que ninguém faz

**Esperar custa.** Uma função que passa 2 segundos aguardando uma API de fora paga por 2 segundos. Um contêiner espera por centenas de clientes ao mesmo tempo, pelo mesmo preço:

```text 10 milhões de chamadas que só esperam 2 segundos, com 512 MB
Lambda, chamadas     10.000.000 chamadas  US$      2,00
Lambda, tempo (ARM)      10.000.000 GB-s  US$    133,33
-------------------------------------------------------
Total do mês                              US$    135,33
```

**A rede em volta.** Uma função de centavos [dentro da VPC](/conceitos/lambda-dentro-da-vpc) pode exigir um NAT:

```text NAT em duas zonas
NAT Gateway, ligado  1.460 horas  US$    135,78
-----------------------------------------------
Total do mês                      US$    135,78
```

**As pessoas.** O contêiner pede imagem, atualização, regras de escala, alguém que entenda. Uma economia de US$ 80 por mês some em poucas horas de trabalho. Uma de US$ 3.000, não.

## Baixar sem sair

- **Savings Plans** de computação valem para Lambda e Fargate: um compromisso de 1 ou 3 anos em troca de desconto. Veja [como funcionam](/conceitos/savings-plans-e-instancias-reservadas-na-aws).
- **[Lambda Managed Instances](/conceitos/lambda-managed-instances-e-funcoes-duraveis)** roda as mesmas funções em máquinas EC2 da sua conta: você paga a máquina e mais 15% pela gestão. Cada cópia atende vários pedidos ao mesmo tempo. Foi feita para movimento alto e previsível.
- **Lotes**: [dez itens por chamada](/conceitos/processar-lotes-e-falhas-parciais-na-lambda) em vez de um.

## Decidir

```ramos
Como é o seu movimento?
Pouco, ou nenhum na maior parte do dia -> Serverless, sem dúvida
Em ondas: parado e depois enorme -> Serverless
Constante, acima de umas dezenas de pedidos por segundo -> Faça esta conta com os seus números
Constante, e a função quase só espera a rede -> Contêiner
Não sei ainda -> Serverless, e uma regra de negócio que não depende dele
```

A última linha só funciona se o código estiver [bem separado](/conceitos/estrutura-de-uma-funcao-que-da-para-testar-na-lambda). Aí mudar para contêiner é trocar a casca, e não reescrever.

> [!atencao] Não compare pico com média
>
> O erro mais comum da conta é pôr **um** contêiner do outro lado. Produção precisa de pelo menos dois, com folga para o pico e para uma zona cair. Com a folga incluída, o cruzamento anda bastante para a direita.
