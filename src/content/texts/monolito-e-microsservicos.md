## O que é

> [!definicao]
>
> Na **arquitetura de microsserviços**, o sistema é dividido em **serviços pequenos e independentes**. Cada um cuida de uma parte do negócio, tem os próprios dados e pode ser publicado sem esperar pelos outros.

> [!analogia] A analogia da praça de alimentação
>
> Em um restaurante único, tudo sai da mesma cozinha. Se o fogão quebra, ninguém come.
>
> Na praça de alimentação, cada loja tem a própria cozinha, o próprio estoque e o próprio horário. A pizzaria pode trocar o cardápio ou fechar para reforma, e a hamburgueria continua vendendo. Em troca, alguém precisa cuidar dos corredores, da segurança e da limpeza que todas dividem.
>
> Cada loja é um **serviço**. Os corredores são a **rede**.

## Qual problema ele resolve

No **monólito**, o sistema inteiro é uma única aplicação: um processo, uma publicação e, quase sempre, um banco. Isso é simples e funciona bem por muito tempo. O problema aparece quando o sistema e as equipes crescem.

> [!nao] Tudo precisa sair junto
>
> A equipe de pagamentos corrige um erro, mas a publicação leva também o trabalho pela metade da equipe de catálogo. Se o catálogo recebe muito acesso, é preciso multiplicar a aplicação inteira.

> [!sim] Cada parte no próprio ritmo
>
> Pagamentos publica a correção sozinho. Catálogo ganha mais cópias sem mexer em pedidos. Uma falha em um serviço pode ficar contida nele.

## As peças

- **Serviço:** uma aplicação que cuida de uma capacidade do negócio, como catálogo, pedidos ou pagamentos.
- **Banco por serviço:** cada serviço é dono dos seus dados. Os outros pedem a ele, e nunca leem as tabelas direto.
- **API Gateway:** a porta de entrada. Recebe o cliente e encaminha cada chamada ao serviço certo.
- **Chamada direta:** um serviço pergunta e espera a resposta, por HTTP ou gRPC.
- **Evento:** um serviço avisa que algo aconteceu, e os interessados reagem depois.
- **Contrato:** o formato combinado das chamadas e dos eventos. É a única coisa que um serviço conhece do outro.

## Como funciona

```animacao
microsservicos
```

## A regra que sustenta tudo

**Cada serviço é dono dos próprios dados e do próprio deploy.** Se dois serviços gravam nas mesmas tabelas, ou só podem ser publicados juntos, eles ainda são um sistema só.

O tamanho do código não importa. O que define o limite é a capacidade do negócio, e não a quantidade de linhas ou de tabelas. É a mesma ideia de Bounded Context do [DDD](/conceitos/introducao-ao-ddd).

## O preço da divisão

- **A rede falha:** uma chamada que era uma função agora pode demorar, falhar ou ficar sem resposta.
- **Não há uma transação única:** cada serviço confirma só o que é seu. O conjunto se acerta aos poucos, por [eventos](/conceitos/arquitetura-orientada-a-eventos).
- **Repetir é inevitável:** quem não recebeu a resposta tenta de novo, e a operação precisa ser [idempotente](/conceitos/idempotencia).
- **A operação cresce:** são vários deploys, bancos, logs e alarmes para acompanhar.

Os [conceitos dos Microsserviços](/conceitos/conceitos-dos-microsservicos) mostram como tratar cada um desses pontos em código.

## Quando usar

> [!sim] Faz sentido quando
>
> - várias equipes se atrapalham para publicar o mesmo sistema;
> - as partes têm necessidades muito diferentes de escala, segurança ou disponibilidade;
> - os limites do negócio já estão claros e mudam pouco.

> [!nao] Pode não ser a melhor escolha quando
>
> - o produto é novo, e os limites ainda estão sendo descobertos;
> - a equipe é pequena e consegue publicar tudo junto sem dor;
> - ainda não há deploy automático nem monitoramento.

Para esses casos, há um meio-termo: o **monólito modular**. É uma aplicação só, mas com módulos que se falam apenas por contratos. Se um dia um módulo precisar virar serviço, a fronteira já existe.

---

> [!atencao] O erro mais comum: o monólito distribuído
>
> Separar o código em vários serviços, mas manter um banco compartilhado e publicar tudo junto. O sistema paga o custo da rede e continua sem independência. É o pior dos dois mundos.
