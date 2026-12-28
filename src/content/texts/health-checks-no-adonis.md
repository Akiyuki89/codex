> [!definicao]
>
> Um **health check** é uma rota que responde como o sistema está. Quem pergunta é uma máquina: a hospedagem, o balanceador, o monitor. O Adonis já traz as verificações mais usadas.

> [!analogia] A luz em cima do caixa
>
> No supermercado, a luz **acesa** diz “pode vir”. A caixa pode estar ali, acordada, mas com a máquina de cartão travada: ela **apaga a luz**, e a fila vai para o outro. Ninguém a manda para casa por isso. Estar presente é uma coisa. Poder atender é outra.

```animacao
luz-em-cima-do-caixa-adonisjs
```

## Vivo ou pronto

| | Vivo (*liveness*) | Pronto (*readiness*) |
| --- | --- | --- |
| A pergunta | O processo responde? | Ele consegue atender? |
| Se falhar | Reinicia o processo | Tira da fila por um tempo |
| Olha o banco? | **Não** | Sim |

Por que a primeira não olha o banco? Porque reiniciar o seu servidor **não conserta o banco**. Se todos os servidores reiniciarem juntos por causa disso, um problema pequeno vira uma queda geral.

## Ligar

```bash
node ace configure health_checks
```

Nascem dois arquivos: a lista de verificações e um controller com os métodos `live` e `ready`. Acrescente o banco à lista:

```ts start/health.ts
import { HealthChecks, DiskSpaceCheck, MemoryHeapCheck } from '@adonisjs/core/health'
import { DbCheck } from '@adonisjs/lucid/database'
import db from '@adonisjs/lucid/services/db'

export const healthChecks = new HealthChecks().register([
  new DbCheck(db.connection()),
  new MemoryHeapCheck().warnWhenExceeds('300 mb').failWhenExceeds('700 mb'),
  new DiskSpaceCheck().cacheFor('1 hour'),
])
```

As rotas são com você:

```ts start/routes.ts
router.get('/health/live', [controllers.HealthChecks, 'live'])
router.get('/health/ready', [controllers.HealthChecks, 'ready'])
```

```bash
curl http://localhost:3333/health/ready | node -e '
  const r = JSON.parse(require("fs").readFileSync(0))
  console.log("pode atender?", r.isHealthy)
  for (const c of r.checks) console.log(c.status, "-", c.name)
'
```

```text O relatório, resumido
pode atender? true
ok - Database health check (sqlite)
ok - Memory heap check
ok - Disk space check
```

Cada verificação volta `ok`, `warning` ou `error`. Um aviso não derruba: a resposta segue **200**. Um `error` muda para **503**, e a hospedagem desvia as pessoas.

Os limites de memória padrão são baixos, de 250 e 300 MB. Ajuste para o tamanho do seu servidor, ou ele se declara doente sem estar.

## A sua verificação

E se a pousada depende de um arquivo de tarifas que outro sistema entrega?

```ts app/services/tarifas_check.ts
import { stat } from 'node:fs/promises'
import app from '@adonisjs/core/services/app'
import { BaseCheck, Result } from '@adonisjs/core/health'

export class TarifasCheck extends BaseCheck {
  name = 'Arquivo de tarifas'

  async run() {
    try {
      const { mtime } = await stat(app.makePath('tmp/tarifas.csv'))
      const horas = Math.round((Date.now() - mtime.getTime()) / 3_600_000)
      return horas > 24
        ? Result.warning(`O arquivo tem ${horas} horas`)
        : Result.ok('O arquivo é de hoje')
    } catch (erro) {
      return Result.failed('O arquivo não chegou', erro as Error)
    }
  }
}
```

Registre com `new TarifasCheck()` na lista. Sem o arquivo, o sistema se diz fora de serviço:

```bash
curl http://localhost:3333/health/live -o /dev/null -w 'vivo: %{http_code}\n'
curl http://localhost:3333/health/ready -o /dev/null -w 'pronto: %{http_code}\n'
```

```text Vivo, mas sem condições
vivo: 200
pronto: 503
```

## Quem pode ver

O relatório conta o tamanho do disco, a versão do Node e o nome do banco. Não deixe aberto. Libere só a rota `live`, e proteja a `ready` pela rede interna ou por um segredo em um cabeçalho, conferido em um [middleware](/conceitos/middleware-do-adonis).

> [!nao] Verificar demais
>
> Se o `ready` testa o serviço de e-mail de terceiros, uma falha **deles** tira **você** do ar. Só inclua o que impede de atender.

> [!sim] Guarde o resultado caro
>
> A hospedagem pergunta a cada poucos segundos. O `cacheFor('1 hour')` evita medir o disco toda vez.

> [!atencao] Demora para ligar?
>
> O Kubernetes tem uma terceira pergunta, a de **início** (*startup probe*). Aponte-a para `/health/live` com paciência maior. Assim, uma partida lenta não é confundida com um processo travado.
