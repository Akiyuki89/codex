> [!definicao]
>
> Um **exercício de mesa** (*tabletop*) é um ensaio **falado**. Alguém conta uma história de incidente, em partes, e o grupo diz o que faria. Nada é desligado. É o jeito mais barato que existe de descobrir que o plano não funciona.

> [!analogia] “E se cair a luz na festa?”
>
> Na véspera do aniversário, a família brinca: e se cair a luz? Tem vela. **Onde?** Silêncio. E o bolo, que é de sorvete? Em cinco minutos de conversa, compraram velas e mudaram o bolo. No dia, a luz nem caiu. Mas o pai agora sabe onde fica a lanterna.

```animacao
e-se-cair-a-luz
```

## Preparar

- **Tempo**: 60 a 90 minutos.
- **Gente**: de 4 a 10. Tecnologia, **direção**, comunicação, jurídico.
- **Quem conduz**: alguém que conhece a história e **não** responde.
- **Quem anota**: outra pessoa, de olho nas hesitações.
- **Regra**: vale o que existe hoje. “A gente compraria” não vale.

Avise que não é prova. Quem tem medo de errar fica calado, e o buraco continua escondido.

## Um roteiro pronto

História: a escola, uma sexta-feira, véspera de férias. Leia **uma** parte por vez e deixe conversar.

| Parte | O que acontece | Perguntas |
| --- | --- | --- |
| **1** (10 min) | 16h50. A secretaria diz que as planilhas “não abrem” | Quem recebe essa ligação? É incidente? De que nível? |
| **2** (15 min) | Os arquivos têm nomes estranhos, e há um bilhete pedindo dinheiro | O que se desliga primeiro? Quem **pode** decidir? |
| **3** (15 min) | O servidor de backup também não responde | Existe outra cópia? Quem já a restaurou, e quando? |
| **4** (15 min) | Um pai publica: “a escola foi hackeada?” | Quem responde? O que se pode dizer **agora**? |
| **5** (10 min) | O bilhete diz que há dados de alunos com eles | Quem avisa a ANPD? Desde que hora conta o prazo? |

Conduza com três perguntas, sempre as mesmas: “**Quem** faz isso?”, “**Como**, exatamente?”, “E se essa pessoa **não atender**?”.

## O que se descobre

Coisas que aparecem quase sempre:

- O telefone do plano é de quem saiu há um ano.
- Duas pessoas acham que coordenam, ou nenhuma.
- A senha do backup está **no servidor** que foi cifrado.
- Ninguém sabe se pode desligar o portal sem pedir.
- Todos supõem que “o pessoal da nuvem” cuida de algo que não cuida.

## Anotar para mudar

Durante a conversa, anote **hesitações**: cada “acho que…”, cada silêncio.

```text achados.csv
parte,achado,conserto,dono,data
1,ninguém sabia o ramal do plantão,colar o ramal em cada computador,Leo,2027-01-08
2,dúvida sobre quem desliga o portal,escrever a autorização no plano,Marta,2027-01-05
3,senha do backup só no servidor,cópia lacrada no cofre da direção,Eva,2027-01-05
3,restauração nunca testada inteira,restaurar as matrículas em máquina separada,Eva,2027-01-29
4,sem texto pronto para as famílias,rascunho de 5 linhas aprovado,Marta,2027-01-15
```

Dez achados viram uma lista que ninguém cumpre. Escolha **três**, os que mais atrasariam a resposta:

```text saída
2027-01-05  Eva: cópia lacrada no cofre da direção
2027-01-05  Marta: escrever a autorização no plano
2027-01-29  Eva: restaurar as matrículas em máquina separada
```

No próximo exercício, a primeira pergunta é: “e os três da última vez?”.

## Subir a dificuldade

| Vez | Formato |
| --- | --- |
| 1ª | conversa, com aviso, na sala |
| 2ª | a pessoa que coordena “está de férias” |
| 3ª | começa **sem aviso**, com uma ligação ao plantão |
| 4ª | parte técnica: restaurar um sistema de verdade, em ambiente separado |

Duas vezes por ano bastam para a maioria. A cada uma, mude a história: conta invadida, fornecedor invadido, notebook perdido.

:::nota
Deixe claro, no começo e no fim, que é um **exercício**. Se alguém de fora ouvir “perdemos os dados dos alunos”, o boato corre. E, se um incidente real começar no meio, combinem uma frase para parar tudo.
:::

## Histórias prontas

A agência americana [CISA](https://www.cisa.gov/resources-tools/services/cisa-tabletop-exercise-packages) publica pacotes de exercícios gratuitos, com roteiro e formulários. Estão em inglês, e são fáceis de adaptar.

> [!nao] Exercício para mostrar que está tudo bem
>
> Se ninguém tropeçou, a história foi fácil demais. Um bom exercício deixa o grupo um pouco desconfortável e com três tarefas.

> [!atencao] Comece pequeno
>
> Na reunião de segunda, dez minutos: “o portal saiu do ar e tem uma mensagem estranha na tela. Quem faz o quê?”. Já é um exercício de mesa.
