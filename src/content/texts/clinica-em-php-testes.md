> [!definicao]
>
> Cada camada tem o seu tipo de teste. O **domínio** é testado sozinho. Os **casos de uso**, com portas falsas na memória. Os **adaptadores e a API**, com PostgreSQL de verdade. E a disputa pelo horário, com o sistema ligado.

> [!analogia] A prova do paraquedas
>
> A costura é testada na bancada, ponto por ponto. A mochila dobrada, em um boneco. E, antes de alguém pular, **um salto de verdade**, com peso e vento. A costura perfeita não diz nada sobre a dobra. E ninguém começa pelo salto, porque descobrir ali um ponto solto sai caro.

```animacao
prova-do-paraquedas-php
```

## Domínio: a bancada

```php tests/Dominio/ExpedienteTest.php
    #[Test]
    public function a_segunda_tem_quinze_horarios_e_o_almoco_fica_de_fora(): void
    {
        $horas = array_map(
            fn(Periodo $p) => $p->inicio->format('H:i'),
            $this->lucia()->horarios(new DateTimeImmutable('2027-01-11 America/Sao_Paulo')),
        );

        self::assertCount(15, $horas);
        self::assertSame(['11:30', '13:30'], array_slice($horas, 7, 2));
    }

    #[Test]
    public function domingo_nao_tem(): void
    {
        self::assertSame([], $this->lucia()->horarios(new DateTimeImmutable('2027-01-10 America/Sao_Paulo')));
    }

    #[Test]
    #[TestWith(['2027-01-11T09:00:00-03:00', true])]
    #[TestWith(['2027-01-11T12:00:00+00:00', true])]        // o mesmo instante, escrito de Londres
    #[TestWith(['2027-01-11T09:10:00-03:00', false])]       // no meio de um horário
    #[TestWith(['2027-01-11T12:00:00-03:00', false])]       // almoço
    #[TestWith(['2027-01-11T17:00:00-03:00', false])]       // já fechou
    public function so_atende_nos_horarios_da_grade(string $inicio, bool $atende): void
    {
        self::assertSame($atende, $this->lucia()->atende(Periodo::de(new DateTimeImmutable($inicio), 30)));
    }
}
```

O segundo caso escreve o mesmo instante em outro fuso. É o tipo de erro que só aparece quando alguém marca de viagem.

As bordas moram nos testes: exatamente um dia antes, pode cancelar. **Um minuto** depois, só por telefone:

```php tests/Dominio/ConsultaTest.php
    #[Test]
    public function cancela_com_exatamente_um_dia(): void
    {
        $consulta = $this->marcar('2027-01-05T10:00:00-03:00');
        $consulta->cancelar(new DateTimeImmutable('2027-01-10T09:00:00-03:00'));

        self::assertSame(Situacao::Cancelada, $consulta->situacao);
    }

    #[Test]
    public function um_minuto_depois_so_por_telefone(): void
    {
        $consulta = $this->marcar('2027-01-05T10:00:00-03:00');

        $this->expectExceptionMessage('ligue para a recepção');
        $consulta->cancelar(new DateTimeImmutable('2027-01-10T09:01:00-03:00'));
    }
}
```

Nenhum destes precisou de Laravel, banco ou espera. A hora é um parâmetro.

## Caso de uso: o boneco

Uma classe só, com arrays, atende às portas:

```php tests/Aplicacao/Memoria.php
public function executar(callable $trabalho): mixed
{
    $antes = [$this->consultas, $this->avisos];

    try {
        return $trabalho();
    } catch (\Throwable $e) {
        [$this->consultas, $this->avisos] = $antes;

        throw $e;
    }
}

public function porId(string $id): ?Consulta
{
    return $this->consultas[$id] ?? null;
}

public function futurasDe(int $pacienteId, DateTimeImmutable $agora): int
{
    return count(array_filter($this->marcadas(), fn(Consulta $c) => $c->ehDe($pacienteId) && $c->periodo->inicio > $agora));
}

public function marcar(Consulta $consulta): void
{
    array_any($this->marcadas(), fn(Consulta $c) => $c->periodo->cruza($consulta->periodo)) && throw new HorarioOcupado();
    $this->consultas[$consulta->id] = $consulta;
}
```

Ela imita até a transação: se algo falha, volta as listas ao que eram. Sem isso, algo gravado antes de um erro ficaria para trás, e o falso mentiria:

```php tests/Aplicacao/MarcarConsultaTest.php
#[Test]
public function o_mesmo_pedido_duas_vezes_da_uma_consulta(): void
{
    $this->marcar('c1');
    $this->marcar('c1');

    self::assertCount(1, $this->m->consultas);
    self::assertCount(2, $this->m->avisos);
}

#[Test]
public function horario_ocupado_nao_deixa_aviso_para_tras(): void
{
    $this->marcar('c1', paciente: 7);

    try {
        $this->marcar('c2', paciente: 8);
        self::fail('devia recusar');
    } catch (HorarioOcupado) {
        self::assertCount(2, $this->m->avisos);
    }
}
```

:::nota
Este falso diz que horário dobrado é impossível, e é verdade **para ele**, que atende um por vez. Foi assim que o travamento das 300 pessoas passou por todos estes testes. Um falso prova a lógica do caso de uso, e nada sobre o banco.
:::

## API: com banco de verdade

```php tests/Integracao/CasoComBanco.php
    use RefreshDatabase;

    protected string $seeder = DatabaseSeeder::class;

    protected const string C1 = '0197a000-0000-7000-8000-000000000001';

    protected const string C2 = '0197a000-0000-7000-8000-000000000002';

    protected function setUp(): void
    {
        parent::setUp();
        Http::preventStrayRequests();
        $this->travelTo('2027-01-05T10:00:00-03:00');
    }

    protected function como(string $nome): static
    {
        return $this->actingAs(User::where('name', $nome)->sole(), 'sanctum');
    }

    /** @return TestResponse<\Symfony\Component\HttpFoundation\Response> */
    protected function marcar(string $id, string $inicio = '2027-01-11T09:00:00-03:00', int $medico = 1): TestResponse
    {
        return $this->putJson("/api/consultas/$id", ['medico' => $medico, 'inicio' => $inicio]);
    }
}
```

`RefreshDatabase` abre uma transação antes de cada teste e desfaz no fim. O banco é PostgreSQL, igual ao da clínica. No SQLite, a tabela nem seria criada: não há `tstzrange`.

```php tests/Integracao/ApiTest.php
#[Test]
public function marcar_repetir_e_disputar(): void
{
    $primeira = $this->como('Marta')->marcar(self::C1)->assertOk()->assertJson(['situacao' => 'marcada']);
    $segunda = $this->como('Marta')->marcar(self::C1)->assertOk();
    self::assertSame($primeira->getContent(), $segunda->getContent());

    $this->como('João')->marcar(self::C2)->assertConflict()->assertJson(['title' => 'esse horário acabou de ser ocupado']);

    $this->assertDatabaseCount('consultas', 1);
    $this->assertDatabaseCount('avisos', 2);
}

#[Test]
public function a_agenda_do_dia_e_da_recepcao_e_deixa_rastro(): void
{
    $url = '/api/medicos/1/agenda?dia=2027-01-11';

    $this->getJson($url)->assertUnauthorized();
    $this->como('Marta')->getJson($url)->assertForbidden();
    $this->assertDatabaseCount('acessos', 0);

    $this->como('Marta')->marcar(self::C1);
    $this->como('Cida')->getJson($url)->assertOk()->assertJsonPath('0.paciente', 'Marta');
    $this->assertDatabaseHas('acessos', ['o_que' => 'agenda 1 2027-01-11']);
}
```

A linha com `assertSame` nasceu do defeito do fuso. O teste da agenda confere também o **contrário**: enquanto só a Marta tentou, nenhum acesso foi registrado.

## Fila: sem mandar nada a ninguém

```php tests/Integracao/AvisosTest.php
#[Test]
public function lembrete_de_consulta_cancelada_e_descartado(): void
{
    Http::fake();
    $this->como('Marta')->marcar(self::C1);
    $this->deleteJson('/api/consultas/' . self::C1);
    MandarAviso::dispatch(DB::table('avisos')->where('tipo', 'lembrete')->value('id'));

    Http::assertNothingSent();
    $this->assertDatabaseHas('avisos', ['tipo' => 'lembrete', 'resultado' => 'descartado']);
}

#[Test]
public function se_o_mensageiro_cai_o_aviso_continua_por_enviar(): void
{
    Http::fake(['*' => Http::response('fora do ar', 503)]);
    $this->como('Marta')->marcar(self::C1);

    try {
        MandarAviso::dispatch(DB::table('avisos')->where('tipo', 'marcada')->value('id'));
        self::fail('devia avisar a fila');
    } catch (RequestException) {
        $this->assertDatabaseHas('avisos', ['tipo' => 'marcada', 'resolvido_em' => null]);
    }
}
```

O segundo confere a parte mais fácil de esquecer: quando o serviço falha, a tarefa precisa **reclamar**. Se o código engolisse o erro, a fila acharia que deu certo e nunca tentaria de novo.

## Todos juntos

```bash
vendor/bin/phpunit
```

```text saída
PHPUnit 12.5.52 by Sebastian Bergmann and contributors.
Random Seed:   1798578672
...............................                                   31 / 31 (100%)
Time: 00:00.540, Memory: 62.50 MB
OK (31 tests, 74 assertions)
```

A ordem é sorteada a cada vez. Um teste que depende do anterior não sobrevive a isso.

## O salto

A corrida das 300 pessoas roda à parte, com Nginx, PHP-FPM e banco ligados. É um programa pequeno, que abre todas as conexões antes de esperar por qualquer resposta. A conta tem de dar 1 e 299. Ela leva alguns segundos e entra no pipeline antes de publicar.

| Camada | Testes | Pega | Não pega |
| --- | --- | --- | --- |
| Domínio | 13 | regra errada | tudo o que é de fora |
| Aplicação | 7 | passo esquecido, ordem trocada | SQL errado |
| Integração | 11 | SQL, rota, permissão, fila | disputa entre processos |
| Corrida | 1 | travamento, horário dobrado | lentidão com a agenda cheia |

- [ ] Quebrei uma regra de propósito e um teste ficou vermelho.
- [ ] Nenhum teste chama a internet.
- [ ] Os testes passam em qualquer ordem.

> [!nao] Quanto de cobertura?
>
> Não perseguimos um número. A pergunta foi outra: cada linha da tabela “o que não pode acontecer” tem um teste que falha se ela acontecer? O travamento e o defeito do fuso estavam em linhas que os testes já percorriam. Cobertura não teria mostrado nenhum dos dois.

> [!atencao] O que fica
>
> Bancada, boneco e salto. Rápido onde há muita regra, de verdade onde há banco, e com muita gente onde há disputa.
