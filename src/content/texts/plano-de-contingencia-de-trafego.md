> [!definicao]
>
> Um **plano de contingência** responde, **antes** do problema: o que fazemos se o canal, a conta, a página ou a medição **parar hoje**? Ele é aberto, e a plataforma poderia ler cada linha.

> [!analogia] A pizzaria sem luz
>
> Sexta à noite, a rua apaga. Na primeira pizzaria, o dono grita no escuro. Na segunda, alguém acende a lanterna que **está na gaveta certa**, o forno é a lenha, os pedidos vão para o caderno, e o motoboy sabe a quem ligar. Ela vende menos do que o normal. E é a **única da rua vendendo**.

```animacao
pizzaria-sem-luz-trafego
```

## As sete peças

| Peça | Se falhar hoje | Tenha pronto |
| --- | --- | --- |
| **Canal** | A plataforma cai ou encarece | Um segundo canal **já rodando**, mesmo pequeno |
| **Conta** | Suspensão | Documentos, dois administradores, [recurso](/conceitos/recorrer-de-bloqueio) |
| **Criativo** | Tudo reprovado ou cansado | Peças aprovadas de reserva, com os arquivos originais |
| **Medição** | O pixel some | Pedidos com origem **no seu banco** |
| **Página** | O site cai | Versão estática simples, no mesmo domínio |
| **Dinheiro** | Cartão recusado | Segundo meio de pagamento da empresa |
| **Dados** | Lista e histórico perdidos | Cópia exportada toda semana |

Repare no que **não** está aqui: conta reserva para o dia da suspensão. Isso é [outra coisa](/conceitos/contingencia-castle), e piora tudo.

## Dois números para decidir antes

Vêm da área de sistemas, onde se fala de [RTO e RPO](/conceitos/rpo-e-rto-no-banco):

- **Quanto tempo** podemos ficar parados? “Quatro horas na página, dois dias no canal.”
- **Quanto dado** podemos perder? “Um dia de relatório, nenhum pedido.”

Sem esses números, todo problema vira o mais urgente do mundo.

## Quanto você depende de um lugar só

```js dependencia.mjs
const vendasPorOrigem = { meta: 620, google: 210, email: 90, direto: 80 }
const total = Object.values(vendasPorOrigem).reduce((a, b) => a + b)
const custoFixo = 45_000
const margemPorVenda = 60

for (const [origem, vendas] of Object.entries(vendasPorOrigem)) {
  const resto = (total - vendas) * margemPorVenda
  const parte = Math.round((vendas / total) * 100)
  console.log(`sem ${origem}`.padEnd(11), `perde ${parte}%`.padEnd(10), resto >= custoFixo ? 'paga as contas' : 'NÃO paga as contas')
}
```

```bash
node dependencia.mjs
```

```text
sem meta    perde 62%  NÃO paga as contas
sem google  perde 21%  paga as contas
sem email   perde 9%   paga as contas
sem direto  perde 8%   paga as contas
```

*Números de exemplo.* Hoje, uma suspensão na Meta fecha essa loja. O plano começa por aí: fazer os outros crescerem **enquanto está tudo bem**.

## O botão de parar

Às vezes o certo é **parar rápido**: verba disparando, preço errado, página invadida, lei que mudou.

**Parar tudo em cinco minutos**

```fluxo
Quem percebe avisa no canal combinado e pode pausar.
As campanhas são pausadas em todas as plataformas da lista.
Alguém anota a hora, o motivo e quem decidiu.
O problema é resolvido e conferido por outra pessoa.
A volta começa com verba menor.
```

Dê o poder de parar a **várias** pessoas. O de voltar, a uma ou duas.

## Em que nível você está

| Nível | Como é |
| --- | --- |
| 1. Reativo | Cada queda é uma surpresa |
| 2. Escrito | O plano existe, com nomes e telefones |
| 3. Com reserva | Há segundo canal, segundo pagamento, cópias |
| 4. Vigiado | Um alerta avisa antes do cliente |
| 5. Testado | De tempos em tempos, o time **ensaia** |

A maioria dá um salto enorme do 1 para o 2, em uma tarde.

## O ensaio

Escolha uma manhã calma e uma pergunta: “a página de vendas caiu, e agora?”. Marque o tempo. No primeiro ensaio sempre aparece algo: a senha do domínio estava com alguém de férias, a cópia de segurança não abria, o telefone mudou.

## Quando fazer

> [!sim] Qualquer negócio que pare se um canal parar
>
> Uma página de papel já ajuda.

> [!nao] Triplicar tudo numa loja iniciante
>
> Comece por três: pedidos com origem no banco, dois administradores e lista de e-mails exportada.

## O erro mais comum

O segundo canal que só existe **no papel**. No dia da queda, a conta é nova, o pixel não aprendeu e a verba grande parece suspeita. Mantenha-o ligado, com uns 10% da verba, o ano todo.

> [!atencao] Guarde o plano fora do que pode cair
>
> Se o plano está no servidor que caiu, ou no e-mail da conta bloqueada, ele não existe. Uma cópia impressa e outra no celular de duas pessoas resolvem.
