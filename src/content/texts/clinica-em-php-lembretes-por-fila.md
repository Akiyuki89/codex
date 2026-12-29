> [!definicao]
>
> ***Outbox***, a **caixa de saída**, é uma tabela onde o sistema escreve o que precisa avisar, na mesma transação do dado. Depois, outro processo lê a tabela e entrega. Assim, nunca existe consulta sem aviso, nem aviso sem consulta.

> [!analogia] O pombo-correio e o caderninho
>
> O dono do pombal anota cada bilhete **antes** de soltar o pombo: para quem, em que dia. Se o pombo não volta com o laço, ele solta outro com o mesmo número. Quem recebe olha o número: “este eu já li”, e joga fora. Ninguém fica sem notícia, e ninguém recebe duas.

```animacao
pombo-correio-php
```

## Por que não enviar na hora

A tentação é chamar o serviço de mensagens logo depois de gravar:

| Se… | Acontece |
| --- | --- |
| o serviço demora 8 segundos | o paciente espera 8 segundos |
| o serviço está fora do ar | a consulta existe, e o aviso se perde |
| o programa cai entre gravar e avisar | o mesmo, sem ninguém saber |
| avisamos antes, e a gravação falha | aviso de uma consulta que não existe |

E o lembrete é para daqui a uma semana. Alguém precisa se lembrar dele, e esse alguém é uma **linha no banco**.

## O caminho

**Do banco ao celular**

```fluxo
avisos | uma linha com data
Carteiro | olha a cada segundo
Fila no Redis | tarefa por aviso
Trabalhador | confere e envia
Anotar | resolvido
```

## O carteiro

```php app/Avisos/Carteiro.php
final readonly class Carteiro
{
    public function __construct(private ConnectionInterface $banco, private Dispatcher $fila) {}

    /** Leva para a fila os avisos que já estão na hora. Devolve quantos levou. */
    public function levar(int $lote = 100): int
    {
        return $this->banco->transaction(function () use ($lote): int {
            $avisos = $this->banco->select(<<<'SQL'
                select id from avisos
                where resolvido_em is null and proxima_ida <= now()
                order by proxima_ida
                limit ?
                for update skip locked
                SQL, [$lote]);

            foreach ($avisos as $aviso) {
                $this->fila->dispatch(new MandarAviso($aviso->id));
                $this->banco->update("update avisos set proxima_ida = now() + interval '1 hour' where id = ?", [$aviso->id]);
            }

            return count($avisos);
        });
    }
}
```

Três detalhes sustentam tudo:

- **`for update skip locked`**: segura as linhas que pegou e **pula** as que outro carteiro segurou. Dá para ter dois ligados, por segurança, sem levarem o mesmo aviso.
- **`proxima_ida` mais uma hora**: levar não é entregar. Se a fila perder a tarefa, em uma hora o aviso volta a ficar “na hora” e é levado de novo. Só `resolvido_em` encerra.
- **Se o Redis estiver fora do ar**, o `dispatch` falha, a transação volta atrás e nada mudou. Na próxima volta, ele tenta outra vez.

Agendar o lembrete da véspera não pediu ferramenta nenhuma: é a mesma linha, com uma data adiante.

O comando que o deixa ligado:

```php app/Console/LevarAvisos.php
    public function handle(Carteiro $carteiro): int
    {
        $parar = false;
        $this->trap([SIGTERM, SIGQUIT, SIGINT], function () use (&$parar): void {
            $parar = true;
        });

        do {
            $levados = $carteiro->levar();
            $levados > 0 && $this->info("$levados avisos na fila");

            if ($levados === 0 && ! $this->option('uma-vez')) {
                sleep(1);
            }
        } while (! $parar && ! $this->option('uma-vez'));

        return self::SUCCESS;
    }
}
```

Ele ouve os sinais de desligar e termina a volta antes de sair. Se há avisos esperando, não dorme.

## A tarefa da fila

```php app/Avisos/MandarAviso.php
final class MandarAviso implements ShouldQueue
{
    use Queueable;

    public int $tries = 5;

    public int $timeout = 10;

    /** @var list<int> segundos de espera antes de cada nova tentativa */
    public array $backoff = [5, 30, 120, 600];

    public function __construct(public readonly int $avisoId) {}

    public function handle(EnviarAviso $enviar): void
    {
        $enviar->executar($this->avisoId);
    }

    public function failed(?Throwable $erro): void
    {
        Log::error('aviso.desistiu', ['aviso' => $this->avisoId, 'erro' => $erro?->getMessage()]);
    }
}
```

Cinco tentativas, com esperas que crescem: 5 segundos, 30, 2 minutos, 10 minutos. Um serviço que caiu precisa de tempo, e não de insistência. Se as cinco falharem, há um registro no log, e a linha continua sem resolver: em uma hora, o carteiro tenta de novo.

A tarefa leva apenas o **número** do aviso. Nome e telefone não passeiam pelo Redis.

## A decisão fica no caso de uso

```php src/Aplicacao/EnviarAviso.php
final readonly class EnviarAviso
{
    public function __construct(private Avisos $avisos, private Mensageiro $mensageiro) {}

    public function executar(int $avisoId): void
    {
        $aviso = $this->avisos->pronto($avisoId);

        if ($aviso === null || $aviso->resolvido) {
            return;                                                    // repetido: já foi resolvido antes
        }

        if ($aviso->tipo === TipoDeAviso::Lembrete && ! $aviso->aindaMarcada) {
            $this->avisos->descartado($avisoId);

            return;
        }

        $this->mensageiro->enviar("aviso-{$aviso->id}", $aviso->telefone, $this->texto($aviso));
        $this->avisos->enviado($avisoId);
    }

    /** Sem especialidade nem motivo: o celular pode estar na mão de outra pessoa. */
    private function texto(AvisoPronto $aviso): string
    {
        $quando = $aviso->inicio->setTimezone(new \DateTimeZone('America/Sao_Paulo'))->format('d/m \à\s H:i');

        return "Olá, {$aviso->paciente}! " . match ($aviso->tipo) {
            TipoDeAviso::Marcada => "Seu horário com {$aviso->medico} ficou para $quando.",
            TipoDeAviso::Lembrete => "Lembrete: seu horário com {$aviso->medico} é em $quando.",
            TipoDeAviso::Cancelada => "Seu horário de $quando foi cancelado.",
        };
    }
}
```

Há uma semana entre guardar o lembrete e enviá-lo. A consulta pode ter sido cancelada. Por isso a pergunta “ainda vale?” é feita **na hora de enviar**, e não ao guardar.

E o texto diz “seu horário com Dra. Lúcia”. Não diz “consulta”, nem a especialidade. Foi a terceira dor da primeira conversa: o celular da família.

## Uma vez só

É impossível garantir, sozinho, que uma mensagem seja enviada **exatamente** uma vez: o programa pode cair depois de enviar e antes de anotar. O que dá para fazer é repetir sem medo, com uma chave:

```php app/Avisos/MensageiroHttp.php
    public function enviar(string $chave, string $telefone, string $texto): void
    {
        $this->http
            ->connectTimeout(1)
            ->timeout(3)
            ->withHeaders(['Idempotency-Key' => $chave])
            ->post($this->url, ['para' => $telefone, 'texto' => $texto])
            ->throw();
    }
}
```

Todas as repetições do aviso 1 levam a chave `aviso-1`. O serviço entrega a primeira e ignora as outras. Se o seu fornecedor **não** aceita uma chave, sobra um risco pequeno de mensagem dobrada, e é bom que a clínica saiba.

## Derrubando de propósito

Um servidor de mentira fez o papel do serviço de mensagens. Primeiro ele caiu, e voltou. Depois, simulamos a queda no pior instante:

```text saída
21:00:38 carteiro: 1 avisos na fila
21:00:39 App\Avisos\MandarAviso RUNNING
21:00:39 App\Avisos\MandarAviso 36.12ms FAIL
21:00:41 por enviar: 1
21:00:41 o mensageiro voltou
21:00:44 App\Avisos\MandarAviso RUNNING
21:00:44 App\Avisos\MandarAviso 5.35ms DONE
aviso-1 Olá, Marta! Seu horário com Dra. Lúcia ficou para 11/01 às 09:00.
== caiu depois de enviar e antes de anotar
1 avisos na fila
aviso-1 Olá, Marta! Seu horário com Dra. Lúcia ficou para 11/01 às 09:00.
aviso-1 (repetida, ignorada)
```

A primeira tentativa falhou, a fila esperou 5 segundos, e a segunda entregou. No fim, o aviso foi levado de novo, com a mesma chave, e quem recebe o ignorou.

:::perigo
Testar com o serviço de verdade manda mensagens de verdade. Em casa e nos testes, `MENSAGEIRO_URL` aponta para um servidor falso, e `Http::preventStrayRequests()` transforma qualquer chamada esquecida em erro.
:::

## Os processos ligados

| Processo | Comando | Quantos |
| --- | --- | --- |
| Carteiro | `php artisan avisos:levar` | 1 ou 2 |
| Fila | `php artisan queue:work --max-time=3600` | 2 |
| Limpezas do dia | `php artisan schedule:work` | 1 |

- [ ] Desliguei o serviço, marquei uma consulta e o paciente nem percebeu.
- [ ] Cancelei uma consulta, e o lembrete dela não saiu.
- [ ] Há um alarme para aviso parado há mais de cinco minutos.

> [!nao] E se a fila ficasse no próprio banco?
>
> O Laravel tem uma fila em tabela. Com ela, pôr a tarefa na fila dentro da transação já seria a caixa de saída, sem carteiro e sem Redis. Para esta clínica, bastaria. Fizemos com as peças separadas porque é o caso mais comum, e o mais fácil de errar.

> [!atencao] O que fica
>
> Escreva o aviso junto com o dado, leve quando for a hora, repita com a mesma chave e confira antes de enviar. O serviço pode cair à vontade.
