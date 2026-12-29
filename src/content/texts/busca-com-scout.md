> [!definicao]
>
> O **Scout** é a camada de busca do Laravel. O modelo ganha um método `search`, e um **motor** faz o trabalho: o próprio banco ou um serviço próprio para isso. Ele mantém o motor em dia sempre que um registro muda.

> [!analogia] O bibliotecário e o fichário
>
> Você pergunta por “aquele livro da rosa, do italiano”. Procurar **estante por estante** acharia, em uma semana. O bibliotecário tem um fichário por assunto, por autor, por apelido, e entende até o nome errado. Só que alguém precisa **fazer as fichas** e atualizá-las quando chega livro novo.

```animacao
fichario-do-bibliotecario-php
```

## O começo: `LIKE`

```php
Flor::whereLike('nome', "%$texto%")->get();
```

Para algumas centenas de flores, está ótimo. Os limites aparecem depois: `%` no começo não usa índice, “roza” não acha “rosa”, e o resultado vem sem ordem de importância.

## Ligar o Scout

```bash
composer require laravel/scout
php artisan vendor:publish --provider="Laravel\Scout\ScoutServiceProvider"
```

```ini .env
SCOUT_DRIVER=database
```

```php app/Models/Flor.php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Table;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Laravel\Scout\Searchable;

#[Table('flores')]
#[Fillable(['nome', 'centavos', 'estoque'])]
class Flor extends Model
{
    use HasFactory, Searchable;

    /** @return array<string, mixed> O que pode ser buscado */
    public function toSearchableArray(): array
    {
        return ['nome' => $this->nome];
    }
}
```

```php prova.php
<?php

use App\Models\Flor;

foreach (['rosa vermelha', 'rosa branca', 'lírio branco', 'cravo'] as $nome) {
    Flor::create(['nome' => $nome, 'centavos' => 500]);
}

echo Flor::search('rosa')->get()->pluck('nome')->join(', '), "\n";
echo Flor::search('branc')->orderBy('nome')->get()->pluck('nome')->join(', '), "\n";
echo '[', Flor::search('roza')->get()->pluck('nome')->join(', '), "]\n";
```

Rodando com `php prova.php`:

```text saída
rosa branca, rosa vermelha
lírio branco, rosa branca
[]
```

Com o motor `database`, por baixo ainda é o banco. O “roza” não achou nada. A vantagem é que o **seu código já está pronto** para trocar de motor.

## Trocar o motor

| Motor | |
| --- | --- |
| `database` | MySQL e PostgreSQL. Sem nada para instalar |
| `meilisearch` | Aberto, simples de subir. Perdoa erros de digitação |
| `typesense` | Aberto, parecido, muito rápido |
| `algolia` | Serviço pago, sem servidor para cuidar |

Muda-se o `SCOUT_DRIVER`, e envia-se o que já existe:

```bash
php artisan scout:import "App\Models\Flor"
```

O código das telas não muda. Só no Meilisearch e nos outros dois é que “roza” acha “rosa”.

## O índice é uma cópia

Isso traz três consequências:

- **Pode atrasar.** Ligue `SCOUT_QUEUE=true`: a atualização vai para a fila, e salvar uma flor não espera pela busca. Por um instante, a busca mostra o preço velho.
- **Pode ficar para trás.** Mudança em massa e SQL direto não avisam o Scout. Depois deles, `Flor::query()->searchable()`.
- **Não é a verdade.** O preço que vale é o do banco. O Scout devolve os números encontrados e busca os registros lá.

E só mande para fora o que pode sair. O `toSearchableArray` com `$this->toArray()` envia **todas** as colunas, inclusive o e-mail da cliente.

## Filtrar

```php
Flor::search('rosa')->where('loja_id', 3)->paginate(20);

Flor::search('rosa')->query(fn ($q) => $q->with('fornecedor'))->get();
```

O `where` do Scout é simples: igualdade e pouco mais. Nos motores externos, a coluna precisa ser declarada como filtrável.

## Busca por sentido

“Algo para um aniversário de casamento” não tem nenhuma palavra em comum com “rosa vermelha”. Para isso, há a busca por **vetores**: um modelo de linguagem transforma os textos em números, e textos de sentido parecido ficam próximos. O Laravel 13 tem `whereVectorSimilarTo`, com o PostgreSQL e a extensão `pgvector`. É outro assunto, com outro custo.

## O que fica

- [ ] Comecei com `whereLike` ou o motor `database`.
- [ ] O índice só tem o que é público.
- [ ] Sei refazer o índice do zero, e já testei.
- [ ] A busca cai, e a loja continua vendendo.

> [!nao] O PostgreSQL já não faz isso?
>
> Faz muito: busca textual em português e, com a extensão `pg_trgm`, erros de digitação. Para a maioria das lojas é suficiente, sem mais um serviço para cuidar.

> [!atencao] Lembre assim
>
> O fichário acha rápido e perdoa o nome errado. Alguém tem de manter as fichas.
