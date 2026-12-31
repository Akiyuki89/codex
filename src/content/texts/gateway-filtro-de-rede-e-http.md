> [!definicao]
>
> Além do [filtro de DNS](/conceitos/gateway-filtro-de-dns), o Gateway tem mais duas camadas. A **regra de rede** decide sobre a **conexão**: IP, porta e protocolo. A **regra HTTP** decide sobre a **página**: o endereço completo, o tipo de arquivo, o envio ou o download.

> [!analogia] A alfândega do aeroporto
>
> Primeiro perguntam **de que país você vem**. Depois olham **o tipo de bagagem**. Por fim, em alguns casos, pedem para **abrir a mala**. Cada etapa enxerga mais, demora mais e exige mais motivo.

```animacao
abrir-a-mala-cloudflare
```

## O que cada camada enxerga

Uma pessoa abre `https://arquivos.exemplo/envio/planilha.xlsx`:

| Camada | Vê | Não vê |
| --- | --- | --- |
| DNS | `arquivos.exemplo` | O resto |
| Rede | `203.0.113.40`, porta 443, TCP | O caminho e o arquivo |
| HTTP **sem** abrir o TLS | O nome do site | O caminho e o arquivo |
| HTTP **com** o TLS aberto | Tudo | Nada escondido |

## As três camadas em código

```js camadas.mjs
const regras = {
  dns:  [{ se: (v) => v.categoria === "phishing", acao: "block", nome: "golpes" }],
  rede: [{ se: (v) => v.porta === 22 && v.grupo !== "infra", acao: "block", nome: "SSH só para infra" }],
  http: [
    { se: (v) => v.site === "banco.exemplo", acao: "do-not-inspect", nome: "não abrir o banco" },
    { se: (v) => v.metodo === "POST" && v.site === "ia-publica.exemplo", acao: "block", nome: "sem envio para IA pública" },
    { se: (v) => v.arquivo?.endsWith(".exe"), acao: "block", nome: "sem programas" },
  ],
};

function decidir(v) {
  for (const camada of ["dns", "rede"])
    for (const r of regras[camada]) if (r.se(v)) return `bloqueado na camada ${camada}: ${r.nome}`;
  if (v.porta !== 443) return "passou";
  const semAbrir = regras.http.find((r) => r.acao === "do-not-inspect" && r.se(v));
  if (semAbrir) return `passou fechado: ${semAbrir.nome}`;           // vem antes das outras
  const r = regras.http.find((x) => x.acao === "block" && x.se(v));
  return r ? `bloqueado na camada http: ${r.nome}` : "passou, conferido";
}

const visitas = [
  { site: "golpe.exemplo", categoria: "phishing", porta: 443 },
  { site: "servidor.exemplo", porta: 22, grupo: "vendas" },
  { site: "banco.exemplo", porta: 443, arquivo: "extrato.exe" },
  { site: "ia-publica.exemplo", porta: 443, metodo: "POST" },
  { site: "ia-publica.exemplo", porta: 443, metodo: "GET" },
  { site: "baixar.exemplo", porta: 443, arquivo: "joguinho.exe" },
];
for (const v of visitas) console.log(v.site.padEnd(20), decidir(v));
```

```text seis visitas
golpe.exemplo        bloqueado na camada dns: golpes
servidor.exemplo     bloqueado na camada rede: SSH só para infra
banco.exemplo        passou fechado: não abrir o banco
ia-publica.exemplo   bloqueado na camada http: sem envio para IA pública
ia-publica.exemplo   passou, conferido
baixar.exemplo       bloqueado na camada http: sem programas
```

Olhe a terceira linha. O arquivo do banco **passou**, porque a regra "não abrir" vem antes de todas as outras do HTTP. Quem não abre a mala também não acha o que está nela.

## Como se abre o HTTPS

O [HTTPS](/conceitos/certificados-tls) existe para que ninguém no meio leia a conversa. Para inspecionar, a empresa se coloca no meio **com autorização do aparelho**:

**A inspeção de TLS**

```fluxo
O aparelho pede https://site.exemplo
O Gateway conversa com o site e confere o certificado dele
O Gateway apresenta ao aparelho um certificado feito na hora
O aparelho aceita, porque a empresa instalou a autoridade dela
O Gateway lê, aplica as regras e criptografa de novo
```

Sem a autoridade instalada, todo site mostra erro de certificado. Dá para ver a diferença com o `openssl`:

```text o mesmo certificado, com e sem a autoridade instalada
aparelho sem a autoridade:
error 20 at 0 depth lookup: unable to get local issuer certificate
aparelho da empresa:
site.pem: OK
```

## O que não abrir

Pela documentação de dezembro de 2026, alguns programas **quebram** com a inspeção, porque só aceitam o próprio certificado (*certificate pinning*). Muitos aplicativos de celular e a atualização do macOS são assim. Crie regras **Do Not Inspect** para eles.

Por respeito às pessoas, inclua também bancos, saúde e serviços do governo.

## Regras que se pagam

| Objetivo | Camada | Regra |
| --- | --- | --- |
| Só o time de infra usa SSH | Rede | Porta 22 e grupo diferente de infra: Block |
| Não baixar programas | HTTP | Tipo de arquivo executável: Block |
| Usar a IA pública, sem mandar arquivo | HTTP | Aplicação e controle *Upload*: Block |
| Não enviar documentos sensíveis | HTTP | [Perfil de DLP](/conceitos/dlp-da-cloudflare): Block |

```ramos
Preciso abrir o HTTPS?
Pense no que você quer impedir
Entrar em sites perigosos -> não, o DNS resolve
Usar uma porta ou um servidor -> não, a regra de rede resolve
Bloquear só o envio de arquivos -> sim
Procurar dados sensíveis no que sai -> sim
```

> [!nao] A conexão bate no destino mesmo assim
>
> Para regras de rede e HTTP, o Gateway primeiro abre a conexão com o servidor de destino e só então decide. O dono do outro lado pode ver a tentativa, embora nenhum dado passe.

> [!atencao] Poder ler é responsabilidade
>
> Quem abre o HTTPS dos funcionários passa a ter acesso a mensagens e senhas digitadas. Restrinja quem administra o painel, avise a equipe por escrito e deixe os assuntos pessoais fora da inspeção.
