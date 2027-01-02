> [!definicao]
>
> Antes de publicar, três perguntas: o **código** está certo? A **nuvem** que ele pede está certa? Quanto **custa** se der certo? Cada uma tem uma ferramenta.

> [!analogia] Provar o bolo antes da festa
>
> Jandira prova a massa (o código), confere se o forno está na temperatura (a nuvem) e soma o preço dos ingredientes (a conta). Fazer as três coisas em casa custa dez minutos. Descobrir na festa custa a festa.

```animacao
provar-antes-da-festa-aws
```

## Testar a API sem a nuvem

A função recebe um objeto e devolve outro. O teste monta o mesmo objeto que o API Gateway montaria:

```ts testes/api.test.ts, o começo
// monta o mesmo evento que o API Gateway montaria depois de conferir o token
async function chamar(routeKey: string, { quem = "ana", grupos = "", corpo, caminho }: { quem?: string; grupos?: string; corpo?: object; caminho?: object } = {}) {
  const r = await handler({
    routeKey, body: corpo && JSON.stringify(corpo), pathParameters: caminho,
    requestContext: { requestId: "teste", authorizer: { jwt: { claims: { sub: quem, "cognito:groups": grupos } } } },
  } as never);
  return { codigo: r.statusCode, corpo: r.body ? JSON.parse(r.body) : undefined };
}

test("quem oferece é quem está no token, e não quem o corpo diz", async () => {
  await chamar("POST /api/ofertas", { quem: "ana", corpo: { ...manga, fornecedor: "bento" } });
  assert.equal((await chamar("GET /api/ofertas", { quem: "ana" })).corpo.ofertas.length, 1);
  assert.equal((await chamar("GET /api/ofertas", { quem: "bento" })).corpo.ofertas.length, 0);
});
```

O banco é emulado: o **DynamoDB Local** roda em um contêiner no seu computador, e o teste cria uma tabela com nome sorteado. Aqui foi usado outro emulador, o moto. Para o teste, a diferença é só o endereço.

## Testar a nuvem

O CDK transforma o código em um documento, e dá para conferir o documento **antes** de existir qualquer recurso:

```ts testes/pilha.test.ts
test("o bucket do site nunca fica público", () => {
  pilha.hasResourceProperties("AWS::S3::Bucket", { PublicAccessBlockConfiguration: { BlockPublicAcls: true, BlockPublicPolicy: true, IgnorePublicAcls: true, RestrictPublicBuckets: true } });
});

test("a função não pode varrer a tabela nem apagar", () => {
  const texto = JSON.stringify(pilha.findResources("AWS::IAM::Policy"));
  assert.doesNotMatch(texto, /Scan|DeleteItem|dynamodb:\*/);
});

test("toda rota exige login", () => {
  for (const rota of Object.values(pilha.findResources("AWS::ApiGatewayV2::Route"))) assert.equal(rota.Properties.AuthorizationType, "JWT");
});

test("apagar a pilha não apaga os dados", () => {
  pilha.hasResource("AWS::DynamoDB::GlobalTable", { DeletionPolicy: "Retain", Properties: Match.anyValue() });
});
```

Não teste tudo. Teste o que seria **caro errar**: dado público, rota aberta, permissão larga, dado apagado.

```text node --test
✔ quem oferece é quem está no token, e não quem o corpo diz
✔ recusa quantidade negativa e corpo vazio
✔ ninguém cancela a oferta de outro
✔ só compradores veem as ofertas do dia, da mais barata para a mais cara
✔ o bucket do site nunca fica público
✔ a função não pode varrer a tabela nem apagar
✔ toda rota exige login
✔ apagar a pilha não apaga os dados
ℹ tests 8
ℹ pass 8
ℹ fail 0
```

## Publicar

**A ordem**

```fluxo
Compilar a API e rodar os testes | nada sai com teste quebrado
cdk diff | ler o que muda, com atenção às permissões
cdk deploy | API, banco e borda; volta atrás sozinho se falhar
Compilar o front | com os dois identificadores que a pilha devolveu
publicar.sh | arquivos, página, invalidação
```

```bash da sua máquina ou do GitHub
npx cdk deploy --require-approval never --outputs-file saidas.json
export BUCKET=$(jq -r '."painel-fornecedores".Bucket' saidas.json)
export DISTRIBUICAO=$(jq -r '."painel-fornecedores".Distribuicao' saidas.json)
./publicar.sh
```

A API vai **antes** do front, pelo mesmo motivo do [primeiro projeto](/conceitos/web-no-ecs-publicar-com-github-actions): a tela nova não pode chamar uma rota que não existe. E rota antiga só sai uma semana depois, quando ninguém mais está com a tela velha aberta.

No GitHub, use [acesso sem chave](/conceitos/oidc-acesso-sem-chave-para-o-github-actions-na-aws). `--require-approval never` só é aceitável ali porque o `diff` já foi lido na revisão.

## A conta do mês

200 fornecedores, 300 mil chamadas, 50 milissegundos cada:

```text Preços de São Paulo, janeiro de 2027
Lambda, chamadas                       300.000 chamadas  US$      0,06
Lambda, tempo (ARM)                          7.500 GB-s  US$      0,10
API Gateway HTTP                       300.000 chamadas  US$      0,48
DynamoDB, escritas                     120.000 escritas  US$      0,11
DynamoDB, leituras                     450.000 leituras  US$      0,08
DynamoDB, guardar                                  1 GB  US$      0,38
CloudWatch Logs, receber                        0,30 GB  US$      0,27
S3 Standard, guardar                            0,10 GB  US$         0
CloudFront, entrega na América do Sul              5 GB  US$      0,55
CloudFront, pedidos HTTPS               600.000 pedidos  US$      1,32
----------------------------------------------------------------------
Total do mês                                             US$      3,35
```

O número da Lambda é 300 mil × 0,05 segundo × 0,5 GB = 7.500 GB-s. O Cognito não aparece porque 200 pessoas ficam abaixo da quantidade incluída.

Ela também ignora as quantidades sem custo que a AWS dá todo mês para Lambda e CloudFront, então a conta real tende a ser **menor**.

E se o uso crescer cem vezes, sem mudar nada?

```text 30 milhões de chamadas
Lambda, chamadas                       30.000.000 chamadas  US$      6,00
Lambda, tempo (ARM)                           750.000 GB-s  US$        10
API Gateway HTTP                       30.000.000 chamadas  US$     47,70
DynamoDB, escritas                     12.000.000 escritas  US$     11,25
DynamoDB, leituras                     45.000.000 leituras  US$      8,44
DynamoDB, guardar                                   100 GB  US$     37,50
CloudWatch Logs, receber                             30 GB  US$     27,00
S3 Standard, guardar                                  1 GB  US$      0,04
CloudFront, entrega na América do Sul               500 GB  US$     55,00
CloudFront, pedidos HTTPS               60.000.000 pedidos  US$    132,00
-------------------------------------------------------------------------
Total do mês                                                US$    334,93
```

A maior linha é a entrega pela borda, e não a função. Nessa altura, compare com os planos de preço fixo do CloudFront e com o [projeto em contêineres](/conceitos/web-no-ecs-escala-alarmes-e-custo-por-mes), que tem um piso alto, mas cresce devagar.

## Três alarmes para começar

| Alarme | Por quê |
|---|---|
| `Errors` da função acima de zero por 5 minutos | erro não tratado |
| `Throttles` da função | bateu no limite de execuções da conta |
| Orçamento de US$ 20 com aviso em 80% | um laço infinito de chamadas não espera o fim do mês |

O terceiro é obrigatório em desenhos que cobram por uso. O que protege do susto é o [orçamento com aviso](/conceitos/alertas-de-custo-com-aws-budgets).

> [!atencao] Medir só o caminho feliz
>
> Os testes passam, e no primeiro dia o Rui abre a tela com o dia vazio, o token vencido e a internet do mercado falhando. Teste à mão três situações na tela: **lista vazia, erro e demora**. Este front mostra uma frase para cada uma; muitos ficam com a tela branca.
