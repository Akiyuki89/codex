> [!definicao]
>
> **Código legado** é um sistema em uso que dá medo de mudar, em geral por não ter testes. **Teste de caracterização** é um teste que registra o que o sistema **faz hoje**, certo ou errado, para avisar se algo mudou.

> [!analogia] A casa da avó
>
> A casa tem cem anos, e gente mora nela. Você não derruba uma parede para ver o que acontece: descobre onde passa o cano, **fotografa tudo**, escora e tira um tijolo. Aquele degrau torto parece erro. A avó explica que ele segura a escada.

```animacao
casa-da-avo-php
```

## A primeira semana

- [ ] O código está no Git? O que está no servidor é **igual** ao do repositório? Compare. Muitas vezes não é.
- [ ] Existe cópia de segurança do banco, e alguém já testou restaurá-la?
- [ ] Rodar no seu computador, com Docker e a **mesma versão** do PHP do servidor.
- [ ] Senhas no código? Mude de lugar e troque-as.
- [ ] Ver o log de erros de produção. É a lista de prioridades pronta.
- [ ] Perguntar às pessoas que usam o que elas fazem todo dia. Há telas que ninguém abre há anos.

Nada disso muda uma linha de regra, e já reduz muito o risco.

## Fotografar antes de tocar

Esta função calcula o frete. Ninguém sabe explicar todas as regras:

```php frete.php
<?php

function frete($bairro, $total, $dia) {
    $f = 15;
    if ($bairro == 'centro') $f = 8;
    if ($total > 200) $f = 0;
    if ($dia == 'domingo') { $f = $f + 10; if ($total > 200) $f = 5; }
    if ($bairro == 'serra' && $dia != 'sabado') $f += 12;
    return $f;
}
```

Não leia para decidir o que está certo. **Rode com muitas combinações e guarde a resposta**:

```php foto.php
<?php

require $argv[1];

foreach (['centro', 'serra', 'lagoa', ''] as $bairro) {
    foreach ([0, 199.99, 200, 200.01] as $total) {
        foreach (['segunda', 'sabado', 'domingo'] as $dia) {
            printf("%-7s|%7.2f|%-8s => %s\n", $bairro, $total, $dia, frete($bairro, $total, $dia));
        }
    }
}
```

```bash
php foto.php frete.php > foto-original.txt
wc -l foto-original.txt
grep 'serra.*200.01' foto-original.txt
```

```text saída
48 foto-original.txt
serra  | 200.01|segunda  => 12
serra  | 200.01|sabado   => 0
serra  | 200.01|domingo  => 17
```

Achamos algo curioso: acima de R$ 200 o frete seria grátis, mas a serra paga 12. Regra ou defeito? **Anote e pergunte.** Não conserte agora. Alguém pode contar com isso.

## Mudar com a foto do lado

Agora dá para reescrever:

```php frete-novo.php
<?php

function frete($bairro, $total, $dia)
{
    $gratis = $total > 200;

    $base = match (true) {
        $gratis && $dia === 'domingo' => 5,
        $gratis => 0,
        $bairro === 'centro' => 8,
        default => 15,
    };

    $domingo = $dia === 'domingo' ? 10 : 0;
    $serra = $bairro === 'serra' && $dia !== 'sabado' ? 12 : 0;

    return $base + $domingo + $serra;
}
```

```bash
php foto.php frete-novo.php | diff foto-original.txt - && echo "igual"
```

```text saída
12c12
< centro | 200.01|domingo  => 5
---
> centro | 200.01|domingo  => 15
24c24
< serra  | 200.01|domingo  => 17
---
> serra  | 200.01|domingo  => 27
```

A foto pegou um erro **meu**: no domingo com frete grátis, o valor é 5, e não 5 mais 10. Lendo o código, passou despercebido. O conserto:

```php
$domingo = $dia === 'domingo' && ! $gratis ? 10 : 0;
```

```text saída
igual
```

Para uma página inteira a ideia é a mesma: guarde o HTML de vinte endereços e compare depois.

## Ferramentas que ajudam

**PHPStan com lista de tolerância.** O sistema tem 4 mil avisos. Grave todos como “já conhecidos” e cobre só os **novos**:

```bash
vendor/bin/phpstan analyse --generate-baseline
```

A partir daí, a situação só melhora. O mesmo vale para o formatador: aplique apenas aos arquivos que você mudou, ou em um único commit separado.

**Um lugar para o código novo.** Crie `src/`, com Composer e classes, ao lado dos arquivos antigos. O antigo chama o novo. Aos poucos, a regra se muda para lá.

## Mudar uma coisa pedida

**Um pedido pequeno**

```fluxo
Fotografar | só essa parte
Separar | tirar a regra da tela
Testar | a regra separada
Mudar | o que foi pedido
Publicar | pequeno
```

E pare. A arrumação fica do tamanho do caminho que você percorreu, e não da casa inteira.

## Reescrever tudo?

A vontade é grande, e o histórico é ruim. Enquanto o novo é feito, o antigo continua mudando, e cada degrau torto esquecido volta como reclamação. Prefira a troca aos poucos, com o [padrão figueira](/conceitos/padrao-figueira-em-php).

> [!nao] Alguém fez o melhor que podia
>
> O código tem as marcas de prazos, de versões antigas do PHP e de regras que mudaram. Antes de rir de uma linha, veja no histórico do Git quando e por que ela entrou. Quase sempre há um motivo.

> [!atencao] O que fica
>
> Rodar, ter volta, fotografar, mudar pouco. O teste que registra o comportamento de hoje protege até de quem entende do assunto.
