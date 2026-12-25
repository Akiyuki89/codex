> [!definicao]
>
> Você está **olhando um commit direto**, sem nenhum branch. O nome assusta, mas é só o modo explorador.

Normalmente, o HEAD aponta para um branch, e o branch, para um commit. Aqui, ele aponta **direto para o commit**.

## Como você foi parar aí

```bash
git switch --detach v1.0.0     # abrir uma tag
git switch --detach a1b2c3d    # abrir um commit antigo
```

Também acontece no meio de um rebase ou de um bisect, e dentro de um submodule.

## O perigo

Se você fizer commits agora, eles existem, mas **nenhum branch aponta para eles**. Ao sair, o Git avisa:

```text
Warning: you are leaving 1 commit behind, not connected to
any of your branches:

  acd9004 perdido
```

## Como sair

### Só estava olhando

`git switch main` leva você de volta.

### Fiz commits e quero guardar

`git switch -c minha-ideia` cria um branch aqui mesmo. Está salvo.

---

Já saiu sem guardar? Use o hash do aviso: `git branch minha-ideia acd9004`. Se o aviso já passou, procure no [reflog](/conceitos/recuperar-commits-perdidos).
