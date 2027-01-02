> [!definicao]
>
> O **dia de simulação** (*game day*) é um exercício com hora marcada: alguém provoca um problema, e o time responde **como se fosse real**, com o roteiro, os acessos e o telefone de verdade. O [experimento](/conceitos/o-primeiro-experimento-na-aws) mostra se o sistema aguenta. Este dia mostra se as **pessoas** conseguem.

> [!analogia] A peça sem o ator principal
>
> Uma semana antes da estreia, a diretora avisa no meio do ensaio: "o protagonista perdeu a voz. **Agora.** Continuem". Descobre-se que o substituto não sabe a cena três, que a roupa não serve e que só o protagonista tem a chave do armário. Na plateia, a assistente não fala nada: **anota**.

```animacao
peca-sem-o-ator-principal-aws
```

## Os papéis

| Papel | Faz | Não faz |
|---|---|---|
| **Quem conduz** | prepara o cenário, provoca a falha, pode encerrar | dar dicas |
| **Quem observa** | anota hora e frase de tudo o que acontece | responder perguntas |
| **Quem responde** | o plantão de verdade | adivinhar o que o condutor quer |
| **Quem fala com o cliente** | escreve os avisos, com aparência de reais | publicar fora do canal do ensaio |

E um quinto, ausente de propósito: a **pessoa que sabe tudo**. Ela fica em outra sala. Se o time só resolve com ela, você achou o primeiro defeito, e ele é dos grandes.

## Escolher o cenário

```ramos
Por qual história começar?
O time nunca fez isso -> "o banco foi apagado às 14h": todos restauram juntos
Já restaurou uma vez -> "uma zona está com erros": sair dela
Tem segunda região -> "São Paulo sem previsão": trocar de região
Fez tudo isso -> "uma chave vazou": segurança, com a parte jurídica na sala
```

Use o que já deu errado na sua empresa ou nas [quedas públicas](/conceitos/licoes-para-o-seu-sistema-na-aws). Cenário inventado demais vira jogo.

## O dia

**Terça, das 9h às 12h**

```fluxo
9h00 Abertura | regras, botão de parar, aviso às outras equipes
9h15 Falha | o condutor age e anota o segundo
9h15 em diante Resposta | o time percebe sozinho, ou não percebe
10h45 Limite | resolvido ou não, para
10h50 Volta | o ambiente fica como estava, conferido
11h10 Conversa | o que houve, na ordem, sem procurar culpado
11h50 Lista | no máximo cinco consertos, cada um com dono e data
```

Repare em "percebe sozinho". Ninguém avisa que começou. Se o primeiro sinal for o condutor tossindo, o alarme está errado.

## As anotações viram números

O observador escreve hora e fato. Este programa separa onde o tempo foi gasto:

```text anotacoes.csv
09:15,falha,banco de teste apagado
09:27,percebeu,a Duda viu erro na tela (nenhum alarme tocou)
09:38,entendeu,"o banco sumiu", disse o Rui
09:52,decidiu,esperaram a Bia, que tinha a senha do cofre
10:31,restaurou,copia das 3h
10:44,voltou,primeiro pedido completo
```

```py tempos.py
def minutos(h): return int(h[:2]) * 60 + int(h[3:5])

linhas = [l.strip().split(",", 2) for l in open("anotacoes.csv")]
total = minutos(linhas[-1][0]) - minutos(linhas[0][0])
for (antes, *_), (hora, marco, nota) in zip(linhas, linhas[1:]):
    m = minutos(hora) - minutos(antes)
    print(f"{marco:10} {m:3} min  {'#' * (m // 2):20} {nota}")
print(f"{'total':10} {total:3} min, para uma meta de 60")
```

```text um ensaio de exemplo
percebeu    12 min  ######               a Duda viu erro na tela (nenhum alarme tocou)
entendeu    11 min  #####                "o banco sumiu", disse o Rui
decidiu     14 min  #######              esperaram a Bia, que tinha a senha do cofre
restaurou   39 min  ###################  copia das 3h
voltou      13 min  ######               primeiro pedido completo
total       89 min, para uma meta de 60
```

Restaurar levou 39 minutos, e essa parte ninguém apressa. Os outros 50 foram alarme que não tocou, dúvida e uma senha na cabeça de uma pessoa. Nenhum servidor novo resolveria isso.

## A lista que sai

| Conserto | Dono | Até |
|---|---|---|
| Alarme para banco fora do ar, que liga para o plantão | Rui | sexta |
| Duas pessoas com acesso ao cofre de senhas | Bia | amanhã |
| Roteiro: começar a restaurar **enquanto** se investiga | Duda | sexta |

Três consertos feitos valem mais que vinte anotados. O próximo dia de simulação começa conferindo esta tabela.

## Cuidados

- **Ambiente de teste** primeiro. Em produção, só depois de dar certo duas vezes, e com um botão de parar testado.
- Marque tudo como ensaio: "ENSAIO" no canal, no chamado e no e-mail. Já houve imprensa ligando por causa de simulado.
- Não use para avaliar ninguém. Na primeira vez que um erro de ensaio aparecer em uma avaliação, o time aprende a esconder.
- Se acontecer um problema **de verdade** no meio, a palavra combinada encerra o exercício na hora.

O roteiro detalhado da troca de região está em [ensaiar a troca](/conceitos/duas-regioes-na-aws-ensaiar-a-troca-de-regiao).

> [!atencao] O ensaio combinado demais
>
> Todos sabem o dia, a hora e a falha, já abriram as telas certas e deixaram a senha copiada. Resolvem em seis minutos e saem contentes. Marque o dia, e **não conte o cenário**. Depois, não conte a hora.
