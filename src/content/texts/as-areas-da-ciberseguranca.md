> [!definicao]
>
> A **cibersegurança** reúne profissões bem diferentes. Algumas passam o dia em investigação, outras em código, outras em reunião. O que têm em comum é a pergunta: “o que pode dar errado, e o que fazemos a respeito?”

> [!analogia] Os trabalhos do circo
>
> No **circo**, todo mundo vê o trapezista. Mas alguém **monta a lona**. Alguém confere os **nós** antes de cada salto. Alguém fica embaixo **olhando a rede**. Alguém cuida da **licença** e do dinheiro. E há quem pule de propósito, no ensaio, para ver se a rede **aguenta**. Sem o trapezista, não há show. Sem os outros, há um show **só**.

```animacao
trabalhos-do-circo-cy
```

## Os times de cor

| Time | Faz | Entrega |
| --- | --- | --- |
| **Red team** | Testa como um atacante, com autorização | Relatório do que conseguiu e como corrigir |
| **Blue team** | Vigia, detecta e responde | Alertas tratados, incidentes contidos |
| **Purple team** | Põe os dois na mesma mesa | Detecções que **funcionam** |

O roxo é menos um time e mais um jeito de trabalhar. Um mostra o que faria, o outro confere se veria.

## Muito além das cores

| Área | Um dia comum | Combina com quem gosta de |
| --- | --- | --- |
| **SOC**, centro de operações | Ler alertas, separar o que importa | Investigar, rotina com surpresas |
| **Resposta a incidentes** | Conter, montar a linha do tempo | Pressão, método |
| **Perícia digital** | Examinar evidências, escrever laudo | Paciência, precisão |
| **Segurança de aplicações** | Revisar código, ajudar programadores | Programar, ensinar |
| **DevSecOps** e nuvem | Automatizar proteções | Construir, infraestrutura |
| **Identidade** | Quem entra e o que pode | Organização, processos |
| **Teste de invasão** | Testar sistemas e **escrever relatório** | Quebra-cabeças, escrita |
| **Governança e risco** | Normas, auditoria, políticas | Conversa, visão do todo |
| **Privacidade** | LGPD na prática | Leis, pessoas |
| **Conscientização** | Treinar e apoiar equipes | Ensinar, comunicar |
| **Inteligência de ameaças** | Pesquisar grupos e tendências | Ler, ligar pontos |

Repare em quantas linhas a palavra “escrever” cabe. Quem escreve bem se destaca em qualquer uma.

## Pessoas trocadas em miúdos

Voltando à escola fictícia, na manhã em que o portal parou:

**Quem faz o quê**

```fluxo
SOC: percebe o alerta e chama
Resposta: isola o servidor
Perícia: guarda as evidências
Aplicações: acha a falha no código
DevSecOps: publica a correção
Governança: avisa a direção e a ANPD
Conscientização: conversa com a equipe
```

Em uma organização pequena, são **duas pessoas** fazendo tudo. Em um banco, são duzentas. Começar no lugar pequeno ensina um pouco de cada coisa.

## Como escolher

Ninguém sabe no primeiro mês. Experimente uma atividade de cada tipo e note em qual você **perde a hora**:

- [ ] Procurar algo estranho em um [arquivo de log](/conceitos/analisar-logs-com-python)
- [ ] Achar a falha em [vinte linhas de código](/conceitos/ler-codigo-procurando-falhas)
- [ ] Deixar um servidor [mais forte](/conceitos/reforcar-a-configuracao-hardening)
- [ ] Preencher uma [modelagem de ameaças](/conceitos/modelagem-de-ameacas-com-stride) com um amigo
- [ ] Resolver um [desafio de CTF](/conceitos/como-resolver-um-ctf)
- [ ] Explicar a um parente como criar uma passkey

A resposta costuma surpreender. Muita gente chega pelo red team e se encontra na defesa.

## Mapas oficiais

O governo dos Estados Unidos mantém o [NICE Framework](https://www.nist.gov/itl/applied-cybersecurity/nice/nice-framework-resource-center), que descreve funções, tarefas e conhecimentos. Está em inglês e é ótimo para traduzir vagas: os nomes mudam de empresa para empresa, e as **tarefas** se repetem.

O módulo de Carreira, no fim do curso, trata de currículo, certificações e entrevista.

> [!nao] Escolher pelo filme
>
> O teste de invasão tem fama, e metade do tempo dele é conversa, contrato e relatório. Leia **três relatórios públicos** antes de decidir. Se achar a leitura gostosa, é um bom sinal.

> [!atencao] Não precisa vir da computação
>
> Há gente excelente que veio do direito, do jornalismo, da enfermagem e do atendimento. Quem já lidou com público sabe explicar e ouvir, e isso não se aprende em uma ferramenta. O que você já sabe **conta**.
