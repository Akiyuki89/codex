> [!definicao]
>
> **Coleta**, ou *web scraping*, é um programa que abre páginas e extrai informações delas. **`robots.txt`** é um arquivo que cada site publica para dizer o que robôs podem visitar.

> [!analogia] O visitante na biblioteca
>
> Quem quer copiar trechos pergunta a regra no balcão, usa crachá, pega **um livro por vez** e não rasga página. Quem entra correndo com vinte pessoas, esvazia a estante e não diz o nome é posto para fora, e com razão. A biblioteca é aberta ao público, e tem dono.

```animacao
visitante-na-biblioteca-php
```

## Antes do código

Responda por escrito. Se alguma resposta for ruim, pare aqui:

- [ ] Há uma API, um arquivo para baixar ou dados abertos? Quase sempre é mais simples e mais estável.
- [ ] Dá para **pedir**? Um e-mail resolve mais do que se imagina.
- [ ] O que dizem os termos de uso e o `robots.txt`?
- [ ] Precisa de login? Então as regras do contrato valem para você. Não contorne bloqueio nem CAPTCHA.
- [ ] Há dados de pessoas? A LGPD vale mesmo para o que está público: é preciso ter finalidade, base legal e cuidado.
- [ ] O conteúdo tem direito autoral? Preço é um fato. Texto e foto têm autor.
- [ ] O seu robô vai pesar no servidor deles?

Este texto não é orientação jurídica. Em projeto comercial, fale com quem entende.

## Ler o `robots.txt`

O exemplo visita um site de teste, no próprio computador:

```php regras.php
<?php

final class Regras
{
    /** @var list<string> */
    private array $proibidos = [];
    public private(set) float $espera = 1.0;

    public function __construct(string $texto)
    {
        $paraTodos = false;

        foreach (preg_split('/\R/', $texto) as $linha) {
            [$chave, $valor] = array_map('trim', explode(':', $linha, 2) + ['', '']);

            match (strtolower($chave)) {
                'user-agent' => $paraTodos = $valor === '*',
                'disallow' => $paraTodos && $valor !== '' ? $this->proibidos[] = $valor : null,
                'crawl-delay' => $paraTodos ? $this->espera = max(1.0, (float) $valor) : null,
                default => null,
            };
        }
    }

    public function permite(string $caminho): bool
    {
        return ! array_any($this->proibidos, fn (string $p) => str_starts_with($caminho, $p));
    }
}
```

É uma leitura simplificada: vale para as regras gerais, sem curingas nem `Allow`. Em um projeto real, use uma biblioteca que siga o padrão, a RFC 9309.

## Um robô educado

```php robo.php
<?php

use GuzzleHttp\Client;
use Symfony\Component\DomCrawler\Crawler;

require 'vendor/autoload.php';
require 'regras.php';

$site = $argv[1];
$http = new Client([
    'base_uri' => $site,
    'timeout' => 5,
    'http_errors' => false,
    'headers' => ['User-Agent' => 'RoboDoNino/1.0 (+https://exemplo.com.br/robo)'],
]);

$regras = new Regras((string) $http->get('/robots.txt')->getBody());
$caminho = '/flores/1';
$paginas = 0;

while ($caminho !== null && $paginas < 10) {
    if (! $regras->permite($caminho)) {
        echo "não permitido: $caminho\n";
        break;
    }

    sleep((int) ceil($regras->espera));
    $resposta = $http->get($caminho);

    if ($resposta->getStatusCode() !== 200) {
        echo "parei: {$resposta->getStatusCode()} em $caminho\n";
        break;
    }

    $pagina = new Crawler((string) $resposta->getBody());

    $pagina->filter('.flor')->each(function (Crawler $flor): void {
        $nome = trim($flor->filter('h2')->text(''));
        $texto = trim($flor->filter('[data-preco]')->text(''));
        $centavos = preg_match('/^R\$ ([\d.]+),(\d{2})$/u', $texto, $m)
            ? (int) (str_replace('.', '', $m[1]) . $m[2])
            : null;

        printf("%-7s %s\n", mb_str_pad($nome, 7), $centavos ?? "não entendi: $texto");
    });

    $proxima = $pagina->filter('a[rel=next]');
    $caminho = $proxima->count() ? $proxima->attr('href') : null;
    $paginas++;
}
```

Rodando com `php robo.php`:

```text saída
Rosa    650
Lírio   1200
Cravo   320
Tulipa  não entendi: sob consulta
/conta é permitido? não
```

O que o torna educado:

- **Diz quem é**, com um endereço para reclamações. Não finge ser um navegador.
- **Uma visita por vez**, com pausa. Um segundo parece pouco, e já evita quase todo problema.
- **Limite de páginas.** Um calendário com “próximo mês” não acaba nunca.
- **Para** ao primeiro erro. Se vier 429, “pedidos demais”, ou 503, espere o tempo do cabeçalho `Retry-After`.
- **Não segue** para onde o `robots.txt` diz não.

E, na tulipa, ele não inventou: “sob consulta” não é preço, e virou um aviso. **Valor que não foi entendido nunca deve virar zero.**

## Ler HTML

Use um leitor de HTML, e não expressões regulares: a ordem dos atributos muda, e a expressão quebra. O PHP 8.4 trouxe `Dom\HTMLDocument`, que lê HTML5 e aceita os mesmos seletores do CSS, sem instalar nada.

Prefira marcas estáveis: `data-preco`, `rel=next`, dados em `<script type="application/ld+json">`. Um caminho como “a terceira `div` dentro da segunda” quebra na semana seguinte.

Se a página monta tudo com JavaScript, o HTML vem vazio. Olhe a aba de rede do navegador: costuma haver um JSON por trás. Um navegador automático, como o Panther, é a última opção, por ser lento e pesado.

## Guardar e avisar

- Guarde o HTML original com a data. Se a leitura tinha um erro, você corrige **sem visitar de novo**.
- Use `ETag` e `If-Modified-Since`: se nada mudou, o site responde 304, sem corpo.
- Conte os itens por rodada. Caiu de 400 para 0? A página mudou, e o robô deve **gritar**, em vez de gravar o vazio.

> [!nao] Do outro lado do balcão
>
> Seu site também recebe robôs. Publique um `robots.txt`, limite pedidos por endereço e ofereça uma API ou um arquivo para quem tem um motivo bom. Muita coleta mal-educada acaba quando existe um caminho certo.

> [!atencao] O que fica
>
> API primeiro, permissão depois, código por último. Crachá, pausa, limite e cache. E o que o robô não entendeu, ele diz.
