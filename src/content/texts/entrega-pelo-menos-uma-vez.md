> [!definicao]
>
> **At-least-once** (pelo menos uma vez) é a garantia das filas: o job não se perde, mas **pode ser executado mais de uma vez**.

> [!analogia] O cozinheiro que desmaiou
>
> Ele terminou o prato, entregou na mesa e desmaiou antes de espetar a comanda.
>
> O próximo cozinheiro vê a comanda no balcão e faz **outro** prato. Ele não tem como saber.

## Como a repetição acontece

```animacao
job-que-roda-duas-vezes
```

O problema está no intervalo entre **fazer** e **avisar que fez**. São dois sistemas, e o processo pode cair no meio.

## Como conviver

Um job é **idempotente** quando rodar duas vezes deixa o mundo igual a rodar uma.

| Efeito | Como proteger |
| --- | --- |
| Gravar no banco | Chave única e `ON CONFLICT DO NOTHING` |
| Cobrar no provedor | Chave de idempotência aceita pela API dele |
| Enviar e-mail | Registrar o envio, e aceitar uma pequena chance de repetir |
| Gerar um arquivo | Gravar sempre com o mesmo nome |

> [!nao] "A fila nunca me entregou duplicado"
>
> Ainda. Um deploy no momento errado basta. Escreva o worker como se a repetição fosse certa.

O conceito completo está em [Idempotência](/conceitos/idempotencia), e a prática, em [Jobs sem duplicidade](/conceitos/jobs-sem-duplicidade).
