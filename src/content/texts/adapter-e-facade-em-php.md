> [!definicao]
>
> Um **adapter**, ou adaptador, faz uma classe de fora caber na interface que o seu código espera. Uma **facade**, ou fachada, junta várias peças complicadas atrás de um método simples.

> [!analogia] O adaptador de viagem e a recepção do hotel
>
> Em Londres, o seu carregador não entra na parede. O **adaptador** não gera energia: só faz o encaixe. Já no hotel, você liga para a **recepção** e pede: “me acordem às seis, um táxi às sete e um café para viagem”. Atrás dela há três setores e um sistema antigo. Você falou com uma pessoa.

```animacao
adaptador-e-recepcao-php
```

## Adapter

A empresa de SMS tem uma biblioteca. Você não a escreveu, e não gosta dela:

```php fornecedor.php
<?php

// Código de terceiros. Não dá para mudar.
class TurboSmsClient
{
    public function send_message(array $opts): array
    {
        if (! str_starts_with($opts['to'], '+')) {
            return ['status' => 'ERR', 'code' => 41];
        }

        return ['status' => 'OK', 'id' => 'tb-' . crc32($opts['to'])];
    }
}
```

O seu código quer outra coisa: mandar um recado a um telefone e saber se deu certo.

```php adapter.php
<?php

require 'fornecedor.php';

final class RecadoNaoEnviado extends RuntimeException {}

interface Mensageiro
{
    /** @throws RecadoNaoEnviado */
    public function mandar(string $telefone, string $texto): void;
}

final readonly class MensageiroTurbo implements Mensageiro
{
    public function __construct(private TurboSmsClient $cliente) {}

    public function mandar(string $telefone, string $texto): void
    {
        $r = $this->cliente->send_message(['to' => $this->internacional($telefone), 'body' => $texto]);

        if ($r['status'] !== 'OK') {
            throw new RecadoNaoEnviado("Não foi possível avisar $telefone (código {$r['code']})");
        }
    }

    private function internacional(string $telefone): string
    {
        $numeros = preg_replace('/\D/', '', $telefone);

        return strlen($numeros) >= 10 ? "+55$numeros" : $numeros;
    }
}

$mensageiro = new MensageiroTurbo(new TurboSmsClient());

$mensageiro->mandar('(11) 90000-0042', 'Suas flores saíram');
echo "enviado\n";

try {
    $mensageiro->mandar('123', 'Suas flores saíram');
} catch (RecadoNaoEnviado $e) {
    echo $e->getMessage(), "\n";
}
```

Rodando com `php adapter.php`:

```text saída
enviado
Não foi possível avisar 123 (código 41)
```

`TurboSmsClient` aparece em **um** arquivo. Trocou de empresa? Outro adaptador, e nada mais.

Repare no erro. O `['status' => 'ERR', 'code' => 41]` virou uma exceção **sua**, com uma frase. Se você deixar o código 41 vazar, o sistema inteiro passa a conhecer a TurboSms.

## Facade

Fechar o dia envolve quatro classes, em ordem:

```php
final readonly class FechamentoDoDia
{
    public function __construct(
        private Caixa $caixa,
        private Estoque $estoque,
        private Relatorios $relatorios,
        private Mensageiro $mensageiro,
    ) {}

    public function __invoke(DateTimeImmutable $dia): void
    {
        $resumo = $this->caixa->fechar($dia);
        $faltas = $this->estoque->conferir($dia);
        $pdf = $this->relatorios->diario($resumo, $faltas);
        $this->mensageiro->mandar($this->telefoneDoNino(), "Dia fechado: {$pdf->endereco}");
    }
}
```

O comando da agenda e o botão da tela chamam uma linha: `$fechar($hoje)`. As quatro classes continuam disponíveis para quem precisa de uma delas.

A fachada **não tem regra**: ela só combina. Se começou a ter `if` de negócio, virou outra coisa.

## Qual é qual

| | Adapter | Facade |
| --- | --- | --- |
| Para | Fazer **caber** | **Simplificar** |
| A interface | Já existe, é a sua | Nasce ali |
| Embrulha | Em geral, uma classe | Várias |

## E a Facade do Laravel?

`Cache::get()`, com `::`, também se chama Facade. A ideia é outra: um atalho estático para um objeto do [contêiner](/conceitos/facades-no-laravel). É mais um acesso rápido do que uma simplificação.

## Quanto embrulhar

Não faça adaptador para tudo. O Carbon e o Guzzle são estáveis, e embrulhá-los só cria uma cópia pior deles. Embrulhe o que **pode ser trocado** (pagamento, SMS, mapas), o que é ruim de usar e o que você não quer que apareça em nome próprio dentro das regras.

E traduza só o que usa. Uma interface sua com os 40 métodos do fornecedor não é sua.

## O que fica

- [ ] O nome do fornecedor aparece em uma pasta só.
- [ ] Os erros dele viraram erros meus.
- [ ] A fachada só combina, sem regra.
- [ ] Há um teste do adaptador com respostas gravadas do serviço.

> [!nao] O adaptador precisa de teste de verdade?
>
> É a peça que **mais** precisa, porque é onde o mundo de fora entra. Grave respostas reais, inclusive as de erro, e teste contra elas.

> [!atencao] Lembre assim
>
> Adaptador faz o encaixe. Recepção atende por três setores.
