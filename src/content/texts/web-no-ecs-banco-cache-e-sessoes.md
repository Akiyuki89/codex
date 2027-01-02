> [!definicao]
>
> As tarefas do ECS são descartáveis: nascem e somem o dia todo. Tudo o que precisa durar mora fora delas. O **RDS PostgreSQL** guarda pedidos e estoque. O **ElastiCache Valkey** guarda cópias rápidas e as sessões de login.

> [!analogia] O caderno e a lousa
>
> O **caderno** da Jandira tem tudo: vendas, contas, estoque. É lento de folhear, e perdê-lo seria um desastre. Na **lousa** ela anota o que perguntam toda hora: o preço das três cestas. Se alguém apagar a lousa, ninguém perde dinheiro: ela olha no caderno e escreve de novo.

```animacao
caderno-e-lousa-aws
```

## O caderno: RDS

```hcl dados.tf, o banco
resource "aws_db_instance" "loja" {
  identifier                  = "quitanda"
  engine                      = "postgres"
  engine_version              = "17"
  instance_class              = "db.t4g.small"
  allocated_storage           = 50
  max_allocated_storage       = 200
  storage_type                = "gp3"
  storage_encrypted           = true
  db_name                     = "loja"
  username                    = "dona"
  manage_master_user_password = true
  multi_az                    = true
  db_subnet_group_name        = aws_db_subnet_group.loja.name
  parameter_group_name        = aws_db_parameter_group.loja.name
  vpc_security_group_ids      = [aws_security_group.banco.id]
  backup_retention_period     = 14
  deletion_protection         = true
  skip_final_snapshot         = false
  final_snapshot_identifier   = "quitanda-final"
}
```

Cada linha responde a um medo:

| Linha | O medo |
|---|---|
| `multi_az = true` | a máquina do banco morrer: a cópia assume, e o endereço continua o mesmo |
| `backup_retention_period = 14` | alguém apagar a tabela errada na terça e só notar na sexta |
| `deletion_protection = true` | um `terraform destroy` no terminal errado |
| `max_allocated_storage = 200` | o disco encher de madrugada |
| `storage_encrypted = true` | não dá para ligar depois sem recriar o banco |

A cópia do Multi-AZ **não atende leituras** neste modelo. Ela está ali só para assumir.

### Quantas conexões

Cada tarefa da API abre até 10 conexões. No máximo de 12 tarefas, são 120. Durante uma publicação, a versão antiga e a nova convivem, e o número pode **dobrar**. Faça essa conta antes de aumentar o limite de tarefas. Se não couber, entra o [RDS Proxy](/conceitos/rds-proxy).

## A lousa: o cache

```js cache.js
import { createClient } from "redis";

const cache = createClient({
  url: process.env.CACHE_URL,
  socket: { connectTimeout: 500, reconnectStrategy: (n) => Math.min(n * 100, 3000) },
  commandOptions: { timeout: 200 },
  disableOfflineQueue: true, // cache fora do ar: erro na hora, sem fila
});
cache.on("error", (e) => console.log(JSON.stringify({ nivel: "aviso", mensagem: "cache", erro: e.message })));
await cache.connect().catch(() => {});

const buscando = new Map(); // nesta tarefa, uma busca por chave de cada vez

export async function comCache(chave, segundos, buscar) {
  const guardado = await cache.get(chave).catch(() => null);
  if (guardado) return JSON.parse(guardado);

  if (!buscando.has(chave)) {
    buscando.set(chave, (async () => {
      const valor = await buscar();
      const folga = Math.ceil(segundos * 0.2 * Math.random()); // nem tudo vence junto
      await cache.set(chave, JSON.stringify(valor), { EX: segundos + folga }).catch(() => {});
      return valor;
    })().finally(() => buscando.delete(chave)));
  }
  return buscando.get(chave);
}

export const esquecer = (chave) => cache.del(chave).catch(() => {});
export { cache };
```

Três cuidados moram nesse arquivo:

**1. O cache pode cair.** Cada uso termina em `.catch`. Sem resposta em 200 milissegundos, o programa segue para o banco.

**2. Uma busca por vez.** O mapa `buscando` faz os outros esperarem a mesma promessa.

**3. Nem tudo vence junto.** A `folga` sorteada espalha os vencimentos.

Testado com um Valkey de verdade, 500 visitas no mesmo instante e um banco que leva 80 milissegundos:

```text saída
500 visitas juntas     → idas ao banco: 1
mais uma, logo depois  → idas ao banco: 1
com o cache desligado  → idas ao banco: 2, resposta em menos de 200 ms
```

O mapa vale **por tarefa**. Com 12 tarefas, são no máximo 12 idas ao banco, e não 500.

### O que vai para a lousa

| Dado | Guardar? | Por quanto tempo |
|---|---|---|
| Lista de cestas com preço | sim | de 30 segundos a minutos |
| Estoque na hora de **mostrar** | sim | poucos segundos |
| Estoque na hora de **vender** | **nunca** | quem decide é o `UPDATE` no banco |
| Pedidos de uma pessoa | não neste projeto | pouca gente pede duas vezes |

Neste projeto, a lista com o estoque de **mostrar** fica 5 segundos no cache. Ao mudar um preço, a API grava no banco e chama `esquecer("cestas")`.

## Quem está logado

Se a sessão ficasse na memória da tarefa, a próxima visita cairia em **outra** tarefa e pediria login de novo. Ela vai para o Valkey:

```js sessao.js
import { randomBytes, createHash } from "node:crypto";
import { cache } from "./cache.js";

const DURACAO = 60 * 60 * 8; // 8 horas
// guardamos o resumo, e não o código: quem ler o cache não consegue entrar
const nome = (codigo) => "sessao:" + createHash("sha256").update(codigo).digest("hex");

export async function abrir(cliente) {
  const codigo = randomBytes(32).toString("base64url");
  await cache.set(nome(codigo), JSON.stringify({ cliente }), { EX: DURACAO });
  return `__Host-sessao=${codigo}; Path=/; Max-Age=${DURACAO}; HttpOnly; Secure; SameSite=Lax`;
}

export async function ler(cabecalhoCookie = "") {
  const codigo = cabecalhoCookie.match(/(?:^|;\s*)__Host-sessao=([\w-]{43})/)?.[1];
  if (!codigo) return null;
  const dados = await cache.get(nome(codigo));
  return dados && JSON.parse(dados);
}

export const fechar = (codigo) => cache.del(nome(codigo));
```

O resultado:

```text saída
cookie: __Host-sessao=Zk3…; Path=/; Max-Age=28800; HttpOnly; Secure; SameSite=Lax
com o cookie certo:  {"cliente":"bia"}
com um inventado:    null
```

O cookie carrega só um código sorteado de 256 bits. Cada parte tem uma função:

- `HttpOnly`: um script da página não consegue ler.
- `Secure` e o nome `__Host-`: só por HTTPS, e só para este endereço.
- `SameSite=Lax`: outro site não consegue enviar um formulário em nome da pessoa.

O cache guarda o **resumo** do código. Quem conseguisse ler o Valkey não teria como entrar na conta de ninguém. Fechar a sessão é apagar a chave: vale na mesma hora, o que um [JWT](/conceitos/jwt-usos-e-cuidados) sozinho não consegue.

## Duas lousas ou uma

Sessão e cópia de preço são coisas diferentes: perder a primeira derruba o login de todos. Por isso, o grupo tem uma cópia em outra zona, com troca automática. Em sistemas grandes, separe em dois grupos, porque a regra de despejo de um não combina com a do outro.

A seguir, [publicar com GitHub Actions](/conceitos/web-no-ecs-publicar-com-github-actions).

> [!atencao] Tratar o cache como banco
>
> O carrinho foi só para o Valkey "porque é rápido". A memória encheu, as chaves mais antigas foram despejadas e mil carrinhos sumiram em silêncio. Pergunte antes de guardar: **se isto sumir agora, quem chora?** Se a resposta for alguém, o lugar é o banco.
