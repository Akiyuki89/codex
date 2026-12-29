> [!definicao]
>
> Um **script** do Composer é um apelido para um comando do projeto. Um **plugin** é um pacote que muda o próprio Composer, e por isso roda código **durante** a instalação.

> [!analogia] Os botões da cafeteira
>
> Na cafeteira da loja há um botão: “expresso”. Por trás dele há moer, esquentar, prensar e soltar a água. Ninguém precisa saber a ordem, nem a temperatura. E, se faltar água, ela **para** ali: não adianta seguir. O funcionário novo aperta o botão no primeiro dia.

```animacao
botoes-da-cafeteira-php
```

## Sem apelido

O Téo sabe de cor `vendor/bin/phpunit --colors=always tests`. O colega novo não sabe. O servidor de testes usa uma terceira versão, copiada de algum lugar.

## Com apelido

```json composer.json
{
    "name": "nino/floricultura",
    "scripts": {
        "sintaxe": "php -l precos.php",
        "teste": "php teste.php",
        "conferir": ["@sintaxe", "@teste"]
    },
    "scripts-descriptions": {
        "conferir": "Tudo o que roda antes de enviar"
    }
}
```

```text saída
No syntax errors detected in precos.php
ok: rosa custa 550
```

O `@` chama outro apelido. Se um falhar, os seguintes **não rodam**:

```text saída
No syntax errors detected in precos.php
FALHOU
Script php teste.php handling the teste event returned with error code 1
Script @teste was called via conferir
```

O mesmo `composer conferir` serve para você, para o colega e para o servidor de testes. O que se testa é igual nos três.

## Detalhes úteis

- Dentro de `scripts`, a pasta `vendor/bin` já está no caminho: escreva só `phpunit`.
- Para passar opções: `composer teste -- --filter=Pedido`. Tudo depois de `--` vai para o comando.
- Um script para depois de 5 minutos. Para um servidor local, desligue o limite com `"Composer\\Config::disableProcessTimeout"` antes do comando.
- `composer list` mostra os seus apelidos com a descrição.

## Os que rodam sozinhos

Alguns nomes são **eventos**. O Composer os chama na hora certa:

| Nome | Quando |
| --- | --- |
| `post-install-cmd` | Depois de `composer install` |
| `post-update-cmd` | Depois de `composer update` |
| `post-autoload-dump` | Depois de refazer a lista de classes |
| `post-create-project-cmd` | Ao nascer de um modelo |

O Laravel usa o terceiro para descobrir pacotes. Use com parcimônia: script automático que falha atrapalha **toda** instalação.

Só valem os scripts do **seu** `composer.json`. Os dos pacotes baixados são ignorados, de propósito.

## Plugins: aí é diferente

Um plugin **é executado** ao instalar. Por isso o Composer pergunta:

```text saída
  phpstan/extension-installer contains a Composer plugin which is blocked by   
  your allow-plugins config. You may add it to the list if you consider it sa  
  fe.                                                                          
  You can run "composer config --no-plugins allow-plugins.phpstan/extension-i  
  nstaller [true|false]" to enable it (true) or disable it explicitly and sup  
  press this exception (false)                                                 
  See https://getcomposer.org/allow-plugins                                    
```

Conhece o autor e entende por que ele precisa disso? Autorize **aquele**:

```json
{
    "config": {
        "allow-plugins": {
            "phpstan/extension-installer": true
        }
    }
}
```

:::perigo
Não escreva `"allow-plugins": true` para a pergunta sumir. Isso autoriza qualquer pacote, inclusive os que virão, a rodar código na sua máquina e no servidor de testes, onde costumam morar senhas.
:::

## O que fica

- [ ] Há um único comando que confere o projeto.
- [ ] O servidor de testes chama o mesmo comando.
- [ ] Cada plugin foi autorizado pelo nome.
- [ ] Instalação automática usa `--no-scripts` quando não precisa deles.

> [!nao] E o Makefile?
>
> Também serve, e aceita comandos que não são de PHP. O `scripts` ganha por já estar no arquivo que todo projeto PHP tem.

> [!atencao] Lembre assim
>
> Um botão para o expresso. E ninguém mexe na máquina sem você deixar.
