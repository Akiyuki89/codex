> [!definicao]
>
> A arquitetura limpa **não compensa** quando o sistema tem poucas regras, vida curta ou uma pessoa só cuidando. O custo de separar é pago **todo dia**, e o ganho só vem se houver o que separar.

> [!analogia] O garçom de luva no piquenique
>
> Vocês combinaram um piquenique: pão, queijo, uma toalha. Alguém contrata garçom de luvas, menu impresso e um mestre de cerimônias para anunciar o queijo. Está tudo **impecável**, e levou três semanas. No casamento da Eva, com 200 convidados, aquilo tudo faria falta. O garçom não é ruim. O **piquenique** é que não precisava dele.

```animacao
garcom-no-piquenique-java
```

## Quanto custa

A mesma função, “renomear um produto”, contada em arquivos que você precisa abrir:

| | Simples | Limpa completa |
| --- | --- | --- |
| Controlador | 1 | 1 |
| Pedido e resposta da API | 1 | 2 |
| Caso de uso | | 1 |
| Porta de saída | | 1 |
| Entidade | 1 | 1 |
| Entidade do banco | | 1 |
| Conversor | | 1 |
| Repositório | 1 | 2 |
| **Total** | **4** | **10** |

Se renomear é só gravar um texto, seis desses arquivos não fazem **nada** além de passar o nome adiante.

## Conte as decisões

Não conte telas nem tabelas. Conte as frases com “só se”, “a não ser que”, “no máximo”.

| Sistema | Decisões | Sugestão |
| --- | --- | --- |
| Lista de contatos | Quase nenhuma | Controlador e repositório |
| Site com notícias | Poucas | Três camadas |
| Agenda de clínica | Várias: conflito, prazo, convênio | Regras na entidade; talvez casos de uso |
| Folha de pagamento | Centenas, e mudam por lei | Limpa |
| Um script que roda um mês | Tanto faz | Um arquivo |

Outros pesos na balança:

- **Quantos anos** ele vai viver?
- **Quantas pessoas** mexem ao mesmo tempo?
- **Quantas portas de entrada** há? Só web, ou também fila e agendador?
- Errar uma regra custa um pedido de desculpas ou um **processo**?

## Não precisa ser tudo igual

O mesmo sistema pode ter as duas coisas:

```ramos
Cada parte com o seu tamanho
cantina
  produtos (cadastro simples: controlador e repositório)
  pedidos (muitas regras: domínio, casos de uso, adaptadores)
  relatorios (só leitura: SQL direto para a tela)
```

Isso não é bagunça. É gastar **onde está o problema**. Relatório, em especial, quase nunca precisa de domínio: ele não decide nada.

## Comece simples, com uma saída

Dá para começar pequeno sem se prender. Três hábitos baratos deixam a porta aberta:

1. **As regras dentro da entidade**, e não no controlador
2. **Um pacote por assunto**, com o mínimo de coisas `public`
3. **Testes nas regras**, sem Spring

Se a parte crescer, separar depois é um trabalho de dias. Se não crescer, você nunca pagou pelo que não usou.

## Sinais de que passou da conta

- Métodos que só chamam outro com o mesmo nome
- Um conversor que copia dez campos iguais, e nenhum diferente
- Para acrescentar um campo, sete arquivos mudam
- Uma interface por classe, todas com uma só implementação

- [ ] Listei as decisões do sistema antes de escolher
- [ ] Partes simples têm código simples
- [ ] Cada camada faz algo além de repassar
- [ ] Sei qual sinal me faria separar mais

> [!nao] E o inverso
>
> Também existe o casamento servido em copo de plástico. Se toda mudança de regra dá medo e quebra outra coisa, falta separação, e não simplicidade.

> [!atencao] Escolher pelo currículo
>
> “Quero aprender” é um ótimo motivo, em um projeto de estudo. No sistema dos outros, quem paga a conta é quem fica.
