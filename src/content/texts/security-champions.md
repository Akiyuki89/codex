> [!definicao]
>
> Um ***security champion*** é uma pessoa do próprio time de desenvolvimento que **se interessa** por segurança e recebe tempo, treinamento e um canal direto com quem é da área. Não muda de cargo. É a primeira a quem o time pergunta.

> [!analogia] A monitora do ônibus
>
> A diretora não consegue ir em doze ônibus. Em cada um, há uma criança mais velha que sabe onde fica o estojo de primeiros socorros e tem o telefone da secretaria. Ela não é médica nem guarda. E continua indo à excursão para **se divertir**, como as outras.

```animacao
monitora-do-onibus
```

## A conta

É comum haver uma pessoa de segurança para dezenas, às vezes centenas, que programam. Ela não consegue revisar tudo, nem conhecer cada sistema. O champion conhece **aquele** código e está na reunião em que a decisão é tomada.

## O que faz, e o que não faz

| Faz | Não faz |
| --- | --- |
| conduz a [conversa de ameaças](/conceitos/modelar-ameacas-com-o-time) | aprova ou veta sozinho |
| dá o primeiro olhar nas mudanças sensíveis | revisa tudo de todos |
| traduz os alertas das ferramentas | corrige as falhas dos outros |
| avisa a segurança quando algo muda | responde pelo incidente |
| leva novidades ao time | dá sermão |

Combine a coluna da direita com a mesma clareza da esquerda.

## Escolher

- **Voluntário.** Indicado à força, some em dois meses.
- Curiosidade pesa mais que experiência. A técnica se ensina.
- Alguém que o time **ouve**. Nem sempre é a pessoa mais antiga.
- Um substituto. Férias existem.

## Tempo

A conta que mais mata programas: o papel é “nas horas vagas”. Horas vagas não existem. Combine com a gerência, por escrito:

```text acordo.md
PROGRAMA DE CHAMPIONS                               vale por 6 meses, renovável
Pessoa:        Duda (time do Portal)        substituto: Caio
Tempo:         4 horas por semana, tiradas do planejamento do time
Gerência:      Marta concorda e conta na avaliação
Segurança dá:  1 encontro por mês, treinamento, resposta em 1 dia útil
Champion dá:   conversa de ameaças nas tarefas sensíveis; primeira leitura
               dos alertas; um resumo de 5 linhas por mês
Pode sair:     a qualquer momento, sem precisar justificar
```

A última linha faz gente aceitar.

## Os primeiros noventa dias

| Mês | O quê |
| --- | --- |
| 1 | conhecer os sistemas do time; ler três incidentes antigos |
| 2 | conduzir uma conversa de ameaças, com alguém ao lado |
| 3 | escolher **uma** melhoria e entregar |

Uma por trimestre já é muito. O exemplo vence o discurso.

## O encontro mensal

Uma hora, sempre com a mesma forma:

1. uma falha **nossa**, contada sem nomes (20 min);
2. alguém mostra um truque ou ferramenta (15 min);
3. o que está travando vocês? (15 min);
4. a melhoria do mês (10 min).

Se virar uma lista de cobranças, a frequência cai. É a única métrica que você precisa olhar no começo: **eles voltam?**

## Medir sem estragar

| Boa medida | Medida que estraga |
| --- | --- |
| tarefas sensíveis que tiveram conversa | número de falhas achadas por pessoa |
| tempo para corrigir uma falha | “zero vulnerabilidades” |
| dúvidas feitas à segurança (**subir** é bom) | presença obrigatória |

Contar falhas por champion faz a pessoa parar de registrá-las, ou brigar com o próprio time.

## Agradecer

Não é preciso prêmio caro. Funcionam: o nome citado na reunião geral, com o que fez; um curso ou evento pago; o papel escrito na avaliação anual; um caminho para quem **quiser** ir para a área.

## Começar pequeno

Dois times, seis meses. Escolha os que têm vontade, e não os piores. O terceiro vai pedir para entrar.

- [ ] Acordo assinado pela gerência
- [ ] Canal direto, com prazo de resposta
- [ ] Material inicial: este módulo serve
- [ ] Encontro na agenda, até o fim do semestre
- [ ] Data para avaliar se vale continuar

> [!nao] O depósito de problemas
>
> “Fala com a Duda, ela é a de segurança.” Quando tudo é dela, ela pede para sair. Segurança continua sendo de **todos**; ela só ajuda a enxergar.

> [!atencao] Empresa de cinco pessoas?
>
> Reveze. Cada um cuida do assunto por três meses. Em pouco mais de um ano, todos entendem.
