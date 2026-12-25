> [!definicao]
>
> Há dois jeitos de ter um repositório: **criar** um novo com `git init` ou **copiar** um que já existe com `git clone`.

## Criar do zero

```bash
mkdir loja && cd loja
git init
```

O Git cria a pasta oculta `.git`, onde fica o histórico. Os seus arquivos não mudam.

```bash
echo "# Loja" > README.md
git add README.md
git commit -m "docs: adiciona README"
```

> [!nao] Rodar `git init` na pasta errada
>
> Se você criou um repositório na pasta do usuário sem querer, o `git status` passa a listar a sua vida inteira. Confira com `git rev-parse --show-toplevel`, que mostra a raiz do repositório atual.

## Copiar um que já existe

```bash
git clone https://github.com/empresa/projeto.git
```

O clone baixa todo o histórico, configura o endereço de origem com o nome `origin` e deixa os arquivos prontos para usar.

| Comando | O que faz |
| --- | --- |
| `git clone URL pasta` | Escolhe o nome da pasta |
| `git clone -b develop URL` | Já abre no branch `develop` |
| `git clone --depth 1 URL` | Baixa só o commit mais recente |

> [!atencao] Clone superficial tem limite
>
> Com `--depth 1`, o `log`, o `blame` e o `bisect` não enxergam o passado. Para completar depois, use `git fetch --unshallow`.

## Repositório bare

```bash
git init --bare projeto.git
```

Um repositório **bare** só tem o histórico, sem arquivos para editar. É o formato usado em servidores, porque ninguém trabalha direto nele.
