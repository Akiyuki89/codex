> [!definicao]
>
> **Observabilidade** é conseguir responder, de fora, o que o sistema está fazendo por dentro. Usamos **logs**, que contam o que houve, e **métricas**, números ao longo do tempo. O **teste de carga** cria o movimento para esses números dizerem algo.

> [!analogia] O monitor do quarto de hospital
>
> A enfermeira não abre o paciente para saber como ele está. Olha três números na tela, e ouve o **apito quando um deles sai da faixa**. O prontuário conta a história com hora marcada. E o teste de esforço, na esteira, é feito com o médico ao lado, e não na subida da ladeira.

```animacao
monitor-do-quarto-php
```

## Um código para cada pedido

```php app/Http/Middleware/Acompanhar.php
    public function handle(Request $request, Closure $next): Response
    {
        $inicio = hrtime(true);
        $id = $request->header('X-Request-Id', '');
        $id = Str::isUuid($id) ? $id : (string) Str::uuid7();
        Context::add('pedido', $id);                            // entra em todo log deste pedido

        $resposta = $next($request);

        $rota = $request->method() . ' ' . ($request->route()?->uri() ?? 'desconhecida');
        $segundos = (hrtime(true) - $inicio) / 1e9;
        $this->medidor->pedido($rota, $resposta->getStatusCode(), $segundos);

        if ($request->isMethod('PUT')) {
            $this->medidor->marcacao(match (true) {
                $resposta->isSuccessful() => 'aceita',
                $resposta->getStatusCode() === 409 => 'ocupado',
                $resposta->isServerError() => 'erro',
                default => 'recusada',
            });
        }

        if ($segundos > 1 || $resposta->isServerError()) {
            Log::warning('pedido.ruim', ['rota' => $rota, 'codigo' => $resposta->getStatusCode(), 'ms' => (int) ($segundos * 1000)]);
        }

        $resposta->headers->set('X-Request-Id', $id);

        return $resposta;
    }
}
```

O `Context` do Laravel gruda o código em toda linha de log escrita durante aquele pedido. E o código volta no cabeçalho da resposta. O paciente liga, lê o código na tela, e você acha a linha.

Para ver funcionando, renomeamos a tabela de médicos por um segundo:

```text saída
HTTP/1.1 500 Internal Server Error
X-Request-Id: 0197a000-0000-7000-8000-00000000abcd
"message": "Server Error"
{"message":"SQLSTATE[42P01]: Undefined table: 7 ERROR:  relation \"medicos\" does not exist\nLINE 1: select id, nome, dias, turnos, minutos from medicos where id... …","level_name":"ERROR","context":{"erro":"Illuminate\\Database\\QueryException"},"extra":{"pedido":"0197a000-0000-7000-8000-00000000abcd"}}
{"message":"pedido.ruim","level_name":"WARNING","context":{"rota":"GET api/medicos/{medico}/horarios","codigo":500,"ms":54},"extra":{"pedido":"0197a000-0000-7000-8000-00000000abcd"}}
```

Para fora, só “Server Error”. No log, o erro inteiro e o mesmo código nas duas linhas.

:::nota
Repare que a mensagem do banco traz os **valores** da consulta. Aqui era só um número. Em outra, seria um e-mail. Por isso o log fica guardado por pouco tempo, com acesso restrito, e nenhuma linha que escrevemos leva nome ou telefone.
:::

## Três números

```php app/Suporte/Medidor.php
final readonly class Medidor
{
    public function __construct(private CollectorRegistry $registro) {}

    public function pedido(string $rota, int $codigo, float $segundos): void
    {
        $this->registro
            ->getOrRegisterHistogram('clinica', 'pedido_segundos', 'Duração dos pedidos', ['rota', 'codigo'], [0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 3])
            ->observe($segundos, [$rota, (string) $codigo]);
    }

    public function marcacao(string $resultado): void
    {
        $this->registro
            ->getOrRegisterCounter('clinica', 'marcacoes_total', 'Tentativas de marcar, por resultado', ['resultado'])
            ->inc([$resultado]);
    }

    public function avisosAtrasados(int $quantos): void
    {
        $this->registro->getOrRegisterGauge('clinica', 'avisos_atrasados', 'Avisos parados há mais de 5 minutos')->set($quantos);
    }
}
```

| Número | Pergunta que responde |
| --- | --- |
| `pedido_segundos`, por rota | está lento, e onde? |
| `marcacoes_total`, por resultado | os pacientes estão conseguindo marcar? |
| `avisos_atrasados` | os lembretes estão saindo? |

O segundo é o melhor deles. O servidor pode estar ótimo, com zero erros, e as marcações caírem a zero porque o aplicativo quebrou. **Meça o que a clínica faz**, e não só o que a máquina sente.

A rota entra como `api/consultas/{id}`, com o nome, e nunca com o código de cada consulta. Um rótulo que muda a cada pedido cria uma série nova por pedido e derruba o Prometheus.

## O apito

```yaml publicar/alertas.yml
groups:
  - name: clinica
    rules:
      - alert: AvisosParados
        expr: clinica_avisos_atrasados > 0
        for: 10m
        annotations: { resumo: "Há avisos na hora e não entregues. Veja a fila e o serviço de mensagens." }

      - alert: MarcacaoComErro
        expr: sum(rate(clinica_marcacoes_total{resultado="erro"}[5m])) > 0
        for: 2m
        annotations: { resumo: "Pacientes não estão conseguindo marcar." }

      - alert: AgendaLenta
        expr: >
          histogram_quantile(0.95, sum by (le) (rate(clinica_pedido_segundos_bucket{rota="PUT api/consultas/{id}"}[5m]))) > 0.2
        for: 10m
        annotations: { resumo: "Marcar está levando mais de 200 ms em 5 de cada 100 pedidos." }
```

Três alarmes, e todos pedem ação. “CPU em 80%” não está aqui: se ninguém espera, não é problema.

## O teste de esforço

```js carga/carga.js
const taxa = Number(__ENV.TAXA || 100);

export const options = {
  scenarios: {
    olhar: { executor: 'constant-arrival-rate', exec: 'olhar', rate: taxa, duration: '20s', preAllocatedVUs: 100, maxVUs: 400 },
    marcar: { executor: 'constant-arrival-rate', exec: 'marcar', rate: Math.ceil(taxa / 5), duration: '20s', preAllocatedVUs: 50, maxVUs: 200 },
  },
  thresholds: {
    'http_req_duration{scenario:olhar}': ['p(95)<100'],
    'http_req_duration{scenario:marcar}': ['p(95)<200'],
    checks: ['rate>0.99'],
  },
  summaryTrendStats: ['med', 'p(95)', 'max'],
};
```

O ritmo é fixo: 200 olhadas e 40 marcações **por segundo**, haja o que houver. Com “cem usuários em laço”, um servidor lento recebe menos pedidos e parece saudável. O paciente de verdade não espera o outro acabar para tocar na tela.

A base tinha 20 médicos, 300 pacientes e dois anos de agenda. Rodou na mesma máquina que o servidor, com 4 núcleos para tudo: os números servem para **comparar**, e não para prometer.

## O primeiro resultado

```text saída
falhas: 0.00%   0 out of 4801
marcar: med=18.48ms p(95)=30.72ms max=66.77ms
olhar: med=18.27ms p(95)=30.53ms max=75.02ms
```

A primeira versão, a mais simples, **já cumpre a meta** de 100 e 200 ms, com folga. Vale guardar isso: podíamos parar aqui.

Mas até onde ela vai? Com o dobro:

```text saída
falhas: 0.00%   0 out of 7399
marcar: med=1.01s    p(95)=1.58s max=1.68s
olhar: med=957.69ms p(95)=1.57s max=1.68s
pedidos que nem couberam: 2197   102.956026/s
```

De 30 ms para um segundo e meio. Não foi piorando aos poucos: caiu. Quando chega mais do que se atende, a fila só cresce. É assim que sistemas “que sempre funcionaram” param em uma manhã de segunda.

- [ ] Achei no log um pedido pelo código da resposta.
- [ ] Sei qual é o ritmo em que o sistema cai.
- [ ] Cada alarme diz o que olhar primeiro.

> [!nao] O que faltou
>
> Rastreamento entre serviços. Com um sistema só, o código do pedido resolve. Quando houver o segundo serviço, entra o OpenTelemetry.

> [!atencao] O que fica
>
> Um código por pedido, três números que o paciente sente, três alarmes que pedem ação. E saber o limite antes que os pacientes o descubram.
