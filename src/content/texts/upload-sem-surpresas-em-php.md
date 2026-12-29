> [!definicao]
>
> Validar um **arquivo enviado** é decidir se ele é mesmo o que diz ser e guardá-lo em um lugar onde, mesmo que não seja, não faça mal.

> [!analogia] A fruta na alfândega
>
> Na caixa está escrito “maçãs”. O fiscal não lê a etiqueta: ele **abre** a caixa. São maçãs? Ainda assim não seguem naquela caixa: ele as lava, põe em uma caixa **do posto** e cola uma etiqueta **do posto**. Se havia algo entre as maçãs, ficou para trás com a caixa velha.

```animacao
fruta-na-alfandega-php
```

## O que pode dar errado

| Chega | Se você não cuidar |
| --- | --- |
| Um arquivo de código com nome de foto | O servidor o **executa** |
| Um SVG ou HTML | Roda script na página de quem abrir |
| Uma imagem de 40 mil pixels | A memória acaba |
| Um nome com `..` ou igual a outro | Grava por cima do que não devia |
| Mil arquivos | O disco enche |

O primeiro é o mais grave. Acontece quando três descuidos se juntam: aceitar qualquer arquivo, guardar com o nome recebido e guardar em uma pasta onde o PHP roda.

## A verificação

```php Foto.php
<?php
declare(strict_types=1);

final class FotoRecusada extends DomainException {}

final class Foto
{
    private const int MAXIMO_BYTES = 5_000_000;
    private const int MAXIMO_PIXELS = 24_000_000;

    /** Confere, refaz e devolve o nome novo. */
    public static function guardar(string $origem, string $pasta): string
    {
        if (filesize($origem) > self::MAXIMO_BYTES) {
            throw new FotoRecusada('Passa de 5 MB');
        }

        $tipo = new finfo(FILEINFO_MIME_TYPE)->file($origem);
        if (!in_array($tipo, ['image/jpeg', 'image/png', 'image/webp'], true)) {
            throw new FotoRecusada("Não é foto: $tipo");
        }

        $medidas = getimagesize($origem);
        if ($medidas === false || $medidas[0] * $medidas[1] > self::MAXIMO_PIXELS) {
            throw new FotoRecusada('Medidas inválidas');
        }

        $imagem = @imagecreatefromstring(file_get_contents($origem))
            ?: throw new FotoRecusada('Arquivo estragado');

        $nome = bin2hex(random_bytes(16)) . '.webp';
        imagewebp($imagem, "$pasta/$nome", 82);

        return $nome;
    }
}
```

A ordem importa: primeiro o que é barato. As medidas são lidas do começo do arquivo, **antes** de abrir a imagem inteira na memória.

## Pondo à prova

```php provar.php
<?php
declare(strict_types=1);

require 'Foto.php';

is_dir('guardadas') || mkdir('guardadas');

$im = imagecreatetruecolor(300, 200);
imagepng($im, 'rosa.png');
file_put_contents('rosa-com-bilhete.png', file_get_contents('rosa.png') . 'BILHETE ESCONDIDO');
file_put_contents('lista.jpg', "rosa;5\nlírio;12\n");
file_put_contents('desenho.png', '<svg xmlns="http://www.w3.org/2000/svg"></svg>');

foreach (['rosa.png', 'lista.jpg', 'desenho.png', 'rosa-com-bilhete.png'] as $arquivo) {
    try {
        $nome = Foto::guardar($arquivo, 'guardadas');
        $resta = str_contains(file_get_contents("guardadas/$nome"), 'BILHETE') ? 'com' : 'sem';
        echo str_pad($arquivo, 22), 'guardada como ', preg_replace('/^(.{4}).*(\..*)$/', '$1…$2', $nome), ", $resta bilhete\n";
    } catch (FotoRecusada $e) {
        echo str_pad($arquivo, 22), $e->getMessage(), "\n";
    }
}
```

Rodando com `php provar.php`:

```text saída
rosa.png              guardada como (sorteado).webp, sem bilhete
lista.jpg             Não é foto: text/plain
desenho.png           Não é foto: image/svg+xml
rosa-com-bilhete.png  guardada como (sorteado).webp, sem bilhete
```

O caso interessante é o último. O arquivo **era** uma foto válida, com algo grudado no fim. O `finfo` disse “png”, e com razão. Ao **refazer** a imagem, só os pontos coloridos foram copiados. O bilhete ficou na caixa velha.

De quebra, somem os dados escondidos na foto do celular, como o **lugar** onde ela foi tirada. A Marta agradece.

## Onde guardar

```arvore
loja/
  public/  # o Nginx atende só daqui
    index.php
  storage/
    fotos/  # fora do alcance do endereço
      a81f….webp
```

Quem entrega a foto é uma rota sua, ou o Nginx com uma pasta em que o PHP **não roda**:

```nginx
location /fotos/ {
    alias /loja/storage/fotos/;
    add_header X-Content-Type-Options nosniff always;
    location ~ \.php$ { deny all; }
}
```

`nosniff` diz ao navegador: “acredite no tipo que eu informei e não tente adivinhar”.

## Outros arquivos

- **PDF.** Você não consegue refazer com facilidade. Confira com `finfo`, guarde fora da pasta pública e entregue com `Content-Disposition: attachment`.
- **Planilha e ZIP.** São arquivos comprimidos: um pequeno pode virar gigante. Limite o tamanho **depois** de aberto e a quantidade de itens.
- **SVG.** É código. Recuse, ou transforme em PNG.
- **Muito sensível?** Passe um antivírus, como o ClamAV, em uma fila, antes de liberar.

## Como perceber

Na pasta de fotos, qualquer arquivo que não termine em `.webp` está errado. Um `find` agendado acha isso em um segundo:

```bash
find storage/fotos -type f ! -name '*.webp'
```

E um pedido a `/fotos/…​.php` no registro do Nginx é alguém testando.

## O que fica

- [ ] Não uso o nome nem o tipo que vieram.
- [ ] Imagem é refeita.
- [ ] A pasta de envios não executa nada.
- [ ] Há limite de tamanho, de pixels e de quantidade por pessoa.

> [!nao] `getimagesize` basta?
>
> Não. Ele lê o começo do arquivo e se dá por satisfeito. O manual do PHP avisa para não usá-lo como prova de que é uma imagem. Aqui ele só mede.

> [!atencao] Lembre assim
>
> Abra a caixa, lave a fruta, e ponha na **sua** caixa.
