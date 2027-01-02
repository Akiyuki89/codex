> [!definicao]
>
> Um modelo de linguagem escreve bem, e não conhece as regras da sua empresa. Este projeto junta as duas coisas: **procura** os trechos certos nos documentos e entrega ao modelo, que responde usando só aquilo. Essa técnica se chama **RAG**.

> [!analogia] A prova com consulta
>
> Um aluno brilhante faz a prova de cabeça. Quando não sabe, inventa com muita segurança. Na prova **com consulta**, ele abre o livro na página certa, responde e escreve ao lado: "página 32". Se o livro não fala do assunto, ele escreve isso. Metade da nota depende de **achar a página**.

```animacao
prova-com-consulta-aws
```

## O caso

A quitanda tem 30 atendentes e uma pasta com 400 documentos. A mesma pergunta chega à Bia dez vezes por dia: "quem paga o frete da devolução?".

- 300 perguntas por dia;
- as regras mudam toda semana, e a resposta velha causa prejuízo;
- o documento de férias é só do RH;
- ninguém quer esperar dez segundos olhando para uma tela parada.

## O desenho

**Quando um documento muda**

```fluxo
S3 | alguém salvou trocas.md
EventBridge e SQS | o aviso espera na fila
Função que indexa | corta em trechos e calcula o sentido de cada um
S3 Vectors | guarda os trechos, com o grupo que pode ler
```

**Quando alguém pergunta**

```fluxo
Login | o token diz quem é a pessoa e o grupo dela
Busca | cinco trechos, pelas palavras e pelo sentido
Modelo no Bedrock | escreve usando só os cinco
Conferência | citação que não existe é descartada
Tela | o texto aparece aos poucos, e as fontes no fim
```

## As decisões

| Pergunta | Escolha | Por quê |
|---|---|---|
| Treinar um modelo com os documentos? | não | a regra muda toda semana, e treinar não dá a fonte |
| Mandar os 400 documentos em cada pergunta? | não | caro e lento, e o que importa se perde no meio |
| Onde guardar os vetores? | S3 Vectors | 300 perguntas por dia não pagam um servidor ligado |
| Knowledge Bases, pronto da AWS? | bom começo | aqui, o código fica à vista para você entender |
| Agente com ferramentas? | ainda não | a tarefa é ler e responder, e não agir |

O [Knowledge Bases](/conceitos/knowledge-bases-rag-gerenciado-no-bedrock) faz o corte, o índice e a busca sem código. Comece por ele se o prazo é curto. O que você vai ler aqui é o que acontece lá dentro, e ajuda a entender por que uma resposta saiu errada.

## Quando o OpenSearch entra

```ramos
Quanta busca você tem?
Centenas de perguntas por dia, um segundo de busca é aceitável -> S3 Vectors
Milhares por minuto, com dezenas de filtros e somas -> OpenSearch
Os dados já moram no Aurora PostgreSQL -> pgvector, e uma peça a menos
```

## A conta

Cada pergunta leva uns 1.200 tokens de instruções e trechos, e recebe 200 de volta:

```text 9 mil perguntas por mês, com o Claude Haiku 5.5 e o Titan
Claude Haiku 5.5 no Bedrock, entrada    10.800.000 tokens  US$      1,08
Claude Haiku 5.5 no Bedrock, saída       1.800.000 tokens  US$      0,90
transformar a pergunta em números          270.000 tokens  US$      0,05
reindexar tudo, uma vez por semana       4.800.000 tokens  US$      0,96
S3 Vectors, guardar                               0,10 GB  US$      0,01
Lambda, tempo (ARM)                           18.000 GB-s  US$      0,24
Cognito Essentials, além dos incluídos         0 usuários  US$      0,00
CloudWatch Logs, receber                             1 GB  US$      0,90
------------------------------------------------------------------------
Total do mês                                               US$      4,15
```

O texto do modelo custa quase nada neste tamanho. O caro deste projeto é o **tempo das pessoas**: escrever os documentos direito e conferir as respostas. Os preços são de janeiro de 2027, na lista pública de São Paulo. Esse modelo é vendido ali com roteamento **global**, o que quer dizer que a pergunta pode ser processada em outro país. Se um contrato proíbe isso, escolha um modelo que rode só na região.

## O que foi testado

O corte, a reindexação, as duas buscas e a conferência das citações rodaram nesta máquina. O sentido foi calculado por um modelo pequeno e aberto, e não pelo Titan. Nenhum modelo do Bedrock foi chamado: a resposta do teste é um texto fixo.

Comece por [preparar os documentos](/conceitos/assistente-na-aws-preparar-e-indexar-os-documentos).

> [!atencao] Ele não conserta documento ruim
>
> Se duas versões da regra de troca estão na pasta, o assistente vai achar as duas e escolher uma. Antes do primeiro trecho, combine quem é dono de cada documento, e apague o que venceu.
