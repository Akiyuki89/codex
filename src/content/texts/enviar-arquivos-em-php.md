> [!definicao]
>
> **Upload** é quando a pessoa envia um arquivo pelo formulário. O PHP o guarda em um lugar temporário, e você decide se fica com ele.

> [!analogia] A foto para o porta-retrato
>
> A cliente quer uma foto junto com as flores e entrega um envelope escrito “foto do vovô”. Antes de pôr no porta-retrato, você **abre o envelope**. É uma foto mesmo? Cabe? Está inteira? O que está escrito do lado de fora, foi a pessoa que escreveu. Pode estar errado, e pode ser de propósito.

```animacao
foto-no-envelope-php
```

## O formulário

```html
<form method="post" enctype="multipart/form-data">
  <input type="file" name="foto" accept="image/*">
  <button>Enviar</button>
</form>
```

Sem o `enctype`, chega só o **nome** do arquivo. É o esquecimento número um.

## O que chega

```php mostra.php
<?php

$foto = $_FILES['foto'];
unset($foto['tmp_name']);
echo json_encode($foto, JSON_PRETTY_PRINT), "\n";
```

```bash
curl -F foto=@vovo.jpg http://localhost:8000/mostra.php
```

```text saída
{
    "name": "vovo.jpg",
    "full_path": "vovo.jpg",
    "type": "image\/jpeg",
    "error": 0,
    "size": 715
}
```

| Campo | Confie? |
| --- | --- |
| `name`, `type` | **Não.** Vieram do navegador |
| `size` | Sim, o PHP mediu |
| `error` | Sim. Zero é “chegou bem” |
| `tmp_name` | Sim: onde está o arquivo temporário |

## Receber com cuidado

```php envia.php
<?php
declare(strict_types=1);

const TIPOS = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];
const MAXIMO = 2 * 1024 * 1024;

function guardarFoto(array $foto, string $pasta): string
{
    if ($foto['error'] !== UPLOAD_ERR_OK) {
        throw new RuntimeException(match ($foto['error']) {
            UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE => 'Arquivo grande demais.',
            UPLOAD_ERR_NO_FILE => 'Escolha um arquivo.',
            default => 'O envio falhou. Tente de novo.',
        });
    }
    if ($foto['size'] > MAXIMO) {
        throw new RuntimeException('No máximo 2 MB.');
    }

    $tipo = new finfo(FILEINFO_MIME_TYPE)->file($foto['tmp_name']);
    $extensao = TIPOS[$tipo] ?? throw new RuntimeException('Envie JPG, PNG ou WebP.');

    $nome = bin2hex(random_bytes(16)) . ".$extensao";
    if (!move_uploaded_file($foto['tmp_name'], "$pasta/$nome")) {
        throw new RuntimeException('Não consegui guardar.');
    }

    return $nome;
}

try {
    $nome = guardarFoto($_FILES['foto'] ?? ['error' => UPLOAD_ERR_NO_FILE], __DIR__ . '/fotos');
    echo 'Guardada com ', strlen($nome), " letras no nome\n";
} catch (RuntimeException $erro) {
    http_response_code(422);
    echo $erro->getMessage(), "\n";
}
```

Uma foto, um arquivo que só **diz** ser foto e nenhum arquivo:

```text saída
Guardada com 36 letras no nome
Envie JPG, PNG ou WebP.
Escolha um arquivo.
```

O segundo se chamava `truque.jpg` e era um texto. O `finfo` leu o **conteúdo**, e não o nome.

## Por que não usar o nome original

- Dois clientes mandam `foto.jpg`, e um apaga o do outro
- O nome pode ter `../`, para tentar sair da pasta
- Pode terminar em `.php`, e o servidor **executaria** o arquivo

Um nome sorteado resolve os três. Se precisar mostrar o original, guarde-o no banco.

## Os limites do PHP

Quatro ajustes do [php.ini](/conceitos/php-ini) mandam aqui: `upload_max_filesize` (cada arquivo), `post_max_size` (o envio todo), `max_file_uploads` e `max_execution_time`. Se o envio passa do `post_max_size`, `$_POST` e `$_FILES` chegam **vazios**, sem erro. É um mistério clássico.

- [ ] A pasta das fotos fica fora do alcance direto, ou nela não roda PHP
- [ ] O tipo vem do conteúdo
- [ ] Há limite de tamanho no PHP e no código

> [!nao] Muitas fotos, ou muito grandes
>
> Guardar no próprio servidor complica quando houver dois. Serviços como o S3 recebem direto do navegador, e você guarda só o endereço.

> [!atencao] Conferir só a extensão
>
> `str_ends_with($nome, '.jpg')` acredita no que está escrito do lado de fora do envelope.
