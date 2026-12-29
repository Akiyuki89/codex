> [!definicao]
>
> O **`composer.json`** é escrito por você: diz quais pacotes quer e que versões aceita. O **`composer.lock`** (“trava”) é escrito pelo Composer: anota a versão **exata** de cada um.

> [!analogia] O pedido e a nota fiscal
>
> No **pedido**, o Nino escreve “fita vermelha, 2 cm mais ou menos”. Na **nota fiscal** vem “fita vermelha marca X, lote 881, 2,1 cm”. Se a filial precisar da mesma fita, manda-se a nota, e não o pedido: com o pedido, viria outra marca. Mandar de novo o pedido é escolher outra vez.

```animacao
pedido-e-nota-fiscal-php
```

## O pedido

```json composer.json
{
    "name": "nino/floricultura",
    "description": "A loja do Seu Nino",
    "type": "project",
    "require": {
        "php": "^8.4",
        "monolog/monolog": "^3.0"
    },
    "autoload": {
        "psr-4": { "Floricultura\\": "src/" }
    }
}
```

| Chave | Quer dizer |
| --- | --- |
| `require` | O que o programa precisa para rodar |
| `require-dev` | Só para desenvolver e testar |
| `autoload` | Onde estão as suas classes |
| `php` | A versão do PHP também é uma exigência |
| `config` | Ajustes do próprio Composer |

`^3.0` significa “da 3.0 em diante, antes da 4”. O próximo artigo explica o sinal.

## A nota

```text saída
monolog/monolog   3.14.0  e371dd283f
psr/log           3.0.2  f16e1d5863
content-hash: 1bb18ba79e8114dbac25daac8a7276da
```

Além da versão, o lock guarda o **código do commit** de onde veio e um resumo (`content-hash`) do que o `composer.json` dizia.

## install e update

É a confusão mais comum. Os dois instalam. A diferença é **em qual papel cada um acredita**:

**composer install**

```fluxo
composer.lock | Lê a versão exata
vendor | Baixa aquela, e só aquela
```

**composer update**

```fluxo
composer.json | Lê o que você aceita
Packagist | Procura a mais nova que serve
composer.lock | Reescreve
vendor | Baixa as novas
```

| Situação | Use |
| --- | --- |
| Baixei o projeto do Git | `install` |
| No servidor, ao publicar | `install --no-dev` |
| Quero versões novas | `update` |
| Só um pacote | `update monolog/monolog` |

:::perigo
**Nunca** rode `composer update` no servidor. Ele pode trazer uma versão que ninguém testou, direto para o ar.
:::

## Sem lock, cada um tem o seu

Sem o `composer.lock` no Git, o Téo instala na segunda e recebe a 3.13. O servidor instala na quinta e recebe a 3.14, com um detalhe diferente. O erro só acontece no servidor, e a frase da semana é “na minha máquina funciona”.

## Quando os dois discordam

Alguém editou o `composer.json` à mão e esqueceu do resto:

```text saída
./composer.json is valid, but with a few warnings
See https://getcomposer.org/doc/04-schema.md for details on the schema
# Lock file errors
- The lock file is not up to date with the latest changes in composer.json, it is recommended that you run `composer update` or `composer update <package name>`.
# General warnings
- No license specified, it is recommended to do so. For closed-source software you may use "proprietary" as license.
```

A correção é `composer update --lock`, que só refaz o resumo quando as versões ainda servem.

## Conflito no Git

Duas pessoas adicionaram pacotes, e o `composer.lock` entrou em conflito. **Não** resolva linha a linha. Resolva o `composer.json`, fique com o lock de um dos lados e peça ao Composer para refazer:

```bash
git checkout --theirs composer.lock
composer update --lock
composer require o-pacote/que-faltou
```

## O que fica

- [ ] Os dois arquivos estão no Git.
- [ ] Em servidor e em teste automático, `composer install`.
- [ ] `update` é uma tarefa minha, com testes depois.
- [ ] `composer validate` roda no teste automático.

> [!nao] E em um pacote publicado?
>
> Quem instala o seu pacote **não** lê o seu lock: lê o seu `composer.json`. Por isso muitas bibliotecas não guardam o lock no Git. Em projeto, sempre guarde.

> [!atencao] Lembre assim
>
> O pedido diz o que você aceita. A nota diz o que chegou. A filial recebe a nota.
