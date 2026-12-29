> [!definicao]
>
> O **caso de uso** conta, passo a passo, uma ação do sistema. Uma **porta** é uma interface com o que ele precisa de fora: guardar, saber a hora, mandar mensagem. Quem atende a porta fica em outra pasta.

> [!analogia] O roteiro do técnico de som
>
> No papel está escrito: “abrir o microfone do cantor, baixar a luz, soltar a música”. Não está escrito **a marca da mesa**. No teatro grande há uma mesa com cem botões. Na escola, três. O roteiro é o mesmo, e no ensaio ele passa até sem mesa nenhuma, só com alguém dizendo “soltei”.

```animacao
roteiro-do-tecnico-de-som-php
```

## As portas

```php src/Aplicacao/Portas/Agenda.php
interface Agenda
{
    /** Quantas consultas o paciente tem pela frente. Segura o paciente até o fim da transação. */
    public function futurasDe(int $pacienteId, DateTimeImmutable $agora): int;

    public function porId(string $id): ?Consulta;

    /** @throws HorarioOcupado se o médico já tem consulta que cruza com esta */
    public function marcar(Consulta $consulta): void;

    public function atualizar(Consulta $consulta): void;

    /** @return list<Periodo> */
    public function ocupados(int $medicoId, Periodo $dia): array;
}
```

Nem uma palavra de SQL. Mas há duas **promessas** escritas:

- `marcar` avisa com `HorarioOcupado`, um erro da aplicação. O código do PostgreSQL não passa daqui.
- `futurasDe` “segura o paciente até o fim da transação”. Quem atender esta porta precisa cumprir isso, ou a regra das três consultas fura.

As outras são menores: `Medicos`, `Avisos`, `Mensageiro`, `Relogio` e `Transacao`.

## Marcar

```php src/Aplicacao/MarcarConsulta.php
final readonly class MarcarConsulta
{
    public function __construct(
        private Medicos $medicos,
        private Agenda $agenda,
        private Avisos $avisos,
        private Relogio $relogio,
        private Transacao $transacao,
    ) {}

    public function executar(PedidoDeConsulta $pedido): Consulta
    {
        $medico = $this->medicos->porId($pedido->medicoId) ?? throw new NaoEncontrada('médico não encontrado');
        $agora = $this->relogio->agora();

        return $this->transacao->executar(function () use ($pedido, $medico, $agora): Consulta {
            $futuras = $this->agenda->futurasDe($pedido->pacienteId, $agora);      // segura o paciente

            if ($jaExiste = $this->agenda->porId($pedido->id)) {
                return $this->repetido($jaExiste, $pedido);
            }

            $consulta = Consulta::marcar($pedido->id, $medico, $pedido->pacienteId, $pedido->inicio, $agora, $futuras);
            $this->agenda->marcar($consulta);
            $this->avisos->guardar($consulta->id, TipoDeAviso::Marcada, $agora);

            $vespera = $consulta->periodo->inicio->modify('-24 hours');

            if ($vespera > $agora) {
                $this->avisos->guardar($consulta->id, TipoDeAviso::Lembrete, $vespera);
            }

            return $consulta;
        });
    }

    private function repetido(Consulta $antiga, PedidoDeConsulta $pedido): Consulta
    {
        if (! $antiga->ehDe($pedido->pacienteId)) {
            throw new NaoEncontrada('consulta não encontrada');
        }

        return $antiga->mesmoPedido($pedido->medicoId, $pedido->inicio)
            ? $antiga
            : throw new RegraQuebrada('esse código já foi usado em outro pedido');
    }
}
```

Leia de cima para baixo, como um roteiro:

1. O médico existe?
2. Abre a transação e **segura o paciente**. Dois pedidos da mesma pessoa passam a andar em fila.
3. Esse pedido já foi atendido? Devolve a mesma resposta.
4. O domínio confere as regras e cria a consulta.
5. A agenda grava. Se alguém chegou antes, para tudo.
6. Dois avisos ficam guardados: o de agora e o da véspera.

Os passos 5 e 6 estão na **mesma transação**. Ou há consulta com avisos, ou não há nada.

## O código que vem de quem pede

O celular cria o código da consulta, um UUID, e manda junto. A internet caiu antes da resposta? Ele repete **com o mesmo código**, e recebe a mesma consulta.

E se alguém mandar o código de outra pessoa? A resposta é “não encontrada”, igual à de um código que não existe. Dizer “essa consulta é de outro paciente” já contaria um segredo.

| Situação | Resposta |
| --- | --- |
| código novo | marca |
| mesmo código, mesmo pedido | a mesma consulta, sem marcar de novo |
| mesmo código, outro horário | recusa: é engano no celular |
| código de outra pessoa | não encontrada |

## Horários livres

```php src/Aplicacao/HorariosLivres.php
final readonly class HorariosLivres
{
    public function __construct(private Medicos $medicos, private Agenda $agenda, private Relogio $relogio) {}

    /** @return list<Periodo> */
    public function executar(int $medicoId, DateTimeImmutable $dia): array
    {
        $medico = $this->medicos->porId($medicoId) ?? throw new NaoEncontrada('médico não encontrado');
        $minimo = $this->relogio->agora()->modify('+1 hour');
        $ocupados = $this->agenda->ocupados($medicoId, $medico->expediente->dia($dia));

        return array_values(array_filter(
            $medico->expediente->horarios($dia),
            fn(Periodo $p) => $p->inicio >= $minimo && ! array_any($ocupados, $p->cruza(...)),
        ));
    }
}
```

A grade vem do domínio, e os ocupados, da agenda. Aqui se tira um do outro. `$p->cruza(...)` transforma o método em uma função, e `array_any` pergunta: “algum ocupado cruza com este?”.

Esta lista é uma **fotografia**. Entre ver e tocar em “marcar”, alguém pode chegar antes. Por isso a garantia está em gravar, e não aqui.

## Cancelar

```php src/Aplicacao/CancelarConsulta.php
final readonly class CancelarConsulta
{
    public function __construct(
        private Agenda $agenda,
        private Avisos $avisos,
        private Relogio $relogio,
        private Transacao $transacao,
    ) {}

    public function executar(string $id, int $pacienteId): void
    {
        $agora = $this->relogio->agora();

        $this->transacao->executar(function () use ($id, $pacienteId, $agora): void {
            $this->agenda->futurasDe($pacienteId, $agora);                         // segura o paciente
            $consulta = $this->agenda->porId($id);

            if ($consulta === null || ! $consulta->ehDe($pacienteId)) {
                throw new NaoEncontrada('consulta não encontrada');
            }

            $consulta->cancelar($agora);
            $this->agenda->atualizar($consulta);
            $this->avisos->guardar($id, TipoDeAviso::Cancelada, $agora);
        });
    }
}
```

## O que não virou caso de uso

“Minhas consultas” e “agenda do dia” são só leitura, sem nenhuma regra. O controller pergunta direto ao banco e mostra. Criar uma classe, uma porta e um DTO para repassar cinco colunas seria cerimônia.

A régua que usamos: **há uma decisão do negócio?** Caso de uso. **É só mostrar?** Consulta direta.

## Conferir a fronteira

```yaml deptrac.yaml
deptrac:
    paths: [src, app]
    layers:
        - { name: Dominio, collectors: [{ type: directory, value: src/Dominio/.* }] }
        - { name: Aplicacao, collectors: [{ type: directory, value: src/Aplicacao/.* }] }
        - { name: Adaptadores, collectors: [{ type: directory, value: app/.* }] }
        - { name: DeFora, collectors: [{ type: classLike, value: ^(Illuminate|Laravel|Symfony|Prometheus|Carbon)\\.* }] }
    ruleset:
        Dominio: ~
        Aplicacao: [Dominio]
        Adaptadores: [Aplicacao, Dominio, DeFora]
```

O resultado:

```text saída
 --------------------------
  Report
 -------------------- -----
  Violations           0
  Skipped violations   0
  Uncovered            0
  Allowed              124
  Warnings             0
  Errors               0
 -------------------- -----
```

`Dominio: ~` quer dizer: não depende de ninguém. Se alguém escrever `use Illuminate\...` em um caso de uso, o envio é recusado com o nome do arquivo e a linha.

- [ ] O caso de uso se lê como uma receita.
- [ ] Nenhuma porta tem nome de tecnologia.
- [ ] Tudo o que precisa andar junto está em uma transação só.

> [!nao] Por que não um evento?
>
> O aviso poderia nascer de um evento “consulta marcada”. Com um só interessado, a chamada direta é mais fácil de seguir. Quando surgirem o segundo e o terceiro, troca-se.

> [!atencao] O que fica
>
> Uma classe por ação, portas com promessas escritas, uma transação em volta do que é inseparável, e nada de cerimônia para o que só mostra dados.
