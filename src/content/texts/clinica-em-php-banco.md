> [!definicao]
>
> Aqui ficam os **adaptadores** do banco: as classes que atendem às portas usando o PostgreSQL. E a **migração**, o código que cria as tabelas, com a regra mais importante do sistema.

> [!analogia] A chave única do salão
>
> O caderno do salão de festas diz quem reservou, e mesmo assim já houve duas festas no mesmo sábado: duas pessoas anotaram em cadernos diferentes. Desde que existe **uma chave só**, pendurada na portaria, acabou. Quem chega depois encontra o gancho vazio. O caderno informa. A chave impede.

```animacao
chave-unica-do-salao-php
```

## As tabelas

```sql database/migrations/criar_agenda.sql
create table medicos (
    id bigint generated always as identity primary key,
    nome text not null,
    dias jsonb not null,
    turnos jsonb not null,
    minutos int not null default 30 check (minutos >= 10)
);

create table consultas (
    id uuid primary key,
    medico_id bigint not null references medicos,
    paciente_id bigint not null references users,
    periodo tstzrange not null,
    situacao text not null check (situacao in ('marcada', 'cancelada', 'realizada', 'faltou')),
    criada_em timestamptz not null default now(),
    constraint sem_cruzar exclude using gist (medico_id with =, periodo with &&)
        where (situacao = 'marcada')
);
create index consultas_do_paciente on consultas (paciente_id);

create table avisos (
    id bigint generated always as identity primary key,
    consulta_id uuid not null references consultas,
    tipo text not null,
    proxima_ida timestamptz not null,
    resolvido_em timestamptz,
    resultado text,
    unique (consulta_id, tipo)
);
create index avisos_por_levar on avisos (proxima_ida) where resolvido_em is null;
```

É SQL dentro de `DB::unprepared`, em uma migração comum do Laravel. O construtor de tabelas não conhece a linha que mais importa:

```sql
exclude using gist (medico_id with =, periodo with &&) where (situacao = 'marcada')
```

Lê-se assim: “recuse uma linha se já houver outra com o **mesmo médico** e com um **período que cruza**, entre as marcadas”. O `&&` é o “cruza” do PostgreSQL, a mesma ideia do nosso `Periodo::cruza`. Consulta cancelada não conta, e o horário volta a ficar livre.

`tstzrange` é o tipo período: guarda início e fim em uma coluna só. O padrão inclui o início e **exclui** o fim: uma consulta pode começar às 9h30 se a anterior termina às 9h30.

O índice que serve à regra serve também à busca por “ocupados do dia”. E `avisos_por_levar` guarda só os avisos ainda não resolvidos: fica pequeno para sempre.

## O adaptador

```php app/Banco/AgendaPostgres.php
public function futurasDe(int $pacienteId, DateTimeImmutable $agora): int
{
    $this->banco->select('select 1 from users where id = ? for update', [$pacienteId]);

    return (int) $this->banco->scalar(<<<'SQL'
        select count(*) from consultas
        where paciente_id = ? and situacao = 'marcada' and lower(periodo) > ?
        SQL, [$pacienteId, $agora->format('c')]);
}
```

`for update` segura a linha do paciente até a transação acabar. Dois pedidos da Marta, em dois aparelhos, passam a andar um atrás do outro. É o que a porta prometeu.

```php app/Banco/AgendaPostgres.php
public function marcar(Consulta $consulta): void
{
    try {
        $this->banco->insert(<<<'SQL'
            insert into consultas (id, medico_id, paciente_id, periodo, situacao)
            values (?, ?, ?, tstzrange(?, ?), ?)
            SQL, [
            $consulta->id,
            $consulta->medicoId,
            $consulta->pacienteId,
            $consulta->periodo->inicio->format('c'),
            $consulta->periodo->fim->format('c'),
            $consulta->situacao->value,
        ]);
    } catch (QueryException $e) {
        throw $e->getCode() === self::CRUZOU_COM_OUTRA ? new HorarioOcupado($e) : $e;
    }
}
```

`23P01` é o código do PostgreSQL para “cruzou com outra linha”. Só ele vira `HorarioOcupado`. Qualquer outro erro segue como é, e vira um alarme.

Parece pronto. Os testes passavam.

## A corrida que ninguém ganhou

Pusemos 300 pacientes para pedir **o mesmo horário, no mesmo instante**. A conta certa é 1 marcada e 299 recusadas. Saiu isto:

```text saída
502: 16
504: 284
mais lenta: 20018 ms
consultas marcadas às 9h: 0
```

Ninguém marcou. Vinte segundos de espera, e só erro. O log do banco contou o motivo:

```text saída
ERROR:  deadlock detected
DETAIL: Process 4481 waits for ShareLock on transaction 527287; blocked by process 4477.
Process 4477 waits for ShareLock on transaction 527289; blocked by process 4481.
Process 4481: insert into consultas (id, medico_id, paciente_id, periodo, situacao) …
```

É um ***deadlock***, o abraço mortal. Para conferir a regra, o PostgreSQL primeiro grava a linha e depois olha se há outra que cruza. Com dois ao mesmo tempo, cada um acha a linha do outro, ainda sem confirmar, e **espera o outro terminar**. Os dois esperam para sempre.

O banco percebe depois de um segundo e derruba um deles. Com dezesseis processos no abraço, some um por segundo, e a nossa transação ainda tentava de novo até três vezes. A regra estava certa, nenhuma consulta foi dobrada, e o sistema estava parado.

:::nota
A documentação descreve o comportamento da regra, e nenhum teste comum o mostrou. Só apareceu com muita gente no mesmo ponto. Se um requisito fala em “ao mesmo tempo”, o teste precisa ter gente ao mesmo tempo.
:::

## O conserto

Quem vai marcar com um médico entra na fila **daquele médico**:

```php app/Banco/AgendaPostgres.php
public function marcar(Consulta $consulta): void
{
    // um por vez em cada médico: sem isto, dezenas de pessoas no mesmo horário travam umas às outras
    $this->banco->select('select 1 from medicos where id = ? for no key update', [$consulta->medicoId]);
    // … e segue o mesmo insert de antes
}
```

`for no key update` segura a linha do médico até a transação acabar. A segunda pessoa só tenta gravar depois que a primeira confirmou, e encontra a regra na hora, sem abraço. O “no key” deixa outras tabelas continuarem apontando para o médico enquanto isso.

A mesma corrida, três vezes:

```text saída
200: 1
409: 299
mais lenta: 2256 ms
consultas marcadas às 9h: 1

200: 1
409: 299
mais lenta: 1942 ms
consultas marcadas às 9h: 1

200: 1
409: 299
mais lenta: 1715 ms
consultas marcadas às 9h: 1
```

Exatamente uma. Com 16 trabalhadores para 300 pedidos, a última pessoa esperou perto de dois segundos, e recebeu uma resposta clara.

**Então a regra do banco ficou inútil?** Não. A fila depende de todo código lembrar de entrar nela. A regra vale até para quem abrir o banco à mão. Uma organiza, a outra garante.

E o custo: marcações do **mesmo** médico não andam em paralelo. Cada uma leva poucos milésimos, e um médico não recebe centenas por segundo todo dia. Médicos diferentes não esperam um pelo outro.

## O expediente em JSON

```php app/Banco/MedicosPostgres.php
final readonly class MedicosPostgres implements Medicos
{
    public function __construct(private ConnectionInterface $banco) {}

    public function porId(int $id): ?Medico
    {
        $linha = $this->banco->selectOne('select id, nome, dias, turnos, minutos from medicos where id = ?', [$id]);

        return $linha === null ? null : new Medico($linha->id, $linha->nome, new Expediente(
            json_decode($linha->dias, true, flags: JSON_THROW_ON_ERROR),
            json_decode($linha->turnos, true, flags: JSON_THROW_ON_ERROR),
            $linha->minutos,
        ));
    }
}
```

Dias e turnos são lidos sempre juntos, e ninguém procura “médicos que abrem às 8h”. Por isso cabem em `jsonb`. Se um dia essa pergunta aparecer, viram tabela.

## A transação

```php app/Banco/TransacaoDoBanco.php
final readonly class TransacaoDoBanco implements Transacao
{
    public function __construct(private ConnectionInterface $banco) {}

    public function executar(callable $trabalho): mixed
    {
        return $this->banco->transaction(fn() => $trabalho(), attempts: 3);
    }
}
```

`attempts: 3` repete a transação se o banco pedir. Só é seguro porque dentro dela há apenas banco. Uma mensagem enviada ali dentro sairia três vezes.

- [ ] A regra que não pode falhar está na tabela.
- [ ] Quem disputa entra em fila, sempre na mesma ordem: paciente, depois médico.
- [ ] Nada além de banco dentro da transação.

> [!nao] E no MySQL?
>
> Não há essa regra de períodos. Com horários fixos, um índice único em médico e início resolve, desde que ninguém marque fora da grade. Se as durações variam, sobra a fila por médico, e ela passa a ser a única garantia.

> [!atencao] O que fica
>
> A regra na tabela, a fila por médico e um teste com muita gente. Certo e parado também é defeito.
