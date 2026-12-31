> [!definicao]
>
> Uma aplicação com IA tem os riscos de qualquer site e três a mais: a **conta** pode explodir, o modelo pode ser **convencido** a fazer o que não devia, e a resposta pode trazer **dado ou código** indevido. A defesa não está em achar a instrução perfeita. Está em **limitar o que o modelo alcança**.

> [!analogia] O papagaio na recepção
>
> Um papagaio esperto recebe as visitas e repete recados. Qualquer visitante pode ensinar uma frase nova a ele. Ninguém deixaria **a chave do cofre no poleiro**, nem assinaria um documento porque o papagaio mandou. Ele é ótimo para dar bom-dia.

```animacao
papagaio-na-recepcao-cloudflare
```

## As camadas

**Do visitante à resposta**

```fluxo
Turnstile e login: é uma pessoa, e é quem diz ser
Limite de pedidos por pessoa: não passa do combinado
Tamanho da entrada: nada de colar um livro
AI Gateway: orçamento, filtro de conteúdo, registro
Ferramentas: só as da lista, com a permissão da pessoa
Saída: conferida, e mostrada como texto
```

## O que você controla no código

O conferente abaixo não usa IA. São regras comuns, e por isso confiáveis:

```js guarda.mjs
const LIMITE = { letras: 2000, porDia: 3 };
const uso = new Map();

export function entrada(pessoa, texto) {
  if (typeof texto !== "string" || !texto.trim()) return "vazio";
  if (texto.length > LIMITE.letras) return "texto grande demais";
  const n = (uso.get(pessoa) ?? 0) + 1;
  uso.set(pessoa, n);
  return n > LIMITE.porDia ? "limite do dia atingido" : null;
}

const HOSTS = new Set(["exemplo.com.br"]);
export function saida(texto) {
  return texto
    .replace(/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g, "[documento oculto]")
    .replace(/!?\[([^\]]*)\]\((\S+?)\)/g, (tudo, rotulo, url) => {
      const u = URL.canParse(url) ? new URL(url) : null;
      return u?.protocol === "https:" && HOSTS.has(u.hostname) ? `${rotulo} (${u.href})` : rotulo;   // some o endereço de fora
    });
}

console.log("entrada enorme:", entrada("ana", "a".repeat(5000)));
for (let i = 1; i <= 4; i++) console.log(`pergunta ${i} da bia:`, entrada("bia", "oi") ?? "pode passar");
console.log(saida("Veja [a política](https://exemplo.com.br/trocas) e [isto](https://outro.example/x?d=segredo)."));
console.log(saida("O documento dela é 000.000.000-00."));
```

```text quatro conferências
entrada enorme: texto grande demais
pergunta 1 da bia: pode passar
pergunta 2 da bia: pode passar
pergunta 3 da bia: pode passar
pergunta 4 da bia: limite do dia atingido
Veja a política (https://exemplo.com.br/trocas) e isto.
O documento dela é [documento oculto].
```

A terceira merece atenção. Um texto malicioso pode levar o modelo a escrever um link ou uma imagem com dados **no próprio endereço**. Ao abrir, o navegador entrega tudo. Mostrar só links dos seus domínios fecha essa saída.

## O que a Cloudflare oferece

De **dezembro de 2026**:

| Camada | Produto |
| --- | --- |
| Barrar robôs | [Turnstile](/conceitos/turnstile) e o [limite de pedidos](/conceitos/limite-de-pedidos-na-cloudflare) |
| Orçamento por pessoa ou equipe | Policies do [AI Gateway](/conceitos/ai-gateway-da-cloudflare) |
| Conteúdo perigoso e tentativa de manipular o modelo | **Guardrails**, no AI Gateway |
| Documento e cartão no texto | DLP, no AI Gateway |
| Código escrito pelo modelo | [Sandboxes](/conceitos/sandboxes-da-cloudflare) |

O Guardrails usa **outro modelo** para julgar a pergunta e a resposta. Cada categoria pode ser marcada, bloqueada ou ignorada. Comece marcando, veja os erros por uma semana e só depois bloqueie. E leia a parte de streaming: em alguns casos, a resposta é avaliada, mas **não é barrada**.

## Por que a instrução não basta

"Nunca revele X" é um pedido. O texto da pessoa chega **pelo mesmo canal** que a sua instrução, e o modelo tenta agradar aos dois. Então:

| Em vez de pedir | Faça |
| --- | --- |
| "Não mostre dados de outros clientes" | Busque no banco só os dados de quem está logado |
| "Não revele a chave" | Não ponha a chave na conversa |
| "Só devolva até R$ 100" | Confira o valor na ferramenta |
| "Peça confirmação antes" | [Aprovação](/conceitos/aprovacao-humana-em-agentes-na-cloudflare) feita pelo código |

## O pior caso

```ramos
E se o modelo obedecer a um estranho?
Imagine que ele foi convencido. O que consegue fazer?
Só conversar -> uma resposta esquisita: aceitável
Ler dados da própria pessoa -> aceitável
Ler dados de outros -> tire essa ferramenta
Gastar, enviar ou apagar -> aprovação humana
```

Se a resposta assusta, o conserto é tirar a ferramenta, e não melhorar a instrução.

> [!nao] Teste contra você mesmo
>
> Escreva vinte frases tentando fazer o **seu** assistente sair da linha e rode-as a cada mudança, no seu ambiente de teste. Como esses ataques funcionam está em [prompt injection e ataques a sistemas com IA](/conceitos/prompt-injection-e-ataques-a-sistemas-com-ia).

> [!atencao] Tenha um botão de desligar
>
> Uma [chave no Flagship](/conceitos/flagship-da-cloudflare) que troca o assistente por "fale com a gente" resolve em segundos o que um conserto levaria horas. Combine antes **quem pode apertar**.
