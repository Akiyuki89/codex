> [!definicao]
>
> Um **arquivo** é uma sequência de bytes com nome, guardada no disco. O PHP lê e escreve arquivos com poucas funções. A maioria devolve `false` quando falha, e é preciso conferir.

> [!analogia] O caderno de encomendas
>
> Para ler, o Nino abre o caderno. Para anotar, há dois jeitos: escrever **na próxima linha**, ou arrancar a página e passar tudo a limpo. Se o telefone tocar no meio da página nova, com a velha já no lixo, perdeu-se tudo. Quem é cuidadoso passa a limpo **em outra folha** e só no fim troca uma pela outra.

```animacao
caderno-de-encomendas-php
```

## O básico

```php basico.php
<?php
declare(strict_types=1);

$caminho = __DIR__ . '/recados.txt';

file_put_contents($caminho, "Ligar para a Marta\n");
file_put_contents($caminho, "Comprar fita\n", FILE_APPEND);

echo file_get_contents($caminho);
echo '---', "\n";

foreach (file($caminho, FILE_IGNORE_NEW_LINES) as $n => $linha) {
    echo $n + 1, '. ', $linha, "\n";
}
```

Rodando com `php basico.php`:

```text saída
Ligar para a Marta
Comprar fita
---
1. Ligar para a Marta
2. Comprar fita
```

- Sem `FILE_APPEND`, o conteúdo antigo **some**.
- `file` devolve um array, uma linha por item.

## Caminho inteiro

`'recados.txt'`, sozinho, é procurado na pasta de onde o PHP foi **chamado**, e não na do seu arquivo. Funciona no terminal e falha no servidor. `__DIR__` é a pasta do arquivo atual.

## Conferir se deu certo

```php conferir.php
<?php
declare(strict_types=1);

function ler(string $caminho): string
{
    if (!is_file($caminho)) {
        throw new RuntimeException("Não existe: " . basename($caminho));
    }

    $conteudo = file_get_contents($caminho);

    if ($conteudo === false) {
        throw new RuntimeException("Não consegui ler: " . basename($caminho));
    }

    return $conteudo;
}

try {
    echo ler(__DIR__ . '/precos.txt');
} catch (RuntimeException $e) {
    echo $e->getMessage(), "\n";
}
```

Rodando com `php conferir.php`:

```text saída
rosa=550
lirio=1200
```

As causas mais comuns: o arquivo não está lá, o usuário do servidor não tem **permissão**, ou o disco encheu.

## Gravar sem perder

Se a energia cair no meio de um `file_put_contents`, sobra um arquivo pela metade. A troca segura:

```php seguro.php
<?php
declare(strict_types=1);

function gravar(string $caminho, string $conteudo): void
{
    $temporario = $caminho . '.' . bin2hex(random_bytes(4)) . '.tmp';

    if (file_put_contents($temporario, $conteudo) !== strlen($conteudo)) {
        @unlink($temporario);
        throw new RuntimeException('Não gravou tudo');
    }

    rename($temporario, $caminho);
}

gravar(__DIR__ . '/precos.txt', "rosa=550\nlirio=1200\n");

echo file_get_contents(__DIR__ . '/precos.txt');
echo count(glob(__DIR__ . '/*.tmp')), " temporários\n";
```

Rodando com `php seguro.php`:

```text saída
rosa=550
lirio=1200
0 temporários
```

No mesmo disco, `rename` acontece **de uma vez**: quem abrir o arquivo vê o velho inteiro ou o novo inteiro.

## Dois ao mesmo tempo

Duas visitas gravam no mesmo instante. Uma linha pode sumir. Para acrescentar, tranque:

```php
file_put_contents($caminho, $linha, FILE_APPEND | LOCK_EX);
```

`LOCK_EX` faz o segundo esperar o primeiro. Se você se pegar trancando vários arquivos, é hora de um **banco de dados**.

## Pastas

```php pastas.php
<?php
declare(strict_types=1);

$pasta = __DIR__ . '/fotos/2027/05';

if (!is_dir($pasta)) {
    mkdir($pasta, 0755, recursive: true);
}

touch("$pasta/rosa.jpg");
touch("$pasta/lirio.jpg");

foreach (glob("$pasta/*.jpg") as $foto) {
    echo pathinfo($foto, PATHINFO_FILENAME), "\n";
}
```

Rodando com `php pastas.php`:

```text saída
lirio
rosa
```

`0755` são as permissões: o dono mexe, os outros só leem. Nunca use `0777`, que deixa qualquer um escrever.

## Nome que veio de fora

```php
$arquivo = __DIR__ . '/notas/' . $_GET['nome'];
```

:::perigo
Quem controla o nome controla a **pasta**: com `../` se sobe um nível e se chega ao `.env`. Não monte caminho com texto do visitante. Guarde os nomes no banco e receba só um número.
:::

## O que fica

- [ ] Todo caminho começa com `__DIR__` ou com uma pasta configurada.
- [ ] Confiro `=== false`.
- [ ] Arquivo importante é gravado em temporário e renomeado.
- [ ] Nome de arquivo nunca vem do visitante.

> [!nao] E se o arquivo tiver 4 GB?
>
> `file_get_contents` põe **tudo** na memória, e o PHP costuma ter limite de 128 MB. O próximo artigo lê linha por linha.

> [!atencao] Lembre assim
>
> Passe a limpo em outra folha. Só depois jogue a velha fora.
