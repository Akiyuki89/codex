> [!definicao]
>
> O **Security Center** é a área da conta que **examina a sua configuração** e lista o que está frouxo: registro apontando para um serviço que não existe mais, site sem HTTPS obrigatório, proteção desligada. Está em todos os planos.

> [!analogia] A vistoria do carro
>
> Uma vez por ano, o mecânico passa a lista inteira: freio, pneu, luz de ré. Você não sentiu nada de errado, e mesmo assim ele acha **a lâmpada queimada**. A vistoria não conserta: entrega um papel com a **ordem do que é urgente**.

```animacao
vistoria-do-carro-cloudflare
```

## As áreas

| Área | Para que serve |
| --- | --- |
| **Security Insights** | A lista de problemas encontrados |
| **Infrastructure** | O inventário de domínios, IPs e nomes da conta |
| **Investigate** | Consultar um IP, domínio ou endereço suspeito |
| **Security Reports** (beta) | Resumo do que foi bloqueado |
| **Brand Protection** (beta) | Domínios parecidos com o seu, registrados por outros |

## De quanto em quanto tempo

Pela documentação de dezembro de 2026:

| Plano | Varredura automática |
| --- | --- |
| Free | A cada 7 dias |
| Pro e Business | A cada 3 dias |
| Enterprise | Todo dia |

Dá para pedir uma varredura na hora, em qualquer plano. No Free, a automática pode ser **pausada** se a conta ficar parada.

## O que ele procura

| Aviso | Por que importa | Prioridade |
| --- | --- | --- |
| *Dangling CNAME record* | Um nome seu aponta para um serviço que você cancelou. Outra pessoa pode ocupá-lo | Hoje |
| *DDoS protection is not enforced* | Alguém baixou a sensibilidade e esqueceu | Hoje |
| *Exposed RDP Servers* | Área de trabalho remota aberta ao mundo | Hoje |
| *Managed Rules not deployed* | O WAF está sem o conjunto principal | Esta semana |
| *Domains without "Always Use HTTPS"* | A visita pode andar sem criptografia | Esta semana |
| *DMARC policy does not block spoofed email* | Podem mandar e-mail em seu nome | Este mês |
| *AI Labyrinth not enabled* | É uma escolha sua, e não uma falha | Se quiser |

A coluna de prioridade é uma sugestão deste artigo para um site pequeno; o painel usa uma escala própria de gravidade.

## O CNAME pendurado

Este é o achado que mais merece pressa. A conferência é: *para cada CNAME, o destino ainda existe?* Com um DNS de mentira:

```js pendurados.mjs
const zona = {
  "www.exemplo.com.br": "loja.hospedagem.example",
  "blog.exemplo.com.br": "blog-antigo.plataforma.example",
  "ajuda.exemplo.com.br": "central.suporte.example",
};
const existem = new Set(["loja.hospedagem.example", "central.suporte.example"]);

for (const [nome, destino] of Object.entries(zona)) {
  console.log(existem.has(destino) ? "ok       " : "PENDURADO", nome, "->", destino);
}
```

O resultado:

```text saída
ok        www.exemplo.com.br -> loja.hospedagem.example
PENDURADO blog.exemplo.com.br -> blog-antigo.plataforma.example
ok        ajuda.exemplo.com.br -> central.suporte.example
```

O conserto é **apagar o registro** quando o serviço é cancelado, na ordem certa: primeiro o DNS, depois o serviço.

## Um arquivo para quem quer avisar

Às vezes, um pesquisador honesto acha uma falha e não sabe com quem falar. O **security.txt** resolve. A Cloudflare publica o arquivo por você, em **Security > Settings**, e ele aparece em `/.well-known/security.txt`:

```text /.well-known/security.txt
Contact: mailto:seguranca@exemplo.com.br
Expires: 2027-12-31T00:00:00Z
Preferred-Languages: pt, en
```

Só *Contact* e *Expires* são obrigatórios. Ponha um lembrete para renovar a data.

## Usando a lista sem se afogar

**Uma rotina de vinte minutos por mês**

```fluxo
Abra Security Insights e ordene pela gravidade
Resolva os de hoje, um por um
Arquive com um motivo o que não se aplica
Peça uma varredura nova e confira se sumiu
```

> [!nao] Ele olha de fora
>
> A varredura compara configuração e faz poucas visitas ao site. Não lê o seu código, não testa o login e não sabe se o plugin do WordPress está velho.

> [!atencao] Lista vazia não é atestado
>
> "Nenhum problema" quer dizer que **aquelas perguntas** foram bem respondidas. Continue com atualizações, cópias de segurança e uma pessoa olhando o que o painel não vê.
