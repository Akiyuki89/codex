> [!definicao]
>
> O **Artisan** é o programa de linha de comando do Laravel. Ele liga a sua aplicação inteira e executa uma tarefa, sem navegador.

> [!analogia] O interfone da portaria
>
> O morador vê o prédio pelo hall. O zelador tem uma **porta nos fundos** e um painel: liga a bomba, vê quais apartamentos estão ocupados, testa o alarme. É o mesmo prédio e a mesma água. Só não passa pelo tapete vermelho.

```animacao
porta-dos-fundos-php
```

## Os que você vai usar todo dia

| Comando | Para |
| --- | --- |
| `php artisan serve` | Ligar o servidor de desenvolvimento |
| `php artisan make:controller Pedidos` | Criar o arquivo no lugar certo |
| `php artisan route:list` | Ver os endereços |
| `php artisan migrate` | Atualizar as tabelas |
| `php artisan tinker` | Experimentar |
| `php artisan test` | Rodar os testes |
| `php artisan pail` | Acompanhar o registro ao vivo |
| `php artisan optimize:clear` | Limpar todos os caches |

Esqueceu as opções? `php artisan help make:model`.

## Tinker: conversar com a aplicação

```bash
php artisan tinker
```

Abre um PHP interativo, com o **seu** banco e as **suas** classes. Para uma linha só:

```bash
php artisan tinker --execute="echo App\Models\User::count();"
```

```text saída
3 pessoas
rosas-do-seu-nino
```

:::perigo
O `tinker` na produção mexe nos dados **de verdade**, sem desfazer. Se precisar entrar, só leia. Para mudar dados, escreva um comando, teste e peça a alguém para revisar.
:::

## O seu comando

O Nino quer saber, toda manhã, o que está acabando.

```bash
php artisan make:command FloresAcabando
```

```php app/Console/Commands/FloresAcabando.php
<?php

namespace App\Console\Commands;

use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;

#[Signature('flores:acabando {minimo=10 : Avisa abaixo desta quantidade} {--so-nomes}')]
#[Description('Lista as flores com pouco estoque')]
class FloresAcabando extends Command
{
    public function handle(): int
    {
        $estoque = ['rosa' => 40, 'lírio' => 3, 'cravo' => 8];   // no projeto, vem do banco
        $poucas = array_filter($estoque, fn (int $q): bool => $q < (int) $this->argument('minimo'));

        if ($poucas === []) {
            $this->info('Está tudo cheio.');

            return self::SUCCESS;
        }

        if ($this->option('so-nomes')) {
            $this->line(implode(', ', array_keys($poucas)));
        } else {
            $this->table(['Flor', 'Restam'], array_map(null, array_keys($poucas), $poucas));
        }

        return self::FAILURE;
    }
}
```

Rodando com `php app/Console/Commands/FloresAcabando.php`:

```text saída
+-------+--------+
| Flor  | Restam |
+-------+--------+
| lírio | 3      |
| cravo | 8      |
+-------+--------+
código: 1
lírio
Está tudo cheio.
código: 0
```

- A **assinatura** diz os argumentos e as opções, com valor padrão e explicação.
- O **código de saída** avisa quem chamou: 0 deu certo, 1 não. O agendador e a esteira de publicação olham para ele.

A ajuda sai de graça:

```text saída
Description:
  Lista as flores com pouco estoque

Usage:
  flores:acabando [options] [--] [<minimo>]

Arguments:
  minimo                Avisa abaixo desta quantidade [default: "10"]

Options:
      --so-nomes
  -h, --help            Display help for the given command. When no command is given display help for the list command
```

## Perguntar

```php
$nome = $this->ask('Qual flor?');
$certeza = $this->confirm('Apagar todos os pedidos de teste?');
```

Pergunta trava quem roda sem ninguém na frente. Em comando que vai para o agendador, tudo vem por argumento.

## Comando pequeno

Para algo de três linhas, `routes/console.php` basta:

```php
Artisan::command('flores:regar', function (): void {
    $this->info('Regadas.');
})->purpose('Lembra de regar');
```

## Mantenha o comando magro

A regra do negócio não mora no comando. Ela mora em uma classe, que o comando, a página e a fila usam. O comando só lê os argumentos, chama e mostra.

## O que fica

- [ ] Uso `make:` em vez de copiar arquivos.
- [ ] Meus comandos devolvem o código certo.
- [ ] Tarefa repetida três vezes à mão virou comando.
- [ ] Não uso `tinker` para mudar dados na produção.

> [!nao] `optimize:clear` cura tudo?
>
> Quando “mudei e nada acontece”, é um bom primeiro palpite: algum cache está velho. Se resolver na produção, há um passo faltando no roteiro de publicação.

> [!atencao] Lembre assim
>
> A porta dos fundos dá no mesmo prédio. Use, e feche ao sair.
