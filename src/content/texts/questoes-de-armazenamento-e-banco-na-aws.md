> [!definicao]
>
> "Onde guardar?" é a pergunta mais comum da arquitetura. A resposta vem de **como** o dado será lido: por um ou por vários, inteiro ou em pedaços, hoje ou daqui a sete anos. São sete casos para treinar esse olhar.

> [!analogia] Gaveta, estante e depósito
>
> A tesoura do dia a dia fica na **gaveta** da sua mesa. O manual que a sala toda usa fica na **estante**. As notas fiscais de 2021 ficam no **depósito**, do outro lado da cidade. Guardar a tesoura no depósito economiza gaveta, e custa uma viagem por corte.

```animacao
gaveta-estante-e-deposito-aws
```

## 1. A mesma pasta em seis servidores

Seis instâncias Linux, em duas zonas, precisam ler e gravar os mesmos arquivos ao mesmo tempo, como uma pasta comum. A aplicação não pode ser alterada.

- **A.** Um volume do EBS ligado às seis
- **B.** EFS
- **C.** S3
- **D.** Disco local de cada instância, com cópia de hora em hora

> [!resposta] Resposta: B
> O EFS é uma pasta de rede, em várias zonas. O EBS mora em uma zona só, e o compartilhamento dele é limitado e exige um programa preparado. O S3 pediria mudança no código, e o enunciado proíbe. A D perde até uma hora de dados.

## 2. Sete anos de notas

Notas fiscais são lidas com frequência no primeiro mês. Depois, quase nunca, e a empresa aceita esperar **12 horas** para recuperar uma. A lei pede sete anos. Qual é a forma mais barata?

- **A.** S3 Standard por sete anos
- **B.** S3 Standard, e após 30 dias mudar para Glacier Deep Archive, apagando em sete anos
- **C.** EBS do tipo mais barato
- **D.** S3 Standard, e após 30 dias mudar para Glacier Instant Retrieval

> [!resposta] Resposta: B
> Doze horas de espera cabem na recuperação padrão do Deep Archive, a classe mais barata. A D entrega na hora, e cobra por isso. A A paga o preço cheio. A C guarda em disco, que não tem regra de ciclo de vida e custa mais.

## 3. Relatório que trava o site

O banco no RDS atende o site. Todo dia às 10h, um relatório pesado deixa o site lento. Os dados do relatório podem ter alguns segundos de atraso.

- **A.** Ligar o Multi-AZ
- **B.** Criar uma réplica de leitura e apontar o relatório para ela
- **C.** Aumentar o disco
- **D.** Mudar o banco para o DynamoDB

> [!resposta] Resposta: B
> "Pode ter atraso" e "leitura pesada" são as marcas da réplica. No Multi-AZ clássico, a segunda cópia não atende leituras. A letra C não ajuda com processador. A D reescreve o sistema por causa de um relatório.

## 4. Continuar no ar

O mesmo banco precisa voltar sozinho, sem perder dados, se a zona cair.

- **A.** Réplica de leitura na mesma zona
- **B.** Snapshot de hora em hora
- **C.** Multi-AZ
- **D.** Uma instância maior

> [!resposta] Resposta: C
> A cópia do Multi-AZ é síncrona, e a troca é automática. A réplica é assíncrona, e pode perder os últimos segundos. O snapshot perde até uma hora, e exige restaurar.

## 5. Chave que escolhe mal

Uma tabela do DynamoDB guarda leituras de sensores. A chave de partição é a **data**, e a de ordenação, a hora. Nas horas cheias aparecem recusas, com capacidade sobrando na tabela.

- **A.** Aumentar a capacidade
- **B.** Trocar a chave de partição para o número do sensor
- **C.** Criar uma réplica em outra região
- **D.** Ligar a leitura consistente

> [!resposta] Resposta: B
> Com a data, todos gravam na mesma partição. O número do sensor espalha. A letra A não ajuda: o limite é **por partição**. A C multiplica o problema. A D gasta mais leitura. Mudar a chave exige uma tabela nova, e por isso ela se escolhe no começo.

## 6. Placar do jogo

Um jogo precisa do placar dos cem melhores, atualizado a cada ponto, com resposta em milésimos. O dado pode ser refeito a partir do banco.

- **A.** Consulta com `ORDER BY` no RDS a cada acesso
- **B.** ElastiCache com Valkey, usando um conjunto ordenado
- **C.** S3 com um arquivo JSON
- **D.** Athena

> [!resposta] Resposta: B
> O conjunto ordenado mantém a fila pronta a cada mudança. "Pode ser refeito" libera o uso de memória. A A ordena tudo a cada pessoa. A C e a D demoram para refletir cada ponto.

## 7. Apagaram sem querer

Alguém apagou uma pasta inteira do S3. Como garantir que da próxima vez dê para voltar, com a menor mudança?

- **A.** Ligar o versionamento
- **B.** Copiar tudo para um EBS toda noite
- **C.** Tornar o balde somente leitura
- **D.** Usar mais zonas

> [!resposta] Resposta: A
> Com versões, apagar só põe uma marca por cima. Some uma regra que remove versões antigas, ou a conta cresce. A C impede o uso. A D protege de falha da AWS, e não de pessoas.

## Como foi?

```ramos
O que mais te confundiu?
Réplica e Multi-AZ -> escreva "ler mais" e "sobreviver" no caderno, uma ao lado da outra
As classes do S3 -> monte uma tabela com tempo de espera e tempo mínimo
A chave do DynamoDB -> desenhe as partições no papel, com o dado de uma hora cheia
Nada -> refaça explicando em voz alta
```

> [!atencao] O serviço novo que parece perfeito
>
> Opções com nomes recentes chamam a atenção. A prova cobra o que o guia oficial lista, e a resposta costuma ser um serviço conhecido, usado do jeito certo. Na dúvida entre um nome raro e um comum, releia a condição antes de se encantar.
