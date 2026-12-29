> [!definicao]
>
> O PHP não desenha PDF sozinho. Uma **biblioteca** lê o seu HTML e monta as páginas. Para imagens, a extensão **GD** abre, reduz, recorta e grava em outro formato.

> [!analogia] A gráfica do bairro
>
> O Nino não imprime cartões. Ele leva o **modelo** à gráfica, e ela devolve pronto. A gráfica simples faz rápido e barato, e não acerta aquele degradê complicado. A grande faz igualzinho à tela, demora e cobra mais. E ninguém espera **de pé no balcão**: deixa-se o pedido e volta-se depois.

```animacao
grafica-do-bairro-php
```

## Um recibo em PDF

```bash
composer require dompdf/dompdf
```

```php recibo.php
<?php
declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Dompdf\Dompdf;
use Dompdf\Options;

$cliente = 'Marta <Lima>';
$itens = [['Rosa', 12, 550], ['Lírio', 2, 1200]];

$linhas = '';
$total = 0;
foreach ($itens as [$flor, $qtd, $preco]) {
    $total += $qtd * $preco;
    $linhas .= sprintf('<tr><td>%s</td><td>%d</td><td>R$ %s</td></tr>',
        htmlspecialchars($flor), $qtd, number_format($qtd * $preco / 100, 2, ',', '.'));
}

$html = '<style>body { font-family: "DejaVu Sans" } td { padding: 4px 12px }</style>'
    . '<h1>Recibo 1042</h1><p>' . htmlspecialchars($cliente) . '</p>'
    . "<table>$linhas</table>"
    . '<p>Total: R$ ' . number_format($total / 100, 2, ',', '.') . '</p>';

$pdf = new Dompdf((new Options())->setIsRemoteEnabled(false));
$pdf->loadHtml($html);
$pdf->setPaper('A5');
$pdf->render();

file_put_contents('recibo.pdf', $pdf->output());

echo substr(file_get_contents('recibo.pdf'), 0, 8), "\n";
echo $pdf->getCanvas()->get_page_count(), " página\n";
```

Rodando com `php recibo.php`:

```text saída
%PDF-1.7
1 página
```

- `DejaVu Sans` tem todos os acentos. As fontes padrão de PDF não têm.
- `htmlspecialchars` vale aqui também: o nome do cliente é texto de fora.
- `isRemoteEnabled` desligado: o HTML não pode mandar o servidor buscar endereços.

Para o navegador baixar, mande o cabeçalho antes:

```php
header('Content-Type: application/pdf');
header('Content-Disposition: attachment; filename="recibo-1042.pdf"');
echo $pdf->output();
```

## Qual ferramenta

| Ferramenta | Boa para | Limite |
| --- | --- | --- |
| **Dompdf** | Recibo, etiqueta, contrato simples | CSS moderno fica de fora |
| **mPDF** | Livro, cabeçalho e rodapé, muitos idiomas | HTML próprio dela |
| **Browsershot** | PDF idêntico à página, com gráficos | Exige um Chrome no servidor |

No Dompdf, faça as colunas com `<table>`. `flex` e `grid` não funcionam direito.

## A foto grande demais

A foto do celular tem 4000 pixels de largura. A vitrine mostra 400. Mandar a original gasta a internet do cliente à toa.

```php reduzir.php
<?php
declare(strict_types=1);

function reduzir(string $de, string $para, int $largura): void
{
    [$l, $a] = getimagesize($de) ?: throw new RuntimeException('Não é imagem');

    if ($l * $a > 30_000_000) {
        throw new RuntimeException('Imagem grande demais');
    }

    $original = imagecreatefromstring(file_get_contents($de));
    $menor = imagescale($original, $largura);
    imagewebp($menor, $para, quality: 80);
}

reduzir('original.jpg', 'vitrine.webp', 400);

foreach (['original.jpg', 'vitrine.webp'] as $f) {
    [$l, $a] = getimagesize($f);
    printf("%-13s %dx%d  %d KB\n", $f, $l, $a, filesize($f) / 1024);
}
printf("memória: %d MB\n", memory_get_peak_usage() / 1048576);
```

Rodando com `php reduzir.php`:

```text saída
original.jpg  4000x3000  7140 KB
vitrine.webp  400x300  74 KB
memória: 54 MB
```

**WebP** é um formato de imagem mais leve, aceito por todos os navegadores atuais. No Docker, ligue o suporte ao instalar a GD: `docker-php-ext-configure gd --with-jpeg --with-webp`.

:::nota
A memória depende dos **pixels**, e não do tamanho do arquivo: cerca de 4 bytes por pixel. Uma foto de 12 milhões de pixels ocupa quase 50 MB aberta. Por isso o limite antes de abrir.
:::

## Regravar também protege

Ao abrir e gravar de novo, você joga fora o que veio escondido no arquivo: a localização de onde a foto foi tirada e qualquer coisa grudada no fim. Faça isso com **toda** imagem enviada por visitante.

A biblioteca **Intervention Image** faz o mesmo com menos linhas, e ainda gira a foto que veio deitada do celular.

## Fora da página

Um PDF leva de décimos a segundos. Gere em uma **fila**, um programa separado que trabalha em paralelo, e avise quando ficar pronto. Quem clicou não fica olhando a tela girar.

## O que fica

- [ ] Texto escapado no HTML do PDF.
- [ ] Busca de endereços externos desligada.
- [ ] Limite de pixels antes de abrir.
- [ ] A foto original fica guardada; a vitrine usa a reduzida.

> [!nao] Preciso mesmo de PDF?
>
> Um recibo em HTML, com um CSS para impressão, resolve muito caso: o próprio navegador salva em PDF. PDF gerado vale quando o arquivo precisa ser **guardado** ou enviado.

> [!atencao] Lembre assim
>
> Leve o modelo à gráfica e volte depois. Não espere no balcão.
