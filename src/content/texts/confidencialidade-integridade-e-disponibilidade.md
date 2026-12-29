> [!definicao]
>
> Segurança da informação cuida de três propriedades. **Confidencialidade**: só vê quem pode. **Integridade**: só muda quem pode, e uma mudança indevida aparece. **Disponibilidade**: está lá quando se precisa. Em inglês, as iniciais formam **CIA**.

> [!analogia] A prova na gaveta da professora
>
> A **prova** de sexta está na gaveta. Ninguém pode **ver** antes da hora. Ninguém pode **trocar** uma questão, nem mudar a nota depois. E, na sexta às oito, ela precisa **estar na mesa**. Trancar a prova em um cofre e perder a chave protege muito bem o segredo. E a turma fica sem prova.

```animacao
prova-na-gaveta-cy
```

## Um portal, três perguntas

Neste módulo, usamos sempre o mesmo exemplo: o **portal de uma escola** fictícia. Alunos veem notas, professores lançam, a secretaria cuida dos cadastros.

| Propriedade | Quando falha | O que protege |
| --- | --- | --- |
| Confidencialidade | A ficha de saúde de um aluno aparece para outro | [Permissão por item](/conceitos/autenticacao-e-autorizacao), criptografia, menos cópias |
| Integridade | Uma nota muda, e ninguém sabe quem mudou | Papéis, [assinatura](/conceitos/assinatura-digital), trilha de auditoria |
| Disponibilidade | O portal cai no dia da matrícula | Folga, backup **testado**, plano para o dia ruim |

O mesmo incidente pode atingir as três. Um programa que sequestra arquivos copia os dados, embaralha e tira tudo do ar.

## Elas puxam para lados diferentes

- Exigir três confirmações para abrir o portal protege o segredo, e atrapalha quem tem pressa.
- Fazer cópias em cinco lugares ajuda a disponibilidade, e cria cinco lugares para vazar.
- Travar qualquer correção protege a integridade, e impede consertar um erro de digitação.

Não existe resposta certa para tudo. Existe a resposta certa para **cada dado**. No cardápio da cantina, importa estar no ar. Na nota, importa estar correta. Na ficha de saúde, importa o segredo.

## Classificar: a conversa vira etiqueta

Quatro níveis bastam para a maioria. Mais do que isso, ninguém lembra:

| Nível | Exemplos no portal | Regra prática |
| --- | --- | --- |
| **Público** | Calendário, cardápio | Pode ir ao site |
| **Interno** | Ata de reunião, ramais | Só quem trabalha na escola |
| **Restrito** | Notas, endereço, telefone | Só quem precisa, com registro de acesso |
| **Sensível** | Saúde, religião, biometria | Papel específico, cifrado, nunca por e-mail |

O último nível segue de perto o “dado pessoal sensível” da [LGPD](/conceitos/lgpd). Uma etiqueta só serve se muda **o que se faz**:

| | Interno | Restrito | Sensível |
| --- | --- | --- | --- |
| Enviar por e-mail | Pode, dentro da escola | Só o link, nunca o arquivo | Não |
| Levar em notebook | Pode, com disco cifrado | Só com motivo registrado | Não |
| Usar em testes | Não | Não. Invente dados | Não |
| Guardar por | 2 anos | O que a lei pedir | O mínimo que a lei pedir |

Os prazos e as regras são exemplos. Cada instituição define os seus, com quem entende da lei que se aplica a ela.

## Uma ficha para cada sistema

```text ficha-do-portal.md
Sistema:           Portal do aluno
Dono:              coordenação (decide), e não a TI (executa)
Dado mais crítico: ficha de saúde (sensível)
Confidencialidade: ALTA   se vazar, expõe crianças
Integridade:       ALTA   nota errada muda a vida de alguém
Disponibilidade:   MÉDIA  até 4 horas fora, exceto na matrícula
Perda aceitável:   até 1 hora de lançamentos
```

A última linha decide de quanto em quanto tempo fazer backup. A penúltima decide quanto gastar com redundância. São escolhas do **dono**, e a TI diz o preço de cada uma.

- [ ] Cada sistema tem um dono com nome
- [ ] Sei qual das três propriedades vem primeiro
- [ ] O backup foi **restaurado** em um teste
- [ ] Dados reais não aparecem em ambiente de teste

> [!nao] Marcar tudo como sensível
>
> Quando tudo é urgente, nada é. As pessoas passam a ignorar a etiqueta, e a ficha de saúde recebe o mesmo cuidado do cardápio. Classifique para baixo sempre que puder.

> [!atencao] Integridade é a mais esquecida
>
> Vazamento vira notícia, e queda todo mundo percebe. Um dado **alterado em silêncio** pode ficar meses ali, com decisões tomadas em cima dele. Pergunte, para cada dado importante: se mudasse hoje, como eu saberia?
