> [!definicao]
>
> O Bedrock cobra por **token**, um pedaço de palavra. "Quitanda" pode virar dois ou três. Paga-se pelo que você **manda** e pelo que o modelo **escreve**, com preços diferentes. Não há mensalidade nem máquina ligada: sem chamada, sem conta.

> [!analogia] O telegrama
>
> Telegrama se pagava por **palavra**, e a resposta pré-paga custava mais. Quem escrevia "chego amanhã" gastava pouco. Agora imagine um telegrama que, a cada nova mensagem, precisa **repetir todas as anteriores** para o outro entender. A décima sai uma fortuna, com a mesma frase curta no fim. É assim a conversa com o modelo.

```animacao
telegrama-que-repete-aws
```

## A conta de uma pergunta

Um milhão de tokens de entrada e um milhão de saída, no Claude Haiku 5.5, um dos modelos mais baratos da lista:

```text Mesmo volume, preços diferentes
Claude Haiku 5.5 no Bedrock, entrada  1.000.000 tokens  US$      0,10
Claude Haiku 5.5 no Bedrock, saída    1.000.000 tokens  US$      0,50
---------------------------------------------------------------------
Total do mês                                            US$      0,60
```

A saída custou cinco vezes a entrada. Por isso "responda em até duas frases" é também uma medida de economia. Nesse modelo há um degrau: pedido com **mais de 100 mil** tokens de entrada paga uma tabela mais alta.

## Por que a conversa encarece

Dez perguntas curtas. As instruções têm 800 tokens, cada pergunta 50 e cada resposta 200:

```py conversa.py
instrucoes, pergunta, resposta = 800, 50, 200
entrada = saida = 0
for n in range(1, 11):
    enviado = instrucoes + (n - 1) * (pergunta + resposta) + pergunta
    entrada += enviado; saida += resposta
    if n in (1, 5, 10): print(f"pergunta {n:>2}: envia {enviado:>5} tokens")
print(f"conversa toda: {entrada} de entrada, {saida} de saída")
```

O resultado:

```text saída
pergunta  1: envia   850 tokens
pergunta  5: envia  1850 tokens
pergunta 10: envia  3100 tokens
conversa toda: 19750 de entrada, 2000 de saída
```

O cliente digitou 500 tokens, e você pagou quase 20 mil. Com 300 conversas dessas por dia:

```text 9.000 conversas no mês
Claude Haiku 5.5 no Bedrock, entrada  177.750.000 tokens  US$     17,77
Claude Haiku 5.5 no Bedrock, saída     18.000.000 tokens  US$      9,00
-----------------------------------------------------------------------
Total do mês                                              US$     26,77
```

Continua pouco, porque o modelo é pequeno. Num modelo maior, a mesma conversa pode custar dezenas de vezes mais. **Refaça esta conta** com a tabela do modelo escolhido.

## Cinco jeitos de gastar menos

1. **Modelo menor** para a tarefa repetitiva. É o que mais muda a conta.
2. **Resumir ou cortar** o histórico depois de algumas voltas.
3. **[Cache](/conceitos/cache-de-prompt-lote-e-escolha-do-modelo-no-bedrock)** do pedaço que se repete, como as instruções.
4. **Lote**, para o que pode esperar, nos modelos que aceitam.
5. **Mandar menos**: três trechos bons no lugar de dez razoáveis.

## As camadas de atendimento

| Camada | Para quê |
|---|---|
| Flex | pode esperar; preço menor |
| Standard | o padrão |
| Priority | passa na frente; preço maior |
| Reserved | capacidade contratada por um ou três meses, para volume grande e constante |

Escolhe-se em cada chamada, e **nem todo modelo tem todas**. O Haiku 5.5, por exemplo, estava só na Standard em janeiro de 2027. A ficha do modelo diz.

## A cota, que não é a conta

Há um limite de tokens por minuto. E ele conta diferente da fatura: ao começar, o Bedrock **reserva** a entrada **mais o `maxTokens` inteiro**. No fim, acerta pelo que foi usado. Mil tokens de entrada, cem de saída:

```text O que fica reservado durante a chamada
maxTokens    200: reserva   1200   cabem  250 ao mesmo tempo em 300 mil/min
maxTokens   4000: reserva   5000   cabem   60 ao mesmo tempo em 300 mil/min
maxTokens  32000: reserva  33000   cabem    9 ao mesmo tempo em 300 mil/min
```

(Os 300 mil são um exemplo; a sua cota está no Service Quotas.) Teto alto "por garantia" derruba quantas chamadas cabem juntas, mesmo que ninguém gaste tudo. Em alguns modelos, cada token de saída ainda pesa por vários na cota. O resultado do excesso é o erro `ThrottlingException`.

## Ver quem gastou

- **Perfil de inferência próprio**: crie um por aplicação, com etiqueta, e chame o modelo por ele. A etiqueta aparece no Cost Explorer.
- **`usage`** vem em cada resposta. Grave num log com o nome da tela que chamou.
- **CloudWatch**: as métricas `InputTokenCount` e `OutputTokenCount` aceitam alarme.

Modelos de outras empresas aparecem na fatura pelo **Marketplace**, com o nome do fornecedor, e não na linha do Bedrock. Filtro errado no Cost Explorer faz parecer que a IA saiu de graça.

> [!atencao] O laço da madrugada
>
> Uma função falhou, tentou de novo, falhou, e cada tentativa mandava um documento de 80 mil tokens. Foram 12 mil tentativas até alguém acordar. O [orçamento da AWS](/conceitos/alertas-de-custo-com-aws-budgets) avisa com horas de atraso. Ponha limite de tentativas, um teto diário **no seu código** e alarme na métrica de tokens.
