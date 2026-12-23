> [!definicao]
>
> **Segredo** é todo valor que dá acesso a algo: senha do banco, chave de API, chave que assina o JWT. **Gerenciar** é decidir onde ele mora, quem lê e como é trocado.

> [!analogia] A chave de casa
>
> Você não cola a chave na porta. Também não faz cópias sem saber com quem ficaram.

## Onde o segredo não pode estar

| Lugar | Por quê |
| --- | --- |
| **No código ou no Git** | Fica no histórico, mesmo depois de apagado |
| **Na imagem Docker** | Quem baixa a imagem lê as camadas |
| **Nos logs** | Muita gente e muitas ferramentas leem |
| **No front-end** | Tudo o que vai para o navegador é público |
| **Em mensagem ou planilha** | Ninguém sabe quantas cópias existem |

## Onde guardar

| Opção | Bom para | Atenção |
| --- | --- | --- |
| **`.env`** | Só a sua máquina | Coloque no `.gitignore` e versione um `.env.example` sem valores |
| **AWS SSM Parameter Store** | Configurações e segredos simples na AWS | Use o tipo `SecureString`, que é criptografado |
| **AWS Secrets Manager** | Segredos que precisam de rotação automática | Cobra por segredo guardado |
| **HashiCorp Vault** | Várias nuvens; credenciais criadas na hora, com prazo | Alguém precisa operar o Vault |

> [!dominio] Prefira um cofre, com identidade da aplicação
>
> Se a API precisa de uma senha para abrir o cofre, você só mudou o problema de lugar. Com **workload identity**, a nuvem reconhece a própria aplicação, por um IAM Role, por exemplo. Não há chave fixa para vazar.

```animacao
identidade-da-carga
```

## No Nest

Carregue tudo na partida, confira e só então suba a aplicação:

```bash
npm i @nestjs/config @aws-sdk/client-secrets-manager
```

```ts load-secrets.ts
import { GetSecretValueCommand, SecretsManagerClient } from '@aws-sdk/client-secrets-manager';

const REQUIRED = ['DATABASE_URL', 'JWT_SECRET'] as const;
type Secrets = Record<(typeof REQUIRED)[number], string>;

export async function loadSecrets(): Promise<Secrets> {
  const values = process.env.SECRET_ID ? await fromAws(process.env.SECRET_ID) : process.env;

  const missing = REQUIRED.filter((name) => !values[name]);
  // Mostra só os nomes. Nunca os valores.
  if (missing.length) throw new Error(`Segredos ausentes: ${missing.join(', ')}`);

  return Object.fromEntries(REQUIRED.map((name) => [name, values[name]])) as Secrets;
}

async function fromAws(secretId: string): Promise<Record<string, string | undefined>> {
  // Sem chave aqui: o SDK usa o IAM Role do contêiner
  const client = new SecretsManagerClient();
  const { SecretString } = await client.send(new GetSecretValueCommand({ SecretId: secretId }));
  return JSON.parse(SecretString ?? '{}');
}
```

```ts app.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { loadSecrets } from './load-secrets';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true, load: [loadSecrets] })],
})
export class AppModule {}
```

```ts token.signer.ts
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class TokenSigner {
  private readonly key: string;

  constructor(config: ConfigService) {
    this.key = config.getOrThrow<string>('JWT_SECRET');
  }
}
```

- **Na sua máquina:** sem `SECRET_ID`, os valores vêm do `.env`.
- **Em produção:** só o `SECRET_ID` é variável de ambiente, e ele não é secreto.

> [!sim] Falhe na partida
>
> Faltou um segredo? A aplicação não sobe, e o deploy para ali. É melhor que descobrir no primeiro login.

---

> [!atencao] Leia pelo `ConfigService`
>
> Os valores do cofre não vão para o `process.env`. Um `process.env.JWT_SECRET` perdido no código fica vazio ou, pior, pega um valor antigo do servidor.

## Rotação — trocar sem derrubar

Trocar a chave de uma vez derruba quem ainda usa a antiga. Faça em três passos:

```fluxo
Aceita a antiga e a nova
Passa a usar só a nova
Remove a antiga
```

| Segredo | Como trocar |
| --- | --- |
| **Senha do banco** | Dois usuários alternados: um em uso, o outro com a senha nova |
| **Chave do JWT** | Assina com a nova e aceita as duas até os tokens antigos expirarem |
| **Chave de API** | Cria a segunda, publica, e só depois revoga a primeira |

## Vazou. E agora?

1. **Troque o segredo.** É a primeira coisa, antes de qualquer investigação.
2. **Revogue o antigo** e confira se ele parou de funcionar.
3. **Procure nos logs** se alguém usou.
4. **Limpe o Git** por último. Quem já copiou continua com a cópia.

> [!nao] Apagar o commit não resolve
>
> Robôs vasculham repositórios públicos o tempo todo. Considere vazado tudo o que foi publicado, mesmo que por um minuto.

## Boas práticas

- **Menor privilégio:** cada serviço lê só os próprios segredos.
- **Um por ambiente:** a chave de teste não abre a produção.
- **Varredura automática:** ferramentas como o Gitleaks barram o commit com segredo.
- **Auditoria:** registre quem leu cada segredo. O CloudTrail e o Vault fazem isso.

Para o pipeline, veja [Segredos no GitHub Actions](/conceitos/segredos-no-github-actions).
