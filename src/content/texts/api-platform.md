> [!definicao]
>
> O **API Platform** é um conjunto sobre o Symfony para criar APIs. Você descreve o recurso em uma classe, e ele monta rotas, conversão, validação, paginação e documentação. Também funciona no Laravel.

> [!analogia] A máquina de fazer pão
>
> Farinha, água, fermento, aperte o botão. Sai um pão honesto, todo dia, sem você sovar nada. Quer com nozes? Há uma gaveta para isso, na hora certa. Só não ponha **o saco inteiro** de farinha lá dentro, com barbante e etiqueta, porque ela assa o que receber.

```animacao
maquina-de-fazer-pao-php
```

## O caminho curto

```php
#[ApiResource]
#[ORM\Entity]
class Flor { /* ... */ }
```

Pronto: listar, ver, criar, mudar e apagar, com documentação. É impressionante, e é uma **armadilha**. A forma da sua API passou a ser a forma da sua tabela. Um campo novo no banco aparece na internet. E `DELETE /flores/1` existe, sem ninguém ter pedido.

Serve para protótipo e para uso interno.

## O caminho que dura

Uma classe para a porta, e nela só o que você quer mostrar:

```php src/ApiResource/FlorDaVitrine.php
<?php

namespace App\ApiResource;

use ApiPlatform\Metadata\ApiProperty;
use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\Get;
use ApiPlatform\Metadata\GetCollection;
use ApiPlatform\Metadata\Post;
use App\State\GuardarFlor;
use App\State\LerFlores;
use Symfony\Component\Validator\Constraints as Assert;

#[ApiResource(
    shortName: 'Flor',
    operations: [
        new GetCollection(uriTemplate: '/flores'),
        new Get(uriTemplate: '/flores/{id}'),
        new Post(uriTemplate: '/flores', processor: GuardarFlor::class),
    ],
    provider: LerFlores::class,
)]
final class FlorDaVitrine
{
    public function __construct(
        #[ApiProperty(identifier: true, writable: false)]
        public ?int $id = null,

        #[Assert\NotBlank(message: 'Diga o nome da flor.')]
        #[Assert\Length(max: 60)]
        public string $nome = '',

        #[Assert\Positive(message: 'O preço precisa ser maior que zero.')]
        public int $centavos = 0,
    ) {}
}
```

Três operações. `DELETE` não está na lista, logo não existe.

## Quem traz e quem grava

O **provider** responde às leituras. O **processor**, às escritas. São classes suas, com o que você quiser dentro:

```php src/State/LerFlores.php
<?php

namespace App\State;

use ApiPlatform\Metadata\CollectionOperationInterface;
use ApiPlatform\Metadata\Operation;
use ApiPlatform\State\ProviderInterface;
use App\ApiResource\FlorDaVitrine;

/** @implements ProviderInterface<FlorDaVitrine> */
final readonly class LerFlores implements ProviderInterface
{
    public function __construct(private Caderno $caderno) {}

    public function provide(Operation $operation, array $uriVariables = [], array $context = []): array|object|null
    {
        return $operation instanceof CollectionOperationInterface
            ? $this->caderno->todas()
            : $this->caderno->achar((int) $uriVariables['id']);
    }
}
```

```php src/State/GuardarFlor.php
<?php

namespace App\State;

use ApiPlatform\Metadata\Operation;
use ApiPlatform\State\ProcessorInterface;
use App\ApiResource\FlorDaVitrine;

/** @implements ProcessorInterface<FlorDaVitrine, FlorDaVitrine> */
final readonly class GuardarFlor implements ProcessorInterface
{
    public function __construct(private Caderno $caderno) {}

    public function process(mixed $data, Operation $operation, array $uriVariables = [], array $context = []): FlorDaVitrine
    {
        return $this->caderno->guardar($data);   // aqui entraria o caso de uso
    }
}
```

```bash saída
$ curl /api/flores
[{"id":1,"nome":"rosa","centavos":550}]
200

$ curl -X POST /api/flores  {nome: tulipa, centavos: 900}
{"id":2,"nome":"tulipa","centavos":900}
201

$ curl -X POST /api/flores  {nome: vazio, centavos: 0}
nome: Diga o nome da flor.
centavos: O preço precisa ser maior que zero.
422

$ curl -X DELETE /api/flores/1
405

$ curl /api/docs.jsonopenapi   (os caminhos)
/api/flores  get post
/api/flores/{id}  get
```

O `DELETE` recebeu **405**: o endereço existe, a operação não. A documentação já sabe das três.

Em `/api`, no navegador, há uma página para explorar e experimentar.

## O que vem pronto

- **Páginas**, ligadas por padrão. `?page=2`.
- **Filtros**: `#[QueryParameter]` para busca, ordem e intervalo.
- **Permissões** por operação: `security: "is_granted('ROLE_GERENTE')"`.
- **Vários formatos** da mesma API: JSON, JSON-LD, JSON:API, CSV, GraphQL.
- **Testes**: `ApiTestCase`, com `assertMatchesResourceItemJsonSchema`.

O padrão dele é o **JSON-LD com Hydra**, um formato em que a resposta explica a si mesma, com endereços para o que se pode fazer. Se os seus clientes não o usam, deixe só `json`, como no exemplo.

## Quando a ação não é um cadastro

“Cancelar o pedido” não é um `PATCH` em `status`. Faça uma operação:

```php
new Post(uriTemplate: '/pedidos/{id}/cancelar', input: false, processor: CancelarPedido::class)
```

## Vale?

| Vale | Pense duas vezes |
| --- | --- |
| Muitos recursos parecidos | Cinco rotas, cada uma de um jeito |
| A documentação importa | Ninguém no time conhece a ferramenta |
| Parceiros usam a API | A API é só do seu site |

Há uma curva para aprender. No começo você anda rápido, depois briga com ela por um dia e, passado isso, anda rápido de novo.

## O que fica

- [ ] A API tem classes próprias, e não as entidades.
- [ ] Cada operação foi escolhida.
- [ ] Escrita passa por um processor meu.
- [ ] Permissão em cada operação que grava.

> [!nao] E a versão 2 da API?
>
> Outra classe na porta, `FlorDaVitrineV2`, com o mesmo provider. É por isso que separar da entidade vale a pena.

> [!atencao] Lembre assim
>
> Aperte o botão e sai pão. Mas escolha o que entra na máquina.
