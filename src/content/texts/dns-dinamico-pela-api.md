> [!definicao]
>
> **DNS dinâmico** (DDNS) é manter um registro sempre apontando para um endereço que muda. Um programa olha o endereço atual de tempos em tempos e, se mudou, corrige o registro pela **API** da Cloudflare.

> [!analogia] O feirante sem ponto fixo
>
> Cada semana a barraca fica em uma rua. Ele tem um ajudante que liga para o **jornal do bairro** toda vez: "hoje estamos na rua 7". O freguês olha o jornal e sempre acha.

```animacao
feirante-e-o-jornal-cloudflare
```

## O programa

Ele faz três coisas: descobre o endereço atual, lê o que está no DNS e troca só se for diferente.

```js ddns.js
const API = process.env.API ?? "https://api.cloudflare.com/client/v4";
const QUEM_SOU = process.env.QUEM_SOU ?? "https://1.1.1.1/cdn-cgi/trace";
const { ZONE_ID, CLOUDFLARE_API_TOKEN, NOME } = process.env;

async function api(caminho, opcoes = {}) {
  const r = await fetch(`${API}/zones/${ZONE_ID}/dns_records${caminho}`, {
    ...opcoes,
    headers: { Authorization: `Bearer ${CLOUDFLARE_API_TOKEN}`, "Content-Type": "application/json" },
  });
  const corpo = await r.json();
  if (!corpo.success) throw new Error(JSON.stringify(corpo.errors));
  return corpo.result;
}

const trace = await (await fetch(QUEM_SOU)).text();
const atual = trace.match(/^ip=(.+)$/m)[1];

const [registro] = await api(`?type=A&name=${NOME}`);
if (!registro) throw new Error(`crie antes o registro A de ${NOME}`);

if (registro.content === atual) {
  console.log(`${NOME} já aponta para ${atual}`);
} else {
  await api(`/${registro.id}`, { method: "PATCH", body: JSON.stringify({ content: atual }) });
  console.log(`${NOME}: ${registro.content} → ${atual}`);
}
```

A primeira consulta usa a página `/cdn-cgi/trace`, que devolve o endereço de quem pergunta. Ir pelo número `1.1.1.1`, no lugar de um nome, garante uma resposta em IPv4, que é o que o registro `A` aceita.

Testei com um **servidor falso** no lugar da Cloudflare, que devolve respostas no mesmo formato, com endereços de exemplo. Rodando duas vezes:

```bash
node ddns.js
node ddns.js
```

```text saída
casa.exemplo.com.br: 198.51.100.4 → 203.0.113.88
casa.exemplo.com.br já aponta para 203.0.113.88
```

Na primeira vez, trocou. Na segunda, viu que estava igual e não fez nada.

## O token, com o mínimo

O token é a senha que o programa usa. Se vazar, o estrago deve ser pequeno:

**Criar o token**

```fluxo
Clique no seu usuário e abra API Tokens
Selecione Create token
Escolha um modelo de edição de DNS
Limite a uma zona só
Defina uma data de validade
Copie agora: ele só aparece uma vez
```

Guarde em um arquivo que só o seu usuário lê, fora do Git.

## Rodar sozinho

No Linux, o `cron` chama a cada cinco minutos:

```text crontab -e
*/5 * * * * . /home/ana/ddns.env && node /home/ana/ddns.js >> /home/ana/ddns.log 2>&1
```

Não quer cuidar de programa? O **ddclient**, que já existe em quase toda distribuição Linux, fala com a Cloudflare. Muitos roteadores também trazem uma opção de DDNS.

## Espere: talvez você não precise disto

```ramos
O que quero publicar de casa?
Um site ou painel -> Use o Tunnel. Sem abrir porta, sem IP
SSH para mim mesmo -> Tunnel com Access
Jogo ou VPN, com porta própria -> DNS dinâmico, na nuvem cinza
Minha operadora não dá IP público -> Tunnel. O DDNS não resolve
```

O [Tunnel](/conceitos/cloudflare-tunnel) faz a conexão **sair** da sua casa, e aí não importa o endereço. O DDNS exige abrir uma porta no roteador, o que deixa a sua rede exposta.

> [!nao] Usar a chave global da conta no programa
>
> Ela abre **todos** os seus domínios, cobrança e membros. Crie um token só para DNS, só de uma zona.

> [!atencao] Operadoras com endereço dividido
>
> Muitas casas compartilham um endereço com dezenas de vizinhos (CGNAT). O endereço que aparece na internet não é seu, e nenhuma porta aberta no roteador funciona. Se o endereço no painel do roteador é diferente do que os sites veem, é esse o caso.
