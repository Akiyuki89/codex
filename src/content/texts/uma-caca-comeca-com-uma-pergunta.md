> [!definicao]
>
> Uma **hipótese de caça** é uma frase que pode ser **testada** com os seus registros. Ela diz o que alguém teria feito, onde, e qual rastro isso teria deixado.

> [!analogia] Os óculos da avó
>
> A avó perdeu os óculos. O neto sai abrindo **tudo**: geladeira, armário, máquina de lavar. Uma hora depois, nada. A avó senta e pensa: “eu li o jornal **de manhã**, no **sofá**. Se caíram, estão entre as **almofadas**”. Olha ali e acha. E se não achasse? Também aprendeu algo: no sofá **não estão**. O neto, que abriu tudo, não sabe dizer nem onde já olhou.

```animacao
oculos-da-avo-cy
```

## Da ideia vaga à pergunta

| Vaga | Testável |
| --- | --- |
| Será que fomos invadidos? | Alguma conta entrou na VPN de um país onde ninguém nosso está, nos últimos 30 dias? |
| Vamos olhar os servidores | Algum servidor tem uma tarefa agendada que os outros iguais não têm? |
| Tem algo estranho na rede? | Alguma máquina fala com o mesmo endereço em intervalos regulares, dia e noite? |

A coluna da direita tem uma qualidade rara: dá para responder **não**.

## Quatro peças: ABLE

O método PEAK, criado pela equipe SURGe da Splunk, sugere preencher quatro campos:

| Letra | Pergunta | Exemplo da escola |
| --- | --- | --- |
| **A**ctor | Quem? | Quem roubou uma senha de professor |
| **B**ehavior | Fazendo o quê? | Cria regra que esconde e-mails |
| **L**ocation | Onde? | Caixas de correio da secretaria e dos professores |
| **E**vidence | Que rastro fica? | Evento de criação de regra, com data e endereço |

O “quem” é opcional. Muitas caças ótimas não sabem nem precisam saber.

## A ficha antes de começar

```text caca-011.md
HIPÓTESE   Alguém com a senha de um professor criou regra de e-mail
           que move mensagens para uma pasta escondida
POR QUÊ    Duas escolas da região relataram isso em novembro
ONDE       212 caixas de correio, últimos 90 dias
RASTRO     Evento de regra nova. Temos? SIM, desde setembro
           Ou seja: só 90 dias. Antes disso, não sei
NORMAL     Regras que movem boletins para pastas com nome claro
SUSPEITO   Pasta com nome de um ponto, ou regra que apaga avisos
TEMPO      2 horas. Se achar algo: parar e chamar a Marta
```

A linha **RASTRO** traz a limitação escrita. Isso evita prometer mais do que a caça consegue dizer.

## Três jeitos de caçar

**Por onde entrar**

```fluxo
Hipótese: suspeito de um comportamento
Costume: descrevo o normal e olho o que sobra
Modelo: um programa separa candidatos
```

**Comece pelo costume** se você ainda não conhece bem o ambiente. Nas primeiras vezes, quase tudo que sobra é configuração esquecida, e arrumar isso já é ganho.

## De onde tirar a próxima

- **O que aconteceu com os vizinhos:** mesma cidade, mesmo setor
- **O que mudou aqui:** servidor novo, fornecedor novo, gente que saiu
- **O que nenhum alerta cobre:** a lista de lacunas do [ATT&CK](/conceitos/cobertura-no-attack-sem-se-enganar)
- **O que mais dói perder:** as notas, a folha, as cópias

Guarde uma fila. Dê a cada ideia duas notas de 1 a 3: **quanto dói** e **temos o registro?** Multiplique. Comece pelo maior número.

## O que “não achei” quer dizer

Depende do que veio antes:

| Situação | Conclusão honesta |
| --- | --- |
| Registro completo, busca testada | “Neste lugar e período, não aconteceu” |
| Registro de só metade das máquinas | “Na metade que vejo, não achei” |
| Busca nunca testada | “Não sei” |

Para testar a busca, crie você mesmo um caso inofensivo: uma regra de e-mail na **sua** caixa. A busca encontrou? Então o silêncio dela significa algo.

- [ ] A frase cabe em duas linhas e pode dar “não”
- [ ] Sei em qual registro procurar, e desde quando ele existe
- [ ] Escrevi o que é normal **antes** de olhar
- [ ] Testei a busca com um caso meu
- [ ] Marquei a hora de parar

> [!nao] Mudar a pergunta para combinar com a resposta
>
> Você procurava regras de e-mail, não achou, e termina escrevendo sobre logins. Feche a primeira caça como ela foi. A ideia nova entra na fila, com ficha própria.

> [!atencao] A primeira explicação seduz
>
> Ao ver algo estranho, a cabeça logo monta uma história de invasão. Escreva pelo menos **duas** explicações, sendo uma sem invasor. Depois procure o que derruba cada uma.
