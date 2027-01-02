> [!definicao]
>
> Uma **loja virtual** é vários sistemas com ritmos diferentes: milhares olham, dezenas colocam no carrinho, poucos pagam. Este projeto separa esses ritmos para que a multidão que olha não atrapalhe quem está pagando.

> [!analogia] A feira e o caixa
>
> Na feira da quitanda, a **vitrine** pode ter mil pessoas olhando: pendure mais cartazes. O **estoque** é uma caixa só, e duas mãos não podem pegar a mesma cesta. O **pagamento** depende do banco, que demora. E o **recibo** pode chegar depois, pelo correio. Quem faz uma fila única para tudo isso para a feira inteira.

```animacao
feira-e-caixa-aws
```

## O caso

A quitanda passou a vender para o país todo:

- 50 mil produtos, com busca;
- 2 mil pedidos por dia, e 40 vezes isso na promoção de novembro;
- pagamento por cartão e Pix, com um provedor de fora;
- **nunca** vender o que não há, e **nunca** cobrar duas vezes.

## O desenho

Ele continua o projeto [front e back no ECS](/conceitos/web-no-ecs-o-caso). A rede, o CloudFront, o balanceador e os contêineres são os mesmos. Entram as partes que uma loja exige:

| Parte | Serviço | Por quê |
|---|---|---|
| Vitrine e busca | Aurora (leitura) + Valkey | muita leitura igual |
| Carrinho | DynamoDB | muitas gravações pequenas, com prazo para sumir |
| Estoque e pedido | Aurora (escrita) | os dois mudam **juntos** ou nenhum muda |
| Pagamento | Step Functions + Lambda | espera 15 minutos sem gastar nada |
| E-mails | EventBridge, SQS, Lambda, SES | podem atrasar e tentar de novo |
| Pico | sala de espera na borda | segura a multidão antes do servidor |

**O caminho de uma venda**

```fluxo
Olhar | CloudFront e Valkey respondem quase tudo
Carrinho | DynamoDB, por 30 dias
Fechar | a API abre uma execução do fluxo
Reservar | baixa o estoque e cria o pedido, juntos
Esperar o pagamento | até 15 minutos
Confirmar ou devolver | nunca fica pela metade
Avisar | e-mail, entrega e relatórios escutam o mesmo evento
```

## As decisões difíceis

**Por que o estoque não fica no DynamoDB?** Ficaria bem. Aqui, estoque, pedido e itens precisam mudar juntos, e a equipe consulta pedidos de mil maneiras. Um banco relacional faz as duas coisas.

**Por que reservar antes de pagar?** Se a baixa viesse depois, duas pessoas pagariam pela última cesta, e uma receberia um pedido de desculpas. Com a reserva, a segunda descobre **antes** de pagar.

**Por que Step Functions, e não código na API?** A API morre e renasce a cada publicação. Uma espera de 15 minutos dentro dela se perderia. O fluxo guarda em que passo cada pedido está.

**Por que Lambda nesta parte, se o resto é ECS?** São quatro funções curtas, chamadas poucas vezes por minuto, ligadas direto ao fluxo.

## O que foi testado

O código das funções e o fluxo rodaram em um emulador da AWS, com um PostgreSQL de verdade, incluindo recusa, prazo vencido e falta de estoque. O Terraform das partes novas passa em `validate` e planeja 59 recursos. Não houve conta real: Aurora, proxy e sala de espera na borda seguem a documentação.

```arvore
loja/
  sql/ # tabelas e índices
  api/ # catálogo e carrinho, em Node.js
  funcoes/ # reserva, cobrança e e-mail, em Python
  pedido.asl.json # o fluxo do pedido
  infra/ # Terraform das partes novas
```

A seguir, [o catálogo](/conceitos/loja-na-aws-catalogo-rapido-com-aurora-e-cache).

> [!atencao] Começar por aqui
>
> Uma loja que vende 30 pedidos por dia não precisa disto. Uma plataforma pronta de comércio sai mais barata que o primeiro mês de trabalho. Este desenho é para quando o negócio **já** vende e a plataforma virou o limite.
