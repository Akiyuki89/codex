> [!definicao]
>
> Questão de custo não pede a opção mais barata. Pede a mais barata **que atende**. Por isso, leia as condições primeiro e elimine quem não serve. Só depois compare preços.

> [!analogia] A mala de mão
>
> Viajar só com mala de mão é mais barato. Serve para um fim de semana. Para um mês na neve, você paga excesso de bagagem no aeroporto, e sai mais caro que despachar. O preço da passagem sozinho não diz nada: falta **para onde** e **por quanto tempo**.

```animacao
mala-de-mao-do-custo-aws
```

## 1. O dia inteiro, o ano inteiro

Dez instâncias rodam 24 horas por dia, e a empresa tem certeza de que continuarão por três anos. Pode ser que mudem de tamanho e de família.

- **A.** Sob demanda
- **B.** Spot
- **C.** Compute Savings Plan
- **D.** Host dedicado

> [!resposta] Resposta: C
> O compromisso é de **gasto por hora**, e não de um tipo de máquina: dá para mudar de família, e até ir para Fargate ou Lambda. O Spot pode ser interrompido. O host dedicado atende licença ou regra de auditoria.

## 2. Testes de dia

O ambiente de testes é usado das 8h às 18h, de segunda a sexta. Ele fica ligado o tempo todo.

- **A.** Comprar instância reservada
- **B.** Desligar por agenda fora do horário
- **C.** Mudar de região
- **D.** Usar instâncias maiores por menos tempo

> [!resposta] Resposta: B
> São 50 horas de uso em 168: mais de dois terços do tempo à toa. Reservar paga também as horas paradas. Lembre que o **disco** continua cobrado com a máquina desligada.

## 3. Arquivos que ninguém sabe se usam

Um balde tem 80 TB de arquivos grandes. O padrão de acesso muda, e ninguém sabe prever. A leitura precisa ser imediata.

- **A.** S3 Glacier Deep Archive
- **B.** S3 Intelligent-Tiering
- **C.** S3 One Zone-IA
- **D.** EFS

> [!resposta] Resposta: B
> "Não sabe prever" é a marca dele: muda cada arquivo de faixa sozinho, com uma pequena taxa por objeto. A letra A não é imediata. A C guarda em uma zona só, e cobra por leitura. Com milhões de arquivos minúsculos, a taxa por objeto mudaria a conta.

## 4. A conversa entre zonas

Dois serviços trocam 50 TB por mês, e cada um está em uma zona. Na fatura, a linha de transferência entre zonas é a maior. Os serviços rodam em várias cópias nas duas zonas.

- **A.** Fazer cada cópia preferir o outro serviço na **própria** zona
- **B.** Pôr tudo em uma zona só
- **C.** Usar NAT Gateway
- **D.** Mudar para outra região

> [!resposta] Resposta: A
> Mantém as duas zonas e corta o tráfego cruzado. A B economiza, e perde a tolerância a falhas. A C acrescenta mais uma cobrança por GB.

Quanto custa essa conversa, cobrada na ida e na volta:

```text 50 TB entre zonas, nos dois sentidos da cobrança
Tráfego entre AZs (cada sentido)  100.000 GB  US$  1.000,00
-----------------------------------------------------------
Total do mês                                  US$  1.000,00
```

## 5. A função que dorme

Uma API interna recebe 3 mil chamadas por dia, no horário comercial. Ela roda em duas instâncias ligadas o dia todo, quase sem uso.

- **A.** Reservar as duas instâncias
- **B.** Mover para Lambda com API Gateway
- **C.** Trocar por uma instância maior
- **D.** Adicionar cache

> [!resposta] Resposta: B
> Cem mil chamadas por mês custam centavos na Lambda. Reservar dá desconto sobre o desperdício. Cache diminui um trabalho que já é quase nenhum.

## 6. Logs sem fim

O gasto com CloudWatch Logs dobrou em um ano. Os registros nunca são apagados, e quase todos são de depuração.

- **A.** Comprar um Savings Plan
- **B.** Definir prazo de guarda, e diminuir o nível de registro em produção
- **C.** Desligar os registros
- **D.** Criar mais grupos de log

> [!resposta] Resposta: B
> O maior peso costuma ser a **entrada**, cobrada por GB: registrar menos corta ali. O prazo corta a guarda. Desligar deixa o time cego no próximo problema. O Savings Plan não cobre logs.

## 7. De quem é esta conta?

A diretoria quer saber quanto cada um dos oito times gasta. Todos usam a mesma conta da AWS.

- **A.** Olhar a fatura total e dividir por oito
- **B.** Etiquetas de alocação de custo, com regra que exige a etiqueta ao criar
- **C.** Trusted Advisor
- **D.** Um alarme de faturamento

> [!resposta] Resposta: B
> A etiqueta precisa ser **ativada** para custos, e só vale dali em diante. A longo prazo, uma conta por time separa ainda melhor. A A premia quem gasta mais.

## O raciocínio, em uma tabela

| A frase diz | Puxe para |
|---|---|
| constante, por anos | Savings Plan |
| pode ser interrompido | Spot |
| poucas chamadas, sem padrão | Lambda |
| só em horário comercial | desligar por agenda |
| quase nunca lido, pode esperar | Glacier |
| não dá para prever o acesso | Intelligent-Tiering |
| conta do NAT alta | endpoints da VPC |

> [!atencao] O desconto que aumenta a conta
>
> Comprometer-se por três anos com uma máquina grande demais congela o erro. A ordem certa, na prova e no trabalho: **desligar** o que não usa, **diminuir** o que sobra, e só então **comprometer-se** com o que ficou.
