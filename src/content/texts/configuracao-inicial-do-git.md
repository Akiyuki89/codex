> [!definicao]
>
> É como arrumar o ambiente antes de programar: você faz uma vez, direito, e evita dor de cabeça eterna.

## Instalar

```bash
sudo apt install git     # Ubuntu e Debian
brew install git         # macOS, com o Homebrew
winget install Git.Git   # Windows

git --version            # confere
```

## O mínimo para começar

```bash
git config --global user.name "Ana Souza"
git config --global user.email "ana@exemplo.com"
git config --global init.defaultBranch main
git config --global core.editor "code --wait"
```

- **`user.name`:** o nome que aparece em cada commit.
- **`user.email`:** o e-mail do commit. Use um cadastrado na sua conta do GitHub, ou o commit não aparece no seu perfil.
- **`defaultBranch`:** o nome do primeiro branch dos repositórios novos.
- **`core.editor`:** o editor das mensagens. Sem o `--wait`, o Git não espera você fechar o VS Code.

> [!atencao] O e-mail fica público
>
> Em repositório aberto, qualquer pessoa vê o e-mail dos commits. O GitHub oferece um endereço `noreply` nas configurações de e-mail da conta.

## Global ou local

### Global

Vale para todos os seus projetos. Fica no arquivo `~/.gitconfig`.

### Local

Vale só para o repositório atual, e vence a global. É o que acontece sem o `--global`.

---

```bash
git config user.email                 # o valor que está valendo aqui
git config --list --show-origin       # tudo, com o arquivo de origem
```

## Trabalho e pessoal na mesma máquina

Em vez de lembrar de trocar o e-mail a cada projeto, separe por pasta:

```ini
# ~/.gitconfig
[user]
    name = Ana Souza
    email = ana@exemplo.com

[includeIf "gitdir:~/trabalho/"]
    path = ~/.gitconfig-trabalho
```

```ini
# ~/.gitconfig-trabalho
[user]
    email = ana@empresa.com
```

Todo repositório dentro de `~/trabalho/` passa a usar o e-mail da empresa.

## Atalhos que valem a pena

```bash
git config --global alias.st "status --short --branch"
git config --global alias.grafo "log --oneline --graph --all"
```

Agora `git st` e `git grafo` funcionam como comandos.
