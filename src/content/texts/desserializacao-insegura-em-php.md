> [!definicao]
>
> **Serializar** é transformar um valor do PHP em texto. **Desserializar** é o caminho de volta. No PHP, a volta não traz só dados: ela **monta objetos** de qualquer classe do projeto, e certos métodos desses objetos rodam sem ninguém chamar.

> [!analogia] O móvel que se monta sozinho
>
> Chegam duas caixas. A primeira traz tábuas e parafusos: você olha e decide o que fazer. A segunda tem uma etiqueta: **“abra, e eu me monto e ligo na tomada”**. Se quem mandou foi a sua fábrica, ótimo. Se a caixa apareceu na porta, sem remetente, você abriria?

```animacao
movel-que-se-monta-php
```

## O que acontece na volta

```php volta.php
<?php
declare(strict_types=1);

final class RelatorioTemporario
{
    public string $arquivo = 'vendas.tmp';

    public function __destruct()
    {
        echo "(limpando {$this->arquivo})\n";
    }
}

$texto = 'O:19:"RelatorioTemporario":1:{s:7:"arquivo";s:9:"outro.txt";}';

$objeto = unserialize($texto);
echo get_class($objeto), "\n";
unset($objeto);
```

Rodando com `php volta.php`:

```text saída
RelatorioTemporario
(limpando outro.txt)
```

Leia com calma. Ninguém escreveu `new RelatorioTemporario`. O **texto** disse qual classe criar e com que valor. Quando o objeto acabou, o `__destruct` rodou com `outro.txt`, escolhido por quem escreveu o texto.

Aqui ele só imprime. Em um projeto com dezenas de bibliotecas, há classes que apagam, gravam ou enviam coisas nesses métodos automáticos. É daí que vem o perigo: nem é o seu código.

## Conserto 1: JSON

Para dados que vêm de fora, ou que vão e voltam, use JSON. Ele só traz textos, números e listas. Não conhece classes.

```php json.php
<?php
declare(strict_types=1);

final readonly class Carrinho
{
    /** @param array<string, int> $itens */
    private function __construct(public array $itens) {}

    public static function doTexto(string $json): self
    {
        $dados = json_decode($json, true, 8, JSON_THROW_ON_ERROR);

        foreach ($dados as $flor => $qtd) {
            if (!is_string($flor) || !is_int($qtd) || $qtd < 1) {
                throw new InvalidArgumentException('Carrinho inválido');
            }
        }

        return new self($dados);
    }
}

print_r(Carrinho::doTexto('{"rosa": 12, "lírio": 2}')->itens);
```

Rodando com `php json.php`:

```text saída
Array
(
    [rosa] => 12
    [lírio] => 2
)
```

Quem dá o `new` é **você**, depois de conferir.

## Conserto 2: proibir classes

Há um sistema antigo que só fala `serialize`? Aceite dados simples e nenhum objeto:

```php semclasses.php
<?php
declare(strict_types=1);

final class RelatorioTemporario
{
    public string $arquivo = 'vendas.tmp';

    public function __destruct()
    {
        echo "(limpando {$this->arquivo})\n";
    }
}

$texto = 'O:19:"RelatorioTemporario":1:{s:7:"arquivo";s:9:"outro.txt";}';

$valor = unserialize($texto, ['allowed_classes' => false]);

echo get_class($valor), "\n";
print_r(unserialize('a:1:{s:4:"rosa";i:12;}', ['allowed_classes' => false]));
```

Rodando com `php semclasses.php`:

```text saída
__PHP_Incomplete_Class
Array
(
    [rosa] => 12
)
```

A classe virou uma casca, `__PHP_Incomplete_Class`, sem nenhum método. Nada rodou.

## Conserto 3: assinar

O texto é seu, mas dorme em um lugar que não controla: um cookie, uma fila, um cache dividido com outros. Junte uma **assinatura** e confira antes de abrir:

```php assinar.php
<?php
declare(strict_types=1);

function fechar(array $dados, string $chave): string
{
    $texto = json_encode($dados, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE);

    return hash_hmac('sha256', $texto, $chave) . '.' . $texto;
}

function abrir(string $pacote, string $chave): ?array
{
    [$selo, $texto] = explode('.', $pacote, 2) + [1 => ''];

    return hash_equals(hash_hmac('sha256', $texto, $chave), $selo)
        ? json_decode($texto, true, 8, JSON_THROW_ON_ERROR)
        : null;
}

$chave = random_bytes(32);
$pacote = fechar(['rosa' => 12], $chave);

var_dump(abrir($pacote, $chave));
var_dump(abrir(str_replace('12', '99', $pacote), $chave));
```

Rodando com `php assinar.php`:

```text saída
array(1) {
  ["rosa"]=>
  int(12)
}
NULL
```

Primeiro o selo, depois abrir. Nessa ordem.

## Onde ele se esconde

- Cookies e campos escondidos com `serialize`, em sistemas antigos.
- Caches e filas em um Redis **sem senha**, aberto à rede.
- `unserialize(base64_decode(...))`: o base64 não protege nada, só embaralha.
- Arquivos `.phar`: até o PHP 7.4, abrir um já desserializava. Do 8.0 em diante, não.

A sessão também é gravada nesse formato. Tudo bem: ela mora no **seu** servidor.

## Como perceber

Textos que começam com `O:` seguido de número, em cookies, formulários ou parâmetros. Em base64, começam com `Tzo`. Se o seu sistema não usa isso, qualquer um deles é estranho. No registro, procure erros que citem `unserialize()` ou `__PHP_Incomplete_Class`.

## O que fica

- [ ] Procurei `unserialize(` no projeto. Cada um tem `allowed_classes`.
- [ ] Nada que vem do navegador passa por ele.
- [ ] O Redis e a fila têm senha e não atendem a internet.
- [ ] As dependências estão em dia.

> [!nao] E o `serialize` de uso interno?
>
> Guardar um objeto no **seu** cache, com `serialize`, é comum e aceitável. Só lembre: quem conseguir escrever naquele cache consegue rodar código. Trate o acesso a ele com o mesmo cuidado que o acesso ao servidor.

> [!atencao] Lembre assim
>
> Tábuas e parafusos, aceito. Caixa que se liga sozinha, só da minha fábrica.
