> [!definicao]
>
> **Investigar** é fazer perguntas em uma ordem que **corta o problema ao meio** a cada resposta, até sobrar pouco. Não é abrir todos os painéis à procura de algo vermelho.

> [!analogia] O jogo de adivinhar quem é
>
> “É mulher?” “Usa óculos?” Cada pergunta boa derruba **metade** das cartas. Quem começa com “É a Maria?” pode até acertar, por sorte. Em geral, gasta a vez para derrubar uma carta só.

```animacao
adivinhe-quem-e
```

## 20h15. O aviso

> **PedidosFalhando**: mais de 5% dos pedidos dão erro. Runbook: …/pedidos-falhando

A Sol abre o computador e uma **anotação em branco**. Vai escrever hora e achado de cada passo. Isso evita repetir perguntas e vira metade do [post-mortem](/conceitos/post-mortem-sem-culpados).

## Pergunta 1: é verdade, e desde quando?

A porcentagem de pedidos que falham, em cada loja:

```text saída
            19h50   19h55   20h00   20h05   20h10   20h15
loja-1         0%      1%      1%      0%      7%     14%
loja-2         1%      0%      0%      0%      0%      1%
```

É verdade. Começou **perto das 20h05**. E já caiu metade das hipóteses: é **só a loja 1**. Não é o pagamento, nem a internet, nem o banco, que as duas usam.

## Pergunta 2: tudo ou uma parte?

Na loja 1, por rota:

```text saída
/cardapio      0.4%
/pedidos/:id   0.7%
/promocoes     0.0%
/pedidos       9.8%
```

Ler funciona. **Gravar** falha. O programa está no ar, a rede está boa.

E a demora dos pedidos acompanha:

```text saída
            19h50   19h55   20h00   20h05   20h10   20h15
loja-1       0.9s    1.0s    0.9s    1.0s    2.7s    2.7s
loja-2       1.0s    0.9s    1.0s    1.0s    1.0s    1.3s
```

Além de falhar, ficou quase três vezes mais lenta. Falha rápida costuma ser recusa. Falha **lenta** costuma ser **espera** por alguma coisa.

## Pare o sangramento

São 20h19. A Sol ainda não sabe a causa, e **já sabe o bastante para agir**: tira a loja 1 do balanceador, e os clientes passam para a loja 2.

Antes, uma conferência: a loja 2 aguenta?

```text saída
            19h50   19h55   20h00   20h05   20h10   20h15
loja-1        3.3     3.3     3.3     3.5     3.5     3.5
loja-2        2.0     2.2     2.1     2.2     2.2     2.3
```

Ela atende 2 por segundo e receberia perto de 6. O forno dela é menor, então os pedidos vão atrasar um pouco. Pizza atrasada é melhor do que pedido recusado. Decisão tomada e anotada.

Agora, sem clientes sofrendo, dá para pensar.

## Pergunta 3: o que mudou?

A suspeita de sempre é a versão:

```text saída
loja-1  versão 2.4.1
loja-2  versão 2.4.1
```

Iguais. Alguém no chat lembra: “hoje teve publicação!”. Teve:

```text saída
loja-1  no ar há 20 dias
loja-2  no ar há 65 minutos
```

Foi na loja **2**, às 19h10, e ela está ótima. **Pista falsa.** Sem comparar as duas, a equipe voltaria a versão, perderia meia hora e nada mudaria.

O movimento também não explica: subiu devagar nas duas.

## Pergunta 4: o que a loja 1 tem de diferente?

Só gravar falha, e devagar. O que a gravação usa e a leitura não usa? **Disco.**

```text saída
loja-1  9% livre
loja-2  52% livre
```

Está baixo, mas não cheio. E o ritmo?

```text saída
até 14:30   0.3 GB por hora
até 20:15   1.1 GB por hora
```

O disco passou a encher **bem mais rápido** hoje à tarde. Algo está escrevendo sem parar.

## Onde a métrica termina

Até aqui foram os números. Eles dizem: *loja 1, só gravação, com espera, disco sendo tomado desde a tarde*. **Ainda não é a prova.** A causa está um passo adiante, na máquina:

- `du` mostra qual pasta cresceu.
- O **log** da API diz qual erro a gravação devolve.
- Um **trace** de um pedido lento mostra em que etapa espera.

Cada ferramenta tem a sua vez. A métrica reduziu o mundo inteiro a uma pasta de uma máquina, em quinze minutos.

## O método

1. **Confirmar**: é real? desde quando?
2. **Delimitar**: quem sente? qual parte?
3. **Conter**: devolver o serviço
4. **Comparar**: doente com saudável, agora com ontem
5. **Supor e testar**: uma hipótese por vez
6. **Provar**: log, trace, máquina

O passo 3 vem assim que der, e não no fim.

## Enganos comuns

- **Abraçar a primeira ideia.** Escreva o que a **derrubaria**, e procure isso.
- **Mudar três coisas juntas.** Melhorou? Você não sabe por quê.
- **Tomar coincidência por causa.** Duas coisas às 20h não provam que uma causou a outra. Pergunte se isso também acontece em uma sexta **boa**.
- **Investigar em silêncio.** Um aviso curto a cada quinze minutos, mesmo sem novidade, evita dez pessoas perguntando.

> [!nao] “Nunca vi isso antes”
>
> Procure nos incidentes anteriores por **sintoma**, não por causa. Muitos voltam com outra roupa.

> [!atencao] Uma pessoa coordena
>
> Com mais de duas investigando, alguém para de mexer e só organiza: quem olha o quê, o que já foi descartado, quem avisa os clientes.
