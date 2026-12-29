> [!definicao]
>
> Uma **saga** é uma ação longa, dividida em passos, cada um em um sistema diferente. Se um passo falha, os anteriores são desfeitos por ações contrárias, as **compensações**. Estornar é a compensação de cobrar.

> [!analogia] A viagem reservada
>
> Você reserva o voo, depois o hotel, depois o carro. Não há carro. Ninguém volta no tempo: você **cancela** o hotel, depois o voo, um telefonema para cada. Talvez pague uma multa. E, se a ligação cair, precisa ligar de novo. Por isso anota em um papel o que já cancelou.

```animacao
viagem-reservada-php
```

## Por que não uma transação

As flores estão no nosso banco, o cartão está na operadora, e a entrega, em uma transportadora. Nenhum `rollBack()` alcança os três. Entre um passo e outro, o mundo **vê** o meio do caminho: a Marta pode notar a cobrança antes do estorno.

## Os passos, com o desfazer

```php src/Saga.php
<?php

final readonly class Passo
{
    public function __construct(public string $nome, public Closure $fazer, public Closure $desfazer) {}
}

final class Saga
{
    /** @param list<Passo> $passos @param Closure(string): void $anotar */
    public function __construct(private array $passos, private Closure $anotar) {}

    public function executar(): bool
    {
        $feitos = [];

        foreach ($this->passos as $passo) {
            try {
                ($passo->fazer)();
                ($this->anotar)("feito: {$passo->nome}");
                $feitos[] = $passo;
            } catch (RuntimeException $e) {
                ($this->anotar)("falhou: {$passo->nome} ({$e->getMessage()})");
                $this->desfazer(array_reverse($feitos));

                return false;
            }
        }

        return true;
    }

    /** @param list<Passo> $feitos */
    private function desfazer(array $feitos): void
    {
        foreach ($feitos as $passo) {
            for ($tentativa = 1; $tentativa <= 3; $tentativa++) {
                try {
                    ($passo->desfazer)();
                    ($this->anotar)("desfeito: {$passo->nome}");
                    continue 2;
                } catch (RuntimeException $e) {
                    ($this->anotar)("desfazer {$passo->nome}, tentativa $tentativa: {$e->getMessage()}");
                }
            }

            ($this->anotar)("CHAMAR ALGUÉM: {$passo->nome} ficou por desfazer");
        }
    }
}
```

```php comprar.php
<?php

require 'src/Saga.php';

$quedas = 1;

$saga = new Saga([
    new Passo('separar flores', fn () => null, fn () => null),
    new Passo('cobrar cartão', fn () => null, function () use (&$quedas): void {
        if ($quedas-- > 0) {
            throw new RuntimeException('a operadora não respondeu');
        }
    }),
    new Passo('marcar entrega', fn () => throw new RuntimeException('sem vaga no dia 9'), fn () => null),
], fn (string $linha) => print("$linha\n"));

echo $saga->executar() ? 'encomenda confirmada' : 'encomenda cancelada', "\n";
```

Rodando com `php comprar.php`:

```text saída
feito: separar flores
feito: cobrar cartão
falhou: marcar entrega (sem vaga no dia 9)
desfazer cobrar cartão, tentativa 1: a operadora não respondeu
desfeito: cobrar cartão
desfeito: separar flores
encomenda cancelada
```

A ordem do desfazer é a inversa. O estorno falhou uma vez e foi repetido. E existe a linha que ninguém gosta de escrever, “chamar alguém”: há casos que só uma pessoa resolve, e o sistema precisa **dizer** isso em voz alta.

## Cair no meio

O exemplo roda em memória. Se o servidor reiniciar depois de cobrar, ninguém marca a entrega nem estorna. Em produção, cada anotação vai para uma tabela, **antes e depois** de cada passo:

| saga | passo | situação | em |
| --- | --- | --- | --- |
| 42 | separar flores | feito | 10:00:01 |
| 42 | cobrar cartão | começou | 10:00:01 |

Ao voltar, um trabalhador lê as sagas paradas. “Começou”, sem “feito”, é a dúvida: cobrou ou não? Só há duas saídas: **perguntar** à operadora, ou **repetir com a mesma chave de idempotência**, para ela não cobrar duas vezes.

## A ordem dos passos

- Primeiro o que é fácil de desfazer: separar flores.
- No fim, o que não tem volta: mandar o e-mail, entregar.
- Quando a operadora oferece, **reserve** o valor antes e **cobre** depois. Soltar uma reserva não deixa marca na fatura.

## Maestro ou combinação

| Orquestração | Coreografia |
| --- | --- |
| Uma classe manda em todos os passos | Cada serviço ouve um evento e reage |
| Dá para ler o fluxo em um lugar | O fluxo se deduz lendo todos |
| Bom acima de três passos | Bom com dois |

Comece pela orquestração. Descobrir por que uma compra parou, olhando oito serviços que se avisam, é um trabalho de detetive.

## Ferramentas

No Laravel, uma corrente de jobs, `Bus::chain([...])->catch(...)`, cobre os casos simples, desde que você escreva as compensações. O **Temporal** tem um kit para PHP: você escreve o fluxo como código comum, e ele guarda cada passo e continua de onde parou. Vale quando as sagas são muitas ou duram dias.

## Dá para evitar?

Sempre pergunte. Se estoque e encomendas estão no mesmo banco, uma transação comum resolve, e é infinitamente mais simples. A saga é o preço de separar. O pagamento é externo de qualquer jeito, mas talvez seja o **único** passo externo.

## O que fica

- [ ] Cada passo tem uma compensação escrita e testada.
- [ ] O andamento está gravado, e um processo retoma.
- [ ] Os passos aceitam ser repetidos.
- [ ] O que ninguém conseguiu desfazer vira um alerta.

> [!nao] Compensar é voltar ao que era?
>
> Nem sempre. A cobrança e o estorno ficam os dois na fatura. Entre um e outro, alguém pode ter visto. Compensar é chegar a um estado **aceitável**, e quem diz qual é, é o negócio.

> [!atencao] Lembre assim
>
> Cancele o hotel, depois o voo. E risque do papel.
