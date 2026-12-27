> [!definicao]
>
> Um **modelo de IA** é um programa treinado com muito texto (ou imagem, ou som) que responde a pedidos. Fazer uma pergunta a ele se chama **inferência**. A DigitalOcean oferece a inferência pronta, placas de vídeo para quem quer rodar o próprio modelo, um serviço para consultar documentos e salas isoladas para agentes.

> [!analogia] Precisar de um bolo
>
> Você pode **comprar a fatia** (serverless), **contratar um confeiteiro só seu** por hora (dedicada) ou **alugar a cozinha** e fazer tudo (GPU Droplet). Para a festa sair com a cara da família, entrega também o caderno de receitas da avó (Knowledge Base).

```animacao
tomada-de-ia-na-digitalocean
```

## As peças

| Serviço | O que entrega | Cobrança |
| --- | --- | --- |
| [Inferência serverless](/conceitos/inferencia-serverless-na-digitalocean) | Um endereço com mais de 70 modelos | Por texto processado |
| [Inferência dedicada](/conceitos/inferencia-dedicada-na-digitalocean) | Um modelo em placas só suas | Por hora de GPU |
| [GPU Droplets](/conceitos/gpu-droplets) | Um servidor com placa de vídeo | Por segundo, mesmo desligado |
| Bare Metal GPUs | Uma máquina física com 8 placas | Contrato |
| [Knowledge Bases](/conceitos/knowledge-bases-na-digitalocean) | Busca nos seus documentos | Por texto, mais o banco |
| [Managed Agents](/conceitos/managed-agents-na-digitalocean) | Sala isolada e ferramentas para agentes | Pelo uso de CPU e memória |

## Palavras que você vai ouvir

- **Token**: um pedaço de palavra. É a unidade de cobrança. Em inglês, 100 tokens dão cerca de 75 palavras; em português costuma dar um pouco menos.
- **Contexto**: quanto texto o modelo consegue ler de uma vez.
- **Prompt**: o pedido que você escreve.
- **GPU**: a placa de vídeo, que faz as contas da IA muito mais rápido que o processador comum.
- **Agente**: um modelo que, além de responder, usa ferramentas para cumprir uma tarefa.

## Por onde começar

```ramos
Preciso de IA no meu produto
  Um modelo pronto serve
    Pouco uso ou uso irregular: inferência serverless
    Uso cheio o dia todo: compare com a dedicada
  Precisa conhecer os meus documentos: serverless com Knowledge Base
  Vou treinar ou ajustar um modelo: GPU Droplet
  O agente vai rodar código: Managed Agents
```

Quase todo projeto começa na primeira linha. Dá para trocar depois, porque os endereços seguem o mesmo formato de pedido.

## Nomes que mudaram

A documentação e os tutoriais misturam gerações. **GenAI Platform** virou **Gradient AI Platform**, e hoje as páginas falam em **Inference**, **Knowledge Bases** e **Managed Agents**. No Terraform o prefixo ainda é `digitalocean_agent_platform_`, e na API é `/v2/gen-ai`. As máquinas da **Paperspace**, empresa comprada em 2023, também entraram nessa família.

## Para onde vai o seu texto

Os modelos hospedados pela DigitalOcean rodam nos Estados Unidos ou no Canadá, sem escolha de região no modo serverless. Nos modelos de terceiros, como os da OpenAI e da Anthropic, o pedido segue para o fornecedor, com as regras de guarda dele. Por padrão, a DigitalOcean não guarda o conteúdo dos pedidos (27/12/2026).

> [!atencao] Dado pessoal
>
> Antes de mandar nome, CPF ou prontuário para qualquer modelo, veja se a lei e o contrato com o seu cliente permitem que esse dado saia do país. Na dúvida, tire o que identifica a pessoa.

> [!sim] Comece medindo
>
> Escolha vinte perguntas reais, com a resposta certa ao lado. Use a mesma lista para comparar modelos. Sem isso, a escolha vira gosto.
