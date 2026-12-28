> [!definicao]
>
> **Rollback** é **voltar para uma versão que funcionava**. No GitOps, isso se faz **revertendo o commit**. O Argo CD também tem um botão que volta só o cluster, para emergências.

> [!analogia] A foto antiga na parede
>
> A família não gostou da foto nova da sala. Dá para **trocar a foto no álbum**: o decorador vê e arruma a sala conforme ela. Ou dá para arrastar os móveis de volta à mão. Fica igual por um tempo. Mas o álbum ainda mostra a foto nova, e o decorador, quando voltar, vai seguir o álbum.

```animacao
foto-antiga-argocd
```

## O caminho normal: `git revert`

A promoção da imagem deu problema. Ache o commit e reverta:

```bash
git log --oneline -3
git revert --no-edit 8246445
git push
```

```text
[main a4b5841] Revert "Promove 74e709ee para produção"
 1 file changed, 1 insertion(+), 1 deletion(-)
```

Segundos depois, a produção estava com o digest anterior. O histórico da aplicação guarda tudo:

```bash
argocd app history loja-producao
```

```text
ID      DATE                           REVISION
3       2026-12-27 15:20:32 +0000 UTC  main (8246445)
4       2026-12-27 16:02:49 +0000 UTC  main (4862e57)
5       2026-12-27 16:02:49 +0000 UTC  main (9d442a9)
6       2026-12-27 16:02:58 +0000 UTC  main (a4b5841)
```

O `revert` não apaga nada: ele faz um commit **novo** com o contrário. Quem olhar daqui a um mês vê que foi, que voltou, quem voltou e por quê.

## O extintor: `argocd app rollback`

Às vezes o Git está fora do ar, ou a revisão obrigatória vai levar uma hora. O comando volta para um número do histórico:

```bash
argocd app rollback loja-producao 0
```

```text
rollback cannot be initiated when auto-sync is enabled
```

Com o automático ligado, ele recusa, e com razão: o Argo CD desfaria a volta em seguida. É preciso desligar primeiro:

```bash
argocd app set loja-producao --sync-policy none
argocd app rollback loja-producao 0
```

```text
Phase:              Succeeded
Message:            successfully synced (all tasks run)
```

E olhe o estado:

```text
Sync Policy:        Manual
Sync Status:        OutOfSync from main (9d442a9)
```

O cluster está na versão velha, e o Git na nova. É um empréstimo, e ele precisa ser pago.

## Pagar o empréstimo

Religamos o automático sem mexer no Git. No mesmo segundo, a versão com problema **voltou**:

```bash
argocd app set loja-producao --sync-policy automated --self-heal
```

```text
4       2026-12-27 16:02:49 +0000 UTC  main (4862e57)
5       2026-12-27 16:02:49 +0000 UTC  main (9d442a9)
```

A ordem certa é esta:

**Depois do extintor**

```fluxo
Reverta o commit no Git
Confira que argocd app diff não mostra diferença
Só então religue o automático
```

## Qual usar

| | `git revert` | `argocd app rollback` |
| --- | --- | --- |
| Muda o Git | sim | não |
| Funciona com automático ligado | sim | não |
| Fica registrado com motivo | sim | só no histórico do Argo CD |
| Precisa de revisão | se a branch exigir | não |
| Use | sempre que der | quando o Git não responde a tempo |

Treine o `revert` antes de precisar. Com o hábito, ele leva menos de um minuto.

## O que não volta

- **O banco.** Se a versão nova apagou uma coluna, a antiga vai procurar por ela e cair.
- **O que já saiu.** E-mail enviado e cobrança feita não têm `revert`.
- **Imagem apagada do registry.** Guarde as versões recentes.

> [!sim] Combine o rollback na hora do deploy
>
> Antes de publicar, responda: se der errado, qual commit eu reverto? E a versão antiga funciona com o banco novo?

> [!nao] Voltar com `kubectl rollout undo`
>
> Com self-heal ligado, o Argo CD refaz a mudança em segundos. Sem ele, o cluster fica diferente do Git sem ninguém perceber.

> [!atencao] Hooks rodam de novo
>
> O rollback é um sync, com os ganchos de `PreSync` incluídos. Se um deles é uma migração de banco, ela vai rodar com os arquivos da versão antiga. Escreva migrações que possam rodar duas vezes sem estrago.
