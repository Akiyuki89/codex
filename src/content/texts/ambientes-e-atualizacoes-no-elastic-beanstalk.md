> [!definicao]
>
> Atualizar um [ambiente do Beanstalk](/conceitos/publicar-uma-aplicacao-no-elastic-beanstalk) é trocar a versão que as máquinas rodam. A **política de publicação** diz **em que ordem**: todas juntas, em grupos, ou em máquinas novas ao lado das antigas. Ela define se o cliente percebe, e quanto tempo leva para desfazer.

> [!analogia] Trocar as toalhas do salão
>
> O restaurante está cheio, e as toalhas precisam ser trocadas. Dá para pedir que **todos se levantem**. Dá para trocar **duas mesas por vez**, com menos lugares por uns minutos. Dá para montar **outro salão** ao lado, conferir, e só então convidar as pessoas a passar.

```animacao
toalhas-do-salao-aws
```

## As cinco políticas

Com quatro máquinas no ar:

| Política | Durante a troca | Se a versão for ruim | Demora |
| --- | --- | --- | --- |
| **All at once** | Fora do ar por instantes | Fora do ar até publicar de novo | Pouca |
| **Rolling** | 2 de 4 atendendo | Parte das máquinas já está com ela | Média |
| **Rolling with additional batch** | 4 atendendo, duas versões juntas | Igual, sem perder capacidade | Média |
| **Immutable** | 4 antigas, e chegam 4 novas | Apaga as novas, e as antigas nem notaram | Maior |
| **Traffic splitting** | Igual, com parte dos clientes nas novas | O tráfego volta às antigas | A maior |

Nas duas do meio, **duas versões atendem ao mesmo tempo**. Uma mudança no banco que a versão antiga não entende quebra metade dos pedidos. Mude o banco primeiro, de um jeito que as duas aceitem.

```ramos
Qual usar?
Ambiente de teste -> All at once
Produção comum -> Immutable
Produção, com medo de erro que só aparece com gente -> Traffic splitting
Muitas máquinas, e dobrar custa caro -> Rolling with additional batch
```

## Escrever a escolha no projeto

Configuração feita no console se perde na cabeça de quem clicou. Arquivos em `.ebextensions/` vão no zip com o código:

```yaml .ebextensions/publicacao.config
option_settings:
  aws:elasticbeanstalk:command:
    DeploymentPolicy: TrafficSplitting
  aws:elasticbeanstalk:trafficsplitting:
    NewVersionPercent: 10
    EvaluationTime: 10
  aws:elasticbeanstalk:environment:process:default:
    HealthCheckPath: /saude
  aws:elasticbeanstalk:application:environment:
    NODE_ENV: production
```

Dez por cento dos clientes vão para a versão nova por dez minutos. Se a saúde cair, o Beanstalk desfaz sozinho.

O arquivo precisa terminar em `.config` e é YAML: espaço no lugar errado muda o sentido. Este foi lido por um programa antes de ir ao texto:

```text As chaves que o arquivo define
aws:elasticbeanstalk:command -> DeploymentPolicy
aws:elasticbeanstalk:trafficsplitting -> NewVersionPercent, EvaluationTime
aws:elasticbeanstalk:environment:process:default -> HealthCheckPath
aws:elasticbeanstalk:application:environment -> NODE_ENV
```

Há uma ordem de quem vence: o que foi definido direto no ambiente, pela API ou pelo console, **ganha** do arquivo. É o motivo mais comum do "mudei o `.config` e nada aconteceu".

## Dois ambientes: o blue/green

**A troca de endereço**

```fluxo
Clonar | eb clone cria um ambiente igual ao de produção
Publicar | a versão nova entra só no clone
Conferir | no endereço dele, com calma
Trocar | swap troca os nomes dos dois ambientes
Esperar | o DNS antigo ainda vale por alguns minutos
Apagar | o ambiente velho, quando o tráfego dele zerar
```

```bash
aws elasticbeanstalk swap-environment-cnames \
  --source-environment-name quitanda-azul \
  --destination-environment-name quitanda-verde
```

Esses comandos são para a sua conta. Voltar atrás é rodar o mesmo comando de novo. O detalhe é que a troca acontece no **DNS**: quem guardou o endereço antigo continua indo para lá. Apagar o ambiente velho cedo demais derruba essas pessoas.

E é aqui que o banco criado **dentro** do ambiente atrapalha: o clone teria outro, vazio. O banco tem de viver fora dos dois.

## Plataforma também envelhece

O Linux e a linguagem do ambiente recebem versões novas. Ligue as **atualizações gerenciadas**: uma janela por semana, em que o Beanstalk aplica as correções com o método immutable.

Trocar de **ramo** é outra coisa, como passar do Node.js 22 para o 24. Isso não é automático: crie um ambiente novo no ramo novo e faça o swap.

## Trabalho demorado: o ambiente worker

Gerar a nota fiscal de um pedido não pode prender o cliente na tela. Há um segundo tipo de ambiente para isso:

**O pedido que continua depois da resposta**

```fluxo
Site | grava o pedido e põe uma mensagem na fila SQS
Fila | guarda até alguém pegar
Ambiente worker | um agente na máquina lê a fila
Seu programa | recebe a mensagem como um POST comum
Resposta 200 | a mensagem sai da fila
Outra resposta | ela volta, e depois de várias vezes vai para a fila de falhas
```

O mesmo programa em Node.js serve nos dois. Um arquivo `cron.yaml` acrescenta tarefas com hora marcada.

## Quando a publicação trava

| Mensagem | O que houve |
| --- | --- |
| `Environment must be Ready` | Outra mudança está em andamento. Espere, ou cancele com `eb abort` |
| `Engine execution has encountered an error` | Um comando de instalação falhou. Veja `eb-engine.log` |
| `Incorrect application version … deployed` | Algumas máquinas ficaram com a versão antiga. Publique de novo |

> [!nao] Dois a dois é pior do que parece
>
> Rolling tira capacidade na hora em que as outras recebem a carga das que saíram. Com duas máquinas e lote de uma, a que fica atende **o dobro**. Publique fora do horário de pico ou use o lote adicional.

> [!atencao] Ensaie a volta
>
> Em um dia calmo, publique a versão anterior de propósito e marque o tempo. Descobrir que a volta leva doze minutos é melhor antes da sexta-feira.
