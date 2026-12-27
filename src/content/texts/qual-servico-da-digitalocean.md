> [!definicao]
>
> A mesma aplicação roda em quatro lugares na DigitalOcean: [App Platform](/conceitos/app-platform), [Droplet](/conceitos/droplets), [DOKS](/conceitos/doks) e [Functions](/conceitos/digitalocean-functions). A diferença está em **quanto trabalho fica com você** e em **quanta liberdade** você ganha em troca.

> [!analogia] Mandar uma encomenda
>
> Você pode entregar no **correio** e ir embora. Pode **alugar uma van** e dirigir. Pode montar uma **transportadora**, com frota e central. As três entregam a caixa. Ninguém monta transportadora para mandar um presente de aniversário.

```animacao
escolher-o-transporte-digitalocean
```

## Onde roda o código

| | App Platform | Droplet | DOKS | Functions |
| --- | --- | --- | --- | --- |
| Você entrega | O código | Tudo | Contêineres e manifestos | Uma função |
| Atualizar o sistema | DigitalOcean | **Você** | Você aciona | DigitalOcean |
| Escala | Por botão ou regra | [Pool](/conceitos/autoscale-pools), com trabalho | Fina, por serviço | Sozinha |
| Disco que fica | Não | Sim | Sim | Não |
| Começa em (27/12/2026) | US$ 5 | US$ 4 | US$ 12 por nó | Grátis até a franquia |
| Combina com | Site, API, worker | Programa que exige o servidor | Muitos serviços | Tarefa curta e rara |

## O roteiro

```ramos
O que você vai pôr no ar?
  Só arquivos: HTML, CSS, JavaScript
    Site estático no App Platform
  Uma API, um site com servidor, um worker
    Cabe em contêiner e não grava no disco local
      App Platform
    Precisa de disco, porta incomum ou programa do sistema
      Droplet
  Uma tarefa curta, algumas vezes por dia
    Functions
  Dez serviços ou mais, com um time de plataforma
    DOKS
  Rodar código de desconhecidos com segurança
    MicroVMs
```

## Onde moram os dados

| Dado | Lugar |
| --- | --- |
| Clientes, pedidos, estoque | [PostgreSQL](/conceitos/postgresql-na-digitalocean) ou [MySQL](/conceitos/mysql-na-digitalocean) gerenciado |
| Fotos, PDFs, cópias | [Spaces](/conceitos/spaces) |
| Sessão, contagem rápida, cache | [Valkey](/conceitos/valkey-na-digitalocean) |
| Busca de texto e registros | [OpenSearch](/conceitos/opensearch-na-digitalocean) |
| Fluxo de eventos entre sistemas | [Kafka](/conceitos/kafka-na-digitalocean) |
| Pasta usada por várias máquinas | [Network File Storage](/conceitos/network-file-storage) |

Se não sabe, use PostgreSQL. Ele dá conta de quase tudo no começo.

## A conta das horas

Um banco em um Droplet de US$ 12 parece melhor que um gerenciado de US$ 15 ou US$ 30. Some o que não está na etiqueta: configurar a cópia, testar a volta, atualizar a versão, vigiar o disco. Duas horas por mês já custam mais do que a diferença.

O contrário também vale. Quem já tem dez sistemas pequenos, estáveis, e sabe cuidar de Linux, pode juntar todos em um Droplet e pagar muito menos.

> [!sim] Deixe a porta aberta
>
> Empacote em [contêiner](/conceitos/docker-compose), leia a configuração de [variáveis](/conceitos/variaveis-de-ambiente) e guarde arquivos no Spaces. Assim, sair do App Platform para o DOKS, ou o contrário, é trabalho de dias.

> [!nao] Kubernetes para o currículo
>
> Um cluster para uma API e um site cria uma lista de cuidados que o produto não pediu. Se ninguém do time quer cuidar dele, não crie.

> [!atencao] Decida pela operação
>
> A primeira publicação acontece uma vez. Atualizar, vigiar e consertar acontece por anos. Compare os serviços pensando no segundo mês.
