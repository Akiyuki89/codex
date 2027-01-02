> [!definicao]
>
> A documentação da AWS é completa e enorme. O segredo é saber **qual documento** responde à sua pergunta, em vez de ler de cima a baixo.

> [!analogia] A lista telefônica e o mapa
>
> Ninguém lê a lista telefônica. A pessoa sabe o que procura, abre na letra e fecha. Já o **mapa** se olha antes de sair. Ler a lista esperando entender a cidade cansa e não ensina.

```animacao
lista-e-mapa-aws
```

## Cinco documentos por serviço

| Documento | Responde |
|---|---|
| **User Guide** ou **Developer Guide** | como funciona e como usar: é o mapa |
| **API Reference** | quais campos existem e quais erros voltam |
| **CLI Reference** | como escrever o comando |
| **Pricing** | quanto custa, em outro site |
| **Quotas** | os tetos, no fim do guia ou em *endpoints and quotas* |

## Por pergunta

```ramos
O que eu quero saber?
O que é e para que serve -> Primeira página do User Guide, "What is"
Por que deu este erro -> User Guide, "Troubleshooting", e a seção Errors da API
Qual permissão eu preciso -> "Service Authorization Reference"
Cabe o meu caso -> Página "Quotas"
Isso mudou -> "Document history", no fim de cada guia
```

A **Service Authorization Reference** é a mais valiosa e a menos conhecida. Ela lista toda ação de todo serviço, sobre qual recurso ela age e que condições aceita. É de lá que sai uma [política bem feita](/conceitos/menor-privilegio-na-pratica-na-aws).

## No terminal

A CLI já traz a referência dentro dela, sem internet:

```bash
aws sqs create-queue help
```

E gera um modelo com todos os campos, para preencher:

```bash
aws sqs delete-message --generate-cli-skeleton
```

```json saída
{
    "QueueUrl": "",
    "ReceiptHandle": ""
}
```

## Separar o velho do novo

A AWS muda toda semana. Sinais de texto vencido:

- telas que não parecem com as suas;
- `python3.8` ou `nodejs14.x` em exemplos de Lambda;
- "a Lambda vai até 5 minutos" (já foram 15, e hoje são 30);
- comandos `aws ecr get-login` ou `configure` com chave fixa;
- "12 meses grátis" para conta nova.

Na documentação oficial, prefira o inglês: a tradução atrasa. Um navegador traduz a página na hora, e você lê o conteúdo de hoje.

## Fora da documentação

| Lugar | Para |
|---|---|
| **AWS re:Post** | dúvida que alguém já teve |
| **Blog da AWS** | exemplos completos, com data |
| **Builders' Library** | como a própria Amazon constrói |
| **What's New** | o que saiu esta semana |
| **Workshops** | laboratórios guiados |

> [!atencao] Copiar a política do exemplo
>
> Exemplos de documentação e de fórum usam `"Resource": "*"` para caber em poucas linhas. Copiada para produção, essa linha abre **tudo**. Troque pelo [ARN](/conceitos/arn-o-endereco-de-cada-recurso-na-aws) do seu recurso antes de colar.
