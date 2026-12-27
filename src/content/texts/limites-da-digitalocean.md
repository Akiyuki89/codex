> [!definicao]
>
> Um **limite de recurso** (*resource limit*) é o teto de quantos itens de cada tipo a sua conta pode ter. Ele existe para evitar fraude, susto na fatura e falta de máquina para os outros.

> [!analogia] O cartão de crédito novo
>
> O primeiro cartão vem com limite baixo. Não é castigo: o banco ainda não conhece você. Pagando em dia, o limite **sobe sozinho**. Está com pressa? **Deposite antes** ou **converse com o gerente**.

```animacao
limite-do-cartao-novo-digitalocean
```

## As faixas

Conferidas em dezembro de 2026:

| Faixa (*tier*) | Droplets | Droplets com GPU | Bancos | Pagamento antecipado |
| --- | --- | --- | --- | --- |
| 1 | 3 | 0 | 3 | Nenhum |
| 2 | 10 | 1 | 4 | US$ 50 |
| 3 | 15 | 2 | 5 | US$ 250 |
| 4 | 25 | 4 | 10 | US$ 1.000 |
| 5 | 100 | 16 | 50 | US$ 4.000 |

A faixa também decide **quais** tamanhos aparecem. Na 1, só Droplets de CPU compartilhada, até US$ 48 por mês.

## Ver os seus

```bash
doctl account resource-limits
doctl account resource-limits --resources droplet_count,volume_count
```

No painel, a página **Resource Limits** mostra uso e teto lado a lado, com um aviso quando está perto.

## Aumentar

1. **Esperar.** Faturas pagas em dia sobem a faixa.
2. **Pagar adiantado.** O valor vira saldo para gastar, e a faixa sobe na hora. É o caminho mais rápido.
3. **Pedir.** Em *Resource Limits*, clique em **Request an increase** e explique o uso em duas frases, sem dado sigiloso.

Peça **antes** de precisar. Descobrir o teto no dia do lançamento é uma lembrança ruim.

## Outros tetos que pegam

| Onde | Limite |
| --- | --- |
| API | 5.000 pedidos por hora e 250 por minuto, por token |
| Criar Droplets de uma vez | 10 |
| Portas de e-mail 25, 465 e 587 | **Bloqueadas** em todo Droplet |
| IP reservado por Droplet | 1 |

O bloqueio de e-mail pega muita gente. Mande mensagens por um serviço próprio para isso, pela API dele, e não pelo seu servidor.

## Suporte

| Plano | Por mês | Primeira resposta |
| --- | --- | --- |
| Starter | Grátis | Até 24 horas |
| Developer | US$ 24 | Até 8 horas |
| Standard | US$ 99 | Até 2 horas, com chat |
| Premium | US$ 999 | Até 30 minutos |

O atendimento oficial é em inglês. A gravidade do problema **não** acelera a fila: o que conta é o plano.

> [!sim] Veja a página de status primeiro
>
> Se tudo parou ao mesmo tempo, abra `status.digitalocean.com` antes de mexer nos seus servidores. Metade das madrugadas perdidas começa consertando o que não estava quebrado aqui.

> [!atencao] O limite também protege você
>
> Um token vazado numa conta com teto de 3 Droplets faz um estrago pequeno. Com teto de 100, o invasor minera moeda na sua fatura. Peça o que vai usar, e não “o máximo possível”.
