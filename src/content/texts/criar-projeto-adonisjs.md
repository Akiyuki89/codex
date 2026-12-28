> [!definicao]
>
> O **`create-adonisjs`** é o programa que monta um projeto novo. Ele baixa um **starter kit**, um modelo inicial, instala as dependências, cria a chave secreta e já prepara o banco.

> [!analogia] A caixa de mistura para bolo
>
> No mercado há caixas de bolo de chocolate, de laranja e de fubá. Você escolhe **uma**, e dentro já vêm as medidas certas. Não precisa saber a química do fermento para comer bolo hoje. Depois, com prática, você muda a receita. O starter kit é a caixa: escolha o sabor pelo que vai servir.

```animacao
caixa-de-bolo-adonisjs
```

## Antes de começar

Você precisa do **Node.js 24 ou mais novo** e do npm 11 ou mais novo:

```bash
node -v
npm -v
```

```text Saída
v26.13.0
12.2.3
```

## Criar

```bash
npm create adonisjs@latest pousada -- --kit=api
```

```text O que aparece, resumido
❯ Install packages (51 s)
  Packages installed using "npm"

❯ Prepare application (208 ms)
  Application ready

❯ Migrate database (446 ms)
  Database migrated

  Your AdonisJS project has been created successfully!
```

Os dois traços soltos, `--`, avisam ao npm que o resto é para o `create-adonisjs`. Sem `--kit`, ele abre um menu e pergunta.

## Qual kit escolher

| Kit | O que você ganha | Bom para |
| --- | --- | --- |
| `api` | Só JSON, com sessão e token | Aplicativo de celular, front-end separado |
| `hypermedia` | Páginas HTML feitas no servidor, com [Edge](/conceitos/edge-no-adonis) | Site, painel, sistema interno |
| `react` ou `vue` | Telas em React ou Vue ligadas por [Inertia](/conceitos/inertia-no-adonis) | Aplicação interativa num projeto só |
| `api-monorepo` | API e uma pasta de front-end no mesmo repositório | Equipe que cuida dos dois lados |

Nesta trilha, o projeto se chama `pousada` e usa o kit **api**. No módulo de telas, usamos o `hypermedia` e o `vue`.

## Ligar

```bash
cd pousada
npm run dev
```

O `npm run dev` executa `node ace serve --hmr`. O **HMR** troca só o arquivo que você salvou, sem reiniciar tudo. Em outro terminal:

```bash
curl http://localhost:3333
```

```json
{ "hello": "world" }
```

## O login já funciona

Sem escrever nada, o kit cria contas:

```bash
curl -X POST http://localhost:3333/api/v1/auth/signup \
  -H 'content-type: application/json' \
  -d '{
    "fullName": "Bia Lima",
    "email": "bia@pousada.test",
    "password": "so-para-treino",
    "passwordConfirmation": "so-para-treino"
  }'
```

```json
{
  "data": {
    "token": "oat_...",
    "user": {
      "id": 1,
      "fullName": "Bia Lima",
      "email": "bia@pousada.test",
      "createdAt": "2026-12-28T01:21:28.368+00:00",
      "updatedAt": "2026-12-28T01:21:28.368+00:00",
      "initials": "BL"
    }
  }
}
```

O `token` é a chave que a Bia mostra nos próximos pedidos. Ele sai inteiro na resposta; aqui foi cortado. Você verá como funciona em [tokens de acesso](/conceitos/tokens-de-acesso-no-adonis).

## Erros comuns

- **Versão antiga do Node.** A versão 7 não funciona com Node 20 ou 22. Atualize antes de procurar outro motivo.
- **Porta ocupada.** Se já existe algo na 3333, o modo de desenvolvimento usa outra porta e mostra qual. Para escolher, mude `PORT` no arquivo `.env`.
- **Apagar o `.env`.** Ele guarda a chave secreta do projeto. Sem ele, a aplicação nem liga.

> [!atencao] SQLite hoje, PostgreSQL amanhã
>
> O kit usa SQLite, um banco que mora num arquivo dentro de `tmp/`. É ótimo para aprender. Para o ar, a escolha mais comum é o [PostgreSQL](/conceitos/o-que-e-postgresql). A troca acontece em um arquivo de configuração, e o [Lucid](/conceitos/lucid-no-adonis) mostra as poucas diferenças.
