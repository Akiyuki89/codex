> [!definicao]
>
> `concurrency` dá um **nome de grupo** à execução. Dentro do mesmo grupo, só **uma** roda por vez.

> [!analogia] O banheiro do avião e o elevador
>
> No **banheiro**, você espera a pessoa sair, sem arrombar a porta: assim é o deploy. No **elevador**, se alguém aperta outro andar antes de sair, tanto faz o pedido antigo: assim são os testes de um PR.

```animacao
fila-do-deploy
```

## Dois usos, duas regras

```yaml Testes de PR
concurrency:
  group: ci-${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: true
```

```yaml Deploy
concurrency:
  group: deploy-producao
  cancel-in-progress: false
```

| | Testes de PR | Deploy |
| --- | --- | --- |
| Chegou um commit novo | O teste antigo não interessa mais | O deploy atual precisa terminar |
| `cancel-in-progress` | `true` | `false` |
| Sem isso | Paga por testes velhos | Dois deploys ao mesmo tempo |

## Quem fica na espera

Três deploys chegam seguidos: A roda, B espera, C chega. Por padrão, **B é cancelado** e C ocupa o lugar. Para publicar a versão mais nova, está ótimo.

Se cada execução importa, como em migrações, mantenha a fila inteira:

```yaml
concurrency:
  group: migracoes
  queue: max
```

São até 100 na espera. `queue: max` não pode ser usado junto com `cancel-in-progress: true`.

> [!nao] O mesmo grupo para tudo
>
> Com `group: ci`, o PR da Ana cancela o do Bruno. Inclua `github.ref` no nome.
