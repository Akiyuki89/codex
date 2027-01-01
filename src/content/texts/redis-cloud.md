> [!definicao]
>
> **Redis Cloud** é o Redis **alugado**: a empresa que faz o Redis cuida da máquina, das cópias e das atualizações. Você recebe um **endereço**, uma **porta** e uma **senha**. Este artigo vem **só da documentação e da página de preços**, lidas em janeiro de 2027: não abrimos conta nem executamos nada lá.

> [!analogia] O quadro-negro alugado
>
> Beto pode comprar um quadro, pendurar, limpar e consertar. Ou pode **alugar**: a empresa pendura o quadro, limpa, e, se ele cair, **põe outro no lugar**. Beto só escreve. Paga todo mês, e algumas coisas **não pode mexer**, como trocar o quadro de parede.

```animacao
quadro-alugado-redis
```

## Os planos

Preços em dólares, conferidos em janeiro de 2027. Mudam sem aviso: olhe a [página oficial](https://redis.io/pricing/) antes de decidir.

| | Free | Essentials | Pro |
| --- | --- | --- | --- |
| Preço | 0 | A partir de 0,007 por hora, uns 5 por mês | A partir de 0,014 por hora, com mínimo de 200 por mês |
| Memória | Até 30 MB | 250 MB a 100 GB | Sob medida |
| Bancos | Um | Um por assinatura | Vários |
| Máquina | Dividida com outros | Dividida com outros | Só sua |
| Disponibilidade prometida | Não informada | Até 99,99% | Até 99,999% |
| Várias regiões ao mesmo tempo | Não | Não | Sim, ativo-ativo |
| Rede privada | Não | Não | Sim |

Roda sobre AWS, Azure ou Google Cloud, na região que você escolher. Escolha a **mesma região do seu programa**: um banco em outro continente gasta mais tempo na viagem do que no trabalho.

O que 30 MB guardam? Com bilhetes de uns 100 bytes, já contando a parte que o Redis gasta para organizar, a conta dá perto de 300 mil. Dá para estudar e para um projeto pequeno.

## Duas palavras da propaganda

- **Ativo-ativo.** O mesmo banco existe em duas ou mais regiões, e **todas aceitam escrita**. Se duas pessoas mexem na mesma chave, regras próprias de cada tipo juntam as versões. Em troca, nem todos os recursos funcionam: dos recursos que vieram do Redis Stack, a documentação cita suporte a JSON e busca.
- **Flex.** Parte dos dados fica em disco rápido, e os mais usados em memória. Fica mais barato para muito dado pouco lido, e mais lento no que está em disco.

## Criar e ligar

**Primeiros passos**

```fluxo
Criar a conta | Em redis.io, botão de teste grátis
Criar o banco | Plano, nuvem e região
Copiar o endereço | Algo como redis-12345.c1.us-east-1-2.ec2.redns.redis-cloud.com:12345
Guardar a senha | Em variável de ambiente, nunca no código
Ligar o TLS | Nos planos pagos; cifra o caminho
```

No programa, muda só o endereço:

```js
import { createClient } from 'redis'
// REDIS_URL=rediss://default:SENHA@ENDERECO:PORTA   (com dois "s" quando há TLS)
const r = createClient({ url: process.env.REDIS_URL })
r.on('error', (erro) => console.error('redis', erro.message))
await r.connect()
```

O usuário inicial se chama `default`. Para cada programa, crie um usuário próprio, com regras de ACL, no painel.

## O que muda em relação ao seu

| Assunto | No seu servidor | No Redis Cloud |
| --- | --- | --- |
| `CONFIG SET` | Quase tudo | Poucas opções; o resto é no painel |
| `BGSAVE`, `SHUTDOWN`, `REPLICAOF` | Você decide | Bloqueados: o serviço cuida |
| `BACKUP` (8.10) | Existe | Não existe; há cópias pelo painel |
| `SELECT 1` | 16 bancos, de fábrica | Só o banco 0 |
| Cluster | Você monta | O serviço divide por trás de um endereço só |
| Versão | Você atualiza | Eles atualizam, com escolha limitada |

Cada comando tem, na documentação oficial, um quadro dizendo se funciona no Redis Cloud. Confira os que você usa.

## Vale a pena?

```ramos
Quem vai acordar às três da manhã?
Ninguém sabe cuidar, e o dado importa -> serviço gerenciado
Há equipe e servidores sobrando -> o seu, com réplica e cópia
Já uso uma nuvem só, com Valkey pronto -> compare com o dela
Estou aprendendo -> Docker no seu computador, ou o plano grátis
```

Os concorrentes diretos são os serviços das próprias nuvens: ElastiCache na AWS, [Azure Managed Redis](/conceitos/azure-managed-redis), Memorystore no Google e [Valkey na DigitalOcean](/conceitos/valkey-na-digitalocean). Ao comparar preço, some **réplica**, **tráfego de saída** e **cópias**.

> [!atencao] Esquecer o teto do plano
>
> Quando a memória do plano enche, vale a política de expulsão que você escolheu. Se for `noeviction`, as escritas passam a falhar. Ligue os avisos por e-mail em 80% e saiba de antemão quanto custa o degrau seguinte.
