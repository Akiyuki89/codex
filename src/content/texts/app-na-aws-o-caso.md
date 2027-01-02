> [!definicao]
>
> Um aplicativo de celular vive em um lugar hostil: elevador, garagem, bateria no fim, versão de dois anos atrás. O **back-end** dele, a parte que mora no servidor, precisa contar com tudo isso. Este projeto monta um para os entregadores da quitanda.

> [!analogia] O caderninho do garçom
>
> O garçom não grita cada pedido para a cozinha. Ele **anota** e segue atendendo. Quando passa pela porta, entrega as folhas. Se a cozinha está fechada, a folha espera no bolso. Cada folha tem um número, e a cozinha não faz o mesmo prato duas vezes se receber a folha repetida.

```animacao
caderninho-do-garcom-aws
```

## O caso

- 40 entregadores, 800 entregas por dia;
- na garagem do prédio não há sinal, e é lá que eles marcam "entregue";
- cada entrega pede uma foto, de uns 3 MB;
- a mesma pessoa usa o celular e o tablet da moto;
- a loja de aplicativos leva dias para aprovar uma correção.

## O desenho

```arvore
aplicativo/
├── fila/ # o que foi feito sem internet, guardado no aparelho
└── envio-de-foto/ # formulário assinado, direto ao S3
aws/
├── cognito/ # login, com a tela pronta
├── api-gateway/ # confere o token e limita as chamadas
├── lambda-sincronizar/ # recebe a fila e devolve o que mudou
├── dynamodb/ # cada pessoa é uma gaveta, com um contador
├── s3-fotos/ # entrada, conferência e guarda
└── sns/ # o aviso que acende a tela
```

## As decisões

| Pergunta | Escolha | Por quê |
|---|---|---|
| Uma rota por ação, ou uma de sincronizar? | uma de **sincronizar** | o aparelho junta dez mudanças e manda em uma chamada |
| Quem vence se dois aparelhos mudam o mesmo item? | quem chegou primeiro; o outro é avisado | entrega cancelada não pode virar entregue em silêncio |
| Foto pela API? | não | 3 MB passando pela função custam tempo, e o limite de tamanho está perto |
| Tempo real, com conexão aberta? | não | um aviso e uma busca resolvem, e a bateria agradece |
| AppSync com sincronização pronta? | bom para GraphQL | aqui, a regra de conflito é nossa, e cabe em uma tela |

## Duas coisas que só existem no celular

**O aplicativo velho não morre.** Alguém nunca atualiza. A API precisa aceitar a versão de dois anos atrás, ou dizer a ela, com educação, que se atualize. Por isso toda chamada leva a versão do aplicativo, e uma resposta especial, a **426**, mostra a tela de "atualize para continuar". Coloque essa tela na **primeira** versão. Na décima, já é tarde.

**O celular está na mão de outra pessoa.** Tudo o que está dentro do aplicativo pode ser lido: endereços, chaves, regras. Segredo nenhum vai embutido. E regra importante, como "só o dono da entrega pode fechá-la", é conferida no servidor.

## O caminho de uma entrega

**Da garagem ao painel**

```fluxo
Toca em "entregue" | a tela muda na hora; a mudança entra na fila do aparelho
Sai da garagem | o aplicativo percebe a rede e manda a fila
API | confere o token, e a versão que o aparelho tinha visto
DynamoDB | grava a entrega e o contador juntos
Resposta | o que foi aceito, o que deu conflito e o que há de novo
```

## A conta

```text um mês, 40 entregadores
API Gateway HTTP                          400.000 chamadas  US$      0,64
Lambda, chamadas                          400.000 chamadas  US$      0,08
Lambda, tempo (ARM)                            20.000 GB-s  US$      0,27
DynamoDB, escritas                        200.000 escritas  US$      0,19
DynamoDB, leituras                      1.200.000 leituras  US$      0,23
fotos, guardadas por 4 meses                        300 GB  US$     12,15
S3, envios e listagens                       50.000 envios  US$      0,35
SNS, push no celular, além do incluído       60.000 avisos  US$      0,03
CloudWatch Logs, receber                              2 GB  US$      1,80
-------------------------------------------------------------------------
Total do mês                                                US$     15,73
```

Sem servidor ligado, o sistema custa o que é usado. As fotos são a maior parte, e uma regra de ciclo de vida apaga as antigas. Preços de janeiro de 2027.

## O que foi testado

A fila e a sincronização rodaram com dois aparelhos simulados e o DynamoDB em um emulador. Os avisos também, sem entrega a um celular de verdade. O Terraform planeja os recursos.

A seguir, [login, fotos e o modo sem internet](/conceitos/app-na-aws-login-fotos-e-modo-sem-internet).

> [!atencao] Teste no elevador
>
> O simulador roda com a internet do escritório. Pegue um aparelho antigo, ligue o modo avião no meio de um envio, desligue, feche o aplicativo à força e abra de novo. Metade dos defeitos de um aplicativo mora nesse minuto.
