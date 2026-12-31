> [!definicao]
>
> **MCP** é um padrão que permite a uma IA **usar ferramentas**: ler a agenda, abrir um chamado, consultar o banco. Na empresa, surge a pergunta: **quem pode usar o quê?** O portal de MCP da Cloudflare junta essas ferramentas num endereço só, com login, escolha por grupo e registro.

> [!analogia] O balcão de ferramentas da oficina
>
> Antes, cada mecânico guardava as suas e emprestava como queria. Agora há **um balcão**. O aprendiz pega chave de fenda; o soldador pega o maçarico. O atendente anota quem levou, e o maçarico não vai para a mão de quem não fez o curso.

```animacao
balcao-da-oficina-cloudflare
```

## Dois riscos diferentes

| Risco | Exemplo |
| --- | --- |
| **O que a pessoa manda** para a IA | Colar o contrato de um cliente num chat público |
| **O que a IA faz** em nome da pessoa | Apagar registros porque um texto malicioso mandou |

O primeiro tem nome: **shadow AI**, o uso de IA que a empresa não conhece. O segundo piora com o MCP, porque a IA passa a ter **mãos**. O conceito está em [chamada de ferramentas e MCP](/conceitos/chamada-de-ferramentas-e-mcp).

## Um portal em miniatura

O programa abaixo é uma imitação. Ele junta dois servidores de ferramentas, mostra a cada grupo só o que foi liberado e anota tudo:

```js portal.mjs
const servidores = {
  chamados: { listar: () => "3 chamados abertos", apagar: (a) => `chamado ${a.id} apagado` },
  financeiro: { saldo: () => "R$ 1.200,00" },
};
const portal = {
  suporte: ["chamados.listar"],
  gerencia: ["chamados.listar", "chamados.apagar", "financeiro.saldo"],
};
const registro = [];

function atender(pessoa, pedido) {
  const liberadas = portal[pessoa.grupo] ?? [];
  if (pedido.method === "tools/list") return { tools: liberadas };
  const { name, arguments: args } = pedido.params;
  const pode = liberadas.includes(name);
  registro.push(`${pessoa.nome} ${name} ${pode ? "ok" : "NEGADO"}`);
  if (!pode) return { error: "ferramenta não disponível" };
  const [srv, acao] = name.split(".");
  return { result: servidores[srv][acao](args) };
}

const leo = { nome: "leo", grupo: "suporte" }, carla = { nome: "carla", grupo: "gerencia" };
const chamar = (name, args = {}) => ({ method: "tools/call", params: { name, arguments: args } });
console.log("leo vê:  ", atender(leo, { method: "tools/list" }).tools);
console.log("carla vê:", atender(carla, { method: "tools/list" }).tools);
console.log("leo lista:", atender(leo, chamar("chamados.listar")).result);
console.log("leo apaga:", atender(leo, chamar("chamados.apagar", { id: 7 })).error);
console.log("carla apaga:", atender(carla, chamar("chamados.apagar", { id: 7 })).result);
console.log("registro:", registro);
```

```text a mesma IA, duas pessoas
leo vê:   [ 'chamados.listar' ]
carla vê: [ 'chamados.listar', 'chamados.apagar', 'financeiro.saldo' ]
leo lista: 3 chamados abertos
leo apaga: ferramenta não disponível
carla apaga: chamado 7 apagado
registro: [
  'leo chamados.listar ok',
  'leo chamados.apagar NEGADO',
  'carla chamados.apagar ok'
]
```

O portal **confere na chamada**, e não só na lista. Esconder a ferramenta não é proteção: a IA, ou quem escreve por ela, pode pedir um nome que não apareceu.

Há outro ganho. Quanto **menos ferramentas** a IA vê, menos texto ela lê a cada pergunta e menos ela erra na escolha.

## Montar o portal de verdade

Pela documentação de dezembro de 2026:

**Do servidor de MCP ao assistente da pessoa**

```fluxo
Em Zero Trust > Access controls > MCP Portals, cadastre cada servidor
Ligue a cada um uma política do Access
Crie o portal, com um endereço do seu domínio
Escolha quais ferramentas e modelos de pergunta aparecem
Dê o endereço, terminado em /mcp, para a equipe pôr no assistente
```

Na primeira conexão, o assistente recebe um 401 com as instruções de login e abre a tela do Access. Cada chamada de ferramenta fica no registro. Dá para mandar também o tráfego do portal pelo Gateway e aplicar o [DLP](/conceitos/dlp-da-cloudflare).

## Descobrir o que já se usa

Antes de proibir, olhe. Os registros HTTP do Gateway mostram o uso de MCP por três sinais: nomes com `mcp`, caminhos como `/mcp` e `/sse`, e o formato das mensagens. Para os chats de IA, há a lista de aplicações por categoria.

```ramos
O que fazer com cada ferramenta de IA
Descubra quem usa e para quê
A empresa contratou e aprovou -> libere, com login central
É útil e não foi avaliada -> libere a leitura e bloqueie o envio de arquivos
Ninguém conhece -> isole ou bloqueie até avaliar
É pública e a pessoa manda dados de clientes -> bloqueie e ofereça uma opção aprovada
```

Para o segundo caso, o Gateway tem controles por ação. A documentação traz o exemplo de permitir o ChatGPT e bloquear só o **envio de arquivos**.

## Do lado de quem constrói

| Tenho | Caminho |
| --- | --- |
| Um servidor de MCP meu | [Access](/conceitos/cloudflare-access) na frente, e o servidor [confere o JWT](/conceitos/conferir-o-jwt-do-access) |
| Um servidor de terceiros que já tem login | Cadastre no portal e use o login dele |
| Um produto meu que chama modelos | [AI Gateway](/conceitos/ai-gateway-da-cloudflare), com limites e registro |

> [!nao] Uma opção boa vence uma proibição
>
> Quando a empresa só bloqueia, as pessoas usam o celular, e aí não há registro nenhum. Ofereça uma IA aprovada que resolva o trabalho. O bloqueio das outras passa a fazer sentido.

> [!atencao] Confirme antes do que não tem volta
>
> Uma IA pode ser enganada por um texto dentro de um e-mail ou de um site: é a [prompt injection](/conceitos/prompt-injection-e-ataques-a-sistemas-com-ia). Ferramentas que apagam, pagam ou enviam devem pedir **confirmação de uma pessoa**, com o login de quem pediu, e nunca com uma conta que pode tudo.
