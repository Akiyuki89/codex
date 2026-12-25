> [!definicao]
>
> Um **remoto** é um apelido para o endereço de outro repositório. Ele não é especial: é só outro Git, em outro lugar.

```bash
git remote -v
```

```text
origin  git@github.com:empresa/loja.git (fetch)
origin  git@github.com:empresa/loja.git (push)
```

O nome `origin` é convenção, criado pelo `git clone`. Não é palavra mágica.

## Gerenciar

```bash
git remote add origin git@github.com:empresa/loja.git
git remote set-url origin git@github.com:empresa/nova-loja.git
git remote remove origin
git remote show origin      # branches, rastreamento, o que está atrasado
```

## main e origin/main não são a mesma coisa

### main

O **seu** branch, no seu computador. Anda quando você faz commit.

### origin/main

A última posição **conhecida** da `main` do servidor. Só se atualiza quando você conversa com ele.

---

> [!nao] “O status diz que estou em dia”
>
> Em dia com a **sua cópia** do remoto. Se alguém enviou algo há cinco minutos, você só fica sabendo depois do `git fetch`.

## Quem acompanha quem

Um branch local pode ter um **upstream**, o branch remoto que ele acompanha. É o que permite digitar só `git push`.

```bash
git push -u origin feature/login    # envia e cria o vínculo
git branch -vv
```

```text
* feature/login  e110b02 [origin/feature/login: ahead 1] feat: login
  main           ca979f7 [origin/main: behind 2] fix: rodapé
```

- **`ahead 1`:** um commit seu ainda não enviado.
- **`behind 2`:** dois commits do remoto que você ainda não tem.
