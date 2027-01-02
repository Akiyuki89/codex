> [!definicao]
>
> Este é o projeto mais pedido: **front-end e back-end em contêineres**, com uma borda global na frente. Ele serve para lojas, portais e sistemas em que a página precisa chegar **pronta** ao navegador, para abrir rápido e aparecer no Google.

> [!analogia] A quitanda com balcão
>
> O cliente fala com o **porteiro da rua**, que já tem na mão o folheto do dia. Se a pergunta é mais complicada, ele a passa por uma **portinhola** para o balcão. O balconista monta a resposta e, quando precisa, pede ao **estoquista**. O cofre fica no fundo, e só o estoquista tem a chave. O cliente nunca passa do portão.

```animacao
quitanda-com-balcao-aws
```

## O caso

A quitanda vende cestas pela internet:

| Número | Valor |
|---|---|
| Visitas por dia | 40 mil |
| Pedidos por dia | 3 mil |
| Pico | sexta, 18h: 120 pedidos por segundo à API |
| Equipe | 4 pessoas que já usam Docker |
| Não pode | vender o que não há em estoque, cobrar duas vezes |
| Pode | ficar 10 minutos fora uma vez por ano |

## O desenho

**O caminho de uma visita**

```fluxo
Navegador | https://quitanda.example
CloudFront | entrega de perto o que pode ser copiado
Balanceador interno | sem endereço público
Serviço front | Next.js monta a página
Serviço api | regras e estoque
PostgreSQL e Valkey | dados e cópias rápidas
```

```arvore
vpc-10.20.0.0/ # a rede da loja, em São Paulo
├── publica/ # 3 zonas: só o NAT Gateway mora aqui
├── programas/ # 3 zonas: balanceador interno, front e api
│   ├── front/ # porta 3000, de 2 a 12 tarefas
│   └── api/ # porta 8080, de 2 a 12 tarefas
└── dados/ # 3 zonas, sem rota para fora
    ├── postgres/ # RDS com reserva em outra zona
    └── valkey/ # cache com reserva em outra zona
```

## As decisões

| Escolhi | E não | Porque |
|---|---|---|
| **ECS com Fargate** | EKS | 4 pessoas; ninguém para cuidar de cluster |
| **Contêiner para o front** | arquivos no S3 | a página é montada no servidor, com preço e estoque do momento |
| **Um balanceador** | um para cada serviço | separa por caminho (`/api/*`), e são US$ 24,82 a menos por mês |
| **Balanceador interno** com *VPC origin* | balanceador público | ninguém contorna o CloudFront, e não se paga IPv4 |
| **Mesmo domínio** para página e API | `api.quitanda.example` | sem [CORS](/conceitos/cors-com-s3-cloudfront-e-api-gateway), e o cookie vale para os dois |
| **PostgreSQL no RDS**, Multi-AZ | Aurora | cabe com folga, e custa menos neste tamanho |
| **ARM (Graviton)** | x86 | cerca de 20% mais barato, e Node roda igual |
| **Um NAT Gateway** | um por zona | risco aceito: veja a conta abaixo |

## A decisão que tem risco

Três NAT Gateways custam US$ 203,67 por mês ligados; um custa US$ 67,89. Com um só, se a zona `a` cair, as tarefas das outras zonas continuam atendendo, mas **perdem a saída para a internet**: o pagamento para. A quitanda aceitou o risco no primeiro ano, escreveu isso, e ligou um alarme. Quando a venda de uma hora passar de US$ 136, troca. É assim que se [registra uma decisão](/conceitos/registrar-a-decisao-adr-na-aws).

## As partes do projeto

1. [Rede, balanceadores e quem fala com quem](/conceitos/web-no-ecs-rede-e-balanceadores)
2. [O front-end](/conceitos/web-no-ecs-front-end-com-renderizacao-no-servidor)
3. [O back-end](/conceitos/web-no-ecs-back-end-no-ecs)
4. [O CloudFront](/conceitos/web-no-ecs-cloudfront-na-frente-de-tudo)
5. [Banco, cache e sessões](/conceitos/web-no-ecs-banco-cache-e-sessoes)
6. [Publicação](/conceitos/web-no-ecs-publicar-com-github-actions)
7. [Escala, alarmes e custo](/conceitos/web-no-ecs-escala-alarmes-e-custo-por-mes)
8. [O que quebra](/conceitos/web-no-ecs-o-que-quebra-e-como-sair)

O Terraform inteiro passou pela validação e pelo planejamento, contra um emulador:

```text terraform validate e terraform plan
Success! The configuration is valid.

Plan: 81 to add, 0 to change, 0 to destroy.
```

São 81 recursos. Nenhum foi criado clicando.

> [!atencao] Precisa mesmo de servidor no front?
>
> Se a página fica **atrás de login** e não precisa aparecer no Google, montar no servidor não traz vantagem. Arquivos no S3 custam centavos e não caem. Compare com o projeto [front no S3 e API em Lambda](/conceitos/spa-com-lambda-o-caso) antes de copiar este.
