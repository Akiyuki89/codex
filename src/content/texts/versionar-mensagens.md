> [!definicao]
>
> **Versionar** é mudar o formato da mensagem sem quebrar quem já a consome. Ainda pode haver mensagens **antigas na fila** quando o código novo subir.

> [!analogia] O formulário novo da repartição
>
> Acrescentar um campo "e-mail (opcional)" não atrapalha quem já preencheu. Trocar "Nome" por "Apelido" deixa o atendente sem saber o que fazer com os formulários antigos.

## O que é seguro

| Mudança | Quebra? |
| --- | --- |
| Acrescentar campo opcional | Não |
| Remover campo | **Sim** |
| Renomear | **Sim**: é remover e acrescentar |
| Trocar número por texto | **Sim** |
| Mudar o sentido, de reais para centavos | **Sim**, e ninguém percebe |

## Mudança que quebra

```animacao
duas-versoes-juntas
```

```fluxo
Publique as duas: v1 e v2
Migre um consumidor por vez
Confira que ninguém lê a v1
Pare de publicar a v1
```

Marque a versão na routing key, `vendas.pedido.criado.v2`, ou em um campo `versao`. Pela routing key, cada fila escolhe o que recebe.

> [!sim] Leitor tolerante
>
> Valide **só o que você usa** e ignore o resto. Um esquema que rejeita campos desconhecidos transforma toda novidade em incidente.

> [!atencao] Consumidor primeiro, producer depois
>
> Suba quem **lê** o formato novo antes de quem **escreve**.
