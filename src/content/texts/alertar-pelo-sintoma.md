> [!definicao]
>
> Um **sintoma** é o que o **cliente percebe**: a página não abre, o pedido falha, tudo está lento. Uma **causa** é o motivo por trás: CPU alta, disco cheio, um servidor a menos. **Alertar pelo sintoma** é acordar alguém só pelo primeiro grupo.

> [!analogia] O médico e o termômetro
>
> O paciente liga porque **está com febre**, e não porque “os glóbulos brancos subiram”. A febre avisa que há algo, seja qual for a doença. Os exames vêm **depois**, para achar o motivo. Se o laboratório ligasse a cada exame fora da média, ninguém dormiria.

```animacao
medico-e-termometro
```

## Por que não alertar pelas causas

**Elas são infinitas.** Você cria alerta de CPU, memória, conexões, filas. E no dia da pane o motivo é um que ninguém imaginou: o certificado do fornecedor de pagamento.

**Elas mentem.** CPU em 95% pode ser um servidor bem aproveitado.

**Elas vêm em bando.** Uma falha dispara vinte causas ao mesmo tempo. Nenhuma diz se o cliente foi afetado.

Um alerta de “pedidos falhando” pega todas, inclusive as que você não previu.

## Os sintomas de quase todo serviço

São os da lista dos [quatro sinais](/conceitos/quatro-sinais-de-ouro), vistos pelo lado de fora:

| Sintoma | Consulta | |
| --- | --- | --- |
| Está falhando | parte de respostas 5xx | acorda |
| Está lento | parte dos pedidos acima do limite | acorda |
| Está fora | teste externo do Blackbox falha | acorda |
| Parou de vir gente | movimento bem menor que o da semana passada | acorda |

Quatro alertas por serviço. Com frequência bastam.

## Um caso nos dados

Sexta-feira, 20h30. Três candidatos a alerta:

**Candidato 1.** Forno quase cheio.

```promql
pizzaria_forno_ocupado / pizzaria_forno_vagas > 0.9
```

```text resposta
{instance="loja-1", job="pizzaria"} => 0.917
{instance="loja-2", job="pizzaria"} => 1
```

As duas lojas tocariam. Mas é sexta à noite, e forno cheio é **dinheiro entrando**.

**Candidato 2.** Pedidos falhando.

```promql
  sum by (instance) (rate(http_requests_total{rota="/pedidos", status=~"5.."}[5m]))
/ sum by (instance) (rate(http_requests_total{rota="/pedidos"}[5m]))
> 0.05
```

```text resposta
{instance="loja-1"} => 0.092
```

Quase 1 em cada 10 clientes da loja 1 não consegue comprar. **Isto acorda alguém.**

**Candidato 3.** O mesmo, sem separar a rota:

```promql
  sum(rate(http_requests_total{status=~"5.."}[5m]))
/ sum(rate(http_requests_total[5m]))
```

```text resposta
{} => 0.00908
```

Menos de 1%. Parece saudável. As visitas ao cardápio, muitas e certas, **diluíram** o problema. O sintoma precisa ser medido **na ação que importa** para o cliente.

## Para onde vão as causas

Elas não vão para o lixo. Vão para o **painel**, que o plantão abre depois de ser acordado. O link do painel vai no aviso.

E algumas viram alerta `warning`, que chega no chat em horário comercial.

## As exceções

Vale alertar por causa quando ela vira sintoma com **hora marcada**, e ainda dá tempo de agir:

- Disco que enche em algumas horas.
- Certificado que vence em alguns dias.
- Cota de um serviço quase no fim.
- Backup que não roda há dois dias.
- O próprio monitoramento parado.

## As quatro perguntas

Antes de salvar uma regra que acorda gente:

- [ ] Algum **cliente** está sendo afetado, ou será em breve?
- [ ] Precisa ser **agora**, ou pode esperar até as 9h?
- [ ] Quem recebe tem **algo a fazer**?
- [ ] Essa ação exige **uma pessoa**, ou um programa resolveria?

Um “não” em qualquer uma tira a regra do telefone.

> [!nao] O serviço que não tem cliente direto
>
> Um banco de dados tem clientes, sim: os outros programas. O sintoma dele é a consulta lenta ou recusada, e não a memória cheia.

> [!atencao] Comece pelo telefone do suporte
>
> Pergunte à equipe de atendimento quais são as cinco reclamações mais comuns. Cada uma delas é um alerta de sintoma já testado na vida real.
