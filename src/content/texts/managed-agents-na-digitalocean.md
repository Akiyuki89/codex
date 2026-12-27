> [!definicao]
>
> Um **agente** é um modelo de IA que executa passos: lê arquivos, roda comandos, chama serviços. **Managed Agents** é o conjunto da DigitalOcean para isso, em prévia pública. O **Harness Runtime** dá a sala isolada onde ele trabalha. O **Action Gateway** dá as ferramentas de fora, com as senhas guardadas longe dele.

> [!analogia] O ajudante na sala fechada
>
> Chegou um ajudante muito rápido, que às vezes entende errado. Você não dá a chave da casa. Ele trabalha em **uma sala só dele**, com a cópia do que precisa. Para usar a impressora ou o telefone, pede no **balcão**, onde alguém confere a lista. Antes de jogar algo fora, ele pergunta.

```animacao
ajudante-na-sala-fechada-digitalocean
```

## Pôr um agente para trabalhar

```bash
doctl harness-runtime launch --harness claude-code \
  --gh-repo ana/quiosque \
  --prompt "Leia o projeto e liste os testes que faltam."
```

`--harness` escolhe o programa do agente: `claude-code`, `codex`, `opencode` e outros. O comando cria a sala, clona o repositório e liga o seu terminal à conversa. Você precisa da chave do fornecedor do modelo e de saldo pré-pago, o mesmo da [inferência serverless](/conceitos/inferencia-serverless-na-digitalocean).

```bash
doctl harness-runtime list
doctl harness-runtime pause revisor
doctl harness-runtime resume revisor
doctl harness-runtime remove revisor
```

Sem atividade por 15 minutos, a sala pausa sozinha: arquivos e conversa ficam, o processamento para de cobrar.

## As regras da sala

```yaml agents.yaml
name: revisor
harness: claude-code
size: mars-2vcpu-4gb
egress:
  - github.com
  - registry.npmjs.org
permissions:
  default: ask
  rules:
    - tool: file.read
      action: allow
    - tool: bash
      action: ask
```

- **`egress`**: para onde a sala pode ligar. Sem essa lista, ela alcança a internet inteira.
- **`permissions`**: `allow` deixa, `ask` pergunta e `deny` proíbe.

```bash
doctl harness-runtime validate agents.yaml
doctl harness-runtime create agents.yaml
```

## Uma sala sem agente

Com `harness: none` no arquivo, sobra só a sala. Serve para rodar com segurança um código que a IA escreveu, chamado do seu próprio programa:

```bash
doctl harness-runtime upload revisor \
  --local-file ./calculo.py --workspace-path calculo.py
doctl harness-runtime exec revisor -- python3 calculo.py
```

É o mesmo tipo de isolamento das [MicroVMs](/conceitos/microvms-da-digitalocean).

## O balcão de ferramentas

O Action Gateway tem um catálogo de milhares de ferramentas: busca na web, GitHub, planilhas, a própria DigitalOcean. O agente fala com um endereço só, no padrão **MCP**, um jeito combinado de oferecer ferramentas a modelos.

```bash
doctl action-gateway search "abrir uma issue no github" --provider github
```

As credenciais ficam no [Secrets Manager](/conceitos/secrets-manager-da-digitalocean) e só são usadas na hora da chamada. O modelo nunca as vê, então não tem como repeti-las em uma resposta.

## Preço em 27/12/2026

| Item | Valor |
| --- | --- |
| Processador | US$ 0,044 por vCPU-hora, só o que foi usado |
| Memória | US$ 0,0095 por GB-hora |
| Disco da sessão | US$ 0,05 por GiB ao mês |
| Chamada de ferramenta | US$ 0,10 por mil |
| Modelo | O preço dele, à parte |

Os **Agent Droplets** são planos mensais de desconto (US$ 50 ou US$ 200). Apesar do nome, não são servidores. Para a maioria das tarefas, o gasto maior é com o modelo.

> [!atencao] Limites de hoje
>
> A sala não alcança recursos privados da sua VPC, e chave de modelo presa a uma VPC não funciona nela. Como é prévia, confira a página de limites antes de depender disso.

> [!nao] Agente com a chave da produção
>
> Não ponha token de acesso total nem senha do banco de produção na sala. Dê acesso a uma cópia de teste e a um repositório, e revise o resultado em um pull request, como faria com o código de qualquer pessoa.
