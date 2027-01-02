> [!definicao]
>
> Um **projeto integrador** junta, em um sistema só, o que a trilha mostrou separado. A lavanderia da Rute virou uma **rede de trinta lojas**. Cada cliente reserva um horário de máquina pelo celular, e as lojas dividem o dinheiro com a rede.

> [!analogia] A planta antes da parede
>
> O pedreiro que começa pela parede bonita descobre, no fim, que esqueceu o **cano**. Quem começa perguntando "por onde a água passa, e o que acontece se vazar?" levanta a parede uma vez só.

```animacao
cano-antes-da-parede-cs
```

## O pedido da Rute

> "No sábado às dez, a loja do Centro tem duas máquinas, e apareceram **cinco** pessoas com horário marcado. Uma cliente apertou o botão duas vezes e ficou com dois pedidos. E, no fim do mês, a conta do repasse nunca bate: falta um centavo aqui, sobra outro ali."

Não há uma palavra sobre tecnologia aí. Há três dores: **vaga vendida em dobro**, **pedido repetido** e **dinheiro que não fecha**.

## O que não pode acontecer

| Desastre | Por que acontece | Quem impede |
| --- | --- | --- |
| Cinco pessoas para duas máquinas | Todos leram "há vaga" no mesmo instante | O banco confere e ocupa em **um** comando |
| Dois pedidos de um toque | O celular mandou de novo | Uma **chave** por toque, única no banco |
| Centavo perdido | As duas partes foram arredondadas | Uma parte é calculada; a outra é **o que sobrou** |
| Ninguém avisado | O servidor caiu depois de gravar | O recado é gravado **junto** com o pedido |
| Dois avisos iguais | A fila entregou de novo | O avisador lembra do que já avisou |
| A loja da Praia ver os pedidos do Centro | Alguém esqueceu um `Where` | O filtro mora em um lugar só, e vale para toda consulta |

## Os requisitos

| O sistema deve | Como sabemos |
| --- | --- |
| Nunca passar da capacidade | Teste com 200 reservas juntas para 10 máquinas |
| Aceitar o mesmo toque 20 vezes e criar 1 pedido | Teste |
| Fechar o repasse no centavo | Teste com 300 mil contas |
| Avisar uma vez só, mesmo com a rede caindo | Teste com a fila falhando no meio |
| Mostrar as vagas das 30 lojas depressa | Medição com 32 clientes sem parar |
| Separar cliente, loja e rede | Teste da API |

"Tem de ser rápido" não decide nada. "Com 32 clientes juntos, 99 em cada 100 respostas abaixo de 100 ms" decide.

## O caminho de uma reserva

**Do toque ao aviso**

```fluxo
Celular -> API confere quem é -> Regras do domínio -> Uma transação: pedido, recado e vaga -> 201 -> Mensageiro leva à fila -> Avisador manda uma vez
```

## As peças

| Peça | Por quê |
| --- | --- |
| ASP.NET Core 10 | A API |
| PostgreSQL | Quem decide, quando dois querem a mesma coisa |
| RabbitMQ | Leva o aviso sem atrasar a reserva |
| Avisador, um segundo programa | Se ele parar, a loja continua vendendo |
| Cache de um segundo | A página de vagas é a mais olhada |

E o que ficou **de fora**, de propósito: microsserviços, Kubernetes e CQRS com dois bancos. Trinta lojas cabem com folga em um sistema bem dividido.

## Funcionando

A história de um pedido, com a API, o banco, a fila e o avisador ligados. A Ana cria a conta, aperta o botão **duas vezes**, e o Rui, da loja, avança o pedido:

```text o que aconteceu
criar conta [201]
{"id":"…","unidade":1,"janela":"2027-01-02T…","estado":"Reservado","total":79.60} [201]
{"id":"…","unidade":1,"janela":"2027-01-02T…","estado":"Reservado","total":79.60} [201]
{"nome":"Centro","as10":1}
{"nome":"Praia","as10":2}
Lavando
Pronto
Entregue
{"unidade":1,"pedidos":1,"total":79.60,"rede":5.17,"loja":74.43}
repasse pedido pela Ana [403]
```

Os números longos de identificação foram encurtados para `…`. Repare: os dois toques devolveram 201 com o mesmo pedido, e a loja do Centro perdeu **uma** vaga, e não duas. O repasse deu 5,17 mais 74,43, que são os 79,60. E a Ana não pode ver o dinheiro da rede.

Do outro lado, o avisador gravou:

```text avisos
     Para      |         Texto         
---------------+-----------------------
 ana@rede.test | horário reservado
 ana@rede.test | sua roupa está pronta
```

## O mapa das próximas páginas

[Arquitetura](/conceitos/lavanderia-em-rede-arquitetura-limpa), [domínio](/conceitos/lavanderia-em-rede-o-dominio-e-as-regras), [banco](/conceitos/lavanderia-em-rede-banco-concorrencia-e-dinheiro), [API](/conceitos/lavanderia-em-rede-a-api-e-a-seguranca), [fila](/conceitos/lavanderia-em-rede-outbox-fila-e-avisos), [desempenho](/conceitos/lavanderia-em-rede-desempenho-medido) e [testes e entrega](/conceitos/lavanderia-em-rede-testes-e-entrega).

> [!nao] Como estudar este projeto
>
> Leia o desastre, feche a página, e tente impedir do seu jeito. Depois compare. Copiar e colar tudo dá um sistema que funciona, e nenhum aprendizado.

> [!atencao] Um desastre por vez
>
> Faça primeiro a reserva sem concorrência. Depois, o teste com 200 pessoas, que vai **falhar**. Só então conserte. Ver a falha ensina mais que ler sobre ela.
