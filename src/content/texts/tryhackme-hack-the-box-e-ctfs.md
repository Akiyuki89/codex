> [!definicao]
>
> **Plataformas de treino** oferecem alvos montados para estudo, com permissão para testar dentro das regras. Um **CTF**, *Capture The Flag*, é um jogo de enigmas de segurança. Cada enigma esconde um texto, a **bandeira** (*flag*), que prova que você resolveu.

> [!analogia] A academia de escalada
>
> Quem quer escalar pode começar na **montanha**, sozinho. Ou em uma **academia**: parede montada, colchão no chão, corda revisada e trilhas marcadas por cor, da fácil à difícil. O esforço é seu nos dois casos. A diferença é que, na academia, cair **faz parte**. E a parede tem dono, com regras na entrada.

```animacao
academia-de-escalada-cy
```

## Por que usar, mesmo tendo laboratório

| | Laboratório em casa | Plataforma |
| --- | --- | --- |
| Quem isola o alvo | Você | Eles |
| Memória do seu computador | Muita | Pouca |
| Permissão | É tudo seu | Dada pelas regras do site |
| Você aprende a montar | **Sim** | Não |
| Funciona sem internet | Sim | Não |

Os dois se completam. Montar ensina infraestrutura. A plataforma dá variedade.

## Qual combina com você

| Plataforma | Estilo | De graça |
| --- | --- | --- |
| [TryHackMe](https://tryhackme.com/free-rooms) | Passo a passo, com explicação. Bom começo | Centenas de salas, com conta gratuita |
| [PortSwigger Web Security Academy](https://portswigger.net/web-security) | Aulas e laboratórios de falhas **web** | Sim |
| [Hack The Box](https://www.hackthebox.com/) | Desafios com pouca ajuda, e uma academia à parte | Uma parte |

Os planos mudam. Confira no site antes de pagar.

## E para quem quer defender?

Não é só ataque. Procure por estes temas:

- **Análise de logs:** achar o acesso estranho no meio de milhares
- **Tráfego de rede:** abrir uma captura e contar o que houve
- **Perícia digital:** reconstruir os passos a partir de um disco
- **SOC:** decidir quais alertas merecem atenção. No Hack The Box, os casos de investigação se chamam **Sherlocks**

## Os tipos de enigma em um CTF

| Categoria | Pergunta por trás | Ensina para a defesa |
| --- | --- | --- |
| Web | O que esta aplicação confia sem conferir? | Revisar código |
| Criptografia | Como esta proteção foi mal usada? | Escolher bem as peças |
| Perícia (*forensics*) | O que aconteceu aqui? | Investigar incidentes |
| Engenharia reversa | O que este programa faz? | Analisar algo suspeito |
| OSINT | O que está público sobre isto? | Saber o que a empresa expõe |

No formato ***jeopardy***, há um quadro de enigmas com pontos. No **ataque e defesa**, cada equipe cuida de um servidor e precisa corrigi-lo no ar. Para aprender, comece pelo primeiro.

## Entrar com higiene

A sua máquina vai conversar com a rede da plataforma, onde há outros alunos. O próprio [Hack The Box](https://help.hackthebox.com/en/articles/12325897-hack-the-box-platform-rules) recomenda uma máquina **dedicada**, e não o seu computador de trabalho.

- [ ] Uma VM só para isso, com [snapshot](/conceitos/snapshots-voltar-no-tempo) limpo
- [ ] Firewall ligado, e nada seu escutando na rede da VPN
- [ ] Senha única para a plataforma, e segundo fator
- [ ] VPN desligada ao terminar
- [ ] Nenhum teste fora do endereço indicado

Se a plataforma oferece uma máquina no navegador, melhor ainda: nada roda aí.

## O que se pode publicar

Escrever a sua solução ajuda você e os outros. Mas publicar a resposta de um desafio **ativo** estraga o jogo e quebra as regras. No Hack The Box, vale para máquinas aposentadas e para uma lista de conteúdos. Leia a regra de cada lugar. Na dúvida, publique o que você **aprendeu**, sem a bandeira.

> [!nao] Copiar a solução para subir no ranking
>
> O ponto fica, e o aprendizado não. Em uma entrevista, a segunda pergunta já revela. Travou por uma hora? Leia **só o começo** de uma solução, feche e continue.

> [!atencao] Avise antes de usar a internet dos outros
>
> Na rede da escola ou do trabalho, uma VPN de treino parece tráfego suspeito, e a equipe de segurança vai investigar **você**. Peça permissão, ou use a sua conexão.
