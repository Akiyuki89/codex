> [!definicao]
>
> **Instalar o PHP** é pôr no computador o programa que lê e executa arquivos `.php`. Depois disso, a palavra `php` passa a funcionar no terminal.

> [!analogia] A bancada da floricultura
>
> Antes do primeiro buquê, o Seu Nino monta a bancada: tesoura, fita, água. Leva uma hora, e é feito **uma vez só**. Quem pula essa parte para no meio, com a flor na mão, procurando a tesoura. Aqui é igual. Hoje arrumamos a bancada. No próximo artigo já sai flor.

```animacao
bancada-da-floricultura-php
```

## O terminal

É a janela onde se digitam comandos. No Windows, procure **PowerShell** no menu Iniciar. No macOS, **Terminal**. No Linux, também. Você digita uma linha, aperta Enter e lê a resposta. Só isso.

## Windows

1. Abra [windows.php.net/download](https://windows.php.net/download/) e baixe o PHP 8.6, **VS18 x64 Non Thread Safe**, em Zip
2. Extraia para `C:\php`
3. No menu Iniciar, procure “variáveis de ambiente”. Edite a variável **Path** e acrescente `C:\php`
4. Feche o terminal, abra outro e teste

O **Path** é a lista de pastas onde o Windows procura programas. Sem o passo 3, ele responde que não reconhece o comando `php`.

## macOS

Com o [Homebrew](https://brew.sh/), que instala programas por comando:

```bash
brew install php
```

## Ubuntu, Debian e WSL

```bash
sudo apt update
sudo apt install php-cli php-mbstring php-xml php-curl php-sqlite3
```

O Ubuntu traz a versão que existia quando ele foi lançado, e pode ser mais antiga que a 8.6. Para seguir o curso, a 8.4 e a 8.5 servem quase sempre. Para ter a mais nova, use o [repositório de Ondřej Surý](https://deb.sury.org/), que é o caminho recomendado pela maioria, ou o [Docker](/conceitos/php-com-docker).

## Confira

```bash
php -v
```

```text saída
PHP 8.6.1 (cli) (built: Dec 19 2026 02:20:30) (ZTS)
```

Apareceu a versão? Está pronto. Este teste mais completo diz onde ele mora e o que sabe fazer:

```bash
php -r 'echo PHP_OS_FAMILY, " ", PHP_VERSION, "\n";'
php -m
```

O primeiro roda um pedacinho de PHP sem criar arquivo. O segundo lista as **extensões**.

## Extensões

São peças que acrescentam habilidades: falar com um banco, mexer em imagens, tratar acentos. Muitas já vêm. No Windows, elas estão na pasta, e basta ligá-las no [php.ini](/conceitos/php-ini). No Linux, cada uma é um pacote, como `php-mbstring`.

Para as que vêm de fora, existe o **PIE**, um instalador novo que substitui o antigo `pecl`. Nas imagens oficiais de Docker do PHP 8.6, o `pecl` já nem aparece.

## E o XAMPP?

É um pacote com PHP, Apache e MySQL juntos. Funciona, e muitos cursos usam. Para aprender, você não precisa dele: o PHP já traz um [servidor embutido](/conceitos/servidor-embutido-do-php), e o banco pode ser o SQLite, que é só um arquivo.

## Deu errado?

| O que apareceu | Faça isto |
| --- | --- |
| “não é reconhecido”, `command not found` | Falta o PATH, ou o terminal é o antigo: feche e abra outro |
| Versão diferente da que instalou | Há dois PHPs. `where php` (Windows) ou `which php` mostra qual é usado |
| `Unable to load dynamic library` | A extensão está ligada, mas o arquivo não existe |
| `Call to undefined function mb_strlen()` | Falta a extensão `mbstring` |

- [ ] `php -v` mostra a versão
- [ ] Sei abrir o terminal e chegar a uma pasta

> [!nao] Só quer experimentar
>
> Em [3v4l.org](https://3v4l.org/) você digita PHP no navegador e vê o resultado em todas as versões. Ótimo para uma dúvida rápida. Não cole lá nada secreto.

> [!atencao] Instalar tudo de uma vez
>
> Servidor, banco, painel, editor, cinco extensões. Se algo falhar, você não sabe quem foi. Um passo, um teste.
