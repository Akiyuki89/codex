> [!definicao]
>
> O nome e o e-mail do commit são **texto livre**: qualquer pessoa pode escrever os seus. A **assinatura** prova que ele foi feito com a sua chave.

## Assinar com SSH

Se você já tem uma [chave SSH](/conceitos/autenticacao-no-github), são três linhas:

```bash
git config --global gpg.format ssh
git config --global user.signingkey ~/.ssh/id_ed25519.pub
git config --global commit.gpgsign true
```

Depois, cadastre a chave no GitHub outra vez, agora como *Signing Key*. Os próximos commits ganham o selo **Verified**.

O Git também aceita GPG, o caminho tradicional, que dá mais trabalho para configurar.

## Conferir

```bash
git log --show-signature -1
git verify-commit a1b2c3d
git tag -s v1.0.0 -m "Versão 1.0.0"    # tag assinada
git tag -v v1.0.0
```

Com SSH, o Git precisa de uma lista de quem é confiável:

```bash
echo "ana@exemplo.com $(cat ~/.ssh/id_ed25519.pub)" > ~/.ssh/assinantes
git config --global gpg.ssh.allowedSignersFile ~/.ssh/assinantes
```

```text
Good "git" signature for ana@exemplo.com with ED25519 key SHA256:kkCzr...
```

## O que a assinatura prova

> [!sim] Prova
>
> O commit foi feito com aquela chave e não mudou desde então.

> [!nao] Não prova
>
> Que o código é seguro, que alguém revisou, que passou nos testes ou que a chave não foi roubada.

## E o arquivo que eu baixo?

O commit assinado protege o **código**. Para provar de onde veio o **arquivo pronto**, o GitHub Actions gera um atestado (*artifact attestation*), que diz qual workflow e qual commit o produziram:

```bash
gh attestation verify app.zip --repo empresa/loja
```
