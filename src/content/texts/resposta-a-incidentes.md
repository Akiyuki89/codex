> [!definicao]
>
> **Resposta a incidentes** é o processo de **perceber, conter, limpar, voltar e aprender** quando a segurança falha. Um **incidente** é um evento que prejudicou, ou ameaça prejudicar, dados ou serviços.

> [!analogia] O cano que estourou
>
> A água jorra na cozinha. Primeiro, **feche o registro**. Não adianta enxugar com a torneira aberta. Depois, tire o tapete e tire uma **foto** para o seguro. Aí, troque o **pedaço do cano**. Abra devagar e veja se pinga. No sábado, com calma, a família olha os **outros** canos. E cola uma etiqueta: “registro geral **aqui**”. Quem procura o registro com água no joelho aprende da pior forma.

```animacao
cano-que-estourou-cy
```

## As etapas

**Do susto à calma**

```fluxo
Preparar: papéis, telefones, treino
Perceber: é um incidente? De que tamanho?
Conter: parar de piorar
Limpar: tirar a causa
Voltar: restaurar e vigiar de perto
Aprender: o que muda?
```

Na prática, as três do meio dão voltas: ao limpar, você descobre mais uma máquina e volta a conter. A versão atual do guia do NIST, a [SP 800-61r3](https://csrc.nist.gov/pubs/sp/800/61/r3/final), de 2025, trata a resposta como parte da gestão de risco inteira, usando as funções do [CSF 2.0](/conceitos/iso-27001-nist-csf-e-cis-controls).

## A primeira hora

- [ ] Comecei uma **linha do tempo**: hora, quem, o quê
- [ ] Uma pessoa coordena, e disse isso em voz alta
- [ ] Conversamos por um canal que o invasor não lê
- [ ] Sabemos o que está afetado **até agora**
- [ ] Contivemos sem desligar o que tem evidência
- [ ] Alguém avisou a direção em três frases
- [ ] Há dado pessoal? O encarregado já sabe

## Conter sem estragar

| Situação | Contenção | Cuidado |
| --- | --- | --- |
| Conta invadida | Encerrar sessões, bloquear | Avisar por telefone |
| Computador infectado | Isolar da rede, **ligado** | Desligar apaga a memória |
| Servidor web alterado | Tirar do ar, guardar cópia | Não apagar o arquivo estranho |
| Chave vazada | Revogar e gerar outra | Ver o que foi feito com ela |
| Cifragem em andamento | Isolar **tudo**, inclusive backup | Aqui, a velocidade vence |

## Papéis

| Papel | Faz | Não faz |
| --- | --- | --- |
| **Coordenação** | Decide, distribui, mantém o ritmo | Investigar |
| **Investigação** | Descobre o que houve | Falar com a imprensa |
| **Comunicação** | Direção, famílias, clientes | Prometer o que não sabe |
| **Registro** | Escreve tudo, com hora | Confiar na memória |

Com duas pessoas, uma investiga e a outra faz o resto.

## Avisar

No Brasil, se houver risco ou dano relevante a titulares de dados, a [LGPD](/conceitos/lgpd) manda comunicar a ANPD e as pessoas. O prazo da regra atual é de **três dias úteis** a partir de saber que dados pessoais foram afetados. Conte com isso no plano: três dias passam rápido.

Uma mensagem honesta tem quatro partes: o que houve, o que foi afetado, o que estamos fazendo e **o que você pode fazer**.

## Depois

A reunião de revisão pergunta “o que tornou isso possível?”, e nunca “quem foi?”. Se as pessoas têm medo de punição, o próximo aviso chega **tarde**.

```text revisao.md
O QUE FUNCIONOU   Log central. Bloqueio em 11 minutos
O QUE FALTOU      A conta de publicação aceitava senha
SORTE             Foi em horário de aula, com gente olhando
MUDANÇAS          Chave em vez de senha ....... Eva, até 10/01
                  Alerta de conta nova ........ Leo, até 05/01
                  Testar o plano de novo ...... Marta, março
```

A linha **SORTE** é a mais valiosa. Sorte não se repete.

> [!nao] Restaurar antes de entender
>
> O portal volta às 9h, todos comemoram, e às 14h cai de novo. A porta continuava aberta. Descubra **por onde** entraram antes de voltar ao normal.

> [!atencao] Pagar resgate não garante nada
>
> Quem paga pode não receber a chave, receber uma que funciona pela metade ou ser cobrado outra vez. A decisão envolve lei, seguro e direção. Pense nela **antes**, com a cabeça fria, e chame a polícia.
