> [!definicao]
>
> Parar o Redis para atualizar leva de segundos a minutos, conforme o tamanho. Com **uma réplica**, dá para fazer com uma pausa quase invisível: atualiza-se quem **não** está atendendo, e depois **trocam-se os papéis**.

> [!analogia] Trocar o balcão com a loja aberta
>
> O balcão da frente precisa de reforma. O Beto **não fecha a loja**. Primeiro reforma o **dos fundos**, que ninguém usa naquele momento. Confere se ficou bom. Aí **vira a placa**: todos passam a ser atendidos nos fundos. Só então reforma o da frente, com calma.

```animacao
reforma-do-balcao-redis
```

## Antes de tudo

1. **Leia as notas** de cada versão no caminho. Procure "breaking", "removed" e "license".
2. **Teste** os programas contra a versão nova, em um ambiente separado.
3. **Faça uma cópia** e guarde fora.
4. Anote a versão atual e quantas chaves há.

```bash
redis-cli INFO server | grep -E '^(redis_version|redis_mode|os|tcp_port)' | cut -c1-40
redis-cli DBSIZE
```

```text saída
redis_version:8.10.3
redis_mode:standalone
tcp_port:6379
1
```

## O caminho de mão única

O arquivo de dados tem uma versão própria. Uma versão nova lê os antigos; uma antiga **recusa** os novos. Duas consequências:

- A **réplica** pode ser mais nova que o principal. O contrário não funciona.
- Depois de trocar, **voltar** exige restaurar a cópia antiga e perder o que foi escrito desde então.

## O passo a passo

Aqui, os dois são da mesma versão, para mostrar a dança. Na vida real, a réplica já subiu com a nova:

```js danca.js
import { createClient } from 'redis'
const ligar = (p) => createClient({ url: `redis://127.0.0.1:${p}` }).on('error', () => {}).connect()
const esperar = (ms) => new Promise((ok) => setTimeout(ok, ms))
const [velho, novo] = [await ligar(6380), await ligar(6381)]
const campo = async (c, n) => (await c.info('replication')).match(new RegExp(`${n}:(\\S+)`))?.[1]

console.log('1. Réplica em dia?', await campo(novo, 'master_link_status'), '| chaves:', await velho.dbSize(), 'e', await novo.dbSize())

const inicio = Date.now()
await velho.sendCommand(['FAILOVER', 'TO', '127.0.0.1', '6381', 'TIMEOUT', '5000'])
while ((await campo(novo, 'role')) !== 'master') await esperar(5)
console.log('2. Papéis trocados em', Date.now() - inicio, 'ms')

await novo.set('mesa:5', 'atum')
await esperar(1500)
console.log('3. O antigo agora é', await campo(velho, 'role'), 'e recebeu a mesa 5:', await velho.get('mesa:5'))
velho.destroy(); novo.destroy()
```

O resultado:

```text saída
1. Réplica em dia? up | chaves: 1 e 1
2. Papéis trocados em 152 ms
3. O antigo agora é slave e recebeu a mesa 5: atum
```

Durante a troca, as escritas ficam **esperando**, sem erro. Depois dela, pelo caminho normal:

**Terminar**

```fluxo
Apontar os programas para o novo | Pelo Sentinel, pelo nome no DNS ou pela configuração
Atualizar o antigo | Ele agora é réplica: pode parar
Esperar alcançar | master_link_status up
Observar por um dia | Erros, memória e latência
```

Com Sentinel, `SENTINEL FAILOVER` faz a troca **e** avisa os programas. No cluster, `CLUSTER FAILOVER`, um pedaço de cada vez.

## Sem réplica

Crie uma só para isso: suba a versão nova em outra porta ou máquina, com `REPLICAOF` apontando para a atual. Depois da troca, desligue a antiga. Se isso não for possível, é parar, atualizar e ligar, em horário calmo, com a cópia feita.

## Em Docker

A versão é a etiqueta da imagem. Fixe-a, e mude de propósito:

```yaml
services:
  redis:
    image: redis:8.10.3-alpine
```

Com `redis:latest`, a atualização acontece **sozinha** no dia em que alguém recria o contêiner. É a pior hora.

## O que costuma mudar entre versões

| De → para | Atenção |
| --- | --- |
| 6 → 7 | AOF passou a ser uma pasta; scripts precisam declarar chaves; `CONFIG SET` de alguns itens trancado |
| 7.2 → 7.4 | A licença deixou de ser BSD |
| 7 → 8 | JSON, busca e afins vêm incluídos; licença ganhou a opção AGPLv3; categorias de ACL de alguns comandos mudaram |
| Redis 7.2 → Valkey | Mesmo formato de dados até ali |
| Redis 7.4 ou mais novo → Valkey | O formato mudou: pode não ler. Use uma ferramenta de migração |

Pule de versão com calma: teste de ponta a ponta vale mais que esta tabela.

> [!atencao] Atualizar "quando der" não acontece
>
> Uma versão sem suporte não recebe correção de segurança. Marque duas datas por ano no calendário. Correções pequenas (8.10.2 para 8.10.3) entram logo; versões novas podem esperar algumas semanas para os outros acharem os problemas.
