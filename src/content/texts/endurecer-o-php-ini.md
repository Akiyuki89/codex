> [!definicao]
>
> **Endurecer** uma configuração é desligar o que não se usa e apertar o que sobra. Não conserta código ruim. Diminui o estrago quando ele falhar.

> [!analogia] A casa antes da viagem
>
> Antes de viajar, você passa por todos os cômodos: gás fechado, janela travada, nada de valor à vista. Nenhuma dessas coisas impede um ladrão decidido. Juntas, fazem com que ele escolha **outra** casa, e com que um descuido não vire incêndio. E quem viaja muito tem uma **lista** na porta.

```animacao
casa-antes-da-viagem-php
```

## O ponto de partida

O PHP traz dois arquivos prontos, um para casa e outro para o servidor. Em uma instalação crua, como a imagem oficial do Docker, **nenhum** está em uso:

```dockerfile Dockerfile
FROM php:8.6-fpm
RUN cp "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini"
COPY nino.ini $PHP_INI_DIR/conf.d/zz-nino.ini
```

Não edite o `php.ini` original. Ponha as suas mudanças em um arquivo só seu, que é lido por último.

## O arquivo

```ini nino.ini
; Nada de detalhes para quem visita
expose_php = Off
display_errors = Off
display_startup_errors = Off
log_errors = On
error_log = /proc/self/fd/2
error_reporting = E_ALL
zend.exception_ignore_args = On

; Arquivos e endereços
allow_url_include = Off
allow_url_fopen = Off
open_basedir = /loja:/tmp

; Limites
memory_limit = 128M
max_execution_time = 30
max_input_vars = 1000
post_max_size = 8M
upload_max_filesize = 5M

; Sessão
session.use_strict_mode = 1
session.cookie_secure = 1
session.cookie_httponly = 1
session.cookie_samesite = Lax

; Funções que este site não usa
disable_functions = exec,passthru,shell_exec,system,proc_open,popen
```

## Por que cada grupo

**Detalhes.** `expose_php` manda a versão do PHP em toda resposta. Um erro na tela mostra caminhos, nomes de tabela, às vezes a senha do banco na lista de chamadas. O `zend.exception_ignore_args` tira os argumentos dessa lista.

**Arquivos.** `open_basedir` é a cerca: o PHP não abre nada fora das pastas dadas.

**Limites.** Uma página que gasta 2 GB derruba as outras. Precisa de mais em **uma** rotina? Aumente nela, com `ini_set` ou na linha de comando. Não no site todo.

**Funções.** Se a loja nunca chama programas do sistema, tire dela essa possibilidade. Confira antes: o Composer e alguns geradores de PDF usam `proc_open`.

## A cerca funcionando

```php ler.php
<?php
declare(strict_types=1);

foreach (['/loja/precos.txt', '/etc/hostname'] as $arquivo) {
    echo $arquivo, ': ', @file_get_contents($arquivo) === false ? 'recusado' : 'li', "\n";
}
echo 'shell_exec: ', function_exists('shell_exec') ? 'existe' : 'não existe', "\n";
```

```text saída
— sem o arquivo
/loja/precos.txt: li
/etc/hostname: li
shell_exec: existe
— com ele
/loja/precos.txt: li
/etc/hostname: recusado
shell_exec: não existe
```

Uma função desligada some, como se nunca tivesse existido.

## A lista na porta

Configuração muda sem ninguém ver: uma atualização, um `.ini` esquecido. Ponha um programa para conferir:

```php conferir.php
<?php
declare(strict_types=1);

$ligado = fn(string $v): bool => filter_var($v, FILTER_VALIDATE_BOOL);

$regras = [
    'expose_php' => fn($v) => !$ligado($v),
    'display_errors' => fn($v) => !$ligado($v),
    'log_errors' => $ligado,
    'allow_url_include' => fn($v) => !$ligado($v),
    'zend.exception_ignore_args' => $ligado,
    'session.use_strict_mode' => $ligado,
    'session.cookie_secure' => $ligado,
    'session.cookie_httponly' => $ligado,
    'open_basedir' => fn($v) => $v !== '',
];

$ruins = 0;
foreach ($regras as $nome => $serve) {
    $valor = (string) ini_get($nome);
    if (!$serve($valor)) {
        $ruins++;
        echo str_pad($nome, 28), $valor === '' ? '(vazio)' : $valor, "\n";
    }
}

echo $ruins === 0 ? "tudo certo\n" : "$ruins para arrumar\n";
exit($ruins === 0 ? 0 : 1);
```

Na instalação crua:

```text saída
expose_php                  1
display_errors              1
log_errors                  0
zend.exception_ignore_args  0
session.cookie_secure       0
open_basedir                (vazio)
6 para arrumar
```

Com o arquivo da loja:

```text saída
tudo certo
```

Ele sai com erro quando algo falta. Rode na publicação e, se falhar, não publique.

:::nota
A linha de comando e o PHP-FPM podem usar arquivos **diferentes**. Confira o que o site usa, e não só o do terminal: rode o programa por uma rota protegida, ou veja com `php-fpm -i`.
:::

## O que não vale a pena

- `disable_functions` com cinquenta nomes copiados de um blog. Metade nem existe mais, e a outra quebra uma biblioteca.
- Esconder a versão e não **atualizar**. Quem testa falhas não lê a etiqueta: tenta.

## O que fica

- [ ] Parti do arquivo de produção.
- [ ] As mudanças estão em um arquivo meu, no Git.
- [ ] A conferência roda a cada publicação.
- [ ] O PHP está em uma versão com suporte.

> [!nao] `allow_url_fopen` desligado quebrou algo
>
> Ele proíbe `file_get_contents('https://…')`. Use um cliente HTTP, como o Guzzle, que passa pelo cURL e tem limite de tempo. Se uma biblioteca antiga precisa dele, ligue e siga em frente: o importante é o `allow_url_include`.

> [!atencao] Lembre assim
>
> Gás, janela, nada à vista. E a lista fica na porta.
