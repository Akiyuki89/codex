> [!definicao]
>
> Em sistemas divididos em serviços, cada um costuma ter o **próprio banco**. Uma operação que passa por vários não cabe numa [transação](/conceitos/transacoes). A **saga** a divide em passos, cada um com uma **ação para desfazer**.

> [!analogia] Organizar a viagem
>
> Você reserva o voo, depois o hotel, depois o carro. Não há carro. Não existe um botão que **desfaça tudo**: você liga para o hotel e **cancela**, liga para a companhia e **cancela**. Cancelar não é voltar no tempo. Pode até ter multa.

```animacao
organizar-a-viagem
```

## Por que não dividir o mesmo banco?

> [!nao] Dois serviços, as mesmas tabelas
>
> O time de Estoque renomeia uma coluna, e Vendas cai. Ninguém pode mudar nada sem combinar com todos. São dois programas e **um** sistema, com as desvantagens de ambos.

Um meio-termo honesto: um servidor só, com um **schema e um usuário por serviço**, cada um sem permissão no do outro.

## A saga do pedido

| Passo | Ação | Para desfazer |
| --- | --- | --- |
| 1. Pedidos | Cria como “pendente” | Marca como “cancelado” |
| 2. Estoque | Reserva os itens | Libera a reserva |
| 3. Pagamento | Cobra o cartão | Estorna |
| 4. Pedidos | Marca como “confirmado” | |

O cartão foi recusado no passo 3? Rodam os “para desfazer” do 2 e do 1.

## Guardar em que ponto está

```sql
CREATE TABLE sagas (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  pedido_id INTEGER NOT NULL UNIQUE,
  etapa TEXT NOT NULL CHECK (etapa IN ('reservar', 'cobrar', 'concluida', 'desfazendo', 'cancelada')),
  tentativas INTEGER NOT NULL DEFAULT 0,
  atualizada_em TIMESTAMPTZ NOT NULL DEFAULT now()
);
INSERT INTO sagas (pedido_id, etapa) VALUES (6, 'reservar');

UPDATE sagas SET etapa = 'cobrar', atualizada_em = now() WHERE pedido_id = 6 AND etapa = 'reservar'
RETURNING pedido_id, etapa;
```

| pedido_id | etapa |
| --- | --- |
| 6 | cobrar |

O `AND etapa = 'reservar'` faz uma mensagem repetida não avançar duas vezes. E a consulta “sagas paradas há mais de 10 minutos” mostra as que precisam de socorro.

## Confirmação em duas fases

O PostgreSQL tem `PREPARE TRANSACTION`, em que vários bancos dizem “pronto” antes de todos confirmarem. Vem **desligado** (`max_prepared_transactions = 0`), e por bom motivo: se o coordenador cair no meio, os bancos ficam **travados** esperando. Use só com um coordenador de verdade, e nunca à mão.

## O que muda na cabeça

- Por alguns segundos, o pedido existe e o estoque ainda não sabe. A tela precisa dizer “processando”.
- Todo passo e todo desfazer pode ser **repetido**: precisam ser [idempotentes](/conceitos/idempotencia).
- Cada passo publica o próximo com [outbox](/conceitos/outbox-e-inbox-no-postgresql).

> [!sim] A pergunta honesta
>
> Você precisa mesmo de bancos separados? Num banco só, a tabela inteira acima vira `BEGIN` e `COMMIT`.

> [!atencao] Deixe o irreversível por último
>
> Enviar o e-mail, emitir a nota, despachar a caixa: não têm “desfazer”. Coloque-os **depois** do último passo que pode falhar.
