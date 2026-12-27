> [!definicao]
>
> **Application Default Credentials**, ou **ADC**, é a regra que as bibliotecas do Google seguem para **encontrar uma credencial sozinhas**, de acordo com o lugar onde o código está rodando.

> [!analogia] O crachá no bolso certo
>
> Você chega a uma porta e procura o crachá: primeiro no bolso da camisa, depois na mochila, por fim pede na recepção. A ADC faz isso pelo seu programa.
>
> O código só diz "preciso entrar". Ele nunca diz **qual** crachá usar.

```animacao
procura-do-cracha
```

## A ordem da busca

**Onde a biblioteca procura**

```fluxo
Variável GOOGLE_APPLICATION_CREDENTIALS
Arquivo criado pelo login local
Conta de serviço anexada ao recurso
Nada encontrado: erro
```

| Onde o código roda | Quem responde |
| --- | --- |
| No seu computador | O arquivo do `gcloud auth application-default login` |
| No Cloud Run, em uma VM ou no GKE | A [conta de serviço](/conceitos/service-accounts) anexada, pelo servidor de metadados |
| No GitHub Actions ou em outra nuvem | Um arquivo de [federação](/conceitos/workload-identity-federation-no-gcp), apontado pela variável |

## O código não muda

```ts arquivos.ts
import { Storage } from "@google-cloud/storage";

// nenhuma chave aqui: a biblioteca procura a credencial sozinha
const storage = new Storage();

const [arquivos] = await storage.bucket("loja-prod-notas").getFiles({ prefix: "2026/" });
console.log(arquivos.map((arquivo) => arquivo.name));
```

O mesmo arquivo funciona na sua máquina, com o **seu** acesso, e no Cloud Run, com o acesso **da conta de serviço**.

## Os dois logins

Esta é a confusão mais comum de quem começa:

| Comando | Para quem | Sintoma quando falta |
| --- | --- | --- |
| `gcloud auth login` | O **terminal**: comandos `gcloud` | O `gcloud` pede login |
| `gcloud auth application-default login` | O **código** e o Terraform | "Could not load the default credentials" |

```bash
gcloud auth application-default login

# de qual projeto sai a cota das chamadas feitas com o seu usuário
gcloud auth application-default set-quota-project loja-dev
```

## Testar com a identidade de produção

Funciona no seu computador e falha em produção? Quase sempre é porque **você** tem mais permissão que a conta de serviço. Teste com a identidade dela:

```bash
gcloud auth application-default login \
  --impersonate-service-account=loja-api@loja-prod.iam.gserviceaccount.com
```

> [!nao] Baixar uma chave JSON para desenvolver
>
> O arquivo não expira, é copiado, vai parar no repositório e vale até alguém lembrar de apagar. O login local resolve o mesmo problema sem deixar nada para vazar.

> [!atencao] A variável esquecida
>
> `GOOGLE_APPLICATION_CREDENTIALS` ganha de tudo. Se o programa usa a conta errada, confira primeiro se ela ficou definida em algum `.env` antigo.
