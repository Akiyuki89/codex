> [!definicao]
>
> Apague metade das chaves, e o sistema pode continuar dizendo que o Redis ocupa **quase o mesmo**. O espaço não sumiu: ficou em **buracos** pequenos, espalhados entre o que restou. Isso é **fragmentação**.

> [!analogia] O estacionamento com vagas quebradas
>
> O pátio tinha 50 carros. Saíram 25, **um sim, um não**. Há espaço para 25 carros, e mesmo assim o **ônibus** não entra: não existem duas vagas juntas. O manobrista então **encosta** os carros de um lado. O ônibus cabe, e uma parte do pátio pode até ser **devolvida**.

```animacao
patio-com-buracos-redis
```

## Os dois números

| `INFO memory` | Quem diz |
| --- | --- |
| `used_memory` | O Redis: "pedi isto" |
| `used_memory_rss` | O sistema: "entreguei isto" |
| `mem_fragmentation_ratio` | O segundo dividido pelo primeiro |

## Criar buracos e medir

Enchemos, apagamos **quase tudo de forma salteada** e comparamos:

```js buracos.js
import { createClient } from 'redis'
const r = await createClient({ url: process.env.REDIS_URL }).connect()
const esperar = (ms) => new Promise((ok) => setTimeout(ok, ms))
async function foto(nome) {
  const info = await r.info('memory')
  const n = (c) => Number(info.match(new RegExp(`${c}:([\\d.]+)`))[1])
  console.log(nome.padEnd(26), 'guardado', (n('allocator_allocated') / 1e6).toFixed(0).padStart(3), 'MB | ocupado',
    (n('allocator_active') / 1e6).toFixed(0).padStart(3), 'MB | taxa', n('allocator_frag_ratio').toFixed(2))
}

await r.eval("for i = 1, 250000 do redis.call('SET', 'c:' .. i, string.rep('x', 200)) end")
await foto('cheio')
await r.eval("for i = 1, 250000 do if i % 10 ~= 0 then redis.call('DEL', 'c:' .. i) end end")
await foto('apagou 9 em cada 10')

await r.configSet({ 'active-defrag-ignore-bytes': '1mb', 'active-defrag-threshold-lower': '5', 'active-defrag-cycle-min': '20', 'active-defrag-cycle-max': '60' })
await r.configSet('activedefrag', 'yes')
for (let i = 0; i < 40; i++) {
  await esperar(250)
  if (Number((await r.info('memory')).match(/allocator_frag_ratio:([\d.]+)/)[1]) < 1.15) break
}
await foto('depois da arrumação')
r.destroy()
```

O resultado:

```text saída
cheio                      guardado  72 MB | ocupado  72 MB | taxa 1.00
apagou 9 em cada 10        guardado  13 MB | ocupado  72 MB | taxa 6.35
depois da arrumação        guardado  11 MB | ocupado  14 MB | taxa 1.32
```

"Guardado" caiu muito. "Ocupado" não acompanhou: eram os buracos. A arrumação juntou o que sobrou e devolveu o resto.

Usamos `allocator_frag_ratio`, que olha só os buracos. O `mem_fragmentation_ratio` inclui também o próprio programa e os módulos.

## Como ler a taxa

| `mem_fragmentation_ratio` | Leitura |
| --- | --- |
| 1,0 a 1,5 | Normal |
| Acima de 1,5, com **gigabytes** de dados | Vale arrumar |
| 5, com 2 MB de dados | Ignore: é o custo fixo do programa |
| Abaixo de 1 | **Perigo**: o sistema levou parte da memória para o disco (*swap*) |

No último caso, o Redis fica centenas de vezes mais lento. Falta memória: diminua os dados ou aumente a máquina.

Olhe sempre os **bytes** perdidos (`mem_fragmentation_bytes`), e não só a taxa.

## Ligar a arrumação

```ini
activedefrag yes
```

| Opção | De fábrica | Quer dizer |
| --- | --- | --- |
| `active-defrag-ignore-bytes` | 100mb | Não comece por menos que isso |
| `active-defrag-threshold-lower` | 10 | Comece com 10% de buracos |
| `active-defrag-cycle-min` / `max` | 1 / 25 | Quanto do processador pode usar, em % |

Ela trabalha na linha principal, em fatias pequenas. Com esses valores, quase não se nota. Os do nosso exemplo são agressivos de propósito, para terminar logo.

Para ligar sem religar: `CONFIG SET activedefrag yes`.

## Antes de ligar

- **`MEMORY PURGE`** pede que o alocador devolva páginas que já estão **totalmente** vazias. É leve e às vezes resolve.
- **Reiniciar** limpa tudo: os dados são carregados um ao lado do outro. Com réplica, troque os papéis primeiro.

## De onde vem

Muita mudança de **tamanho**: valores que crescem aos poucos, `APPEND`, chaves de tamanhos muito variados que entram e saem. Um cache de valores parecidos fragmenta pouco.

> [!atencao] O pico deixa marca
>
> A memória subiu até 8 GB em uma promoção e voltou a 3 GB. O `rss` pode ficar em 7 por muito tempo, e a taxa aparece como 2,3. Não é vazamento. Compare com `used_memory_peak` antes de se assustar.
