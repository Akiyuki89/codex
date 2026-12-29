> [!definicao]
>
> O **php.ini** é um arquivo de texto com os ajustes do PHP: mostrar erros ou não, quanta memória usar, que tamanho de arquivo aceitar, que extensões ligar.

> [!analogia] O quadro de luz
>
> Atrás da porta há um quadro com chaves: vitrine, câmara fria, letreiro. Ninguém mexe nele todo dia. Mas quando a vitrine não acende, é **ali** que se olha. Tem duas regras: saber onde fica **antes** de faltar luz, e não ligar o que não conhece. O `php.ini` é o quadro de luz do PHP.

```animacao
quadro-de-luz-php
```

## Onde está

```bash
php --ini
```

```text saída
Configuration File (php.ini)  "/usr/local/etc/php"
Loaded Configuration File:         (none)
Scan for additional .ini files in: "/usr/local/etc/php/conf.d"
```

Neste exemplo, de um contêiner, a pasta existe e **não há arquivo** (`none`): o PHP usa os valores de fábrica. É o normal em imagens Docker e no Windows recém-extraído. Junto vêm dois modelos:

| Modelo | Para |
| --- | --- |
| `php.ini-development` | O seu computador: mostra tudo |
| `php.ini-production` | O servidor: esconde do visitante |

**Copie** o primeiro com o nome `php.ini`, na mesma pasta, e pronto. É só isso, na maioria das vezes.

## A cara dele

```ini php.ini
; o que vem depois do ponto e vírgula é comentário
display_errors = On
error_reporting = E_ALL
memory_limit = 128M
date.timezone = America/Sao_Paulo

upload_max_filesize = 8M
post_max_size = 10M

; extension = mbstring
```

Uma chave por linha. No Windows, as extensões já estão listadas com `;` na frente: apague o `;` para ligar.

## O que mais se muda

| Ajuste | Em casa | No servidor |
| --- | --- | --- |
| `display_errors` | `On` | **`Off`** |
| `log_errors` | `On` | `On` |
| `error_reporting` | `E_ALL` | `E_ALL` |
| `memory_limit` | `128M` | O que o sistema precisar |
| `upload_max_filesize` | `8M` | O maior arquivo que você aceita |
| `date.timezone` | O seu fuso | Muitos preferem `UTC` |

`display_errors` ligado no servidor mostra caminhos, nomes de tabelas e até senhas a qualquer visitante.

## Conferir se valeu

Pergunte ao próprio PHP:

```php confere.php
<?php
foreach (['display_errors', 'memory_limit', 'date.timezone'] as $ajuste) {
    echo str_pad($ajuste, 16), ini_get($ajuste) ?: '(vazio)', "\n";
}
```

Rodando com `php confere.php`:

```text saída
display_errors  1
memory_limit    128M
date.timezone   UTC

display_errors  1
memory_limit    128M
date.timezone   America/Sao_Paulo
```

Primeiro com os valores de fábrica, e depois com o arquivo acima. Para experimentar **um** ajuste sem mexer em nada, use `-d`:

```bash
php -d memory_limit=512M importar.php
```

## “Mudei e não aconteceu nada”

1. **Era outro arquivo.** O terminal e o servidor web costumam ter um `php.ini` cada. Para ver o do site, abra uma página com `phpinfo();` e procure *Loaded Configuration File*
2. **Faltou reiniciar.** O arquivo é lido **uma vez**, quando o PHP abre
3. **Tinha `;` na frente.** A linha era um comentário

- [ ] Sei onde está o meu `php.ini`
- [ ] Em casa vejo todos os erros

> [!nao] `phpinfo()`
>
> Mostra tudo sobre o PHP, e é ótimo para investigar. Também é ótimo para quem quer invadir. Use, leia e **apague** a página.

> [!atencao] `memory_limit = -1`
>
> “Sem limite” parece resolver a falta de memória. Um laço com defeito passa a derrubar o servidor inteiro, em vez de uma página.
