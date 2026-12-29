> [!definicao]
>
> As **regras do laboratório** respondem, antes de começar, a quatro perguntas: **de quem é** este sistema, **quem autorizou**, **até onde** posso ir e **quando paro**. Se uma delas não tem resposta, o teste não começa.

> [!analogia] As plantas do vizinho
>
> O vizinho viaja e entrega a **chave**: “regue as plantas no sábado”. Você pode entrar, pode ir à varanda, pode usar a torneira. Não pode abrir as gavetas, nem entrar na terça, nem emprestar a chave ao primo. A porta estava aberta para você, mas **para aquilo**. E, se notar um vazamento na cozinha, você **avisa**. Não começa a quebrar a parede.

```animacao
plantas-do-vizinho-cy
```

## O que diz a lei

O artigo **154-A** do Código Penal nasceu com a [Lei 12.737/2012](https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2012/lei/l12737.htm), a Lei Carolina Dieckmann, e ficou mais duro com a [Lei 14.155/2021](https://www2.camara.leg.br/legin/fed/lei/2021/lei-14155-27-maio-2021-791396-publicacaooriginal-162901-pl.html):

> Invadir dispositivo informático de uso alheio, conectado ou não à rede de computadores, com o fim de obter, adulterar ou destruir dados ou informações sem autorização expressa ou tácita do usuário do dispositivo ou de instalar vulnerabilidades para obter vantagem ilícita. Pena: reclusão, de 1 a 4 anos, e multa.

Repare em **“de uso alheio”** e **“autorização”**. A pena aumenta se houver prejuízo econômico. Há outras regras em volta, como a LGPD, quando existem dados de pessoas.

Este artigo ensina o básico para você não errar por ignorância. Não substitui um advogado.

## Posso ou não posso?

| Situação | Resposta |
| --- | --- |
| A minha VM, na minha rede isolada | Pode |
| Um alvo do TryHackMe, dentro das regras de lá | Pode |
| O Wi-Fi do vizinho, “só para ver se é seguro” | **Não** |
| O site da minha escola, porque estudo lá | **Não**, sem autorização por escrito |
| O sistema da empresa em que trabalho | Só com autorização de quem **pode** autorizar |
| Um site com programa de recompensa | Só o que está no escopo publicado |
| Um servidor que aluguei na nuvem | Leia antes as regras do provedor |

Ser fácil não é permissão. Estar aberto não é permissão. A intenção boa também não.

## A folha que vem antes da ferramenta

Mesmo no laboratório de casa, preencha. É treino para o dia em que for a sério:

```text autorizacao.md
Sistema:        portal de treino, em 10.66.50.0/24
Dono:           (nome e contato)
Autorizado por: (quem tem poder para isso) em (data), por escrito
Pode:           testes na aplicação "alvo", com contas criadas para isso
Não pode:       derrubar o serviço, ler dados de pessoas, sair da rede 10.66.50.0/24
Quando:         de (data e hora) até (data e hora)
Pare se:        o serviço ficar lento, aparecer dado real, sair do escopo
Avise:          (nome, telefone), a qualquer hora
Ao terminar:    apagar contas de teste e evidências em (prazo)
```

O campo **Pare se** é o mais esquecido, e o que mais salva. Decidir na calma é melhor do que decidir no susto.

## No seu próprio laboratório

- [ ] A rede foi testada e está [isolada](/conceitos/rede-isolada-para-estudos)
- [ ] O computador é seu, e não da escola nem do trabalho
- [ ] Nenhum dado real: nem planilha de cliente, nem backup, nem foto
- [ ] Quem divide a casa e a internet com você sabe do laboratório
- [ ] Os alvos são desligados ao terminar

## Se você tropeçar em uma falha

Acontece: o site mostra o pedido de outra pessoa quando você só queria ver o seu.

**O caminho de quem age certo**

```fluxo
Pare no ponto em que percebeu
Não confirme “só mais uma vez”
Anote a data, o endereço e o que apareceu
Não guarde dados de ninguém
Avise o dono por um canal oficial
Espere a correção antes de comentar
```

Procure um arquivo `/.well-known/security.txt` no site: muitas empresas publicam ali o contato de segurança. Se não houver resposta, o [CERT.br](https://www.cert.br/) orienta sobre a notificação de incidentes no Brasil.

> [!nao] Pedir dinheiro para contar a falha
>
> “Achei um problema, me pague e eu conto” parece ameaça, e pode ser tratado como tal. Recompensa só existe quando a empresa **oferece antes**, em um programa publicado.

> [!atencao] Autorização de quem não manda não vale
>
> O colega de TI disse que “tudo bem”? Pergunte se ele pode assinar por aquele sistema. Se o servidor é de um fornecedor, a permissão do cliente talvez não baste. Peça por escrito e guarde junto das suas [anotações](/conceitos/anotar-e-documentar).
