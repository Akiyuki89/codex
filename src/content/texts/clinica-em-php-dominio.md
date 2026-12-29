> [!definicao]
>
> O **domínio** é a parte do código que fala a língua do negócio. Aqui moram as regras que valeriam mesmo se a clínica usasse um caderno.

> [!analogia] As regras da casa da avó
>
> “Não se entra de sapato, e o jantar é às sete.” Valem na casa velha e valeram na casa nova, depois da mudança. **Nenhuma fala do piso.** Se a regra fosse “não riscar o taco”, teria morrido com o taco. O domínio são as regras. Banco e web são o piso.

```animacao
regras-da-casa-da-avo-php
```

Nos trechos deste projeto, o começo repetido de cada arquivo ficou de fora: `<?php`, `declare(strict_types=1)`, `namespace` e as linhas `use`.

## Período

```php src/Dominio/Periodo.php
final readonly class Periodo
{
    public function __construct(public DateTimeImmutable $inicio, public DateTimeImmutable $fim)
    {
        if ($fim <= $inicio) {
            throw new RegraQuebrada('o fim precisa vir depois do início');
        }
    }

    public static function de(DateTimeImmutable $inicio, int $minutos): self
    {
        return new self($inicio, $inicio->modify("+$minutos minutes"));
    }

    /** Encostar não é cruzar: 9h às 9h30 e 9h30 às 10h cabem no mesmo dia. */
    public function cruza(self $outro): bool
    {
        return $this->inicio < $outro->fim && $outro->inicio < $this->fim;
    }

    public function igual(self $outro): bool
    {
        return $this->inicio == $outro->inicio && $this->fim == $outro->fim;
    }
}
```

Uma consulta das 9h às 9h30 e outra das 9h30 às 10h **não** se cruzam. É a primeira pergunta para a recepcionista, e o sinal `<` responde por ela. Com `<=`, metade da agenda sumiria.

O `==` entre datas compara o **instante**, seja qual for o fuso. Com `===`, o PHP perguntaria se são o mesmo objeto, e a resposta seria quase sempre não.

## Expediente

A Dra. Lúcia atende de segunda a sexta, das 8h ao meio-dia e das 13h30 às 17h, de meia em meia hora.

```php src/Dominio/Expediente.php
/** Os dias e as horas em que um médico atende. */
final readonly class Expediente
{
    /**
     * @param  list<int>  $dias  1 é segunda, 7 é domingo
     * @param  list<array{string, string}>  $turnos  por exemplo [['08:00', '12:00'], ['13:30', '17:00']]
     */
    public function __construct(
        private array $dias,
        private array $turnos,
        public int $minutos = 30,
        private string $fuso = 'America/Sao_Paulo',
    ) {
        if ($minutos < 10 || $dias === [] || $turnos === []) {
            throw new RegraQuebrada('expediente incompleto');
        }
    }

    /** @return list<Periodo> */
    public function horarios(DateTimeImmutable $dia): array
    {
        $dia = $dia->setTimezone(new DateTimeZone($this->fuso));

        if (! in_array((int) $dia->format('N'), $this->dias, true)) {
            return [];
        }

        $lista = [];

        foreach ($this->turnos as [$abre, $fecha]) {
            $fim = $dia->modify($fecha);

            for ($p = Periodo::de($dia->modify($abre), $this->minutos); $p->fim <= $fim; $p = Periodo::de($p->fim, $this->minutos)) {
                $lista[] = $p;
            }
        }

        return $lista;
    }

    public function atende(Periodo $periodo): bool
    {
        return array_any($this->horarios($periodo->inicio), fn(Periodo $p) => $p->igual($periodo));
    }

    public function dia(DateTimeImmutable $dia): Periodo
    {
        $zero = $dia->setTimezone(new DateTimeZone($this->fuso))->setTime(0, 0);

        return new Periodo($zero, $zero->modify('+1 day'));
    }
}
```

Repare em `atende`: em vez de calcular se 9h10 “cabe”, ele pergunta se 9h10 **está na grade**. Uma regra só, usada para mostrar os horários e para conferir o pedido. Com duas contas, um dia elas discordam.

O fuso é da **clínica**, e não do servidor. Quem marca de Lisboa vê a hora de lá, e o instante é o mesmo.

## Consulta

```php src/Dominio/Consulta.php
final class Consulta
{
    public const int LIMITE_DE_FUTURAS = 3;

    private const string ANTECEDENCIA = '+1 hour';

    private const string PRAZO_PARA_CANCELAR = '+24 hours';

    /** Usado por quem lê do banco: não é uma consulta nova. */
    public function __construct(
        public readonly string $id,
        public readonly int $medicoId,
        public readonly int $pacienteId,
        public readonly Periodo $periodo,
        public private(set) Situacao $situacao,
    ) {}

    public static function marcar(
        string $id,
        Medico $medico,
        int $pacienteId,
        DateTimeImmutable $inicio,
        DateTimeImmutable $agora,
        int $futuras,
    ): self {
        $periodo = Periodo::de($inicio, $medico->expediente->minutos);

        if (! $medico->expediente->atende($periodo)) {
            throw new RegraQuebrada("{$medico->nome} não atende nesse horário");
        }

        if ($inicio < $agora->modify(self::ANTECEDENCIA)) {
            throw new RegraQuebrada('marque com pelo menos uma hora de antecedência');
        }

        if ($futuras >= self::LIMITE_DE_FUTURAS) {
            throw new RegraQuebrada('você já tem ' . self::LIMITE_DE_FUTURAS . ' consultas marcadas');
        }

        return new self($id, $medico->id, $pacienteId, $periodo, Situacao::Marcada);
    }

    public function cancelar(DateTimeImmutable $agora): void
    {
        if ($this->situacao !== Situacao::Marcada) {
            throw new RegraQuebrada("a consulta já está {$this->situacao->value}");
        }

        if ($this->periodo->inicio < $agora->modify(self::PRAZO_PARA_CANCELAR)) {
            throw new RegraQuebrada('falta menos de um dia: ligue para a recepção');
        }

        $this->situacao = Situacao::Cancelada;
    }

    public function ehDe(int $pacienteId): bool
    {
        return $this->pacienteId === $pacienteId;
    }

    public function mesmoPedido(int $medicoId, DateTimeImmutable $inicio): bool
    {
        return $this->medicoId === $medicoId && $this->periodo->inicio == $inicio;
    }
}
```

Quatro decisões aqui valem mais do que parecem:

- **`$agora` é parâmetro.** O domínio não chama `new DateTimeImmutable()`. Por isso dá para testar “um minuto depois do prazo” sem esperar um minuto.
- **Não existe `setSituacao`.** Existe `cancelar()`, que confere antes. A propriedade é `private(set)`: todos leem, só a consulta muda.
- **O construtor lê, `marcar` cria.** Uma consulta do ano passado, vinda do banco, não pode ser recusada por “falta de antecedência”.
- **A mensagem serve para o paciente.** “Ligue para a recepção” diz o que fazer.

## `$futuras`: um número emprestado

A regra “no máximo três consultas” depende de **outras** consultas, que esta não conhece. Havia duas saídas:

| Saída | Problema |
| --- | --- |
| A consulta recebe o repositório e conta | o domínio passa a falar com o banco |
| Quem chama conta, e entrega o número | é preciso contar **certo**, sem ninguém no meio |

Ficamos com a segunda. A regra, com o `3`, continua no domínio. O problema de contar certo vai para o banco, e lá ele tem solução.

## E o horário dobrado?

Não está aqui, e é de propósito. O jeito “de livro” seria ler a agenda, ver se está livre e gravar:

**Dois pedidos no mesmo instante**

```fluxo
Marta lê | 9h livre
João lê | 9h livre
Marta grava | ok
João grava | ok também
Segunda-feira | dois na porta
```

Nenhum objeto na memória enxerga o que o outro processo está fazendo. A pergunta “está livre?” precisa ser feita **no mesmo gesto** de gravar, e quem consegue isso é o banco. O domínio sabe o que é cruzar. O banco garante que não aconteça.

Reconhecer esse limite faz parte de modelar.

- [ ] Nenhum arquivo de `src/Dominio` cita Laravel, SQL ou HTTP.
- [ ] Todo `if` de regra tem uma frase que a recepcionista entende.

> [!nao] Poucas classes
>
> São sete arquivos pequenos: período, expediente, médico, consulta, situação e o erro de regra, e mais nada. Não há `PeriodoFactory` nem `ConsultaInterface`. Um domínio bom é o que cabe na conversa.

> [!atencao] O que fica
>
> Tipos com nome do negócio, hora por parâmetro, mudança por método. E a humildade de deixar para o banco o que só ele enxerga.
