> [!definicao]
>
> **Versionar** uma API é poder oferecer um formato novo sem derrubar quem usa o antigo. **Documentar** é escrever o que ela aceita e devolve, de um jeito que pessoas e programas leiam. O formato mais usado se chama **OpenAPI**.

> [!analogia] A tomada da parede
>
> Um dia o país trocou o formato das tomadas. Ninguém passou de madrugada arrancando as antigas. As duas conviveram **anos**, houve adaptador, houve aviso. Já trocar a cor do espelho da tomada nunca precisou de lei: nenhum aparelho liga pela cor.

```animacao
tomada-da-parede-php
```

## O que quebra e o que não quebra

| Mudança | Quebra? |
| --- | --- |
| Campo novo na resposta | Não |
| Campo **opcional** novo no pedido | Não |
| Rota nova | Não |
| Tirar ou renomear um campo | **Sim** |
| Mudar o tipo: `"12"` virou `12` | **Sim** |
| Campo que passou a ser obrigatório | **Sim** |
| Valor novo em uma lista fixa, como a situação | Costuma quebrar |

Combine desde o começo que o outro lado deve **ignorar** o que não conhece. Assim, quase toda mudança é das que não quebram, e a versão 2 demora anos para existir.

## Duas versões

```php routes/api.php
<?php

use App\Http\Resources\V1;
use App\Http\Resources\V2;
use App\Models\Pedido;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')
    ->middleware('cache.headers:no_store')
    ->group(function (): void {
        Route::get('/pedidos/{pedido}', fn (Pedido $pedido) => (new V1\PedidoResource($pedido))
            ->response()
            ->withHeaders([
                'Deprecation' => '@1798761600',
                'Sunset' => 'Thu, 01 Jul 2027 00:00:00 GMT',
                'Link' => '</docs/v2>; rel="successor-version"',
            ]));
    });

Route::prefix('v2')->group(function (): void {
    Route::get('/pedidos/{pedido}', fn (Pedido $pedido) => new V2\PedidoResource($pedido));
});
```

```bash saída
$ curl -i /api/v1/pedidos/1
HTTP/1.1 200 OK
Deprecation: @1798761600
Sunset: Thu, 01 Jul 2027 00:00:00 GMT
Link: </docs/v2>; rel="successor-version"
{"data":{"id":1,"total":"66.00"}}

$ curl -i /api/v2/pedidos/1
HTTP/1.1 200 OK
{"data":{"id":1,"total":{"centavos":6600,"moeda":"BRL"}}}
```

Aqui você vê o motivo da mudança: `"66.00"` era texto e virou um objeto. Só o **recurso** é diferente. A regra do negócio, as consultas e os modelos são os mesmos. Se você copiou o controlador inteiro para o v2, todo conserto passa a ser feito duas vezes.

`Deprecation` e `Sunset` são cabeçalhos padronizados: “isto está velho” e “será desligado nesta data”.

## Desligar uma versão

**A aposentadoria**

```fluxo
Anunciar | E-mail para quem usa, com a data
Marcar | Os dois cabeçalhos em toda resposta
Contar | Quem ainda chama? O registro diz
Falar | Com cada um que sobrou
Desligar | 410 Gone, com o endereço da nova
```

A contagem é o passo que todos esquecem. Sem ela, você desliga no escuro.

## Documentação que não mente

Uma página escrita à mão está certa no primeiro dia. O **Scramble** lê as suas rotas, validações e recursos e gera o arquivo OpenAPI:

```bash
composer require dedoc/scramble
```

```text saída
openapi 3.1.2
GET /v1/pedidos/{pedido} -> 200, 404
GET /v2/pedidos/{pedido} -> 200, 404

App.Http.Resources.V2.PedidoResource
  id: integer
  total: object { centavos: integer, moeda: string }

PedidoResource
  id: integer
  total: string
```

Ele também cria uma página para explorar, em `/docs/api`, aberta só no seu ambiente. Ele descobriu os códigos e os campos pelo código. Quando algo muda, a documentação muda junto.

Do arquivo OpenAPI saem outras coisas: um cliente pronto em TypeScript, uma coleção para testes e a comparação entre duas versões, que acusa mudança que quebra.

## O que a máquina não escreve

- Para que serve a API, em um parágrafo.
- Como conseguir acesso.
- Um exemplo completo, do começo ao fim.
- Os limites e o que fazer no 429.
- Quem procurar quando dá errado.

## O que fica

- [ ] Sei dizer se uma mudança quebra.
- [ ] A documentação é gerada e conferida no CI.
- [ ] As versões dividem a regra, e só mudam o formato.
- [ ] Nenhuma versão é desligada sem contagem de uso.

> [!nao] Versão no endereço ou no cabeçalho?
>
> No endereço é mais fácil de ver, testar e registrar. No cabeçalho é mais elegante. Para a maioria, `/v1` ganha pela simplicidade.

> [!atencao] Lembre assim
>
> Cor do espelho, troque à vontade. Formato da tomada, anos de convivência.
