> [!definicao]
>
> O **Eloquent** é o ORM do Laravel. Uma classe, o **modelo**, representa uma tabela. Um objeto dela representa uma linha, e as colunas são lidas como propriedades.

> [!analogia] A ficha que anda até o arquivo
>
> Em um escritório comum, você preenche a ficha e alguém a leva ao arquivo. Aqui, a ficha tem **pernas**. Você muda o telefone nela e diz “salve-se”: ela vai ao armário, troca só aquele campo e volta. É muito prático. E é bom lembrar que ela **sabe o caminho**, e pode ir quando você nem percebe.

```animacao
ficha-com-pernas-php
```

## O modelo

```php app/Models/Flor.php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Table;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

#[Table('flores')]
#[Fillable(['nome', 'centavos', 'estoque'])]
class Flor extends Model
{
    use HasFactory;
}
```

Não há uma linha sobre colunas. Ele as descobre no banco. Em código mais antigo, em vez dos atributos com `#`, você verá `protected $table` e `protected $fillable`. Fazem o mesmo.

## Criar, ler, mudar, apagar

Com o SQL à mostra, para ver o que cada linha faz:

```php prova.php
<?php

use App\Models\Flor;

$rosa = Flor::create(['nome' => 'rosa', 'centavos' => 550, 'estoque' => 40]);

$rosa->centavos = 600;
$rosa->save();
$rosa->save();                       // nada mudou: não vai ao banco

$caras = Flor::where('centavos', '>', 500)->orderBy('nome')->get();
echo $caras->count(), ' flor: ', $caras[0]->nome, "\n";

$rosa->delete();
```

Rodando com `php prova.php`:

```text saída
  SQL: insert into "flores" ("nome", "centavos", "estoque", "updated_at", "created_at") values ('rosa', 550, 40, '(agora)', '(agora)')
  SQL: update "flores" set "centavos" = 600, "updated_at" = '(agora)' where "id" = 1
  SQL: select * from "flores" where "centavos" > 500 order by "nome" asc
1 flor: rosa
  SQL: delete from "flores" where "id" = 1
```

O segundo `save()` não gerou nada. O objeto sabe o que mudou desde que veio: `$rosa->isDirty('centavos')` responde se há mudança por gravar.

## Achar

| Escreva | Se não existir |
| --- | --- |
| `Flor::find(3)` | `null` |
| `Flor::findOrFail(3)` | Exceção, que vira **404** |
| `Flor::firstWhere('nome', 'rosa')` | `null` |
| `Flor::firstOrCreate(['nome' => 'rosa'], ['centavos' => 550])` | Cria |
| `Flor::updateOrCreate([...], [...])` | Cria ou muda |

## A trava do `create`

O `create` recebe uma lista. Se você passar tudo que veio do formulário, alguém pode mandar um campo a mais. O `Fillable` diz quais colunas aceitam esse caminho:

```php trava.php
<?php

use App\Models\Flor;

$flor = Flor::create(['nome' => 'cravo', 'centavos' => 400, 'created_at' => '1999-01-01']);

echo $flor->created_at->year > 2000 ? "o campo a mais foi ignorado\n" : "entrou\n";
```

Rodando com `php trava.php`:

```text saída
o campo a mais foi ignorado
```

Em casa, prefira que ele **grite** em vez de ignorar: `Model::shouldBeStrict()`, no provedor.

A trava só vale para listas. `$flor->campo = $valor` passa sempre, porque ali foi você quem escreveu o nome do campo.

## Os nomes

O Laravel deduz a tabela pondo a classe no plural **em inglês**. `Pedido` vira `pedidos`, por sorte. `Flor` vira `flors`. Não conte com a sorte: use `#[Table]`.

Ele também espera uma chave `id` e as colunas `created_at` e `updated_at`. Não tem? `#[Table('itens', timestamps: false)]`.

## Mudar muitos de uma vez

```php
Flor::where('estoque', 0)->update(['centavos' => 0]);   // um comando só

foreach (Flor::all() as $flor) {   // traz todas para a memória
    $flor->update(['centavos' => 0]);
}
```

A primeira é muito melhor. E tem uma diferença: ela **não cria objetos**, então os [eventos de modelo](/conceitos/observadores-e-eventos-de-modelo) não disparam.

## A ficha com pernas

É o padrão [Active Record](/conceitos/active-record-ou-data-mapper): o objeto e o banco são íntimos. Ótimo para cadastros. Em regras complicadas, incomoda, porque não dá para testar a regra sem o banco por perto. A saída é tirar a regra para uma classe comum e deixar o modelo só com os dados.

## O que fica

- [ ] Cada modelo diz a sua tabela.
- [ ] `create` e `update` recebem dados validados.
- [ ] Uso `findOrFail`, ou o modelo direto na rota.
- [ ] Não há `all()` em tabela que cresce.

> [!nao] `$flor->preco` deu `null`, sem erro
>
> A coluna não existe, e o Eloquent não avisa por padrão. Com `shouldBeStrict()`, vira exceção. Ligue no primeiro dia.

> [!atencao] Lembre assim
>
> A ficha sabe ir ao armário. Fique de olho em quando ela vai.
