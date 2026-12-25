> [!definicao]
>
> O `git revert` **não apaga** o commit. Ele cria um **commit novo** que faz o contrário do original.

O commit ruim continua no histórico, e o que desfaz fica registrado depois dele. Ninguém da equipe precisa consertar nada.

```bash
git revert a1b2c3d
```

```text
cb5640d Revert "feat: novo cálculo de frete"
fffbfa8 feat: novo cálculo de frete
```

## Reset ou revert?

### Reset

“Finjo que esse commit nunca existiu.” Reescreve o histórico. Só em trabalho que ainda é só seu.

### Revert

“Admito que existiu e registro que desfiz.” Seguro em branch compartilhado.

---

> [!sim] Produção quebrou? Reverta primeiro
>
> Volte ao estado que funcionava com um revert e investigue com calma depois. Um `reset --hard` com force push na `main` pode apagar o trabalho de outras pessoas.

## Reverter um merge

O commit de merge tem dois pais, e o Git precisa saber qual lado é o principal. Sem isso, ele recusa:

```text
error: commit 31a4b35 is a merge but no -m option was given.
```

```bash
git revert -m 1 31a4b35
```

O `-m 1` significa: mantenha a linha do primeiro pai, que é o branch onde o merge foi feito, e desfaça o que veio do outro.

> [!atencao] A armadilha do segundo merge
>
> Você reverteu o merge, corrigiu o branch e juntou de novo. As mudanças antigas **não voltam**, porque, para o Git, aqueles commits já entraram. Antes, reverta a reversão: `git revert cb5640d`.

## Vários de uma vez

```bash
git revert --no-commit HEAD~3..HEAD
git commit -m "revert: desfaz o novo cálculo de frete"
```

Desfaz os três últimos commits em um só.
