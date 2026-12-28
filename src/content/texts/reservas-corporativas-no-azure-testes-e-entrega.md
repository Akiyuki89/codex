> [!definicao]
>
> Um teste de **processo longo** precisa de dois truques: **encolher o tempo**, para um dia caber em segundos, e **quebrar no meio**, para provar que a espera sobrevive. O que se confere no fim é a situação da sala, e não o caminho.

> [!analogia] O gerador do hospital
>
> Todo mês, em uma manhã calma, o hospital **desliga a própria luz**. O gerador tem de ligar sozinho. Quando falha, os médicos estão avisados, e o técnico está ao lado. Ninguém quer descobrir o defeito em uma noite de tempestade, com a sala de cirurgia cheia.

```animacao
gerador-do-hospital-salas-azure
```

## Uma reserva inteira, em segundos

```ts testes/vida.test.ts
// Liga o Azure Functions de verdade, com o Azurite, e vive uma reserva em segundos.
import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import { after, before, test } from "node:test";
import { setTimeout as pausa } from "node:timers/promises";
import { ligarBanco, ligarCalendario, ligarEntra } from "../local/empresa.ts";

const API = "http://127.0.0.1:29100/api";
const postgres = await ligarBanco("dados-da-vida");
const entra = await ligarEntra();
const calendario = ligarCalendario();
const ana = await entra.cracha("aaaaaaaa-0000-4000-8000-000000000001");
const bia = await entra.cracha("aaaaaaaa-0000-4000-8000-000000000002", ["Reservas.Aprovar"]);

// as mesmas regras, em miniatura: a sala espera seis segundos, e não quinze minutos
const REGRAS = JSON.stringify({ passoMs: 1000, toleranciaMs: 6_000, prazoDaAprovacaoMs: 60_000 });
const programas: ChildProcess[] = [];
const ligar = (comando: string, ...args: string[]) => {
  // grupo próprio, para poder derrubar também os filhos dele
  const filho = spawn(comando, args, { env: { ...process.env, REGRAS }, stdio: "ignore", detached: true });
  programas.push(filho);
  return filho;
};
const derrubar = (filho: ChildProcess) => {
  try {
    process.kill(-filho.pid!, "SIGKILL");
  } catch {
    // já tinha saído
  }
};
async function esperar<T>(oQue: string, ler: () => Promise<T>, certo: (valor: T) => boolean) {
  let ultimo: T | undefined;
  for (let i = 0; i < 200; i++) {
    ultimo = await ler().catch(() => undefined);
    if (ultimo !== undefined && certo(ultimo)) return ultimo;
    await pausa(500);
  }
  assert.fail(`${oQue}: ${JSON.stringify(ultimo)}`);
}
const chamar = async (cracha: string, caminho: string, corpo?: object) => {
  const r = await fetch(API + caminho, {
    method: corpo ? "POST" : "GET",
    headers: { authorization: `Bearer ${cracha}` },
    ...(corpo && { body: JSON.stringify(corpo) }),
  });
  return { status: r.status, corpo: (await r.json()) as any };
};
const pedir = (sala: string, daquiASegundos: number) => {
  const inicio = Math.ceil(Date.now() / 1000 + daquiASegundos) * 1000;
  return { sala, titulo: "Reunião", inicio: new Date(inicio), fim: new Date(inicio + 60_000) };
};
const banco = postgres.getPgClient("reservas");
const situacao = async (id: string) => (await banco.query("select situacao from reservas where id = $1", [id])).rows[0].situacao;
const noAr = () => esperar("host no ar", () => fetch(`${API}/predios/p1/dias/2027-01-04`), (r) => r.status === 401);

let host: ChildProcess;
before(async () => {
  await banco.connect();
  ligar("npm", "run", "armazem");
  host = ligar("func", "start", "--port", "29100");
  await noAr();
});
after(async () => {
  programas.forEach(derrubar);
  entra.desligar();
  calendario.desligar();
  await banco.end();
  await postgres.stop();
});

test("ninguém apareceu: o convite é retirado, e a sala volta a ficar livre", async () => {
  const { status, corpo } = await chamar(ana, "/reservas", pedir("p1-1", 5));
  assert.equal(status, 201);
  await esperar("convite", async () => calendario.eventos.has(`ev-${corpo.id}`), Boolean);
  await esperar("liberada", () => situacao(corpo.id), (s) => s === "liberada");
  await esperar("convite retirado", async () => !calendario.eventos.has(`ev-${corpo.id}`), Boolean);
  assert.ok(calendario.conta.recusados >= 1); // o calendário mandou esperar, e o maestro esperou
});

test("ninguém aprovou até a hora da reunião: o pedido vence", async () => {
  const { corpo } = await chamar(ana, "/reservas", pedir("p0-60", 5));
  assert.equal(corpo.situacao, "pendente");
  await esperar("negada", () => situacao(corpo.id), (s) => s === "negada");
});

test("um aviso atrasado não solta a sala antes da hora", async () => {
  const { corpo } = await chamar(ana, "/reservas", pedir("p1-10", 12));
  await esperar("convite", async () => calendario.eventos.has(`ev-${corpo.id}`), Boolean);
  const aviso = `http://127.0.0.1:29100/runtime/webhooks/durabletask/instances/${corpo.id}/raiseEvent/mudou`;
  const enviado = await fetch(aviso, { method: "POST", headers: { "content-type": "application/json" }, body: "null" });
  assert.equal(enviado.status, 202);
  await pausa(4_000);
  assert.equal(await situacao(corpo.id), "confirmada");
  await esperar("liberada na hora certa", () => situacao(corpo.id), (s) => s === "liberada");
});

test("sala especial: espera a gerente, e quem chegou fica com a sala", async () => {
  const { corpo } = await chamar(ana, "/reservas", pedir("p2-20", 15));
  assert.equal(corpo.situacao, "pendente");
  assert.equal((await chamar(ana, `/reservas/${corpo.id}/aprovar`, {})).status, 403);
  assert.equal((await chamar(bia, `/reservas/${corpo.id}/aprovar`, {})).corpo.situacao, "confirmada");
  await esperar("chegada", () => chamar(ana, `/reservas/${corpo.id}/cheguei`, {}), (r) => r.corpo.chegouEm !== null);
  await pausa(Math.max(0, +new Date(corpo.inicio) + 9_000 - Date.now()));
  assert.equal(await situacao(corpo.id), "confirmada");
});

test("o host morre com uma reserva dormindo e outra sem maestro, e as duas são cuidadas na volta", async () => {
  const { corpo } = await chamar(ana, "/reservas", pedir("p1-4", 10));
  await esperar("convite", async () => calendario.eventos.has(`ev-${corpo.id}`), Boolean);
  derrubar(host);

  // gravada no banco, e a queda veio antes de o maestro ser chamado
  const orfa = crypto.randomUUID();
  await banco.query(
    `insert into reservas (id, sala, periodo, titulo, dono, situacao, criada_em)
     values ($1, 'p1-7', tstzrange(now() - interval '1 minute', now() + interval '1 hour'), 'Órfã', $2, 'confirmada', now() - interval '2 minutes')`,
    [orfa, "aaaaaaaa-0000-4000-8000-000000000001"],
  );
  await pausa(3_000);
  host = ligar("func", "start", "--port", "29100");
  await noAr();
  await esperar("a que dormia", () => situacao(corpo.id), (s) => s === "liberada");
  await esperar("a órfã", () => situacao(orfa), (s) => s === "liberada");
});
```

Este arquivo liga o Azure Functions, o Azurite, o banco e as duas imitações. Ele muda só as `REGRAS`: a sala espera seis segundos, e não quinze minutos. O código que roda é **o mesmo** que iria para a nuvem.

O último teste é o mais valioso. Ele faz uma reserva, espera o maestro dormir e mata o servidor com `SIGKILL`, sem aviso. Com tudo desligado, grava no banco uma segunda reserva, sem maestro, como se a queda tivesse vindo no pior instante. Quando o servidor volta, a primeira **acorda na espera em que estava**, e o vigia acha a segunda.

```bash
npm test
```

```text
✔ duzentas pessoas, uma sala, horários que se cruzam: só uma leva
✔ o maestro não atendeu: a reserva vale, e o vigia o chama depois
✔ crachás errados são recusados, todos com a mesma resposta
✔ ninguém apareceu: o convite é retirado, e a sala volta a ficar livre
✔ ninguém aprovou até a hora da reunião: o pedido vence
✔ um aviso atrasado não solta a sala antes da hora
✔ sala especial: espera a gerente, e quem chegou fica com a sala
✔ o host morre com uma reserva dormindo e outra sem maestro, e as duas são cuidadas na volta
ℹ pass 19
ℹ fail 0
```

É um trecho: a saída lista os dezenove. Rodamos a lista inteira duas vezes, com o mesmo resultado, em pouco mais de dois minutos e meio cada. Quase todo esse tempo é dos cinco testes de vida.

## A infraestrutura, sem conta

```hcl infra/reservas.tftest.hcl
# nenhum teste fala com o Azure: o provedor é de mentira
mock_provider "azurerm" {
  override_during = plan
  mock_resource "azurerm_subnet" {
    defaults = { id = "/subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/rg/providers/Microsoft.Network/virtualNetworks/v/subnets/s" }
  }
}

variables {
  assinatura      = "00000000-0000-0000-0000-000000000000"
  empresa         = "11111111-1111-4111-8111-111111111111"
  api             = "33333333-3333-4333-8333-333333333333"
  administradores = { nome = "dbas", id = "22222222-2222-4222-8222-222222222222" }
}

run "as_consultas_com_nome_passam_pelo_pgbouncer" {
  command = plan
  assert {
    condition     = tonumber(azurerm_postgresql_flexible_server_configuration.ajuste["pgbouncer.max_prepared_statements"].value) > 0
    error_message = "Com zero, que é o padrão, as consultas com nome falham."
  }
}

run "nenhuma_senha_e_nenhuma_porta_aberta" {
  command = plan
  assert {
    condition = alltrue([
      !azurerm_postgresql_flexible_server.reservas.authentication[0].password_auth_enabled,
      !azurerm_postgresql_flexible_server.reservas.public_network_access_enabled,
      !azurerm_storage_account.anotacoes.shared_access_key_enabled,
    ])
    error_message = "Banco e armazenamento só aceitam identidade, e o banco só atende a rede interna."
  }
}

run "copias_demais_sao_barradas" {
  command = plan
  variables { copias = 900 }
  expect_failures = [azurerm_function_app_flex_consumption.reservas]
}

run "o_endereco_no_lugar_do_client_id_e_barrado" {
  command = plan
  variables { api = "api://reservas" }
  expect_failures = [var.api]
}
```

```bash
cd infra
terraform init
terraform validate
terraform test
```

```text
reservas.tftest.hcl... in progress
  run "as_consultas_com_nome_passam_pelo_pgbouncer"... pass
  run "nenhuma_senha_e_nenhuma_porta_aberta"... pass
  run "copias_demais_sao_barradas"... pass
  run "o_endereco_no_lugar_do_client_id_e_barrado"... pass
reservas.tftest.hcl... tearing down
reservas.tftest.hcl... pass

Success! 4 passed, 0 failed.
```

O provedor é simulado: responde como se fosse o Azure e não cria nada. O terceiro teste pede novecentas cópias e **espera** ser barrado pela conta das conexões.

## Publicar

**Não executamos esta parte.** É o roteiro, montado a partir da documentação:

1. No Entra ID, registre o sistema, peça tokens da versão 2.0 e crie o papel `Reservas.Aprovar`. Dê o papel ao grupo das gerentes.
2. Rode o `terraform apply` com o client ID do registro.
3. De dentro da rede, com alguém do grupo de administradores, crie o acesso da aplicação e as tabelas:

```sql
-- no banco "postgres"
select * from pgaadauth_create_principal('id-reservas', false, false);
-- depois, no banco "reservas": 001-inicio.sql e 002-acesso.sql
```

4. Peça ao time do Exchange a permissão de calendário, limitada às caixas certas.
5. Publique:

```bash
npm run build
func azure functionapp publish func-reservas-prod
```

Por padrão, o plano Flex **reinicia todas as cópias** ao publicar, e corta o que estava no meio. Quem estava reservando tenta de novo, e recebe a mesma reserva. Existe uma troca em etapas, chamada *rolling update*, que na documentação de 28 de dezembro de 2026 ainda aparece como teste público.

Mude o banco **antes** do programa, e sempre somando: uma coluna nova que o programa velho ignora. O contrário derruba quem ainda não foi trocado.

## Antes da primeira segunda-feira

- [ ] Um crachá verdadeiro de pessoa, um de gerente e um de outra empresa, testados à mão.
- [ ] Um alerta para a mensagem “estavam sem maestro”, chegando a **alguém**.
- [ ] Alertas para conexões do banco e para erros `500`.
- [ ] A permissão do calendário limitada, e conferida com uma caixa de fora do grupo.
- [ ] Uma troca forçada do banco para o servidor reserva, em horário calmo.
- [ ] Uma cópia de segurança restaurada em outro servidor.
- [ ] Um teste de carga no ambiente de testes, com o número real de telas.
- [ ] Orçamento com aviso, e um prazo para apagar reservas antigas, combinado com o jurídico.

## Para ir além

1. **Reunião toda terça.** Crie reservas que se repetem. O difícil: o que fazer quando **uma** das doze semanas está ocupada?
2. **Lista de espera.** Quando uma sala é liberada, ofereça-a a quem perdeu a disputa. Dica: o maestro já sabe esperar uma resposta com prazo.
3. **Trocar o diário de lugar.** Leve o Durable para o Durable Task Scheduler e rode os mesmos cinco testes. Se passarem sem mudar o maestro, a separação valeu.

> [!nao] Não teste só o caminho feliz do maestro.
>
> O erro comum é testar “reservou, aprovou, convidou” e parar. Os defeitos moram nos cantos: o aviso que chega atrasado, o prazo que vence junto com a aprovação, o servidor que morre dormindo. Escreva **um teste por canto**. O do aviso atrasado nasceu de um erro nosso.

> [!atencao] O que ficou de fora
>
> Não há a tela, a tabela de quem fez cada mudança nem o cadastro de salas. O convite vai só para quem reservou, sem os outros participantes. O `cheguei` é um botão, e quem quiser pode apertá-lo do ponto de ônibus. Um código na porta da sala resolveria. E a proteção na frente da API, como limite de pedidos por pessoa, ficaria no [API Management](/conceitos/azure-api-management).
