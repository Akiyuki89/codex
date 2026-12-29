> [!definicao]
>
> Um **pacote** é uma pasta com código e um `composer.json` que diz o nome, o que exige e onde estão as classes. Publicar é colocá-lo em um repositório Git e registrá-lo no **Packagist**.

> [!analogia] A muda para o vizinho
>
> A roseira do Nino pegou bem, e os vizinhos querem. Ele não arranca o canteiro: separa **uma muda**, põe em um vaso com terra própria e um papel: “sol da manhã, água dia sim, dia não”. Ela tem de viver **longe do quintal dele**. Se precisar da torneira do Nino, não é muda, é galho.

```animacao
muda-para-o-vizinho-php
```

## Quando vale

Você copiou a classe `Cep` do projeto A para o B. Corrigiu um defeito no B. O A continua com ele. Na **terceira** cópia, faça um pacote.

## A pasta

```arvore
cep/
├── src/
│   └── Cep.php
├── tests/
│   └── CepTest.php
├── composer.json
├── README.md  # como instalar e usar
├── CHANGELOG.md  # o que mudou em cada versão
└── LICENSE  # o que os outros podem fazer
```

```json cep/composer.json
{
    "name": "nino/cep",
    "description": "CEP que nunca é inválido",
    "type": "library",
    "license": "MIT",
    "require": {
        "php": "^8.3"
    },
    "autoload": {
        "psr-4": { "Nino\\Cep\\": "src/" }
    }
}
```

```php cep/src/Cep.php
<?php
declare(strict_types=1);

namespace Nino\Cep;

final readonly class Cep implements \Stringable
{
    public string $numeros;

    public function __construct(string $texto)
    {
        $numeros = preg_replace('/\D/', '', $texto) ?? '';

        if (strlen($numeros) !== 8) {
            throw new \InvalidArgumentException("CEP deve ter 8 números: $texto");
        }

        $this->numeros = $numeros;
    }

    public function __toString(): string
    {
        return substr($this->numeros, 0, 5) . '-' . substr($this->numeros, 5);
    }
}
```

Sem licença, ninguém pode usar legalmente. A **MIT** diz, em resumo: use à vontade, sem garantia.

## Provar em casa

Antes de publicar, instale de uma pasta ao lado:

```json loja/composer.json
{
    "name": "nino/loja",
    "repositories": [
        { "type": "path", "url": "../cep" }
    ],
    "require": {
        "nino/cep": "@dev"
    }
}
```

```php loja/index.php
<?php
declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Nino\Cep\Cep;

echo new Cep('11060002'), "\n";
```

Rodando com `php loja/index.php`:

```text saída
  - Installing nino/cep (dev-main da4a81b): Symlinking from ../cep
11060-002
```

O Composer criou um **atalho** para a pasta: mexeu no pacote, a loja vê na hora.

## Publicar

```bash
git tag v1.0.0
git push --tags
```

Depois, no `packagist.org`: entre, envie o endereço do repositório e pronto. A cada etiqueta nova, sai uma versão nova. O Composer lê o número da **etiqueta**: não escreva `version` no arquivo.

:::perigo
Etiqueta publicada não se move. Se a 1.0.0 saiu errada, publique a 1.0.1. Trocar o conteúdo de uma versão quebra quem já a tem no lock e parece ataque.
:::

## A promessa

| Mudou | Número |
| --- | --- |
| Corrigi um defeito | 1.0.**1** |
| Novo método, sem mexer nos outros | 1.**1**.0 |
| Tirei ou mudei algo que usavam | **2**.0.0 |

Tudo o que é `public` faz parte da promessa. Por isso, em um pacote, comece fechado: `final`, `private`, e uma marca `@internal` no que não é para os outros.

## Só da empresa

Nem todo pacote é público. As opções:

- **`path`**: tudo no mesmo repositório.
- **`vcs`**: aponta para um Git privado.
- **Private Packagist** ou **Satis**: um catálogo próprio.

## Exigir pouco

- [ ] Aceito mais de uma versão do PHP, se der.
- [ ] Cada dependência minha vira dependência de todos. Dá para tirar?
- [ ] Peço **interfaces** (PSR-3), e não uma biblioteca de registro.
- [ ] Os testes rodam em todas as versões que prometo.

## O que vai no pacote

Quem instala não precisa dos seus testes. Um arquivo `.gitattributes` tira do download:

```bash .gitattributes
/tests export-ignore
/.github export-ignore
/phpstan.neon export-ignore
```

> [!nao] Vou ter de dar suporte?
>
> Se for público, alguém vai pedir. Escreva no README o que esperar: “uso pessoal, respondo quando puder” é honesto e aceito.

> [!atencao] Lembre assim
>
> A muda vai com terra, vaso e bilhete. Se depende da sua torneira, ainda é galho.
