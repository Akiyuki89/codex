> [!definicao]
>
> **Separar** é tirar uma parte do servidor único e entregá-la a um serviço próprio. Cada separação compra algo (segurança, capacidade, sossego) e cobra algo (dinheiro, complexidade). Faça uma quando souber dizer **o que está comprando**.

> [!analogia] Sair da casa dos pais, um de cada vez
>
> Ninguém muda a família inteira no mesmo sábado. Primeiro sai quem **mais precisa** de quarto próprio. Os outros ficam, e a casa continua funcionando. Se der errado, a pessoa volta para o almoço de domingo. Depois, com calma, vai o próximo.

```animacao
um-de-cada-vez-aws
```

## O sinal e o passo

| O sinal | O que separar | Para onde |
|---|---|---|
| Perder o banco seria o fim da empresa | o banco | RDS |
| O disco enche de fotos | os arquivos | S3 + CloudFront |
| Publicar dá medo, ou a parada custa caro | o programa, em duas cópias | balanceador + ECS |
| Um relatório trava o site | o trabalho demorado | fila + trabalhador |
| A mesma consulta mil vezes por minuto | as leituras repetidas | Valkey |
| Duas equipes se atropelam no mesmo código | um pedaço do **código** | outro serviço |

A ordem da tabela é também a ordem mais comum. Repare que a última linha é a única sobre **pessoas**, e por isso vem no fim. Dividir o código em serviços antes disso costuma trazer os problemas de uma empresa grande a uma pequena.

## O banco primeiro

O banco é a única parte com memória. Com ele fora, a máquina vira descartável, e todas as outras separações ficam fáceis de desfazer.

### Do jeito curto, com parada

Para bancos de poucos GB, uma madrugada resolve:

**Parar, copiar, apontar**

```fluxo
Aviso no site | "voltamos às 2h20"
Parar o programa | ninguém grava mais nada
Copiar | pg_dump de um lado, pg_restore do outro
Conferir | contar as linhas das tabelas principais
Apontar | trocar o endereço do banco e ligar
```

Ensaiado entre dois bancos PostgreSQL, com 100 mil pedidos e 300 mil itens:

```text Conferir os dois lados
antigo
  pedidos  100000  5000050000
  itens  300000  297600000
novo
  pedidos  100000  5000050000
  itens  300000  297600000
```

Compare **contagem e soma**. Contagem igual com soma diferente quer dizer linha trocada.

### Do jeito longo, quase sem parar

Com centenas de GB, copiar leva horas. Aí a cópia acontece **com o site no ar**, e o banco novo acompanha as mudanças do antigo:

**Replicar e virar**

```fluxo
Criar a estrutura no RDS | tabelas sem dados
Ligar a replicação lógica | copia tudo e depois segue as mudanças
Esperar empatar | o atraso chega perto de zero
Parar as gravações | um minuto, no horário calmo
Acertar os contadores | a replicação não leva as sequências
Apontar para o novo | e manter o antigo intacto por uma semana
```

O quinto passo é o esquecido. Sem ele, o primeiro pedido novo tenta usar o número 1, que já existe. O [DMS](/conceitos/migrar-com-o-banco-no-ar-com-dms) faz esse trabalho com uma tela, e também entre bancos diferentes.

## Os arquivos

Copie a pasta para o S3, faça o programa **gravar nos dois lugares** por alguns dias, copie a diferença e passe a ler do S3. Só então pare de gravar no disco. Em cada etapa, dá para voltar.

## O programa em duas cópias

Com banco e arquivos fora, sobra conferir o que ainda prende o programa à máquina:

- Sessão de login na memória? Vai para o Valkey ou para o banco.
- Tarefa agendada no `cron`? Com duas máquinas, ela roda **duas vezes**. Passe para o EventBridge Scheduler.
- Arquivo temporário que outra página lê depois? S3.

Resolvidos os três, o [primeiro projeto](/conceitos/web-no-ecs-o-caso) recebe o mesmo contêiner sem mudar uma linha.

## Quando parar de separar

Se nenhuma linha da tabela de sinais descreve a sua semana, **pare**. Cada peça nova é mais uma que falha, custa e precisa de alguém acordado. Arquitetura boa não é a que tem mais caixas no desenho.

Acabam aqui os projetos de sites. O módulo seguinte trata de [tempo real, mídia e processamento](/conceitos/chat-na-aws-o-caso).

> [!atencao] Separar tudo no mesmo fim de semana
>
> Banco no RDS, arquivos no S3, programa no ECS e domínio novo, tudo no sábado. No domingo está lento. Qual das quatro mudanças foi? Ninguém sabe, e não dá para voltar só uma. Uma por semana, com uma medida antes e outra depois.
