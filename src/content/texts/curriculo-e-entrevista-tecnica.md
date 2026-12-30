> [!definicao]
>
> Uma **entrevista técnica** em segurança costuma misturar três partes: conversa sobre a sua história, perguntas de base e um **caso**, em que alguém descreve uma situação e quer ouvir o seu raciocínio.

> [!analogia] O teste para o coral
>
> Ninguém pede que você cante a ópera inteira. Tocam uma nota e pedem que repita. Tocam outra, mais difícil, e olham o que você faz quando erra: se para, se ri, se ajusta. A regente está escolhendo alguém para ensaiar junto toda terça.

```animacao
teste-para-o-coral
```

## O currículo de uma página

A ordem, para quem está começando:

1. nome, cidade, contato, link do portfólio;
2. duas linhas sobre o que você busca;
3. **projetos**, com resultado;
4. experiência, traduzida;
5. formação e certificação;
6. idiomas e ferramentas, sem barrinhas de porcentagem.

Não coloque CPF, endereço completo, foto ou estado civil. Um currículo circula por muitas mãos, e quem é da área deveria ser o primeiro a cuidar disso.

## Cinco linhas, antes e depois

| Fraca | Forte |
| --- | --- |
| “Conhecimento em Linux” | “Administro 2 servidores Linux de laboratório, com atualização e registros centralizados” |
| “Estudei SIEM” | “Escrevi 5 regras de detecção e medi os alarmes falsos em 30 dias de registro” |
| “Atendimento ao público” | “Confiro a identidade de 40 pessoas por dia antes de entregar documentos” |
| “Proativo e dinâmico” | (apague) |
| “Inglês intermediário” | “Leio relatórios técnicos em inglês; converso com pausas” |

A fórmula é *verbo + o que + quanto ou para quê*. O número pode ser pequeno. Ele só não pode ser inventado.

Muita empresa filtra por palavras. Leia o anúncio e use **as mesmas palavras** para o que você realmente tem. Se diz “resposta a incidentes” e você escreveu “tratamento de ocorrências”, troque.

## A base que quase sempre cai

Treine a resposta em voz alta, em um minuto, sem jargão:

- O que acontece quando digito um endereço e aperto Enter?
- Qual a diferença entre TCP e UDP? E entre autenticar e autorizar?
- O que é um *hash*, e por que não serve para esconder um CPF?
- Que tipo de coisa um firewall não vê?
- Conte uma falha ou um incidente que saiu na imprensa e o que você faria diferente.

Se em alguma você só sabe a frase decorada, já sabe o que estudar esta semana.

## O caso

*“São 9h. Um alerta diz que a conta de uma pessoa do financeiro entrou de outro país. O que você faz?”*

Não existe resposta única. Quem avalia presta atenção na **ordem**:

| Etapa | O que dizer em voz alta |
| --- | --- |
| **perguntar** | “Ela está viajando? A empresa usa VPN que sai por outro país?” |
| **verificar** | “Olho as entradas anteriores, o tipo de segundo fator e o que a conta fez depois.” |
| **decidir** | “Se houver ação estranha, encerro as sessões antes de terminar a investigação.” |
| **comunicar** | “Ligo para a pessoa, por telefone, e aviso quem responde pelo turno.” |
| **registrar** | “Anoto horários e o que fiz.” |
| **melhorar** | “Depois proponho exigir passkey no financeiro.” |

Compare com a resposta apressada, *“bloqueio a conta e troco a senha”*. Ela não está errada, só não mostra que você pensou no custo de bloquear o financeiro no dia do pagamento.

Treine com as missões desta trilha. Peça a alguém que leia o começo e pergunte *“e agora?”*.

## Quando você não sabe

É o momento mais importante da entrevista, e vai acontecer. Três partes:

> “Não conheço essa ferramenta. Pelo que você descreveu, parece fazer o papel de X, que já usei. Eu começaria olhando Y na documentação. É por aí?”

Honestidade, ponte e próximo passo. Inventar é a única resposta que encerra a conversa, porque quem mente sobre uma ferramenta mente sobre um incidente.

## Teste para fazer em casa

- [ ] Tem prazo e tamanho razoáveis? Algumas horas, sim. Uma semana de trabalho útil para a empresa, não.
- [ ] O alvo é um laboratório deles, com autorização **escrita**?
- [ ] Entregue menos coisas, mais explicadas.
- [ ] Diga o que faria com mais tempo.
- [ ] Se usou inteligência artificial, diga onde, conforme a regra que deram.

E desconfie de “recrutador” que manda um projeto para baixar e rodar na sua máquina, ou pede dados bancários antes de contrato. Há golpes feitos exatamente para quem procura emprego em tecnologia. Abra em máquina virtual, ou não abra.

## As suas perguntas

Você também escolhe. Pergunte:

- Como é o plantão? É pago? Quantas vezes o telefone tocou no mês passado?
- Quem me ensina nos três primeiros meses?
- Conte o último incidente. O que mudou depois?
- O que faria vocês dizerem, daqui a seis meses, que deu certo me contratar?

Se a terceira resposta for uma lista de culpados, você acabou de aprender muito sobre a empresa.

## Depois do não

Vai haver muitos. Escreva, no mesmo dia, as perguntas que você não respondeu bem. Mande um agradecimento curto. Em dez entrevistas, essas anotações viram o melhor roteiro de estudo que existe, feito sob medida.

> [!nao] Injustiças existem
>
> Silêncio de recrutador, vaga já decidida e preconceito são reais e não medem você. Leve o que for aprendizado e deixe o resto lá.

> [!atencao] Grave-se uma vez
>
> Responda ao caso das 9h no gravador do celular. Ouvir é desconfortável e conserta em uma noite o que um mês de leitura não conserta.

## Fontes

- [NICE Framework, do NIST: tarefas e habilidades por função](https://www.nist.gov/itl/applied-cybersecurity/nice/nice-framework-resource-center)
- [CERT.br: golpes na internet](https://cartilha.cert.br/)
