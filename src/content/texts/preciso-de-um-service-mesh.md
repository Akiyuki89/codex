> [!definicao]
>
> Vale instalar um service mesh quando o trabalho que ele **tira** das equipes é maior que o trabalho que ele **traz**. A resposta muda com o número de serviços, de equipes e de exigências.

> [!analogia] Comprar uma empilhadeira
>
> Em um depósito com mil caixas por dia, ela se paga no primeiro mês. Em uma casa, para mudar o sofá de lugar uma vez por ano, ela ocupa a garagem, pede manutenção e **alguém com habilitação**. A máquina é a mesma.

```animacao
empilhadeira-na-garagem-istio
```

## Sinais de que vale

- Uma lei, um cliente ou uma auditoria exige que a conversa **entre os serviços** seja cifrada.
- Há serviços em três ou mais linguagens, e cada um trata a rede de um jeito.
- Ninguém sabe dizer quem chama quem.
- Vocês querem lançar versões para 1% das pessoas, muitas vezes por semana.
- Existem duas ou mais regiões, e o tráfego precisa mudar de lugar sozinho.

## Sinais de que ainda não

- São menos de dez serviços, com uma equipe só.
- Ninguém na equipe se sente seguro com Kubernetes.
- O problema de hoje é banco de dados lento.
- "Todo mundo está usando" é o melhor motivo da lista.

## Para cada dor, um remédio menor

| O que dói | Sem mesh, dá para |
| --- | --- |
| Bloquear conexões indevidas | Usar [NetworkPolicy](/conceitos/rede-do-kubernetes) |
| HTTPS na entrada | Usar um Gateway e o [cert-manager](/conceitos/cert-manager) |
| Prazo e nova tentativa | Uma biblioteca na linguagem, se for uma só |
| Ver o caminho de um pedido | [OpenTelemetry](/conceitos/o-que-e-opentelemetry) |
| Lançar para poucos | [Argo Rollouts](/conceitos/argo-rollouts) pela proporção de cópias |

Se você precisa de **uma** linha dessa tabela, use a coluna da direita. Se precisa de quatro, o mesh passa a sair mais barato.

## Decida em quatro perguntas

```ramos
Qual frase descreve vocês?
Precisamos cifrar tudo entre os serviços -> Mesh, começando pelo ambient só com a camada 4
Precisamos de rota por porcentagem e por cabeçalho em muitos serviços -> Mesh completo
Precisamos de uma coisa só da tabela -> O remédio menor
Não sabemos dizer do que precisamos -> Ainda não
```

## Dá para começar pequeno

O modo ambient permite ligar **só** a cifra e a identidade, sem reiniciar nenhum programa e sem proxy de HTTP. É pouco para operar e já atende à exigência mais comum. O resto entra depois, serviço por serviço. O artigo [Adotar aos poucos](/conceitos/adotar-o-istio-aos-poucos) dá o roteiro.

> [!nao] Instalar em produção na sexta para "ir testando"
>
> Um mesh fica no caminho de **todas** as chamadas. Comece por um cluster de teste e por um namespace sem importância, e só avance quando a equipe souber desligar.

> [!atencao] Conte antes de instalar
>
> O mesh compensa com muitos serviços, várias linguagens ou exigência de cifra interna. Para uma necessidade isolada, há remédio menor. Na dúvida, comece pela camada 4 do ambient em um namespace de teste.
