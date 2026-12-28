> [!definicao]
>
> Uma **rede de serviços** são programas separados que trabalham juntos. Aqui eles conversam pelo **RabbitMQ**, um correio de mensagens entre programas. Quem envia não precisa saber se quem recebe está ligado agora.

> [!analogia] A central de táxi
>
> Você liga para a central, e não para um motorista. Ela chama o carro mais perto. Se ele não responde, **chama o próximo**. Você não sabe quantos foram chamados: sabe que um carro vem.

```animacao
central-de-taxi-rabbitmq
```

## Os cinco perigos

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Loja muda | A cozinha caiu, e o pedido espera para sempre | Um prazo por etapa, que passa a vez |
| Mensagem perdida | O programa grava e cai antes de enviar | Caixa de saída, com recibo do RabbitMQ |
| Mensagem repetida | O cliente é cobrado duas vezes | Cada serviço risca o que já leu |
| Dinheiro sem pizza | Pagou, e o forno quebrou | Saga: cada passo sabe se desfazer |
| Servidor que cai | O correio some com as cartas dentro | Três cópias de cada fila |

## Quem faz o quê

| Serviço | O que sabe | O que não sabe |
| --- | --- | --- |
| Central | Em que etapa está cada pedido | Quantos fornos há |
| Loja | Quantas vagas ocupou | Se o cliente pagou |
| Caixa | O que cobrou e estornou | O que é uma pizza |

## O caminho de um pedido

**Do telefone ao forno**

```fluxo
Ana pede uma pizza no bairro Centro
A central pergunta à loja do centro: tem vaga?
Lotada. A central pergunta à loja da praia
A praia guarda a vaga
O caixa cobra
A praia assa
O pedido fica pronto
```

Se o caixa recusar, a vaga é devolvida. Se a loja sumir depois da cobrança, o dinheiro volta. Em qualquer ponto, o pedido termina: **pronto ou cancelado**, nunca esquecido.

## As pastas

```arvore
pizzarias/
├── package.json
├── Dockerfile
├── compose.yaml  # três RabbitMQ e os serviços
├── rabbitmq.conf
├── src/
│   ├── dominio/
│   │   ├── mensagens.ts  # fatos e ordens
│   │   ├── saga.ts  # os passos do pedido
│   │   └── cozinha.ts  # as vagas da loja
│   ├── aplicacao/
│   ├── infra/  # RabbitMQ, SQLite, HTTP
│   ├── montar.ts
│   ├── central.ts
│   ├── caixa.ts
│   ├── loja.ts
│   └── ressuscitar.ts
├── testes/
└── carga/
```

```json package.json
{
  "name": "pizzarias",
  "private": true,
  "type": "module",
  "engines": { "node": ">=24" },
  "scripts": {
    "central": "node src/central.ts",
    "caixa": "node src/caixa.ts",
    "loja": "node src/loja.ts",
    "ressuscitar": "node src/ressuscitar.ts",
    "test": "node --test --test-concurrency=1 'testes/*.test.ts'",
    "carga": "node carga/carga.ts"
  },
  "dependencies": { "amqplib": "^2.4.5" }
}
```

```json tsconfig.json
{
  "compilerOptions": {
    "target": "esnext",
    "module": "nodenext",
    "strict": true,
    "noEmit": true,
    "erasableSyntaxOnly": true,
    "allowImportingTsExtensions": true,
    "verbatimModuleSyntax": true,
    "types": ["node"]
  },
  "include": ["src", "testes", "carga"]
}
```

A única dependência é o `amqplib`, o cliente do RabbitMQ. Cada serviço guarda os dados no SQLite que já vem com o Node.js.

```bash
npm install
docker run -d --name pizza-coelho -p 127.0.0.1:5672:5672 rabbitmq:4-management-alpine
```

O projeto pede **RabbitMQ 4.3** ou mais novo, porque usa a espera entre tentativas que nasceu nessa versão.

## Aonde queremos chegar

| Situação | Versão ingênua | Este projeto |
| --- | --- | --- |
| O programa cai com mil mensagens na mão | 900 somem | Nenhuma some |
| Enviar com recibo | cerca de 800 por segundo | cerca de 24 mil por segundo |
| Um cozinheiro lento e um rápido, 300 tarefas | 15 s | menos de 2 s |
| Um dos três servidores cai | O correio para | 10 pedidos nos mesmos 8 s |

> [!nao] Isto não é por onde começar
>
> Uma pizzaria com um sistema só resolve tudo numa transação do banco, em vinte linhas. Separar em serviços traz cada um dos cinco perigos. Vale a pena quando equipes, lojas ou empresas diferentes **precisam** ser independentes.

> [!atencao] O que não cabe aqui
>
> Não há entregador, cardápio nem tela. O banco que cobra é de mentira. O foco está no que é difícil: vários programas concordando sobre um pedido, com qualquer um podendo cair.
