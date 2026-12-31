> [!definicao]
>
> O R2 fala a **mesma língua do S3**. Por isso, mudar tem duas partes: **copiar os arquivos** e **trocar três linhas** no programa. Para a cópia, a Cloudflare tem duas ferramentas: o **Super Slurper**, que leva tudo, e o **Sippy**, que leva aos poucos.

> [!analogia] Trocar de guarda-móveis
>
> Há dois jeitos. Contratar um caminhão e levar tudo no sábado. Ou não levar nada: **cada vez que precisar de uma cadeira**, você a busca no antigo e já devolve no novo. Em alguns meses, o que importa mudou sozinho, e o que ninguém pediu ficou para um caminhão pequeno.

```animacao
troca-de-guarda-moveis-cloudflare
```

## Os dois jeitos

| | Super Slurper | Sippy |
| --- | --- | --- |
| Como funciona | Copia o balde inteiro | Copia quando alguém pede o arquivo |
| Taxa de saída da origem | Paga por tudo, de uma vez | Só pelo que já seria pedido |
| Fim da mudança | Tem data | Sem data: o resto fica |
| Origem | S3, Google Cloud Storage e compatíveis | S3 e Google Cloud Storage |
| Arquivos acima de 1 TB | São pulados | |

O Super Slurper **não apaga** nada na origem.

```ramos
Qual escolher?
Olhe o tamanho e o uso
Poucos GB -> Super Slurper, ou rclone do seu computador
Muito arquivo que ninguém abre -> Sippy primeiro, para ver o que é usado
Não pode parar e muda toda hora -> Sippy ligado, e Super Slurper para o restante
```

Ideia do Sippy, numa **imitação** com dois mapas:

```js sippy.mjs
const s3 = new Map([["logo.png", "A"], ["manual.pdf", "B"], ["foto-2014.jpg", "C"]]);
const r2 = new Map();
let saidaCobrada = 0;
function pedir(nome) {
  if (r2.has(nome)) return "do R2";
  if (!s3.has(nome)) return "não existe";
  saidaCobrada++; r2.set(nome, s3.get(nome));
  return "do S3, e copiado";
}
for (const n of ["logo.png", "logo.png", "manual.pdf", "logo.png"]) console.log(n.padEnd(11), pedir(n));
console.log("saídas pagas ao S3:", saidaCobrada, "| ainda só no S3:", [...s3.keys()].filter((n) => !r2.has(n)).join(", "));
```

```text quatro pedidos
logo.png    do S3, e copiado
logo.png    do R2
manual.pdf  do S3, e copiado
logo.png    do R2
saídas pagas ao S3: 2 | ainda só no S3: foto-2014.jpg
```

## As três linhas do código

```js trecho com o SDK da AWS
const cliente = new S3Client({
  region: "auto",                                                  // era "sa-east-1"
  endpoint: "https://NUMERO-DA-CONTA.r2.cloudflarestorage.com",    // novo
  credentials: { accessKeyId: process.env.R2_ID, secretAccessKey: process.env.R2_SEGREDO },
});
```

O resto continua: `PutObjectCommand`, `GetObjectCommand`, listagem e URL assinada. As chaves são criadas no painel do R2, em **Manage API tokens**. Peça só leitura e escrita **naquele balde**.

## O que não é igual

| No S3 | No R2 |
| --- | --- |
| Permissão por arquivo (ACL) | Não há: o balde é aberto ou fechado |
| Política em JSON no balde | Tokens, domínio próprio e regras da Cloudflare |
| Glacier e outras classes frias | Uma só: [acesso raro](/conceitos/ciclo-de-vida-no-r2) |
| Site estático no balde | [Arquivos estáticos do Workers](/conceitos/site-estatico-em-workers) |
| Aviso que chama uma Lambda | [Evento numa fila](/conceitos/eventos-do-r2) |

Pesquise no seu código por funções que o R2 não atende antes de começar. A documentação tem uma lista, operação por operação.

## O roteiro

**Uma mudança sem susto**

```fluxo
Crie o balde e uma chave da origem que só lê
Ligue o Sippy, ou rode o Super Slurper
Faça o programa gravar os arquivos novos já no R2
Compare a quantidade e o tamanho dos dois lados
Troque a leitura para o R2
Espere algumas semanas e apague a origem
```

O terceiro passo é o mais esquecido. Se o programa continua gravando no S3, a cópia **nunca termina**.

## Conferir de verdade

Quantidade igual não prova conteúdo igual. O `rclone` compara os dois lados, com os nomes que você deu a cada conexão:

```bash
rclone check s3-antigo:loja r2-novo:loja --size-only
rclone check s3-antigo:loja r2-novo:loja --download --include "contratos/**"
```

A primeira linha é rápida. A segunda baixa e compara byte a byte: use no que é mais precioso, e lembre que ela **paga saída** na origem.

> [!nao] Os custos da despedida
>
> Copiar tudo gera taxa de saída no provedor antigo e operações de gravação no R2. Em dezembro de 2026, um milhão de arquivos novos no R2 cabe na cota do mês, e cada milhão a mais custa US$ 4,50. Veja também se o seu provedor devolve a taxa a quem está saindo.

> [!atencao] Mude o endereço antes dos arquivos
>
> Se o seu site aponta para `loja.s3.amazonaws.com`, a troca espalha mudanças por todo lado. Primeiro ponha **um domínio seu** na frente do S3. No dia da mudança, você troca só para onde esse domínio aponta.
