> [!definicao]
>
> **Robôs de IA** são programas que leem sites para alimentar serviços de inteligência artificial. A Cloudflare os separa por **comportamento** e deixa você escolher o que fazer com cada um, em **todos os planos**.

> [!analogia] Três pedidos na biblioteca
>
> Um visitante quer **anotar onde está cada livro**, para indicar a outros leitores. Outro veio buscar **uma informação para alguém** que está esperando ao telefone. O terceiro quer **copiar tudo** e escrever os próprios livros. O bibliotecário pode dizer sim ao primeiro e não ao último.

```animacao
tres-na-biblioteca-cloudflare
```

## Os três comportamentos

| Comportamento | O que faz | O que você ganha |
| --- | --- | --- |
| **Search** (busca) | Indexa para responder perguntas depois | Pode citar e mandar visitas |
| **Agent** (agente) | Age agora, a pedido de uma pessoa | Atende alguém que quer o seu conteúdo |
| **Training** (treino) | Copia para treinar um modelo | Em geral, nada direto |

Alguns robôs fazem busca **e** treino. Para a Cloudflare, eles entram na política de **treino**.

## Escolhendo a política

Em **Security > Settings**, filtre por **Bot traffic** e abra **AI Crawler and Agent access policies**. Para cada comportamento, uma ação:

| Ação | Efeito |
| --- | --- |
| **Allow** | Deixa passar |
| **Block on pages with ads** | Barra só nas páginas com anúncio |
| **Block** | Barra no domínio inteiro |
| **Disallow** | Só para treino: pede no `robots.txt` que não leia |

Em dezembro de 2026, domínios novos começam com **Allow** nos três. Quem quer outra coisa precisa mudar.

```ramos
Qual combinação faz sentido?
Pense no que paga as suas contas
Blog ou documentação que quer ser achada -> permita busca e agente; decida o treino
Jornal que vive de anúncio -> bloqueie nas páginas com anúncio
Curso pago ou área de clientes -> o conteúdo fica atrás de login, e não de regra de robô
Loja -> permita agente, que pode estar comprando para alguém
```

## Pedir e obrigar

O `robots.txt` é um **aviso na parede**. Este programa lê um, como um robô educado faria:

```text robots.txt
User-agent: *
Allow: /

User-agent: RoboDeTreino
Disallow: /

User-agent: RoboDeBusca
Disallow: /rascunhos/
```

```js educado.mjs
import { readFileSync } from "node:fs";
const grupos = {};
let atual;
for (const linha of readFileSync("robots.txt", "utf8").split("\n")) {
  const [chave, valor] = linha.split(": ").map((s) => s.trim());
  if (chave === "User-agent") atual = grupos[valor] = [];
  else if (valor) atual.push([chave, valor]);
}
function pode(robo, caminho) {
  const regras = (grupos[robo] ?? grupos["*"]).filter(([, r]) => caminho.startsWith(r));
  regras.sort((a, b) => b[1].length - a[1].length);
  return regras[0]?.[0] !== "Disallow";
}
for (const [robo, caminho] of [["RoboDeTreino", "/blog"], ["RoboDeBusca", "/blog"], ["RoboDeBusca", "/rascunhos/1"], ["Outro", "/blog"]]) {
  console.log(robo.padEnd(13), caminho.padEnd(13), pode(robo, caminho) ? "pode ler" : "não deve ler");
}
```

O resultado:

```text saída
RoboDeTreino  /blog         não deve ler
RoboDeBusca   /blog         pode ler
RoboDeBusca   /rascunhos/1  não deve ler
Outro         /blog         pode ler
```

Quem decide obedecer é **o robô**. O bloqueio na borda não pergunta: ele recusa.

## AI Crawl Control e o labirinto

- **AI Crawl Control** é o painel que mostra quais robôs de IA passaram, quanto leram e quais **desobedeceram** o `robots.txt`. Dali dá para liberar ou barrar cada um.
- **AI Labyrinth** põe na página links invisíveis que só um robô mal-educado segue. Ele entra num labirinto de páginas inúteis e gasta tempo. Quem lê a tela não vê nada, e buscadores que respeitam regras ignoram.
- **Pay per crawl** cobra do robô por página, com a resposta `402 Payment Required`. Em dezembro de 2026, está em **beta fechado**.

> [!nao] Isso não é proteção de dado
>
> Conteúdo secreto não se protege com regra de robô. O que está público foi, e será, copiado por alguém. Se não pode ser lido, ponha atrás de login.

> [!atencao] Bloqueio não volta no tempo
>
> A regra vale a partir de agora. O que já foi copiado continua copiado. E o que outra pessoa republicou do seu texto não passa pelo seu domínio.
