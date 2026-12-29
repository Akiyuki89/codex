> [!definicao]
>
> **Otimizar** é gastar trabalho e clareza em troca de velocidade. Só se sabe se a troca valeu **medindo antes e depois**, com o mesmo teste, mudando uma coisa por vez.

> [!analogia] A mala no aeroporto
>
> A mala passou do peso. Tirar meias, uma por uma, cansa e não resolve. Quem **põe na balança** descobre que o culpado é o secador de cabelo. Tira, pesa de novo, e pronto: não precisa deixar também a escova de dentes. O limite é 23 quilos. Chegar a 9 não dá prêmio.

```animacao
mala-no-aeroporto-php
```

## As cinco versões

O teste é o do artigo sobre carga, com cinco visitas para cada marcação. A coluna do meio mostra a espera de 95 em cada 100 pacientes, com **480 pedidos por segundo**. A última, o máximo que atendeu:

| Versão | O que mudou | 95% em até | Máximo por segundo |
| --- | --- | --- | --- |
| 1 | uma pergunta ao banco por horário | 1.570 ms | perto de 350 |
| 2 | uma pergunta para o dia inteiro | 1.260 ms | perto de 390 |
| 3 | `php artisan optimize` | 98 ms | perto de 480 |
| 4 | conexão com o banco reaproveitada | 6 ms | perto de 660 |
| 5 | Octane com FrankenPHP | 3 ms | perto de 1.200 |

A meta era 240. Todas a cumprem.

## 1 para 2: quinze perguntas viram uma

A primeira versão perguntava “está ocupado?” para cada horário da grade. São 15 idas ao banco para montar uma lista. A segunda pergunta uma vez: “o que está ocupado hoje?”.

```php src/Aplicacao/HorariosLivres.php
$ocupados = $this->agenda->ocupados($medicoId, $medico->expediente->dia($dia));

return array_values(array_filter(
    $medico->expediente->horarios($dia),
    fn(Periodo $p) => $p->inicio >= $minimo && ! array_any($ocupados, $p->cruza(...)),
));
```

Esperávamos mais. No teste calmo, a lista caiu de 18 para 11 ms, e o limite subiu só um pouco. Com o banco ao lado, quinze perguntas pequenas saem baratas. Com o banco em outra máquina, cada ida custaria mais, e a diferença cresceria. O **peso maior estava em outro lugar**.

## 2 para 3: um comando

`php artisan optimize` guarda prontas a configuração, as rotas e os eventos. Sem ele, cada pedido relê e monta tudo. Nenhuma linha mudou, e o sistema aguentou o ritmo que antes o derrubava.

Ele já faz parte da publicação. Se você esquece, ninguém avisa: tudo funciona, só que devagar.

## 3 para 4: a surpresa

A cada pedido, o PHP abria uma conexão com o banco, fazia login, perguntava e desligava. **Isso custava mais do que as perguntas.** Uma opção fez cada trabalhador guardar a sua conexão:

```php config/database.php
'options' => [PDO::ATTR_PERSISTENT => (bool) env('DB_PERSISTENTE', false)],
```

A espera caiu pela metade até com pouca gente: de 11 para 5 ms.

O preço: cada trabalhador ocupa uma conexão o tempo todo. São 16 por contêiner, e o PostgreSQL aceita 100 por padrão. Com seis contêineres, acaba. Antes disso, entra um intermediário, como o PgBouncer.

## 4 para 5: o PHP que não desliga

No Octane, o Laravel liga **uma vez** e atende milhares de pedidos. O limite quase dobrou. E o risco muda de tipo: o que ficar guardado em uma propriedade estática passa de um paciente para o outro. Em uma clínica, esse é o pior defeito possível.

O nosso código está pronto para isso: os casos de uso são `readonly`, e nada guarda estado. Falta conferir com o mesmo cuidado cada pacote instalado, a cada atualização.

## A decisão

**Ficamos com a 4.** Ela atende quase três vezes a meta, com um modelo que toda pessoa de PHP conhece: cada pedido começa limpo. A 5 está medida e guardada, para o dia em que os números pedirem.

Não escolher a mais rápida também é resultado de medição.

:::nota
O teste, o servidor e o banco dividiram quatro núcleos da mesma máquina. Em outra, os números serão outros. A **ordem** das mudanças e o método é que valem levar.
:::

## O que o projeto ensinou

Voltando à lista do primeiro dia:

| O que não podia acontecer | Como ficou |
| --- | --- |
| Horário dobrado | a regra na tabela; 300 pessoas, 1 consulta |
| Marcar duas vezes sem querer | o código do pedido; repetir devolve o mesmo |
| Lembrete que não sai | caixa de saída; o serviço caiu e o aviso chegou |
| Lembrete de consulta cancelada | conferido na hora de enviar |
| Ver a consulta dos outros | 404 para tudo o que não é seu |
| Olhar por curiosidade | cada olhada registrada |

E os defeitos que só apareceram com o sistema **ligado**:

1. O travamento das 300 pessoas, com todos os testes verdes.
2. A mesma hora escrita em dois fusos.
3. O carteiro que ligou antes das tabelas.
4. A página interna aberta para a rua.
5. O Nginx preso ao endereço antigo.

Nenhum era erro de lógica. Todos moravam na **emenda** entre duas peças certas. É por isso que a clínica foi montada, e não só escrita.

## O que a arquitetura limpa rendeu aqui

- Trinta e um testes em meio segundo, vinte deles sem ligar o Laravel nem o banco.
- As cinco versões mudaram bordas e configuração. O **domínio não foi tocado** em nenhuma.
- O conserto do travamento foi uma linha, em um arquivo.

Custou mais arquivos, e a disciplina das portas. Para esta clínica, com regra e disputa, compensou. Para um cadastro de fornecedores, não compensaria.

## Agora é com você

- [ ] Acrescente **remarcar**: cancelar e marcar, em uma transação só.
- [ ] Um segundo lembrete, duas horas antes. Quantos arquivos você mexeu?
- [ ] Médicos com horários de durações diferentes no mesmo dia.
- [ ] A recepção marca em nome do paciente. Quem é o dono do pedido?
- [ ] Derrube o Redis com gente marcando. O que acontece com os avisos? E com o limite de pedidos?

> [!nao] O melhor exercício é o último
>
> Ele não tem resposta pronta aqui. O limite de tentativas também mora no Redis. Decida o que a clínica prefere: parar de marcar, ou marcar sem limite. Depois escreva o teste.

> [!atencao] O que fica
>
> Comece pelo que não pode acontecer, ponha a regra onde ninguém escapa dela, ligue tudo e bata com força. Meça, melhore o que pesa e pare na hora certa.
