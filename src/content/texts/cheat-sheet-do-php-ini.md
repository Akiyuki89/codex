> [!definicao]
>
> As opções do **`php.ini`**, o arquivo de configuração do PHP, que aparecem em quase todo projeto. Os valores são um **ponto de partida**, e não uma lei.

> [!analogia] A etiqueta dentro da caixa de disjuntores
>
> Alguém escreveu à caneta: “1 chuveiro, 2 cozinha, 3 tomadas da sala”. É a coisa mais útil da caixa. Sem ela, para desligar o chuveiro você **derruba a casa inteira** testando um por um, com o cabelo cheio de xampu.

```animacao
etiqueta-dos-disjuntores-php
```

## Descobrir o que está valendo

```bash
php --ini                                  # quais arquivos foram lidos
php -i | grep memory_limit                 # o valor no terminal
php -r 'echo ini_get("memory_limit"), "\n";'
php -d memory_limit=512M script.php        # muda só nesta execução
```

O valor do **site** pode ser outro: o PHP-FPM lê outro arquivo, e o *pool* pode mudar por cima. Pergunte de dentro dele, com `php-fpm -i`, ou com uma página temporária que mostre `ini_get`.

Quem ganha, do mais fraco ao mais forte:

**Da regra geral à exceção**

```fluxo
php.ini | a base
conf.d/*.ini | em ordem de nome
pool do FPM | php_value
ini_set() | dentro do código
php_admin_value | ninguém muda
```

## Em casa e na loja

| Opção | Em casa | Em produção | Para quê |
| --- | --- | --- | --- |
| `display_errors` | `1` | `0` | erro na tela |
| `log_errors` | `1` | `1` | erro no log |
| `error_reporting` | `E_ALL` | `E_ALL` | o que conta como erro |
| `error_log` | `stderr` | `/dev/stderr` ou um arquivo | onde escrever |
| `opcache.validate_timestamps` | `1` | `0` em contêiner | olhar se o arquivo mudou |
| `zend.assertions` | `1` | `-1` | ligar os `assert()` |
| `zend.exception_ignore_args` | `0` | `1` | esconder os argumentos nos erros |
| `expose_php` | `0` | `0` | o cabeçalho com a versão |

## Limites

| Opção | Partida | O que acontece ao passar |
| --- | --- | --- |
| `memory_limit` | `128M` a `256M` | erro fatal, a página morre |
| `max_execution_time` | `30` | erro fatal; espera de rede e de banco pode não contar |
| `max_input_time` | `60` | o envio é cortado |
| `upload_max_filesize` | `10M` | o arquivo chega com erro 1 |
| `post_max_size` | `12M` | `$_POST` e `$_FILES` chegam **vazios** |
| `max_file_uploads` | `20` | os outros são ignorados |
| `max_input_vars` | `1000` | campos do fim somem |

Os três do envio andam juntos, e o Nginx tem o dele:

```php envio.php
<?php

echo 'post: ', count($_POST), ', arquivo: ';
echo isset($_FILES['foto']) ? 'erro ' . $_FILES['foto']['error'] : 'nem chegou', "\n";
```

```bash
# PHP-FPM que aceita arquivos de 1 MB e envios de 3 MB
curl -F nome=rosa -F foto=@1.5MB http://localhost:8080
curl -F nome=rosa -F foto=@3.5MB http://localhost:8080
```

```text saída
post: 1, arquivo: erro 1
post: 0, arquivo: nem chegou
```

No segundo, **até o nome sumiu**. Se um formulário chega vazio sem motivo, olhe o tamanho.

## Sessão e cookies

| Opção | Valor | Desde a 8.6 |
| --- | --- | --- |
| `session.use_strict_mode` | `1` | já é o padrão |
| `session.cookie_httponly` | `1` | já é o padrão |
| `session.cookie_samesite` | `Lax` | já é o padrão |
| `session.cookie_secure` | `1` com HTTPS | ligue você |
| `session.gc_maxlifetime` | `1440`, em segundos | igual |

```bash
php -n -r 'foreach (["use_strict_mode", "cookie_httponly", "cookie_samesite", "cookie_secure"] as $o) echo "$o = ", var_export(ini_get("session.$o"), true), "\n";'
```

```text saída
use_strict_mode = '1'
cookie_httponly = '1'
cookie_samesite = 'Lax'
cookie_secure = '0'
```

O `-n` ignora todos os arquivos: são os valores de fábrica.

## OPcache

```ini producao.ini
opcache.enable = 1
opcache.memory_consumption = 192        ; MB
opcache.max_accelerated_files = 20000   ; mais do que o número de arquivos do projeto
opcache.interned_strings_buffer = 16    ; MB
opcache.validate_timestamps = 0         ; publicar passa a exigir reinício
realpath_cache_size = 4096K
```

Meça antes e depois: [ajustar o OPcache](/conceitos/ajustar-o-opcache).

## Segurança

```ini seguranca.ini
allow_url_include = 0          ; já é o padrão: nunca ligue
allow_url_fopen = 0            ; se o projeto usa um cliente HTTP
disable_functions = exec,passthru,shell_exec,system,proc_open,popen
open_basedir = /var/www/loja:/tmp
```

Nem tudo serve para todos. O Composer precisa de `proc_open`, e a fila do Laravel também. Desligue no *pool* do site, e não no terminal. Mais: [endurecer o php.ini](/conceitos/endurecer-o-php-ini).

## Texto, data e saída

| Opção | Valor | Nota |
| --- | --- | --- |
| `date.timezone` | `UTC` | converta só ao mostrar |
| `default_charset` | `UTF-8` | já é o padrão |
| `output_buffering` | `4096` | guarda a saída antes de enviar |
| `short_open_tag` | `0` | `<?` sem `php` confunde |

## “Mudei e não valeu”

- [ ] É o arquivo que o `php --ini` mostrou?
- [ ] Reiniciou o PHP-FPM? `systemctl reload php8.6-fpm`, ou recrie o contêiner.
- [ ] Algum arquivo do `conf.d` escreve por cima?
- [ ] O *pool* tem `php_admin_value`?
- [ ] O código chama `ini_set`?
- [ ] Escreveu certo? Nome errado é ignorado **sem aviso**.

```bash
php -d memory_limt=1G -r 'echo ini_get("memory_limit"), " ", var_export(ini_get("memory_limt"), true), "\n";'
```

```text saída
128M false
```

O erro de digitação passou calado, e o limite não mudou.

> [!nao] Em contêiner
>
> Ponha os seus ajustes em um arquivo próprio, como `/usr/local/etc/php/conf.d/zz-loja.ini`. O `zz` garante que ele seja lido por último, e a imagem original fica intacta.

> [!atencao] O que fica
>
> Descubra o arquivo, mude um valor, reinicie, confira. Tela muda e log falante na loja. E o limite de envio tem três portas.
