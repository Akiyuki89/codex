> [!definicao]
>
> O **Storage** é a parte do Laravel que grava e lê arquivos. Você fala com um **disco**, que é um nome. Por trás, ele pode ser uma pasta ou um serviço na nuvem, e o seu código não muda.

> [!analogia] O guarda-volumes da rodoviária
>
> Você entrega a mala e recebe um **número**. Não sabe se ela está na prateleira, no porão ou no galpão do outro lado da rua. Tem dois balcões: o dos **folhetos**, que qualquer um pega, e o das **malas**, que só saem com o recibo. E o recibo vale até as seis da tarde.

```animacao
guarda-volumes-da-rodoviaria-php
```

## Os discos

Já vêm dois, em `config/filesystems.php`:

| Disco | Fica em | Quem vê |
| --- | --- | --- |
| `local` | `storage/app/private` | Só o sistema |
| `public` | `storage/app/public` | Todos, pelo navegador |

Para o público funcionar, rode uma vez `php artisan storage:link`. Ele cria um atalho dentro de `public/`.

```php prova.php
<?php

use Illuminate\Support\Facades\Storage;

Storage::disk('public')->put('fotos/rosa.txt', 'a foto da rosa');
Storage::disk('local')->put('notas/2027/0042.txt', 'a nota da Marta');

echo Storage::disk('public')->url('fotos/rosa.txt'), "\n";
echo Storage::get('notas/2027/0042.txt'), "\n";
echo Storage::exists('notas/9999.txt') ? 'existe' : 'não existe', "\n";
echo implode(', ', Storage::allFiles('notas')), "\n";
```

Rodando com `php prova.php`:

```text saída
http://localhost:8000/storage/fotos/rosa.txt
a nota da Marta
não existe
notas/2027/0042.txt
```

Sem dizer o disco, vale o padrão, o `local`. É a escolha segura: particular até você decidir o contrário.

## Receber

```php
public function store(Request $request): RedirectResponse
{
    $request->validate([
        'foto' => ['required', File::image()->max('5mb')->dimensions(Rule::dimensions()->maxWidth(6000))],
    ]);

    $caminho = $request->file('foto')->store('fotos', 'public');

    Flor::create([...$request->only('nome', 'centavos'), 'foto' => $caminho]);

    return back();
}
```

`store` inventa um nome comprido e aleatório. **Não** use o nome que veio da pessoa: ele pode repetir, ter caracteres estranhos ou coisa pior. Quer mostrar o nome original depois? Guarde-o em uma coluna.

No banco vai só o **caminho**. O endereço completo muda quando você trocar de disco.

:::perigo
A extensão não prova nada. Valide o conteúdo e, em fotos, gere a imagem de novo. Está tudo em [upload sem surpresas](/conceitos/upload-sem-surpresas-em-php).
:::

## O que é particular

A nota da Marta não pode ficar no disco público com um nome “difícil de adivinhar”. Alguém compartilha o endereço, e ele vale para sempre. Duas saídas:

**Passar pelo sistema**, que confere quem é:

```php
Route::get('/notas/{pedido}', function (Pedido $pedido) {
    Gate::authorize('view', $pedido);

    return Storage::download($pedido->nota, "nota-{$pedido->id}.pdf");
})->middleware('auth');
```

**Um endereço com prazo e assinatura**, bom para arquivos grandes:

```php prazo.php
<?php

use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;
use Illuminate\Http\Request;

Storage::put('notas/2027/0042.txt', 'a nota da Marta');
$url = Storage::temporaryUrl('notas/2027/0042.txt', now()->addMinutes(5));

echo preg_replace(['/expires=\d+/', '/signature=\w+/'], ['expires=…', 'signature=…'], $url), "\n";
echo URL::hasValidRelativeSignature(Request::create($url)) ? "vale\n" : "recusado\n";
echo URL::hasValidRelativeSignature(Request::create(str_replace('0042', '0043', $url))) ? "vale\n" : "recusado\n";
```

Rodando com `php prazo.php`:

```text saída
http://localhost:8000/storage/notas/2027/0042.txt?expires=…&signature=…
vale
recusado
```

Mudar o número da nota quebra a assinatura. No S3, o mesmo método gera um endereço direto na Amazon, e o arquivo nem passa pelo seu servidor.

## Ir para a nuvem

Com dois servidores, a foto que entrou em um não existe no outro. Com contêineres, some a cada publicação. É a hora do S3 ou de um compatível:

```bash
composer require league/flysystem-aws-s3-v3 "^3.0"
```

```ini
FILESYSTEM_DISK=s3
AWS_BUCKET=nino-arquivos
```

O código fica igual. As chaves vêm do ambiente, e o depósito nasce **fechado** ao público.

Arquivo muito grande? O navegador pode mandar direto para a nuvem com `temporaryUploadUrl`, sem ocupar o PHP.

## Limpar

Apagou a flor, a foto fica órfã no disco. Apague junto, em um job. E faça uma faxina mensal, que compara a pasta com o banco. Antes de apagar, olhe a lista.

## No teste

```php
Storage::fake('public');
$this->post('/flores', ['foto' => UploadedFile::fake()->image('rosa.jpg'), 'nome' => 'rosa', 'centavos' => 550]);
Storage::disk('public')->assertCount('fotos', 1);
```

Um disco de mentira, que some no fim.

## O que fica

- [ ] O padrão é particular.
- [ ] O nome do arquivo é inventado pelo sistema.
- [ ] Documento de cliente só sai com conferência ou prazo.
- [ ] Há cópia de segurança dos arquivos, e não só do banco.

> [!nao] A foto dá 404 depois de publicar
>
> Faltou o `storage:link` no servidor novo, ou a pasta `storage` foi trocada na publicação. Ela precisa ficar **fora** da pasta de cada versão.

> [!atencao] Lembre assim
>
> Entregue a mala, guarde o número. E o recibo das malas tem hora.
