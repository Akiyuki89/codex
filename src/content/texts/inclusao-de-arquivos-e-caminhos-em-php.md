> [!definicao]
>
> Há **travessia de caminho** quando o programa monta o endereço de um arquivo com texto de fora, e esse texto consegue **sair** da pasta combinada. Com `include`, é pior: o arquivo é **executado**.

> [!analogia] O cardápio numerado
>
> No restaurante, você pede “o número 7”. Não entra na cozinha dizendo “abre aquela gaveta ali embaixo e me dá o que tiver”. Com números, só existe o que está no **cardápio**. Quem pedir o 93 ouve “não temos”, e não descobre nem que há uma gaveta.

```animacao
cardapio-numerado-php
```

## O código de muito site antigo

```php
include 'paginas/' . $_GET['pagina'] . '.php';
readfile('notas/' . $_GET['arquivo']);
```

Funciona para `contato` e para `nota-1042.pdf`. Mas `..` em um caminho quer dizer “a pasta de cima”, e quem escolhe o texto é o visitante. Ele pode apontar para fora de `notas/`: para a configuração, por exemplo, com a senha do banco.

O `.php` no fim do primeiro dá uma falsa segurança. O arquivo continua sendo escolhido por outra pessoa.

## Conserto 1: o cardápio

```php paginas.php
<?php
declare(strict_types=1);

const PAGINAS = [
    'inicio' => 'inicio.php',
    'contato' => 'contato.php',
    'entrega' => 'entrega.php',
];

function pagina(string $pedida): ?string
{
    return isset(PAGINAS[$pedida]) ? __DIR__ . '/paginas/' . PAGINAS[$pedida] : null;
}

foreach (['contato', 'configuracao', '../segredo'] as $pedida) {
    echo str_pad($pedida, 14), basename(pagina($pedida) ?? '404'), "\n";
}
```

Rodando com `php paginas.php`:

```text saída
contato       contato.php
configuracao  404
../segredo    404
```

O texto de fora só serve para **procurar** na lista. Ele nunca entra no caminho.

## Conserto 2: o número

Para notas e fotos, a lista está no banco. O endereço traz `/notas/1042`. Você busca a linha e, no mesmo passo, confere **de quem** é:

```sql
SELECT arquivo FROM notas WHERE id = ? AND cliente_id = ?
```

Isso resolve dois problemas: o caminho e a curiosa que troca 1042 por 1043.

## Conserto 3: conferir o lugar

Às vezes o nome tem mesmo de vir de fora. Então deixe o sistema resolver o caminho e veja onde ele **caiu**:

```php caminho.php
<?php
declare(strict_types=1);

function dentroDe(string $pasta, string $nome): ?string
{
    $base = realpath($pasta);
    $alvo = realpath("$pasta/$nome");

    if ($base === false || $alvo === false || !is_file($alvo)) {
        return null;
    }

    return str_starts_with($alvo, $base . DIRECTORY_SEPARATOR) ? $alvo : null;
}
```

```php provar.php
<?php
declare(strict_types=1);

require 'caminho.php';

foreach (['guias', 'guias-internos'] as $pasta) {
    is_dir($pasta) || mkdir($pasta);
}
file_put_contents('guias/rosas.txt', 'regue cedo');
file_put_contents('guias-internos/margem.txt', 'só para o Nino');
file_put_contents('config.txt', 'senha');

foreach (['rosas.txt', '../config.txt', '../guias-internos/margem.txt', 'nada.txt'] as $nome) {
    echo str_pad($nome, 31), dentroDe('guias', $nome) === null ? 'recusado' : 'pode', "\n";
}
```

Rodando com `php provar.php`:

```text saída
rosas.txt                      pode
../config.txt                  recusado
../guias-internos/margem.txt   recusado
nada.txt                       recusado
```

`realpath` desfaz os `..` e segue os atalhos (*links* simbólicos). Repare na **barra** no fim da comparação. Sem ela, `guias-internos` também “começa com” `guias`:

```php barra.php
<?php
declare(strict_types=1);

$alvo = '/loja/guias-internos/margem.txt';

var_dump(str_starts_with($alvo, '/loja/guias'));
var_dump(str_starts_with($alvo, '/loja/guias/'));
```

Rodando com `php barra.php`:

```text saída
bool(true)
bool(false)
```

## O que não funciona

- **Apagar os `..` com `str_replace`.** O que sobra depois de apagar pode formar outro. Não limpe o texto: recuse.
- **Só `basename()`.** Tira a pasta, e ainda deixa pedir qualquer arquivo daquela pasta.
- **Procurar palavras proibidas.** Há muitas formas de escrever a mesma coisa.

## Entregar o arquivo

```php
header('Content-Type: application/pdf');
header('Content-Disposition: attachment; filename="nota-1042.pdf"');
header('X-Content-Type-Options: nosniff');
readfile($caminho);
```

Para arquivo grande, deixe o Nginx entregar: o PHP confere a permissão e devolve o cabeçalho `X-Accel-Redirect`. O processo do PHP fica livre.

## E buscar endereços de fora

O irmão desse problema: `file_get_contents($_GET['url'])`. A sua máquina passa a buscar o que a pessoa mandar, inclusive endereços **internos** que só ela alcança. Chama-se SSRF. Use uma lista de destinos permitidos e recuse os endereços internos.

O `allow_url_include`, que deixava dar `include` em um endereço da internet, vem desligado. Nunca ligue.

## Como perceber

No registro do servidor, pedidos com `..`, com `%2e%2e` (a mesma coisa codificada) ou com nomes de arquivos do sistema. Vêm todos os dias, de robôs. Preocupe-se com os que receberam resposta **200**.

## O que fica

- [ ] Nenhum `include` ou `require` recebe variável vinda de fora.
- [ ] Downloads são por número, conferindo o dono.
- [ ] Onde há nome, há `realpath` e a comparação com barra.
- [ ] Os arquivos particulares estão fora da pasta `public`.

> [!nao] `open_basedir` resolve?
>
> É uma cerca a mais no `php.ini`: o PHP só abre arquivos dentro das pastas listadas. Ajuda se tudo falhar. Não substitui o cardápio.

> [!atencao] Lembre assim
>
> Peça pelo número. Ninguém entra na cozinha.
