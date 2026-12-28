> [!definicao]
>
> Testar contra um **banco de verdade** é a única forma de provar uma regra que mora no banco. Um banco de mentira na memória não conhece restrição, papel nem trava.

> [!analogia] O simulador e a pista
>
> No simulador, o aluno aprende a trocar a marcha. A baliza ele só aprende **com o carro**, porque o poste do simulador não amassa. As regras de duração são o simulador. O horário cruzado é a baliza.

```animacao
simulador-e-pista-postgresql
```

## O banco dos testes

```ts testes/base.ts
import { after, beforeEach } from 'node:test'
import pg from 'pg'
import { abrirBanco } from '../src/infra/banco.ts'
import { migrar } from '../src/infra/migrar.ts'
import { montarRede } from '../src/montar.ts'

// Um banco só dos testes, criado do zero a cada execução.
const servidor = process.env.DONO_URL ?? 'postgres://postgres:dono@127.0.0.1:5432/agenda'
const url = (usuario: string, senha: string) => {
  const u = Object.assign(new URL(servidor), { username: usuario, password: senha, pathname: '/agenda_teste' })
  return u.href
}
const raiz = new pg.Client(servidor)
await raiz.connect()
await raiz.query('DROP DATABASE IF EXISTS agenda_teste WITH (FORCE)')
await raiz.query('CREATE DATABASE agenda_teste')
await raiz.end()

const { username, password } = new URL(servidor)
export const donoUrl = url(username, password)
await migrar(donoUrl, { app: 'app', lembretes: 'lembretes' })

export const dono = abrirBanco(donoUrl)
export const app = abrirBanco(url('agenda_app', 'app'), 50)
export const daFila = abrirBanco(url('agenda_lembretes', 'lembretes'))
export const rede = montarRede(url('agenda_app', 'app'))

await dono.query(`
  INSERT INTO clinicas VALUES (1, 'Centro'), (2, 'Praia');
  INSERT INTO profissionais VALUES (10, 'Dra. Lia', 'cardiologia'), (11, 'Dr. Rui', 'cardiologia');
  INSERT INTO vinculos VALUES (1, 10), (2, 10), (1, 11);
  INSERT INTO pacientes (clinica_id, id, nome, telefone) VALUES (1, 100, 'Ana', '119'), (2, 200, 'Beto', '139');`)
beforeEach(() => dono.query('TRUNCATE consultas, lembretes'))
after(() => Promise.all([dono.end(), app.end(), daFila.end(), rede.fechar()]))

/** Um horário da semana que vem, no relógio de São Paulo. */
export function hora(texto: string) {
  const dia = new Date(Date.now() + 7 * 86_400_000).toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' })
  return new Date(`${dia}T${texto}:00-03:00`)
}
export const pedido = (inicio: string, outros = {}) => ({
  id: crypto.randomUUID(), profissional: 10, paciente: 100, inicio: hora(inicio), minutos: 30, ...outros,
})
```

Ele apaga e recria `agenda_teste` a cada execução e aplica as **mesmas migrações** que vão para a produção. Um arquivo SQL quebrado aparece aqui.

O detalhe que muita gente esquece: `rede` conecta como `agenda_app`. Se os testes entrassem como dono, o isolamento nunca seria exercitado, e todos passariam.

A regra pura já foi testada, sem banco, no [artigo de arquitetura](/conceitos/agenda-com-postgresql-arquitetura). O conjunto todo:

```bash
npm test
```

```text
✔ 100 pessoas no mesmo horário: uma consegue
✔ encostar pode, sobrepor não
✔ o mesmo pedido, repetido, marca uma vez
✔ cancelar libera o horário, e remarcar leva o lembrete junto
✔ uma clínica não vê a outra, mas a médica não se divide em duas
✔ esquecer de dizer a clínica devolve nada, e a partição não abre pela porta dos fundos
✔ os buracos da agenda
✔ o dia é o da parede de São Paulo, e não o do servidor
✔ fora do expediente, no passado ou curta demais, não marca
✔ lembrete sai um dia antes, ou já, se falta menos
✔ oito trabalhadores mandam 400 avisos sem repetir nenhum
✔ o trabalhador cai com o aviso na mão, e o aviso reaparece
✔ serviço fora do ar: o aviso espera um minuto e não se perde
```

## Subir tudo

```dockerfile Dockerfile
FROM node:24-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts && npm cache clean --force
COPY src ./src
COPY sql ./sql
USER node
CMD ["node", "src/trabalhador.ts"]
```

```yaml compose.yaml
services:
  banco:
    image: postgres:17-alpine
    command: >
      postgres -c shared_buffers=256MB -c max_wal_size=2GB
      -c log_min_duration_statement=250ms -c log_lock_waits=on
    shm_size: 256mb
    environment: { POSTGRES_PASSWORD: dono, POSTGRES_DB: agenda }
    ports: ["127.0.0.1:5432:5432"]
    volumes: ["dados:/var/lib/postgresql/data"]
    healthcheck:
      test: pg_isready -U postgres -d agenda -h 127.0.0.1
      interval: 2s

  migrar:
    build: .
    command: node src/migrar.ts
    environment:
      DONO_URL: postgres://postgres:dono@banco:5432/agenda
      SENHA_APP: app
      SENHA_LEMBRETES: lembretes
    depends_on:
      banco: { condition: service_healthy }

  trabalhador:
    build: .
    environment:
      LEMBRETES_URL: postgres://agenda_lembretes:lembretes@banco:5432/agenda
      MENSAGENS_URL: http://vizinhos:4000
    deploy: { replicas: 2 }
    depends_on:
      migrar: { condition: service_completed_successfully }

  vizinhos: # só para experimentar em casa
    image: node:24-alpine
    command: node /vizinhos.ts
    volumes: ["./testes/vizinhos.ts:/vizinhos.ts:ro"]

volumes:
  dados:
```

## Ver funcionando

```ts src/demonstrar.ts
import { RegraQuebrada, naParede } from './dominio/consulta.ts'
import { abrirBanco } from './infra/banco.ts'
import { montarRede } from './montar.ts'

const { DONO_URL, APP_URL } = process.env
if (!DONO_URL || !APP_URL) throw new Error('Defina DONO_URL e APP_URL')

const dono = abrirBanco(DONO_URL)
await dono.query(`
  INSERT INTO clinicas VALUES (1, 'Centro') ON CONFLICT DO NOTHING;
  INSERT INTO profissionais VALUES (10, 'Dra. Lia', 'cardiologia') ON CONFLICT DO NOTHING;
  INSERT INTO vinculos VALUES (1, 10) ON CONFLICT DO NOTHING;
  INSERT INTO pacientes VALUES (1, 100, 'Ana', '11900000000'), (1, 101, 'Beto', '11911111111') ON CONFLICT DO NOTHING;`)
await dono.end()

const rede = montarRede(APP_URL)
const centro = rede.recepcao(1)
const amanha = naParede(new Date(Date.now() + 86_400_000)).dia
const mostrar = async () => {
  for (const v of await centro.livres({ especialidade: 'cardiologia', de: amanha, ate: amanha, minutos: 30 }))
    console.log(`  livre: ${v.nome}, das ${naParede(v.inicio).hora} às ${naParede(v.fim).hora}`)
}

console.log('Agenda de amanhã:')
await mostrar()
const inicio = new Date(`${amanha}T10:00:00-03:00`)
const pedir = (paciente: number) =>
  centro.marcar({ id: crypto.randomUUID(), profissional: 10, paciente, inicio, minutos: 30 }).then(
    () => console.log(`Paciente ${paciente}: marcado para as 10:00`),
    (erro) => {
      if (!(erro instanceof RegraQuebrada)) throw erro
      console.log(`Paciente ${paciente}: ${erro.message}`)
    },
  )
await Promise.all([pedir(100), pedir(101)])
await mostrar()
await rede.fechar()
```

```bash
docker rm -f agenda-banco   # o banco avulso do primeiro artigo usa a mesma porta
docker compose up -d --build
export DONO_URL=postgres://postgres:dono@127.0.0.1:5432/agenda
export APP_URL=postgres://agenda_app:app@127.0.0.1:5432/agenda
npm run demonstrar
```

```text
Agenda de amanhã:
  livre: Dra. Lia, das 08:00 às 18:00
Paciente 100: marcado para as 10:00
Paciente 101: Esse horário acabou de ser ocupado
  livre: Dra. Lia, das 08:00 às 10:00
  livre: Dra. Lia, das 10:30 às 18:00
```

Para não esperar a véspera, adiantamos o lembrete com um `UPDATE`. O registro do serviço de mensagens mostrou a falha e, um minuto depois, o envio:

```text
fora do ar, tente depois
enviado: {"telefone":"11900000000","texto":"Sua consulta é em 29/12/2026, às 10:00."}
```

## Antes de abrir a agenda

- [ ] Senhas trocadas e guardadas fora do `compose.yaml`
- [ ] Conexão com TLS e banco sem porta aberta para a internet
- [ ] Cópia de segurança testada, incluindo a **volta**
- [ ] Alerta quando restarem menos de dois meses de partições
- [ ] Alerta para lembretes com cinco tentativas
- [ ] Alerta para transação aberta há mais de um minuto
- [ ] Regra de guarda dos prontuários conferida com o jurídico antes de soltar qualquer partição

## Para ir além

1. **Lista de espera**: quando alguém cancelar, ofereça o horário ao próximo, usando a mesma tabela de lembretes.
2. **Expediente por profissional**: guarde os turnos num `tstzmultirange` e troque o “das 8h às 18h” da consulta de vagas. Se você mexer no domínio, algo vazou.
3. **Arquivo**: antes de soltar uma partição, exporte-a com `COPY` e prove, com um teste, que consegue trazê-la de volta.

> [!atencao] O que ficou de fora
>
> Não há réplica: se este banco parar, a agenda para. Não há registro de quem leu cada prontuário, exigência comum em saúde. E todas as clínicas usam o fuso de São Paulo. Uma rede com unidade em Manaus precisa guardar o fuso na clínica.
