> [!definicao]
>
> No Mau há **dois grupos** de valores: os que a sua API lê enquanto roda, e os que o comando usa para publicar.

> [!analogia] A chave da casa e a do caminhão
>
> A **chave do caminhão** leva a mudança. A **chave da casa** abre a porta todos os dias. Deixar a do caminhão dentro da casa não ajuda ninguém, só o ladrão.

```animacao
duas-chaves-mau
```

## Os dois grupos

| Grupo | Exemplos | Onde fica |
| --- | --- | --- |
| Da API | `DATABASE_URL`, `WEB_URL`, `NODE_ENV` | No painel do Mau, na aplicação |
| Do deploy | `MAU_KEY`, `MAU_SECRET` | No seu terminal ou nos segredos do GitHub |

## Cadastrar

No painel, abra a aplicação e a parte de **variáveis de ambiente**. Comece com:

```properties
NODE_ENV=production
WEB_URL=https://recados.exemplo.com
```

O endereço do banco vem do banco que você criar por lá.

## Confira ao ligar

```ts src/config.ts
const obrigatorias = ['DATABASE_URL', 'WEB_URL'];

export function conferirVariaveis() {
  const faltam = obrigatorias.filter((nome) => !process.env[nome]);
  if (faltam.length > 0) {
    throw new Error(`Faltam variáveis: ${faltam.join(', ')}`);
  }
}
```

Chame `conferirVariaveis()` na primeira linha do `bootstrap`. A versão nova nem fica de pé, a antiga continua atendendo, e o log diz o nome do que falta.

## Cuidado com o build

```bash
mau deploy --build-arg SENHA=abc
```

Isso grava o valor no histórico da imagem. Quem baixar a imagem lê com `docker history`. O `--build-arg` serve para número de versão e nome, e nunca para segredo.

> [!sim] Um valor por ambiente
>
> Teste e produção são aplicações diferentes no painel, cada uma com o seu banco e as suas variáveis.

> [!nao] Copiar o `.env` para dentro da imagem "só para testar"
>
> A imagem fica guardada no registro. Ponha `.env` no `.dockerignore` e troque o segredo que vazou.

> [!atencao] Mudou no painel?
>
> O programa lê as variáveis quando liga. A mudança só vale nas cópias que ligarem depois dela.
