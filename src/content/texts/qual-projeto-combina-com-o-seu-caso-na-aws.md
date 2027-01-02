> [!definicao]
>
> São **17 projetos** em três módulos, além das três arquiteturas clássicas. Esta página é o índice por problema.

> [!analogia] O mapa na entrada do mercado
>
> Na porta do mercado há uma placa: *peixe à esquerda, flor no fundo, café no segundo andar*. Ninguém anda por todos os corredores para achar canela. Quem sabe **o que vai cozinhar** acha rápido.

```animacao
mapa-do-mercado-aws
```

## Site e sistema com login

| Projeto | Use quando | Ligado o tempo todo? |
|---|---|---|
| [Front e back no ECS](/conceitos/web-no-ecs-o-caso) | página montada no servidor, equipe que já usa contêiner | sim |
| [Front no S3, API em Lambda](/conceitos/spa-com-lambda-o-caso) | painel ou aplicativo atrás de login, movimento irregular | não |
| [Loja virtual](/conceitos/loja-na-aws-o-caso) | estoque, pagamento e dia de pico | em parte |
| [WordPress e PHP](/conceitos/wordpress-na-aws-o-caso) | sistema que grava arquivos no disco | sim |
| [Um servidor só](/conceitos/crescer-na-aws-um-servidor-so-bem-feito) | começo, pouco dinheiro | sim, e barato |

## Tempo real e trabalho pesado

| Projeto | Use quando |
|---|---|
| [Chat e notificações](/conceitos/chat-na-aws-o-caso) | a tela muda sem a pessoa recarregar |
| [Vídeo sob demanda](/conceitos/video-na-aws-o-caso) | cursos, aulas, catálogo de vídeos |
| [Fila de trabalhos pesados](/conceitos/workers-na-aws-o-caso) | PDF, planilha, imagem, qualquer coisa que demora |
| [Agenda e lembretes](/conceitos/agenda-na-aws-o-caso) | algo precisa acontecer em um horário de cada pessoa |
| [Encurtador de links](/conceitos/encurtador-na-aws-o-caso) | leitura enorme de dados minúsculos |

## Empresa, dados e IA

| Projeto | Use quando |
|---|---|
| [Microsserviços no EKS](/conceitos/servicos-no-eks-o-caso) | vários times, e alguém para cuidar do cluster |
| [SaaS](/conceitos/saas-na-aws-o-caso) | um sistema, muitas empresas clientes |
| [Data lake](/conceitos/vendas-na-aws-o-caso) | relatórios que derrubam o banco |
| [Assistente com documentos](/conceitos/assistente-na-aws-o-caso) | perguntas sobre textos da empresa |
| [Aplicativo de celular](/conceitos/app-na-aws-o-caso) | iOS e Android, com internet ruim |
| [Duas regiões](/conceitos/duas-regioes-na-aws-o-caso) | parar por uma hora é inaceitável |
| [Sistemas antigos](/conceitos/integracao-na-aws-receber-arquivos-de-parceiros) | arquivo por SFTP, servidor no escritório |

## Três perguntas

```ramos
O movimento é como?
Irregular, com horas de zero -> Lambda e DynamoDB: sem uso, sem custo
Constante durante o dia -> Contêiner no ECS, sempre ligado
Não faço ideia, acabei de começar -> O mais barato, e meça por um mês
```

Depois: **o que não pode acontecer?** Perder um pedido pago pede fila e idempotência. Mostrar dado de outro cliente pede isolamento desde o primeiro dia. Ficar fora do ar por dez minutos, para muita gente, é chato, e não é grave.

Por último: **quem vai cuidar?** Uma pessoa que também programa não deve manter um cluster de Kubernetes.

## Combinar

Projeto real é mistura. A loja usa o front do ECS, a fila dos workers e os avisos da agenda. Por isso cada texto é dividido por parte: pegue a que falta.

> [!atencao] Microsserviço para três pessoas
>
> A arquitetura mais bonita do módulo é a do EKS, e é a errada para quase todo mundo que está começando. Ela resolve o problema de **muitos times**. Com um time só, você fica com os custos e sem o benefício.
