> [!definicao]
>
> Uma **rota** liga um endereço a um método. No Symfony, ela é um atributo escrito logo acima dele. O **controlador** é a classe com esses métodos, e cada um recebe a requisição e devolve uma resposta.

> [!analogia] O prédio com nome na porta
>
> Em alguns prédios, há uma lista na portaria: “dentista, sala 12”. Aqui, a placa está **na porta** da sala. Quem muda o dentista de sala leva a placa junto, e a lista nunca fica desatualizada. E, se alguém quiser a lista, o porteiro caminha pelo corredor lendo as portas.

```animacao
placa-na-porta-php
```

## A placa na porta

```php src/Controller/FlorController.php
<?php

namespace App\Controller;

use App\Dto\NovaFlor;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpKernel\Attribute\MapQueryParameter;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Routing\Requirement\Requirement;

#[Route('/flores', name: 'flor_')]
final class FlorController extends AbstractController
{
    private const FLORES = [1 => 'rosa', 2 => 'lírio', 3 => 'cravo'];

    #[Route('', name: 'lista', methods: ['GET'])]
    public function lista(#[MapQueryParameter] int $limite = 10): JsonResponse
    {
        return $this->json(array_slice(self::FLORES, 0, $limite));
    }

    #[Route('/{id}', name: 'ver', requirements: ['id' => Requirement::POSITIVE_INT], methods: ['GET'])]
    public function ver(int $id): JsonResponse
    {
        $flor = self::FLORES[$id] ?? throw $this->createNotFoundException('Flor não encontrada');

        return $this->json(['flor' => $flor, 'endereco' => $this->generateUrl('flor_ver', ['id' => $id])]);
    }

    #[Route('', name: 'criar', methods: ['POST'])]
    public function criar(#[MapRequestPayload] NovaFlor $nova): JsonResponse
    {
        return $this->json($nova, 201);
    }
}
```

```php src/Dto/NovaFlor.php
<?php

namespace App\Dto;

use Symfony\Component\Validator\Constraints as Assert;

final readonly class NovaFlor
{
    public function __construct(
        #[Assert\NotBlank]
        #[Assert\Length(max: 60)]
        public string $nome,

        #[Assert\Positive]
        public int $centavos,
    ) {}
}
```

A rota da classe serve de começo para todas. O nome completo da segunda é `flor_ver`.

## Ver funcionando

```bash saída
$ php bin/console debug:router
 ------------ -------- --------------
  Name         Method   Path
 ------------ -------- --------------
  flor_lista   GET      /flores
  flor_ver     GET      /flores/{id}
  flor_criar   POST     /flores
 ------------ -------- --------------

$ curl /flores?limite=2
["rosa","l\u00edrio"]
$ curl /flores/2
{"flor":"l\u00edrio","endereco":"\/flores\/2"}
$ curl /flores/abc
404
$ curl -X POST /flores  (centavos negativo)
422 Validation Failed
  nome: This value should not be blank.
  centavos: This value should be positive.
```

- `/flores/abc` deu **404** sem chegar ao método: o endereço só aceita número.
- O POST errado foi barrado **antes** do método, com a lista dos dois campos.

## Peça pelo tipo

O método diz do que precisa, e o Symfony entrega:

| Parâmetro | Recebe |
| --- | --- |
| `Request $request` | A requisição inteira |
| `int $id` | O pedaço do endereço |
| `#[MapQueryParameter] int $pagina` | O que vem depois do `?` |
| `#[MapRequestPayload] NovaFlor $x` | O corpo, convertido e validado |
| `Flor $flor` | A entidade com aquele `id`, buscada no banco |
| `#[CurrentUser] User $eu` | Quem entrou |
| `LoggerInterface $log` | Um [serviço](/conceitos/injecao-de-dependencia-no-symfony) |

O `Flor $flor` já devolve 404 se não existir.

## Endereço pelo nome

`generateUrl('flor_ver', ['id' => 2])` ou, no Twig, `{{ path('flor_ver', {id: 2}) }}`. Se um dia `/flores` virar `/catalogo`, muda-se uma linha.

## O que o `AbstractController` dá

`render`, `json`, `redirectToRoute`, `addFlash`, `createNotFoundException`, `denyAccessUnlessGranted`. São atalhos. O controlador funciona sem ele, com tudo recebido por fora. Muita gente faz assim em projetos maiores.

## Um método por classe

Para telas com muita coisa, uma classe com um `__invoke` só:

```php
#[Route('/pedidos/{id}/cancelar', methods: ['POST'])]
final class CancelarPedidoController
```

O nome do arquivo já conta o que faz.

## Magro

O controlador **recebe, chama e devolve**. Regra de desconto, baixa de estoque e e-mail moram em outra classe. A medida: se ele tem mais de umas quinze linhas, algo pode sair dali.

## O que fica

- [ ] Toda rota tem nome e método HTTP.
- [ ] Os dados chegam em um objeto validado.
- [ ] Os números do endereço têm `requirements`.
- [ ] Nenhuma regra do negócio no controlador.

> [!nao] Duas rotas servem para o mesmo endereço
>
> Vale a primeira encontrada. `/flores/novidades` cairia em `/flores/{id}` se o `id` aceitasse texto. O `requirements` evita; há também `priority`.

> [!atencao] Lembre assim
>
> A placa está na porta. Mudou de sala, ela vai junto.
