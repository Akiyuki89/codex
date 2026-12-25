> [!definicao]
>
> A **topologia** é o conjunto de exchanges, filas e bindings. Ela não se edita: **cria-se a nova ao lado** e muda-se o tráfego.

> [!analogia] Trocar o encanamento com a água ligada
>
> Você instala o cano novo **em paralelo**, abre o registro dele, confere se não vaza e só então fecha o antigo.

## Trocar uma fila

```animacao
cano-novo-ao-lado
```

```fluxo
Crie estoque.v2 com a configuração nova
Ligue na mesma exchange
As duas recebem cópias
Suba o consumidor da v2
Desligue o binding da antiga
Esvazie a antiga e apague
```

> [!atencao] Durante a troca, chega em dobro
>
> Enquanto as duas recebem, cada evento passa **duas vezes**. O [consumidor idempotente](/conceitos/consumidor-idempotente) absorve isso, desde que use a mesma tabela de ids.

## Mude por política, não por argumento

O que foi definido no código com `x-...` fica preso à fila. O que vem de uma **política** pode mudar com ela no ar:

```bash
rabbitmqctl set_policy limites "^estoque\." \
  '{"max-length": 200000, "dead-letter-exchange": "dlx", "delivery-limit": 10}' \
  --apply-to quorum_queues
```

O **tipo** da fila é a exceção: precisa ser definido na criação.

## Atualizar o servidor

1. Leia as notas da versão e confira o caminho de upgrade permitido.
2. Ligue as *feature flags* pendentes: `rabbitmqctl enable_feature_flag all`.
3. Exporte as definições: `rabbitmqctl export_definitions topologia.json`.
4. Atualize **um nó por vez**, checando o quórum antes de cada um.

> [!sim] Topologia no repositório
>
> Guarde as definições em arquivo e aplique pelo pipeline. Recriar o broker deixa de ser um exercício de memória.
