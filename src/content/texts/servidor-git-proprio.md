> [!definicao]
>
> O Git **não precisa do GitHub**. Um servidor com SSH e uma pasta já são um remoto.

## O mínimo que funciona

No servidor:

```bash
sudo adduser --disabled-password --shell "$(command -v git-shell)" git
sudo install -d -o git -g git /srv/git
sudo -u git git init --bare /srv/git/loja.git
```

O `git-shell` só aceita comandos do Git: quem tem acesso não abre um terminal no servidor. Coloque a chave pública de cada pessoa em `~git/.ssh/authorized_keys`.

No seu computador:

```bash
git remote add origin git@servidor.exemplo.com:/srv/git/loja.git
git push -u origin main
```

## Quando isso não basta

Não há pull request, nem página, nem permissão por repositório. Para isso:

- **Forgejo e Gitea:** leves, rodam em um servidor pequeno.
- **GitLab:** completo, com CI e registro de pacotes. Pede bem mais memória.
- **GitHub Enterprise Server:** o GitHub dentro da empresa, pago.

## Vale a pena?

> [!sim] Sim
>
> Regra que obriga a guardar o código dentro de casa, rede sem internet ou projetos pessoais.

> [!nao] Não
>
> Só para economizar. Atualização, backup, certificado e plantão também custam, e a conta chega no pior dia.

> [!nao] Usar `git daemon` na internet
>
> Ele não tem senha nem criptografia. Serve só para leitura, em rede interna.
