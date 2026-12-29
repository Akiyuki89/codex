> [!definicao]
>
> O **MITRE ATT&CK** é uma base **pública e gratuita** que descreve como atacantes reais agem, com base em casos observados. Cada item tem um **código**, uma descrição, exemplos, ideias de detecção e formas de se proteger.

> [!analogia] O livro de jogadas do xadrez
>
> No **xadrez**, as jogadas famosas têm nome. Quando alguém diz “abertura espanhola”, todos na sala veem o **mesmo** tabuleiro na cabeça. O livro não joga por você. Mas mostra o que já foi tentado **milhares** de vezes e qual resposta costuma funcionar. Quem decora o livro inteiro e não olha para o **próprio tabuleiro** perde do mesmo jeito.

```animacao
livro-de-xadrez-cy
```

## O tamanho dele

Lemos o arquivo oficial da matriz para empresas, versão **20.2**, de dezembro de 2026:

| | Quantos |
| --- | --- |
| Táticas | 15 |
| Técnicas | 227 |
| Subtécnicas | 479 |

A versão recente dividiu a antiga *Defense Evasion* em duas: **Stealth**, que é não ser visto, e **Defense Impairment**, que é estragar as defesas. Textos mais velhos ainda falam em 14 táticas.

## Como ler um item

Um exemplo que aparece em vários artigos do curso:

| Campo | Conteúdo |
| --- | --- |
| **Código** | T1136.001 |
| **Nome** | *Create Account: Local Account* |
| **Tática** | Persistência: poder voltar depois |
| **O que é** | Criar uma conta na própria máquina |
| **Detectar** | Conta nova fora da automação |
| **Reduzir** | Menor privilégio, MFA para administradores |

O ponto no código separa a técnica, T1136, da subtécnica, 001.

## Três usos que valem a pena

**Dar nome.** “Uma conta nova, T1136.001” é entendido por qualquer equipe, em qualquer ferramenta.

**Achar buracos.** Para o portal da escola, escolhemos dez técnicas prováveis e perguntamos: se acontecer hoje, eu veria?

| Técnica | Impede | Percebe | Situação |
| --- | --- | --- | --- |
| Conta válida roubada, T1078 | Passkey | País novo | Bom |
| Conta nova, T1136 | Menor privilégio | Regra Sigma | Bom |
| Apagar cópias, T1490 | Backup que não se apaga | Alerta de falha | Bom |
| Saída por serviço web, T1567 | Nada | **Nada** | **Buraco** |

**Priorizar.** O buraco da última linha é o próximo trabalho.

O [ATT&CK Navigator](https://mitre-attack.github.io/attack-navigator/) pinta a matriz com cores e roda no navegador.

## Verde que engana

- Uma regra que cobre **um** jeito de fazer a técnica não cobre a técnica.
- A ferramenta “cobre 90% do ATT&CK” no folheto. Peça para mostrar **na sua rede**.
- Nem toda técnica dá para detectar. Reconhecimento na internet acontece fora da sua casa.

Marque três níveis: **não vejo**, **vejo nos logs**, **recebo alerta testado**. Só o último é verde.

- [ ] Escolhi de dez a quinze técnicas, e não duzentas
- [ ] Cada uma tem dono e situação
- [ ] As marcadas de verde foram **testadas** neste semestre
- [ ] Anotei a versão da matriz usada

> [!nao] Tratar como lista de tarefas
>
> Ninguém termina o ATT&CK. Ele descreve o que **existe** no mundo, e não o que ameaça você. Escolha pelo que protege e por quem viria atrás.

> [!atencao] Os códigos mudam
>
> Técnicas são divididas, juntadas e aposentadas. Se as suas regras guardam códigos, reveja a cada versão nova. São poucas por ano.
