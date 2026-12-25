> [!definicao]
>
> Para enviar código, o GitHub precisa saber quem é você. A **senha da conta não funciona** no terminal: use uma chave SSH ou um token.

## Qual caminho escolher?

| Caminho | Bom para |
| --- | --- |
| GitHub CLI | Começar rápido: ele faz login pelo navegador |
| SSH | O computador que você usa todo dia |
| Token refinado | Scripts e ferramentas |
| GitHub App | Automação de empresa |

## Com o GitHub CLI

```bash
gh auth login
```

Ele pergunta o caminho, abre o navegador e deixa o Git configurado.

## Com SSH

```bash
ssh-keygen -t ed25519 -C "ana@exemplo.com"
cat ~/.ssh/id_ed25519.pub       # copie esta linha
```

Cole em *Settings → SSH and GPG keys* no GitHub e teste:

```bash
ssh -T git@github.com
git clone git@github.com:empresa/projeto.git
```

> [!atencao] Só o arquivo `.pub` sai do computador
>
> O outro, sem extensão, é a chave privada. Quem o tem entra como você. Crie a chave com uma senha.

O endereço muda conforme o caminho: `git@github.com:` usa SSH, e `https://github.com/` usa token. Para trocar em um projeto já clonado, use `git remote set-url origin`.

## Tokens de acesso

### Refinado

Vale para os repositórios escolhidos, com permissões específicas. É o recomendado pelo GitHub.

### Clássico

Vale para tudo o que você acessa. Use só quando o refinado não atender.

---

> [!nao] Token no código ou no endereço do remoto
>
> `https://TOKEN@github.com/...` fica gravado em `.git/config` e aparece em logs. Deixe o gerenciador de credenciais guardar.
