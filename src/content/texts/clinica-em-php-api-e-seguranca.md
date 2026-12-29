> [!definicao]
>
> A **API** é a porta por onde o aplicativo do paciente entra. O papel do controller é pequeno: conferir a forma do pedido, saber **quem** pede, chamar o caso de uso e traduzir o resultado para HTTP.

> [!analogia] O balcão do banco
>
> A atendente confere o documento, entende o que você quer e passa a ficha para dentro. **Ela não decide o empréstimo.** Também não diz se o seu vizinho tem conta ali. “Não localizei” é a mesma frase para quem não existe e para quem você não pode saber.

```animacao
balcao-do-banco-php
```

## As rotas

```php routes/api.php
Route::post('entrar', EntrarController::class)->middleware('throttle:entrar');

Route::middleware('throttle:geral')->group(function () {
    Route::get('medicos/{medico}/horarios', [AgendaController::class, 'livres'])->whereNumber('medico');

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('consultas', [ConsultaController::class, 'minhas']);
        Route::put('consultas/{id}', [ConsultaController::class, 'marcar'])->whereUuid('id');
        Route::delete('consultas/{id}', [ConsultaController::class, 'cancelar'])->whereUuid('id');
        Route::get('medicos/{medico}/agenda', [AgendaController::class, 'doDia'])->whereNumber('medico')->can('ver-agenda');
    });
});
```

| Pedido | Quem | O que faz |
| --- | --- | --- |
| `POST /api/entrar` | qualquer pessoa | troca e-mail e senha por uma ficha |
| `GET /api/medicos/1/horarios?dia=…` | qualquer pessoa | os horários livres |
| `PUT /api/consultas/{código}` | paciente | marca |
| `DELETE /api/consultas/{código}` | o dono | cancela |
| `GET /api/consultas` | paciente | só as suas |
| `GET /api/medicos/1/agenda?dia=…` | recepção | nomes e telefones do dia |

Por que `PUT`, e não `POST`? `PUT` quer dizer “deixe **assim** o que está neste endereço”. Repetir dá no mesmo, e é o que queremos quando o celular perde o sinal.

## O controller

```php app/Http/Controllers/ConsultaController.php
public function marcar(MarcarRequest $request, #[CurrentUser] User $paciente, MarcarConsulta $marcar): JsonResponse
{
    $consulta = $marcar->executar($request->pedido($paciente));

    return new JsonResponse([
        'id' => $consulta->id,
        'inicio' => $consulta->periodo->inicio->setTimezone(new DateTimeZone('America/Sao_Paulo'))->format('c'),
        'situacao' => $consulta->situacao->value,
    ]);
}
```

Duas linhas de trabalho. A conferência da forma mora no *form request*, que também monta o pedido para o caso de uso:

```php app/Http/Requests/MarcarRequest.php
    public function rules(): array
    {
        return [
            'medico' => ['required', 'integer', 'min:1'],
            'inicio' => ['required', 'string', 'date_format:Y-m-d\TH:i:sP'],
        ];
    }

    public function pedido(User $paciente): PedidoDeConsulta
    {
        return new PedidoDeConsulta(
            (string) $this->route('id'),
            $this->integer('medico'),
            $paciente->id,
            new DateTimeImmutable($this->string('inicio')->toString()),
        );
    }
}
```

O `pacienteId` vem da **ficha**, e nunca do corpo do pedido. Se viesse do corpo, bastaria trocar um número para marcar em nome de outra pessoa.

## Entrar

```php app/Http/Controllers/EntrarController.php
    /** Um hash de ninguém: a conta demora o mesmo quando o e-mail não existe. */
    private const string NINGUEM = '$2y$12$ZR.CeBPmD1P5KN7s86OZl.mpyN4xttj8kA5Kt5ceMbTz.D8VoIxz2';

    public function __invoke(Request $request): JsonResponse
    {
        $dados = $request->validate(['email' => ['required', 'email'], 'senha' => ['required', 'string', 'max:72']]);
        $user = User::where('email', $dados['email'])->first();

        if (! Hash::check($dados['senha'], $user->password ?? self::NINGUEM) || $user === null) {
            return new JsonResponse(['title' => 'e-mail ou senha não conferem'], 401);
        }

        return new JsonResponse([
            'ficha' => $user->createToken('celular', [$user->papel], now()->addDays(7))->plainTextToken,
        ], 201);
    }
}
```

- **A conta falsa.** Conferir uma senha leva um tempo que dá para medir. Se o e-mail inexistente respondesse na hora, daria para descobrir quem é paciente. Por isso a conta é feita **sempre**.
- **Uma mensagem só**, para e-mail e senha.
- **A ficha vence** em sete dias, e no banco fica apenas o hash dela.
- **Limite**: 5 tentativas por minuto em cada conta, e 30 em cada endereço.

## Os erros, em um lugar só

```php bootstrap/app.php
$problema = fn(int $codigo) => fn(Throwable $e) => response()->json(
    ['title' => $e->getMessage(), 'status' => $codigo],
    $codigo,
    ['Content-Type' => 'application/problem+json'],
);

$exceptions->dontReport([RegraQuebrada::class, HorarioOcupado::class, NaoEncontrada::class]);
$exceptions->render(fn(RegraQuebrada $e) => $problema(422)($e));
$exceptions->render(fn(HorarioOcupado $e) => $problema(409)($e));
$exceptions->render(fn(NaoEncontrada $e) => $problema(404)($e));
```

| Erro | Código | Quer dizer |
| --- | --- | --- |
| `RegraQuebrada` | 422 | as regras não permitem, e o motivo vai junto |
| `HorarioOcupado` | 409 | alguém chegou antes |
| `NaoEncontrada` | 404 | não existe, ou não é seu |

O domínio lança um erro **dele**, sem saber que existe HTTP. A tradução acontece na borda. E esses três não vão para o log de erros: são o dia a dia, e não defeito.

## Um passeio

```text saída
== marta marca, repete; joão tenta
{"id":"0197a000-0000-7000-8000-000000000001","inicio":"2027-01-11T09:00:00-03:00","situacao":"marcada"} <- 200
{"id":"0197a000-0000-7000-8000-000000000001","inicio":"2027-01-11T09:00:00-03:00","situacao":"marcada"} <- 200
{"title":"esse horário acabou de ser ocupado","status":409} <- 409
== sem ficha, regra, agenda
{"message":"Unauthenticated."} <- 401
{"title":"Dra. Lúcia não atende nesse horário","status":422} <- 422
{"message": "This action is unauthorized."} <- 403
```

A Marta marcou, repetiu e recebeu o mesmo. O João chegou depois. Sem ficha, 401. Ao meio-dia, a Dra. Lúcia almoça. E a Marta não pode ver a agenda da recepção.

:::nota
Este passeio pegou um defeito. Na repetição, a hora voltava como `12:00+00:00`, porque vinha do banco: o mesmo instante, escrito em outro fuso. Todos os testes passavam, porque comparavam só o código da resposta. Agora um deles exige as duas respostas **iguais, letra por letra**.
:::

## Quem olhou

```php app/Http/Controllers/AgendaController.php
/** Só a recepção chega aqui, e cada olhada fica registrada. */
public function doDia(int $medico, Request $request, #[CurrentUser] User $quem, ConnectionInterface $banco): JsonResponse
{
    $dia = $this->dia($request)->format('Y-m-d');
    $banco->insert('insert into acessos (quem, o_que) values (?, ?)', [$quem->id, "agenda $medico $dia"]);

    return new JsonResponse($banco->select(<<<'SQL'
        select lower(c.periodo) as inicio, u.name as paciente, u.telefone, c.situacao
        from consultas c join users u on u.id = c.paciente_id
        where c.medico_id = ? and c.periodo && tstzrange(?::date at time zone 'America/Sao_Paulo', (?::date + 1) at time zone 'America/Sao_Paulo')
        order by c.periodo
        SQL, [$medico, $dia, $dia]));
}
```

Se a gravação do acesso falhar, a agenda **não aparece**. A ordem é de propósito: não existe olhada sem registro.

## A porta dos fundos

```nginx publicar/nginx.conf
server_tokens off;
client_max_body_size 32k;

# o balanceador à frente: sem isto, todos os pacientes pareceriam vir do endereço dele
set_real_ip_from 10.0.0.5;
real_ip_header X-Forwarded-For;

# pergunta de novo o endereço do php: ele muda a cada publicação
upstream clinica {
    zone clinica 64k;
    resolver 127.0.0.11 valid=2s;
    server php:9000 resolve;
}

server {
    listen 8080;                              # a porta da rua
    location /interno { return 404; }
    location / { include /etc/nginx/clinica-php.conf; }
}

server {
    listen 8081;                              # só para a rede interna: nunca publique esta porta
    location /interno { include /etc/nginx/clinica-php.conf; }
    location / { return 404; }
}
```

O endereço `/interno` tem as métricas e as conferências de saúde. Ele só atende na porta **8081**, que nunca é publicada para fora.

:::perigo
A primeira versão liberava `/interno` por endereço: “só quem vem de 10.0.0.0/8”. No contêiner, o pedido vindo da rua passava por um endereço interno do Docker e **entrava**. Uma porta separada não depende de adivinhar de onde o pedido parece vir.
:::

O corpo do pedido cabe em 32 KB: um pedido de consulta não passa de 100 bytes. O HTTPS fica no balanceador, à frente disto. E `set_real_ip_from` diz em quem acreditar sobre o endereço do paciente. Sem essa linha, o limite de tentativas contaria todos como uma pessoa só.

- [ ] Troquei o código por um de outra pessoa e recebi 404.
- [ ] Nenhuma resposta de erro mostra caminho de arquivo nem SQL.
- [ ] `APP_DEBUG` está desligado na clínica.

> [!nao] O que mais um sistema real teria
>
> Confirmação do telefone, segundo fator para a recepção, troca de senha, e um canal para o paciente pedir os seus dados ou a exclusão deles. A lista existe, e foi deixada de fora por escrito.

> [!atencao] O que fica
>
> O balcão confere e traduz, e a decisão fica lá dentro. O dono vem da ficha, o que não é seu não existe, e quem olha deixa o nome.
