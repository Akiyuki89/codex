> [!definicao]
>
> A **kill chain** descreve um ataque como uma **sequência** de fases. O **modelo diamante** descreve cada evento por **quatro pontas** ligadas: adversário, capacidade, infraestrutura e vítima.

> [!analogia] A pipa e a linha
>
> Olhe uma pipa. As **quatro pontas** são presas por varetas: puxe uma, e as outras vêm junto. Se você acha só um pedaço no telhado, já imagina o formato do resto. Agora olhe a **linha**, com seus nós: um depois do outro, da mão até o céu. Corte em **qualquer** nó, e a pipa não chega lá em cima. A pipa é o diamante. A linha é a kill chain.

```animacao
pipa-e-a-linha-cy
```

## A linha: sete fases

A [Lockheed Martin](https://www.lockheedmartin.com/en-us/capabilities/cyber/cyber-kill-chain.html) publicou o modelo em 2011. Para cada fase, a pergunta da defesa:

| Fase | O que acontece | O que a escola pode fazer |
| --- | --- | --- |
| **1. Reconhecimento** | Estuda o alvo | Expor menos |
| **2. Preparação** | Monta o que vai usar | Quase nada: é fora daqui |
| **3. Entrega** | Chega até nós | Filtro de e-mail, treino |
| **4. Exploração** | Uma falha é usada | Atualizar |
| **5. Instalação** | Fica na máquina | Lista de programas permitidos |
| **6. Comando** | Recebe ordens | Fechar a saída |
| **7. Objetivo** | Copia, cifra, apaga | Segmentar, ter cópias |

A ideia central: a defesa não precisa acertar **todas**. Precisa interromper **uma**, de preferência cedo.

## A pipa: quatro pontas

O [modelo diamante](https://www.activeresponse.org/wp-content/uploads/2013/07/diamond.pdf) é de 2013. Aplicado ao caso do portal:

| Ponta | Pergunta | No caso |
| --- | --- | --- |
| **Adversário** | Quem? | Não sabemos |
| **Capacidade** | Com o quê? | Arquivo que roda a cada 10 minutos |
| **Infraestrutura** | Por onde? | `cdn-imagens.example.net`, um IP de VPN |
| **Vítima** | Contra quem? | O portal; antes, a conta do Rui |

Uma ponta vazia é normal. Escreva “não sabemos” e siga.

## Andar pelas varetas

A utilidade aparece quando você **salta** de uma ponta para outra:

**Cada resposta abre uma pergunta**

```fluxo
Vítima: o que o portal contatou?
Infraestrutura: quem mais falou com esse domínio?
Outra vítima: sec-03. O que há nela?
Capacidade: o mesmo arquivo. Onde mais?
```

Foi de um servidor para um domínio, dele para um segundo computador, e daí para um arquivo. Quatro passos, sem saber nada sobre o adversário.

## Os dois juntos

Faça **um diamante por fase**. Colocados em fila, mostram onde falta informação:

| Fase | Capacidade | Infraestrutura | Vítima |
| --- | --- | --- | --- |
| Entrega | ? | ? | Rui |
| Exploração | Senha válida | 198.51.100.7 | VPN |
| Instalação | Tarefa `atualiza` | — | portal |
| Comando | Chamada a cada 5 min | cdn-imagens | sec-03 |

Os sinais de interrogação são a **lista de trabalho**: como a senha do Rui foi parar na mão de outro?

## Qual usar

| Quero | Use |
| --- | --- |
| Explicar à direção | Kill chain: sete palavras |
| Investigar e ligar casos | Diamante |
| Escrever detecções | [ATT&CK](/conceitos/mitre-attack) |

- [ ] Cada caso grande termina com a tabela por fase
- [ ] As interrogações viraram perguntas com dono
- [ ] Anoto em qual fase **percebemos** o ataque
- [ ] De um ano para o outro, essa fase vem ficando mais cedo

> [!nao] Preencher a ponta do adversário por ansiedade
>
> “Deve ser aquele grupo do jornal.” Uma ponta inventada puxa as outras três para o lado errado.

> [!atencao] A linha reta é uma simplificação
>
> O modelo de 2011 foi pensado para um arquivo malicioso que chega por e-mail. Quem entra com senha roubada pula fases. Quem ataca a nuvem talvez nunca “instale” nada. Fase vazia não é erro seu.
