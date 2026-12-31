> [!definicao]
>
> **DLP** (*Data Loss Prevention*, prevenção de perda de dados) lê o que está **saindo** e procura informação que não deveria sair: número de cartão, documento, chave de API. Quando acha, a regra registra ou bloqueia.

> [!analogia] A caixa do correio da escola
>
> A secretária pesa cada envelope antes de mandar. Um deles tem **a lista de alunos com telefone e endereço**, endereçada a um colega. Ninguém agiu por mal. Ela separa e pergunta: "era para ir mesmo?".

```animacao
envelope-separado-cloudflare
```

## A maioria dos vazamentos é distração

Pouca gente rouba dados. Muita gente **anexa a planilha errada**, cola um trecho com senha numa IA pública ou manda o arquivo para o e-mail pessoal "para terminar em casa". O DLP existe para esse momento.

## Por que não basta procurar 11 números

Um CPF tem 11 dígitos. Um telefone com DDD também. Se o detector avisar em todo telefone, em dois dias ninguém olha mais os avisos. A saída é fazer a **conta do dígito verificador**:

```js dlp.mjs
const cpf = (t) => {
  const d = t.replace(/\D/g, "");
  if (d.length !== 11 || /^(\d)\1+$/.test(d)) return false;
  const conta = (n) => { let s = 0; for (let i = 0; i < n; i++) s += d[i] * (n + 1 - i); return ((s * 10) % 11) % 10; };
  return conta(9) === Number(d[9]) && conta(10) === Number(d[10]);
};
const cartao = (t) => {                      // algoritmo de Luhn
  const d = t.replace(/\D/g, "").split("").reverse().map(Number);
  return d.length >= 13 && d.reduce((s, n, i) => s + (i % 2 ? (n * 2 > 9 ? n * 2 - 9 : n * 2) : n), 0) % 10 === 0;
};
const detectores = [
  { nome: "CPF", acha: /\d{3}\.?\d{3}\.?\d{3}-?\d{2}/g, confirma: cpf },
  { nome: "cartão", acha: /\d(?:[ -]?\d){12,18}/g, confirma: cartao },
  { nome: "chave AWS", acha: /AKIA[0-9A-Z]{16}/g, confirma: () => true },
];

export function ler(texto) {
  return detectores.flatMap(({ nome, acha, confirma }) => (texto.match(acha) ?? []).filter(confirma).map(() => nome));
}

const envios = {
  "telefone": "me liga no 11987654321",
  "nota fiscal": "nota 4111111111111112 emitida",
  "cadastro": "cliente 529.982.247-25",
  "pagamento": "cartão 4111 1111 1111 1111",
  "código colado": "id = 'AKIA" + "X".repeat(16) + "'",   // chave inventada
};
for (const [nome, texto] of Object.entries(envios)) console.log(nome.padEnd(14), ler(texto).join(", ") || "nada");
```

```text cinco textos saindo da empresa
telefone       nada
nota fiscal    nada
cadastro       CPF
pagamento      cartão
código colado  chave AWS
```

O telefone e a nota fiscal passaram, porque a conta não fechou. Os números usados aqui são de teste, conhecidos em todo o mundo por não pertencerem a ninguém.

A Cloudflare usa essa mesma conta, o **algoritmo de Luhn**, nos detectores de cartão.

## Perfis prontos

Um **perfil** junta vários detectores. Pela documentação de dezembro de 2026:

| Perfil | Acha | Disponível em |
| --- | --- | --- |
| Informação financeira | Cartões de várias bandeiras | **Todos** os planos |
| Documentos de identidade | Números de documentos de vários países | **Todos** os planos |
| Credenciais e segredos | Chaves da AWS, Azure, Google, SSH | DLP completo |
| Perguntas a IAs | Código, dados de clientes, dados pessoais | DLP completo |
| Os seus | Padrões, listas de palavras, documentos | DLP completo |

O DLP completo é um adicional do plano Enterprise. A lista de documentos do perfil pronto traz Estados Unidos, Canadá, França, Reino Unido e outros países, mas **não cita o CPF**. Para ele, seria preciso criar um detector próprio.

## Onde ele olha

```ramos
O dado está parado ou andando?
Escolha a ferramenta pelo lugar
Está saindo pelo navegador -> regra HTTP do Gateway com um perfil de DLP
Está guardado no Drive da empresa -> CASB com DLP
Está numa conversa com IA pelo seu produto -> AI Gateway com DLP
Está num e-mail de saída -> segurança de e-mail, com Microsoft 365
```

No Gateway, ele lê só o **corpo** do pedido, com a [inspeção de HTTPS](/conceitos/gateway-filtro-de-rede-e-http) ligada. O que está na regra "não abrir" passa sem leitura.

## Do registro ao bloqueio

**Um caminho sem trauma**

```fluxo
Ligue a detecção passiva e veja o que já circula
Crie a regra com um perfil pronto, sem bloquear
Leia os casos: quantos eram reais?
Ajuste a confiança e as exceções, como o sistema da contabilidade
Passe a bloquear só o caso mais grave
Explique na página de bloqueio o que fazer
```

> [!nao] A quantidade muda o sentido
>
> Um CPF num pedido é um cadastro. Quinhentos CPFs num pedido é uma planilha indo embora. Os perfis têm um contador mínimo: comece alto e vá baixando.

> [!atencao] DLP não segura quem quer levar
>
> Uma foto da tela, um arquivo com senha ou um texto escrito de trás para frente passam. Ele protege contra a **distração**, que é o caso comum. Contra a má intenção, o que funciona é a pessoa **não ter acesso** ao que não usa.
