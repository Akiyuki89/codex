> [!definicao]
>
> **gRPC** é síncrono: você pergunta e **espera**. **Evento** é assíncrono: você conta o que houve e **segue**.

> [!analogia] Ligar ou deixar recado
>
> Para saber se há mesa hoje, você **liga** e espera. Para avisar os amigos que casou, você **manda mensagem**, e cada um lê quando puder.

## Compare

| | gRPC | Evento |
| --- | --- | --- |
| Resposta | Na hora | Não há |
| O outro caiu | A sua chamada falha | A mensagem espera |
| Quem chama conhece o outro? | Sim | Não |
| Quantos recebem | Um | Quantos quiserem |
| Resultado | Consistente já | Daqui a pouco |

## Juntos, no mesmo fluxo

```fluxo
gRPC: há estoque para este item?
Grava o pedido
Publica pedido.criado
E-mail, nota fiscal e relatório reagem
```

A pergunta que **decide** é síncrona. As **consequências**, não.

## A corrente

```animacao
corrente-que-quebra
```

Cinco serviços em sequência, cada um disponível 99,9% do tempo:

```text
0,999 × 0,999 × 0,999 × 0,999 × 0,999 = 99,5%
```

De 43 minutos parados por mês, você passa a mais de **3 horas**.

> [!nao] Avisar cinco serviços com cinco chamadas gRPC
>
> O pedido demora a soma deles e falha se **um** cair. Publique um evento.

## Com CQRS

Consultas e comandos que precisam de resposta vão por gRPC. As mudanças saem como eventos e atualizam os modelos de leitura dos outros serviços.
