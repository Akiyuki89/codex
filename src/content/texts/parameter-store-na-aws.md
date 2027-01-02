> [!definicao]
>
> O **Parameter Store** guarda **configuração**: limites, endereços, chaves de ligar e desligar, e também segredos. Cada valor tem um **caminho**, como `/quitanda/producao/api/limite`. O programa lê a pasta dele ao ligar. Faz parte do Systems Manager, daí o `ssm` nos comandos.

> [!analogia] O quadro da cozinha
>
> Na parede da cozinha há um **quadro** com colunas: almoço, jantar, entregas. Em cada uma, os números do dia: temperatura do forno, ponto da massa. O cozinheiro lê a coluna dele quando **chega**. Mudou a temperatura? Muda-se no quadro, e não no avental de cada um.

```animacao
quadro-da-cozinha-aws
```

## Por que não no código

Um limite escrito no código só muda com uma publicação nova. E o mesmo código precisa de valores diferentes em testes e em produção. Com o caminho, muda só a pasta:

```arvore
quitanda
├── testes
│   └── api
│       ├── limite  # 5
│       └── token  # SecureString
└── producao
    └── api
        ├── limite  # 50
        └── token  # SecureString
```

## Gravar e ler a pasta

```bash
B=/quitanda/producao/api
aws ssm put-parameter --name $B/limite --type String --value 50 --query Version
aws ssm put-parameter --name $B/limite --type String --value 80 --overwrite --query Version
aws ssm put-parameter --name $B/token --type SecureString --value "abacaxi-com-hortela" --query Version

aws ssm get-parameters-by-path --path $B --recursive --with-decryption \
  --query 'Parameters[].[Name,Type,Value]' --output text
```

```text saída
1
2
1
/quitanda/producao/api/limite	String	80
/quitanda/producao/api/token	SecureString	abacaxi-com-hortela
```

O `1`, `2`, `1` são versões. O `--overwrite` é obrigatório para mudar. Sem ele, a resposta é `ParameterAlreadyExists`, o que já evitou muito acidente.

Sem `--with-decryption`, o `SecureString` volta cifrado, **sem erro**. O programa então tenta usar um monte de letras como senha. É o tropeço mais comum.

## Histórico

```bash
aws ssm get-parameter-history --name /quitanda/producao/api/limite --query 'Parameters[].[Version,Value]' --output text
aws ssm get-parameter --name /quitanda/producao/api/limite:1 --query Parameter.Value
```

```text saída
1	50
2	80
"50"
```

O `:1` lê a versão 1. São guardadas até 100 por parâmetro. Dá também para pôr **rótulos**, como `estavel`, e pedir `limite:estavel`.

## Ler uma vez, no começo

```js config.js
import { SSMClient, paginateGetParametersByPath } from "@aws-sdk/client-ssm"

export async function carregar(pasta, ssm = new SSMClient({})) {
  const config = {}
  for await (const pagina of paginateGetParametersByPath({ client: ssm }, { Path: pasta, Recursive: true, WithDecryption: true }))
    for (const p of pagina.Parameters) config[p.Name.slice(pasta.length + 1)] = p.Value
  if (!config.limite) throw new Error(`faltou ${pasta}/limite`)     // falhe ao ligar, e não na primeira venda
  return config
}
```

```text saída
[ 'limite', 'token' ] limite 80
faltou /quitanda/homologacao/api/limite
```

Uma pasta vazia não dá erro: volta uma lista vazia. Por isso a conferência no fim. Errar uma letra no caminho é um jeito clássico de ligar o sistema sem configuração nenhuma.

## Padrão e avançado

| | Padrão | Avançado |
| --- | --- | --- |
| Preço | **Gratuito** | US$ 0,05 por parâmetro ao mês |
| Tamanho | 4 KB | 8 KB |
| Quantos, por região | 10.000 | 100.000 |
| Prazo de validade e avisos | Não | Sim |
| Compartilhar com outra conta | Não | Sim |

Um parâmetro avançado não volta a ser padrão: é preciso apagar e recriar.

## O limite que derruba

São **40 leituras por segundo** por conta e região, divididas entre todos. Uma Lambda que lê cinco parâmetros a cada execução esbarra nisso com oito execuções por segundo:

```text erro na AWS
ThrottlingException: Rate exceeded
```

As saídas, nesta ordem:

1. Ler **fora** da função que atende o pedido, uma vez por ambiente da Lambda.
2. Usar `get-parameters-by-path`, que traz dez por chamada.
3. Ligar o *higher throughput*, pago por pedido: sobe para 10.000 por segundo.

## Valores que a AWS publica

Há pastas públicas. A mais útil dá o código da imagem mais nova do Amazon Linux:

```bash trecho: rode na sua conta
aws ssm get-parameter --query Parameter.Value \
  --name /aws/service/ami-amazon-linux-latest/al2023-ami-kernel-default-arm64
```

Ninguém precisa mais colar um `ami-0abc…` que envelhece.

## Quem lê o quê

O caminho vira permissão. `ssm:GetParametersByPath` em `…:parameter/quitanda/producao/api` dá ao programa a pasta dele. Atenção: quem tem permissão na pasta lê **tudo abaixo** dela. Não ponha o segredo do pagamento dentro da pasta da vitrine.

## Quando não usar

- **Senha que precisa trocar sozinha**: o Parameter Store não faz rotação. Use o [Secrets Manager](/conceitos/aws-secrets-manager).
- **Ligar função para 10% dos clientes**: isso é o AWS AppConfig, com subida gradual e volta automática.
- **Dados do negócio**: preço de produto é do banco.

> [!nao] Referência em outros serviços
>
> ECS, CloudFormation e CodeBuild leem parâmetros pelo nome. No CloudFormation, a referência dinâmica a um `SecureString` só funciona em algumas propriedades, e a lista é curta.

> [!atencao] `String` não é segredo
>
> Uma senha gravada como `String` aparece aberta no console, no histórico **e** para todos com `ssm:GetParameter`. Regravar como `SecureString` não limpa as versões antigas. Apague o parâmetro, crie outro e **troque a senha**.
