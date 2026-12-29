> [!definicao]
>
> O **D3FEND**, também do MITRE, é um catálogo de **defesas técnicas** com nomes e relações. Ele responde: “contra isto, que tipos de defesa **existem**, e em que ponto cada um age?”

> [!analogia] A gaveta de remédios com bula
>
> Na casa da avó, há uma **gaveta de remédios**. Cada caixa tem uma **bula**: para que serve, como age, o que não resolve. Um **evita** a gripe. Outro **mede** a febre. Outro **baixa** a febre. Se a gaveta só tem termômetros, você vai saber **muito bem** que está doente. Falta o resto. Ler as bulas mostra o que há de sobra e o que **não tem**.

```animacao
gaveta-de-remedios-cy
```

## Os sete grupos

Conferimos na versão **1.6.0**, de agosto de 2026:

| Grupo | Em português | Exemplo no portal |
| --- | --- | --- |
| **Model** | Conhecer o que se tem | Inventário, mapa da rede |
| **Harden** | Deixar mais difícil | Passkey, atualização |
| **Detect** | Perceber | Log central, regra |
| **Isolate** | Separar | Segmentação, contêiner |
| **Deceive** | Enganar quem invade | Conta isca |
| **Evict** | Pôr para fora | Encerrar sessões, trocar chaves |
| **Restore** | Voltar | Backup |

## O elo é o artefato

A ideia bonita do D3FEND é ligar ataque e defesa pelo **objeto** que os dois tocam:

**A conta é o ponto de encontro**

```fluxo
Ataque: criar uma conta para voltar depois
Artefato: a conta local
Defesa: vigiar a criação de contas
Defesa: limitar quem pode criar
Defesa: remover a conta
```

Quem ataca **precisa** mexer naquele objeto. Então é ali que vale colocar o olho.

## Usar como espelho

Escolha um ataque provável e preencha uma linha para cada grupo. Fizemos para “apagar os backups”:

| Grupo | O que temos |
| --- | --- |
| Conhecer | Sabemos onde estão as cópias |
| Dificultar | Conta de backup só acrescenta |
| Perceber | Alerta quando a cópia falha |
| Separar | Cópia em outra conta de nuvem |
| Enganar | — |
| Expulsar | Runbook de troca de chaves |
| Voltar | Restauração testada em março |

Um traço não é um erro. É uma **decisão**: precisa? Vale o custo?

O padrão que mais aparece em equipes novas é ter **tudo em “Dificultar”** e quase nada em “Perceber” e “Voltar”.

## Conversar com fornecedor

Em vez de “vocês protegem contra ransomware?”, pergunte:

- [ ] De que grupo é esta defesa? Dificulta, percebe, isola?
- [ ] Em que artefato ela age: arquivo, processo, conta, rede?
- [ ] O que ela **não** vê?
- [ ] Já temos algo que faz o mesmo?

Quatro perguntas simples evitam pagar duas vezes pela mesma coisa.

O catálogo está em [d3fend.mitre.org](https://d3fend.mitre.org/), em inglês, de graça.

> [!nao] Decorar os nomes
>
> São centenas, e mudam. O valor está nos sete **grupos** e na pergunta “em que objeto isto age?”. Com esses dois, você consulta o resto quando precisar.

> [!atencao] Não substitui prioridade
>
> O D3FEND diz o que **existe**, e não o que importa para você nem se funciona bem. Para a ordem do que fazer, os [CIS Controls](/conceitos/iso-27001-nist-csf-e-cis-controls) ajudam mais.
