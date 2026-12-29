> [!definicao]
>
> Um **projeto integrador** junta, em um sistema só, o que você viu separado. Este é a agenda de uma **clínica**: pacientes marcam consultas pela internet, e recebem um lembrete na véspera.

> [!analogia] A mesa da recepção
>
> Antes de comprar computador, alguém senta **uma manhã inteira** ao lado da recepcionista. Vê o caderno, os telefonemas, a rasura das 9 horas, o bilhete “ligar para a dona Marta”. Cada rasura conta uma regra. Quem pula essa manhã entrega um sistema bonito, e o caderno continua em cima da mesa.

```animacao
mesa-da-recepcao-php
```

## O pedido da Dra. Lúcia

> “A Cida passa a tarde ligando para lembrar os pacientes, e mesmo assim um em cada cinco falta. Na segunda, dois pacientes chegaram para as 9 horas. E teve gente que descobriu pelo recado, no celular da família, que a pessoa vinha aqui.”

Não há uma palavra sobre PHP. Há três dores: **horário dobrado**, **falta** e **segredo que vazou**.

## O que não pode acontecer

| Desastre | Por que acontece | Quem impede |
| --- | --- | --- |
| Dois pacientes no mesmo horário | os dois pedidos olham a agenda no mesmo instante | uma regra **no banco** |
| A mesma pessoa marcar duas vezes sem querer | o celular repetiu o pedido | um **código** por pedido |
| Lembrete que não sai | o serviço de mensagens caiu | o aviso fica gravado até ser entregue |
| Lembrete de consulta cancelada | o aviso já estava na fila | conferir na hora de enviar |
| João ver a consulta da Marta | ninguém conferiu o dono | toda pergunta leva quem está pedindo |
| A recepção olhar por curiosidade | ninguém fica sabendo | cada olhada deixa registro |

## Os requisitos

| O sistema deve | Como sabemos |
| --- | --- |
| Mostrar só horários livres, dentro do expediente | teste do domínio |
| Recusar em cima da hora, e mais de 3 consultas por pessoa | teste do domínio |
| Nunca marcar duas no mesmo horário | 300 pessoas ao mesmo tempo |
| Aceitar o mesmo pedido repetido | teste da API |
| Avisar ao marcar, e um dia antes | teste com a fila |
| Entregar cada aviso uma vez, mesmo com quedas | derrubar o serviço e olhar |
| Aceitar **200 consultas à agenda e 40 marcações por segundo** | teste de carga |
| Responder 95 em cada 100 em menos de 100 ms, e as marcações em 200 ms | teste de carga |

Requisito sem teste e sem número é um desejo. “Precisa ser rápido” não decide nada.

## O caminho de um pedido

**Do toque no celular ao lembrete**

```fluxo
Pedido | com ficha e código
Conferir | quem é e o que quer
Gravar | consulta e avisos, juntos
Responder | marcada
Carteiro | leva à fila o que está na hora
Fila | envia, e tenta de novo
```

O paciente recebe a resposta no quarto passo. O serviço de mensagens pode estar lento, ou fora do ar, e ninguém percebe.

## As pastas

```arvore
clinica/
├── src/
│   ├── Dominio/  # as regras da clínica, em PHP puro
│   └── Aplicacao/  # o que se pode fazer
│       └── Portas/  # o que ela precisa de fora
├── app/
│   ├── Http/  # recebe os pedidos
│   ├── Banco/  # fala com o PostgreSQL
│   ├── Avisos/  # fila e mensagens
│   ├── Console/  # o carteiro
│   └── Providers/  # liga cada porta a quem a atende
├── database/migrations/
├── publicar/  # Nginx e PHP-FPM
└── tests/
```

`src` não conhece o Laravel. Quem confere não é a boa vontade: é o **Deptrac**, a cada envio.

## O que escolhemos

| Escolha | Motivo | O preço |
| --- | --- | --- |
| Um sistema só | uma equipe, uma publicação, uma transação | se crescer muito, dividir depois |
| Laravel por fora | login, fila, validação e testes prontos | subir de versão todo ano |
| SQL escrito, sem Eloquent, na agenda | são cinco comandos, e queremos ver cada um | converter as linhas à mão |
| PostgreSQL | tem um tipo **período**, e uma regra contra períodos que se cruzam | outro banco pediria outra solução |
| Redis para a fila | rápido e simples | mais um programa para cuidar |

**Ficaram de fora**: prontuário, pagamento, convênio, telas e cadastro de pacientes. Prontuário, em especial, tem regras próprias e não entra “já que estamos aqui”.

:::nota
Dados de saúde são **dados sensíveis** na LGPD. Mesmo uma agenda diz algo sobre a pessoa. Este projeto mostra cuidados técnicos. Um sistema real precisa também de orientação jurídica.
:::

- [ ] Sei dizer o que não pode acontecer, sem citar tecnologia.
- [ ] Cada requisito aponta para um teste.
- [ ] Está escrito o que ficou de fora.

> [!nao] É grande de propósito
>
> Para uma médica com dez pacientes por dia, uma agenda pronta da internet resolve, e custa menos. O projeto é maior do que ela precisa porque é aqui que o curso inteiro aparece junto.

> [!atencao] O que fica
>
> Primeiro as dores, depois os desastres, depois os números. Só então as pastas.
