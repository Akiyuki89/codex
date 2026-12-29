> [!definicao]
>
> Uma **restrição** é a faixa de versões que você aceita. O costume por trás dela é o **versionamento semântico** (SemVer): três números, e cada um promete uma coisa.

> [!analogia] O remédio da farmácia
>
> A receita diz “dipirona 500”. O farmacêutico pode trocar o **laboratório**: é a mesma coisa em outra caixa. Pode dar a caixa nova, que agora vem com conta-gotas: ainda serve. Não pode trocar por **outro remédio**. “Troque, desde que seja o mesmo princípio” é o circunflexo.

```animacao
remedio-da-farmacia-php
```

## Os três números

```text
3 . 14 . 2
│   │    └── correção: consertou um defeito
│   └─────── menor: ganhou algo, sem quebrar o que havia
└─────────── maior: mudou algo que pode quebrar o seu código
```

De 3.14.2 para 3.14.3, atualize sem medo. De 3 para 4, leia as notas antes.

## Os sinais

| Escrita | Aceita | Não aceita |
| --- | --- | --- |
| `^3.2` | 3.2.0 até 3.99 | 4.0 |
| `^3.2.5` | 3.2.5 até 3.99 | 3.2.4, 4.0 |
| `~3.2.1` | 3.2.1 até 3.2.99 | 3.3 |
| `~3.2` | 3.2 até 3.99 | 4.0 |
| `3.2.*` | Qualquer 3.2 | 3.3 |
| `3.2.1` | Só essa | O resto |
| `>=3.2` | Tudo dali em diante | Nada: **evite** |

O `^` (circunflexo) é o que o `composer require` escreve, e serve em quase todos os casos. O `~` (til) deixa crescer só o **último número escrito**, o que faz `~3.2` e `~3.2.1` serem bem diferentes.

Não precisa decorar. Pergunte ao próprio Composer, que traz a biblioteca que faz a conta:

```php faixa.php
<?php
declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Composer\Semver\Semver;

$versoes = ['3.1.9', '3.2.0', '3.2.9', '3.9.0', '4.0.0'];

foreach (['^3.2', '~3.2.0', '3.2.0', '>=3.2'] as $faixa) {
    echo str_pad($faixa, 8), implode('  ', Semver::satisfiedBy($versoes, $faixa)), "\n";
}
```

Rodando com `php faixa.php`:

```text saída
^3.2    3.2.0  3.2.9  3.9.0
~3.2.0  3.2.0  3.2.9
3.2.0   3.2.0
>=3.2   3.2.0  3.2.9  3.9.0  4.0.0
```

## Antes da 1.0

Versão que começa com zero ainda está mudando. Ali, `^0.4.2` só vai até antes da **0.5**. O Composer sabe que, nessa fase, o número do meio pode quebrar.

## O que está velho

```bash
composer outdated --direct
```

`--direct` mostra só o que **você** pediu. A cor diz o risco: vermelho é atualização compatível que está parada; amarelo é versão maior, que pede leitura.

## Por que não atualiza?

O Composer responde. Aqui pergunto por que não posso ter o `psr/log` 1.0:

```bash
composer why-not psr/log 1.0
```

```text saída
monolog/monolog 3.14.0 requires psr/log (^2.0 || ^3.0) 
```

O Monolog instalado exige a 2 ou a 3. Quando um pacote não atualiza, quase sempre é isso: outro da lista está segurando. Ou você atualiza esse outro, ou espera.

## Uma rotina que funciona

- [ ] Toda semana: `composer update` em um ramo separado, com os testes.
- [ ] Leio o que mudou no `composer.lock` antes de aceitar.
- [ ] Versão maior: um pacote por vez, lendo o guia de migração.
- [ ] Nunca deixo juntar dois anos.

Atualizar vinte vezes um pouco dói menos que uma vez tudo.

## Esperar uns dias

O Composer atual (testei no 2.11) aceita um **período de espera** para versões recém-saídas:

```json
{
    "config": {
        "policy": {
            "cooldown": { "period": "7 days" }
        }
    }
}
```

Quando alguém invade a conta de um autor e publica uma versão maliciosa, ela costuma ser descoberta em poucos dias. Esperar uma semana deixa você fora dessa janela.

> [!nao] A promessa é humana
>
> SemVer é um combinado, e não uma lei da natureza. Às vezes uma “correção” quebra o seu código. É para isso que existem o lock e os testes.

> [!atencao] Lembre assim
>
> Outra caixa, pode. Com conta-gotas, pode. Outro remédio, só com receita nova.
