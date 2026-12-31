> [!definicao]
>
> Toda empresa tem um painel que só a equipe deve ver: relatórios, pedidos, estoque. Esta receita o publica em `painel.exemplo.com.br` com duas peças. O **Tunnel** leva o tráfego sem abrir porta. O **Access** pede login antes de qualquer tela.

> [!analogia] O camarim do teatro
>
> O público não sabe onde fica o camarim, e **não há porta dele para a rua**. Quem precisa entrar passa pelo corredor de serviço, onde alguém confere o nome na lista. Depois, cada artista abre **só o próprio armário**. São três cuidados diferentes, e um não substitui o outro.

```animacao
camarim-do-teatro-cloudflare
```

## A ordem protege você

**Tranca antes da porta**

```fluxo
Criar a aplicação e a política no Access
Subir o painel, sem porta publicada
Criar o túnel e ligar o cloudflared
Só então apontar painel.exemplo.com.br
Testar de fora, sem login
```

Se o endereço nasce antes da política, há minutos em que o painel fica aberto ao mundo. Robôs passam o dia testando nomes comuns, como `painel`, `admin` e `intranet`.

## 1. A tranca

Em **Zero Trust, Access, Applications**, crie uma aplicação do tipo *Self-hosted* para `painel.exemplo.com.br`. Uma política clara:

| Campo | Valor |
| --- | --- |
| Ação | Allow |
| Incluir | e-mails que terminam em `@exemplo.com.br` |
| Exigir | grupo "financeiro" do provedor de login |
| Duração da sessão | 8 horas |

O Access **nega por padrão**: quem não cai numa regra não entra. Para começar sem provedor, use o código enviado por e-mail. Em dezembro de 2026, o plano gratuito atendia até 50 usuários.

## 2. O painel e o túnel

```yaml compose.yaml
services:
  painel:
    image: metabase/metabase:v0.66.4
    environment:
      MB_DB_TYPE: postgres
      MB_DB_HOST: banco
      MB_DB_DBNAME: metabase
      MB_DB_USER: metabase
      MB_DB_PASS: ${SENHA_DO_BANCO}
    networks: [dentro]
    restart: unless-stopped

  banco:
    image: postgres:18-alpine
    environment:
      POSTGRES_USER: metabase
      POSTGRES_DB: metabase
      POSTGRES_PASSWORD: ${SENHA_DO_BANCO}
    volumes: [dados:/var/lib/postgresql]
    networks: [dentro]
    restart: unless-stopped

  tunel:
    image: cloudflare/cloudflared:2026.12.2
    command: tunnel --no-autoupdate run
    environment:
      TUNNEL_TOKEN: ${TUNNEL_TOKEN}
    networks: [dentro]
    restart: unless-stopped

networks:
  dentro:
volumes:
  dados:
```

Não há `ports:` em lugar nenhum. O arquivo é um modelo: confira a versão mais nova de cada imagem antes de usar.

No painel do túnel, a rota fica: `painel.exemplo.com.br` para `http://painel:3000`. Ligue também a opção **Protect with Access** na rota. Com ela, o próprio `cloudflared` confere o crachá e recusa pedido sem login.

## 3. Quem pode o quê

O Access responde **quem é**. O que a pessoa vê lá dentro é decisão do seu programa. Um painel feito em casa lê o e-mail **do crachá já conferido** (veja [como conferir](/conceitos/conferir-o-jwt-do-access)) e consulta uma tabela:

```js papeis.mjs
const PAPEL = { "ana@exemplo.com.br": "financeiro", "beto@exemplo.com.br": "estoque" };
const PODE = {
  financeiro: ["GET /vendas", "GET /estoque", "POST /estorno"],
  estoque: ["GET /estoque"],
};

export function decide(emailConferido, acao) {
  if (!emailConferido) return "401 sem crachá";
  const papel = PAPEL[emailConferido];
  if (!papel) return "403 sem papel definido";
  return PODE[papel].includes(acao) ? "200 pode" : "403 não é da sua área";
}

if (process.argv[2] === "testa") {
  for (const [quem, acao] of [
    ["ana@exemplo.com.br", "POST /estorno"],
    ["beto@exemplo.com.br", "GET /estoque"],
    ["beto@exemplo.com.br", "POST /estorno"],
    ["nova@exemplo.com.br", "GET /vendas"],
    [null, "GET /vendas"],
  ]) console.log(String(quem).padEnd(21), acao.padEnd(14), decide(quem, acao));
}
```

```text cinco pedidos
ana@exemplo.com.br    POST /estorno  200 pode
beto@exemplo.com.br   GET /estoque   200 pode
beto@exemplo.com.br   POST /estorno  403 não é da sua área
nova@exemplo.com.br   GET /vendas    403 sem papel definido
null                  GET /vendas    401 sem crachá
```

A pessoa nova passou pelo Access, porque tem o e-mail da empresa, e mesmo assim não viu nada. Esse é o padrão seguro.

## 4. O teste que conta

- Janela anônima, sem login: aparece a tela do Access, e não a do painel.
- E-mail pessoal: negado.
- Endereço direto, como `painel.exemplo.com.br/api/health`: também pede login.
- O IP do servidor, de outra rede: nada responde.

## Robôs e visitas

- Um script que lê o painel usa um [service token](/conceitos/service-tokens-do-access), e não a senha de alguém.
- O contador de fora entra com uma política só dele, com data para acabar.
- Alguém saiu da empresa? Desligue no provedor de login e **revogue a sessão** no Access. Sem revogar, a sessão aberta vale até vencer.

> [!nao] O túnel é uma peça que pode cair
>
> Se o `cloudflared` parar, o painel some para todos. Rode [duas cópias](/conceitos/varias-copias-do-tunnel) em máquinas diferentes, e anote como entrar no servidor por outro caminho.

> [!atencao] Sem porta, com lista, com papel
>
> O túnel esconde, o Access confere, o programa limita. Nessa ordem, o painel nunca fica aberto.
