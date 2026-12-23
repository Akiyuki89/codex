> [!definicao]
>
> A **OWASP** é uma fundação que publica guias de segurança abertos. O **API Security Top 10** lista os riscos mais importantes em APIs. A edição atual é a de 2023.

> [!dominio] A regra por trás de quase todas
>
> Tudo o que vem de fora é suspeito: corpo, URL, cabeçalho, arquivo e até a resposta de outra API.

## A lista, traduzida

| | Risco | Em português claro |
| --- | --- | --- |
| **1** | Broken Object Level Authorization | Trocar o id na URL e ver o dado de outro |
| **2** | Broken Authentication | Login ou token mal conferidos |
| **3** | Broken Object Property Level Authorization | Ler ou alterar um **campo** que não devia |
| **4** | Unrestricted Resource Consumption | Pedir demais, sem limite |
| **5** | Broken Function Level Authorization | Usuário comum em rota de admin |
| **6** | Unrestricted Access to Sensitive Business Flows | Robô comprando todos os ingressos |
| **7** | Server Side Request Forgery | Fazer a sua API acessar a rede interna |
| **8** | Security Misconfiguration | Erro detalhado, CORS aberto, versão antiga |
| **9** | Improper Inventory Management | A `/v1` esquecida, ainda no ar |
| **10** | Unsafe Consumption of APIs | Confiar demais na API de terceiros |

Os itens 1, 2 e 5 estão em [autenticação](/conceitos/autenticacao-no-nestjs) e [autorização](/conceitos/autorizacao-no-nestjs). O 6 está em [proteção contra bots](/conceitos/rate-limiting-e-protecao-contra-bots). Aqui ficam os que nascem dos **dados de entrada**.

## 1. Validação de entrada

A primeira barreira é o DTO. Ele resolve boa parte da lista de uma vez:

```ts main.ts
app.useGlobalPipes(
  new ValidationPipe({
    whitelist: true, // remove o que não está no DTO
    forbidNonWhitelisted: true, // e recusa a requisição
    transform: true,
  }),
);
```

Sem isso, um `"isAdmin": true` no corpo pode acabar no banco. É o risco 3, também chamado de **mass assignment**. Os detalhes estão em [DTOs](/conceitos/validacao-com-dto).

## 2. SQL injection

O texto do usuário vira parte do comando.

```ts vulneravel.ts
// Enviando  ' OR '1'='1  a consulta devolve todos os usuários
await this.dataSource.query(`SELECT * FROM users WHERE email = '${email}'`);
```

```ts seguro.ts
// O valor viaja separado do comando
await this.dataSource.query('SELECT * FROM users WHERE email = $1', [email]);
```

> [!atencao] Nome de coluna não aceita parâmetro
>
> Em `ORDER BY ${sort}`, use uma lista do que é permitido: `['name', 'createdAt'].includes(sort)`.

## 3. NoSQL injection

No MongoDB, o perigo não é o texto. É um **objeto** no lugar dele.

```ts vulneravel.ts
// Corpo enviado: { "token": { "$ne": null } }
// “Qualquer um com token diferente de nulo”: encontra a conta de alguém
await this.users.findOne({ resetToken: body.token });
```

```ts seguro.ts
export class ResetPasswordDto {
  @IsString() // objeto não passa
  token: string;
}
```

Como segunda tranca, ligue `sanitizeFilter: true` nas opções do Mongoose.

## 4. SSRF — a sua API como laranja

Sempre que a API acessa uma URL enviada pelo usuário, ele pode apontar para **dentro** da sua rede.

```animacao
ssrf
```

> [!sim] A melhor defesa é uma lista
>
> Só precisa falar com três parceiros? Aceite só os três endereços e recuse o resto.

Se precisa aceitar qualquer site, como em um webhook ou na prévia de um link:

```ts fetch-public-url.ts
import { once } from 'node:events';
import { lookup } from 'node:dns/promises';
import https from 'node:https';
import type { IncomingMessage } from 'node:http';
import { BadRequestException } from '@nestjs/common';
import ipaddr from 'ipaddr.js';

const MAX_BYTES = 1_000_000;

export async function fetchPublicUrl(input: string): Promise<Buffer> {
  const url = URL.parse(input);
  if (url?.protocol !== 'https:' || url.port) {
    throw new BadRequestException('Use um endereço https, sem porta');
  }

  const { address } = await lookup(url.hostname).catch(() => {
    throw new BadRequestException('Endereço não encontrado');
  });
  // Recusa rede interna, localhost e o endereço de metadados da nuvem
  if (ipaddr.process(address).range() !== 'unicast') {
    throw new BadRequestException('Endereço não permitido');
  }

  // Conecta no IP conferido: o DNS não pode mudar entre a checagem e o uso
  const request = https.get({
    host: address,
    servername: url.hostname,
    path: url.pathname + url.search,
    headers: { host: url.hostname },
    signal: AbortSignal.timeout(5_000),
  });
  const [response] = (await once(request, 'response').catch(() => {
    throw new BadRequestException('O endereço não respondeu como esperado');
  })) as [IncomingMessage];

  // Não segue redirecionamento: ele poderia levar de volta para dentro
  if (response.statusCode !== 200) {
    request.destroy();
    throw new BadRequestException('O endereço não respondeu como esperado');
  }

  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of response as AsyncIterable<Buffer>) {
    size += chunk.length;
    if (size > MAX_BYTES) throw new BadRequestException('Resposta grande demais');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}
```

O `ipaddr.js` se instala com `npm i ipaddr.js`.

> [!atencao] Bloqueie na rede também
>
> O código pode falhar. Uma regra de saída no firewall impede que a API alcance o que não precisa.

## 5. XSS em templates

Uma API que só devolve JSON quase não tem esse problema. Ele aparece quando você **monta HTML**: e-mail, PDF, página renderizada no servidor.

No Handlebars, a diferença é uma chave:

| Escrita | O que faz com `<script>` |
| --- | --- |
| `{{ comment }}` | Vira texto: `&lt;script&gt;` |
| `{{{ comment }}}` | Entra como código e **executa** |

> [!nao] Nunca monte o template com dados do usuário
>
> Passe os dados como variáveis. Se o texto dele virar parte do template, ele escreve código no seu servidor.

## 6. Path traversal

Com `../../.env` no nome do arquivo, o usuário sai da pasta permitida.

```ts
import { resolve, sep } from 'node:path';

const ROOT = resolve('storage/reports');

export function reportPath(name: string) {
  const file = resolve(ROOT, name);
  if (!file.startsWith(ROOT + sep)) throw new BadRequestException('Arquivo inválido');
  return file;
}
```

Melhor ainda: receba um id e busque o caminho no banco.

## 7. Prototype pollution

Em JavaScript, `__proto__` é um atalho para o molde de **todos** os objetos. Uma mistura profunda e ingênua altera esse molde:

```ts
const body = JSON.parse('{ "__proto__": { "isAdmin": true } }');
deepMerge(settings, body);

const visitante = {} as { isAdmin?: boolean };
visitante.isAdmin; // true, em qualquer objeto do processo
```

- **DTO com `whitelist`:** campo desconhecido não entra.
- **Mistura:** copie só os campos que você conhece, um por um.
- **Chaves livres:** use `Map` no lugar de objeto.

## 8. Payload excessivo

| Limite | Como |
| --- | --- |
| **Tamanho do corpo** | `app.useBodyParser('json', { limit: '200kb' })`; o padrão é 100 KB |
| **Texto e listas** | `@MaxLength()` e `@ArrayMaxSize()` no DTO |
| **Itens por página** | Máximo fixo na [paginação](/conceitos/paginacao-ordenacao-e-filtros-no-nestjs) |
| **Arquivos** | Limite no [upload](/conceitos/upload-de-arquivos-no-nestjs) |
| **Requisições** | [Rate limiting](/conceitos/rate-limiting-e-protecao-contra-bots) |

## Antes de publicar

> [!sim] Confira
>
> - Todo endpoint tem DTO e regra de acesso.
> - Nenhuma consulta é montada juntando textos.
> - O erro 500 não mostra stack trace nem SQL.
> - Swagger e rotas antigas não estão abertos.
> - `npm audit` roda no pipeline.

> [!nao] Desconfie
>
> - “Essa rota é interna, ninguém conhece.”
> - “O front-end já valida.”
> - “Depois a gente coloca o limite.”
